import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { DatabaseSync } from 'node:sqlite';

const env = { AUTH_SECRET: 'synthetic-test-key-not-a-real-secret' };
globalThis.broTestEnv = env;
registerHooks({
  resolve(specifier, context, next) {
    if (specifier === 'cloudflare:workers') {
      return { url: 'data:text/javascript,export const env=globalThis.broTestEnv', shortCircuit: true };
    }
    if (specifier === 'next/server') {
      return { url: 'data:text/javascript,export const NextRequest=Request;export const NextResponse=Response', shortCircuit: true };
    }
    if (specifier === 'app/db' || specifier === 'app/email') {
      return { url: new URL('../' + specifier + '.ts', import.meta.url).href, shortCircuit: true };
    }
    return next(specifier, context);
  },
});

// D1's transactional batch and SQLite SQL, with an isolated, in-memory database.
const sqlite = new DatabaseSync(':memory:');
function prepare(query) {
  return {
    values: [],
    bind(...values) { this.values = values; return this; },
    execute() {
      const statement = sqlite.prepare(query);
      const result = statement.run(...this.values);
      return { success: true, meta: { changes: result.changes } };
    },
    async run() { return this.execute(); },
  };
}
env.DB = {
  prepare,
  async batch(statements) {
    sqlite.exec('BEGIN IMMEDIATE');
    try {
      const result = statements.map((s) => s.execute());
      sqlite.exec('COMMIT');
      return result;
    } catch (error) {
      sqlite.exec('ROLLBACK');
      throw error;
    }
  },
};
const { ensureSchemaReady, reserveVerificationSend } = await import('../app/db.ts');
const { sendVerificationEmail, sendFriendRequestEmail, generateVerificationCode } = await import('../app/email.ts');
const { POST } = await import('../app/api/send-verification/route.ts');
const sent = [];
env.EMAIL = {
  async send(message) {
    sent.push(message);
    return { messageId: 'synthetic-id' };
  },
};

await ensureSchemaReady();
function user(email, verified = 0) {
  sqlite.prepare('INSERT INTO "User" (email, emailVerified) VALUES (?, ?)').run(email, verified);
}
function reset() {
  sqlite.exec('DELETE FROM VerificationSendAttempt; DELETE FROM VerificationCode; DELETE FROM "User"');
  sent.length = 0;
}
function request(email, client = '192.0.2.1') {
  return new Request('https://example.test/api/send-verification', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': client },
    body: JSON.stringify({ email }),
  });
}

test('native sender preserves verification link, code, purpose, plain text and HTML', async () => {
  reset();
  assert.deepEqual(await sendVerificationEmail('test@example.test', '123456'), { success: true, messageId: 'synthetic-id' });
  assert.equal(sent.length, 1);
  assert.equal(sent[0].from, 'noreply@codexnet.co');
  assert.equal(sent[0].to, 'test@example.test');
  assert.equal(sent[0].subject, 'Your Bro verification code');
  for (const body of [sent[0].text, sent[0].html]) {
    assert.match(body, /123456/);
    assert.match(body, /10 minutes/);
    assert.match(body, /https:\/\/bro\.codexnet\.co\/verify-email\?email=test%40example.test/);
  }
  for (let i = 0; i < 100; i++) assert.match(generateVerificationCode(), /^[1-9][0-9]{5}$/);
});

test('friend request message preserves subject, plain text, route, and escapes profile markup', async () => {
  reset();
  await sendFriendRequestEmail('friend@example.test', 'friend', 'sender', '<Boss>\nName');
  const [mail] = sent;
  assert.equal(mail.from, 'noreply@codexnet.co');
  assert.equal(mail.to, 'friend@example.test');
  assert.equal(mail.subject, '<Boss> Name sent you a friend request on Bro');
  assert.match(mail.html, /&lt;Boss&gt;/);
  assert.doesNotMatch(mail.html, /<Boss>/);
  assert.match(mail.text, /@sender/);
  assert.match(mail.text, /https:\/\/bro\.codexnet\.co\/protected/);
});

test('pending-only reservation and generic response for verified, unknown and allowed accounts', async () => {
  reset();
  user('pending@example.test'); user('verified@example.test', 1);
  const [unknown, verified, pending] = await Promise.all([
    POST(request('unknown@example.test')),
    POST(request('verified@example.test')),
    POST(request(' Pending@Example.test ')),
  ]);
  assert.equal(unknown.status, 200);
  assert.equal(verified.status, 200);
  assert.equal(pending.status, 200);
  assert.deepEqual(await unknown.json(), await verified.json());
  assert.equal(sent.length, 1);
  assert.equal(sent[0].to, 'pending@example.test');
  assert.deepEqual(await pending.json(), { success: true, message: 'If your account is awaiting verification, a code may be sent. Please check your inbox.' });
  assert.equal(sqlite.prepare('SELECT COUNT(*) AS n FROM VerificationCode').get().n, 1);
});

test('recipient quota is atomic across concurrent reservations and multiple clients', async () => {
  reset();
  user('pending@example.test');
  const outcomes = await Promise.all(Array.from({length: 12}, (_, i) =>
    reserveVerificationSend('pending@example.test', '192.0.2.' + (i + 1))));
  assert.equal(outcomes.filter(Boolean).length, 3);
  const keys = sqlite.prepare('SELECT recipientKey,clientKey FROM VerificationSendAttempt').all();
  assert.ok(keys.every((row) => /^[0-9a-f]{64}$/.test(row.recipientKey) && /^[0-9a-f]{64}$/.test(row.clientKey)));
});

test('client quota is shared across recipients; absent IP is also bounded', async () => {
  reset();
  for (let i = 0; i < 22; i++) user('pending' + i + '@example.test');
  const [client, unknown] = await Promise.all([
    Promise.all(Array.from({length: 11}, (_, i) => reserveVerificationSend('pending' + i + '@example.test', '192.0.2.25'))),
    Promise.all(Array.from({length: 11}, (_, i) => reserveVerificationSend('pending' + (i + 11) + '@example.test', null))),
  ]);
  assert.equal(client.filter(Boolean).length, 10);
  assert.equal(unknown.filter(Boolean).length, 10);
});

test('hourly quotas expire and daily global guard limits verification sends, with bounded retention', async () => {
  reset();
  user('pending@example.test');
  for (let i = 0; i < 3; i++) assert.equal(await reserveVerificationSend('pending@example.test', '192.0.2.1'), true);
  assert.equal(await reserveVerificationSend('pending@example.test', '192.0.2.1'), false);
  sqlite.prepare('UPDATE VerificationSendAttempt SET createdAt = ?').run(Date.now() - 60 * 60 * 1000 - 1000);
  assert.equal(await reserveVerificationSend('pending@example.test', '192.0.2.1'), true);
  const insert = sqlite.prepare('INSERT INTO VerificationSendAttempt(recipientKey,clientKey,createdAt) VALUES(?,?,?)');
  for (let i = 0; i < 496; i++) insert.run('older-recipient', 'older-client', Date.now() - 2 * 60 * 60 * 1000);
  assert.equal(await reserveVerificationSend('pending@example.test', '192.0.2.2'), false);
  sqlite.prepare('UPDATE VerificationSendAttempt SET createdAt = ?').run(Date.now() - 24 * 60 * 60 * 1000 - 1000);
  assert.equal(await reserveVerificationSend('pending@example.test', '192.0.2.1'), true);
  assert.equal(sqlite.prepare('SELECT COUNT(*) AS n FROM VerificationSendAttempt').get().n, 1);
});

test('malformed and multi-recipient input cannot send; provider failure reveals no delivery data', async () => {
  reset();
  user('pending@example.test');
  for (const malformed of [null, [], 'a@example.test,b@example.test', 'not-an-email']) {
    assert.equal((await POST(request(malformed))).status, 400);
  }
  assert.equal(sent.length, 0);
  const originalSend = env.EMAIL.send;
  env.EMAIL.send = async () => { throw new Error('synthetic private provider detail'); };
  try {
    const failed = await POST(request('pending@example.test'));
    const unknown = await POST(request('unknown@example.test'));
    assert.deepEqual(await failed.json(), await unknown.json());
    assert.equal(failed.status, 200);
  } finally {
    env.EMAIL.send = originalSend;
  }
});

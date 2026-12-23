import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const source = readFileSync(new URL('../public/bro-sw.js', import.meta.url), 'utf8');
const message = { userId: 1, senderId: 2, username: 'sam' };

function worker(userId, deliveryOK = true) {
  const listeners = {};
  const notifications = [];
  const requests = [];
  runInNewContext(source, {
    self: {
      addEventListener(name, callback) { listeners[name] = callback; },
      registration: {
        showNotification(title, options) { notifications.push({ title, options }); },
      },
    },
    async fetch(url, options) {
      if (url === '/api/push') return { json: () => ({ userId }) };
      requests.push({ url, body: JSON.parse(options.body) });
      return { ok: deliveryOK };
    },
  });
  function fire(name, event) {
    let pending;
    listeners[name]({ ...event, waitUntil(task) { pending = task; } });
    return pending;
  }
  return {
    notifications, requests,
    push: () => fire('push', { data: { json: () => message } }),
    reply: () => fire('notificationclick', {
      action: 'reply', notification: { data: message, close() {} },
    }),
  };
}

test('incoming Bros only appear for the account that subscribed', async () => {
  for (const id of [null, 3]) {
    const client = worker(id);
    await client.push();
    assert.equal(client.notifications.length, 0);
  }
  const client = worker(1);
  await client.push();
  assert.equal(client.notifications[0].title, '@sam sent you a Bro');
  assert.equal(client.notifications[0].options.actions[0].action, 'reply');
});

test('Bro back sends once with the expected signed-in account', async () => {
  const client = worker(1);
  await client.reply();
  assert.deepEqual(client.requests, [
    { url: '/api/send-bro', body: { toUserId: 2, expectedUserId: 1 } },
  ]);
  assert.equal(client.notifications.length, 0);
});

test('failed notification replies offer a retry in the app', async () => {
  const client = worker(1, false);
  await client.reply();
  assert.match(client.notifications[0].title, /retry/);
});

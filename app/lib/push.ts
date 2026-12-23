import { env } from 'cloudflare:workers';
import { buildPushHTTPRequest } from '@pushforge/builder';
import { ensureSchemaReady } from 'app/db';

const bindings = env as unknown as {
  DB: D1Database;
  VAPID_PUBLIC_KEY?: string;
  VAPID_PRIVATE_JWK?: string;
  VAPID_CONTACT?: string;
};

export function pushKey() {
  return bindings.VAPID_PRIVATE_JWK && bindings.VAPID_CONTACT ? bindings.VAPID_PUBLIC_KEY : undefined;
}

export function validEndpoint(endpoint: string) {
  try {
    const url = new URL(endpoint);
    return url.protocol === 'https:' && !url.port && !url.username && !url.password &&
      ['fcm.googleapis.com', 'updates.push.services.mozilla.com', 'web.push.apple.com'].includes(url.hostname);
  } catch {
    return false;
  }
}

export async function notifyFriend(userId: number, senderId: number, username: string) {
  const { VAPID_PRIVATE_JWK: privateJWK, VAPID_CONTACT: adminContact, DB } = bindings;
  if (!privateJWK || !adminContact || !pushKey()) return;
  await ensureSchemaReady();
  const { results } = await DB.prepare('SELECT endpoint, auth, p256dh FROM PushDevice WHERE userId = ? LIMIT 10')
    .bind(userId).all<{ endpoint: string; auth: string; p256dh: string }>();
  const outcomes = await Promise.allSettled(results.map(async ({ endpoint, auth, p256dh }) => {
    if (!validEndpoint(endpoint)) return;
    const request = await buildPushHTTPRequest({
      privateJWK,
      subscription: { endpoint, keys: { auth, p256dh } },
      message: { adminContact, payload: { userId, senderId, username }, options: { ttl: 300 } },
    });
    const response = await fetch(endpoint, {
      method: 'POST', headers: request.headers, body: request.body, redirect: 'error',
    });
    if (response.status === 404 || response.status === 410) {
      await DB.prepare('DELETE FROM PushDevice WHERE endpoint = ? AND userId = ?').bind(endpoint, userId).run();
    } else if (!response.ok) console.warn('Push delivery failed', response.status);
  }));
  if (outcomes.some(outcome => outcome.status === 'rejected')) {
    console.warn('One or more push deliveries failed');
  }
}

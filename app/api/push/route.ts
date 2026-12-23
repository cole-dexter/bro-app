import { env } from 'cloudflare:workers';
import { getVerifiedSession } from 'app/auth';
import { ensureSchemaReady } from 'app/db';
import { pushKey, validEndpoint } from 'app/lib/push';

export const dynamic = 'force-dynamic';

export async function GET() {
  const user = await getVerifiedSession();
  return Response.json({ userId: user?.id ?? null }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(request: Request) {
  const user = await getVerifiedSession();
  if (!user || request.headers.get('origin') !== new URL(request.url).origin) {
    return new Response(null, { status: 403 });
  }
  const data = await request.json<{ endpoint?: string; keys?: { auth: string; p256dh: string }; remove?: boolean }>().catch(() => null);
  const { endpoint, keys, remove } = data ?? {};
  if (typeof endpoint !== 'string' || endpoint.length > 2048 || !validEndpoint(endpoint)) {
    return new Response(null, { status: 400 });
  }
  await ensureSchemaReady();
  const { DB } = env as unknown as { DB: D1Database };
  if (remove) {
    await DB.prepare('DELETE FROM PushDevice WHERE userId = ? AND endpoint = ?').bind(user.id, endpoint).run();
  } else {
    if (!pushKey() || typeof keys?.p256dh !== 'string' || typeof keys.auth !== 'string' ||
        !/^[\w-]{87}$/.test(keys.p256dh) || !/^[\w-]{22}$/.test(keys.auth)) {
      return new Response(null, { status: 400 });
    }
    await DB.prepare('INSERT OR REPLACE INTO PushDevice (endpoint, userId, p256dh, auth) VALUES (?, ?, ?, ?)')
      .bind(endpoint, user.id, keys.p256dh, keys.auth).run();
  }
  return new Response(null, { status: 204 });
}

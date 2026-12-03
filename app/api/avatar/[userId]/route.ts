import { env } from 'cloudflare:workers';
import { NextRequest, NextResponse } from 'next/server';
import { getUserAvatarById } from 'app/db';

export const dynamic = 'force-dynamic';

type AvatarEnv = {
  AVATARS?: R2Bucket;
};

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ userId: string }> | { userId: string } }
) {
  const { userId: rawUserId } = await context.params;
  const userId = parseInt(rawUserId, 10);
  if (Number.isNaN(userId) || userId <= 0) {
    return new NextResponse(null, { status: 400 });
  }

  try {
    const profileImageUrl = await getUserAvatarById(userId);
    if (!profileImageUrl) {
      return new NextResponse(null, { status: 404 });
    }

    if (profileImageUrl.startsWith('r2:')) {
      const r2Key = profileImageUrl.slice(3);
      const bucket = (env as unknown as AvatarEnv).AVATARS;
      if (!bucket) {
        console.error('Avatar endpoint error: AVATARS R2 binding is not configured');
        return new NextResponse(null, { status: 500 });
      }
      const object = await bucket.get(r2Key);
      if (!object) {
        return new NextResponse(null, { status: 404 });
      }
      const headers = new Headers();
      object.writeHttpMetadata(headers);
      if (!headers.has('Content-Type')) {
        headers.set('Content-Type', 'image/jpeg');
      }
      headers.set('ETag', object.httpEtag);
      headers.set('Cache-Control', 'public, max-age=300, stale-while-revalidate=3600');
      return new NextResponse(object.body, { status: 200, headers });
    }

    if (profileImageUrl.startsWith('data:')) {
      const match = profileImageUrl.match(/^data:([^;]+);base64,(.+)$/);
      if (!match) {
        return new NextResponse(null, { status: 404 });
      }
      const [, mimeType, base64Data] = match;
      const buffer = Buffer.from(base64Data, 'base64');

      return new NextResponse(buffer, {
        status: 200,
        headers: {
          'Content-Type': mimeType,
          'Content-Length': String(buffer.length),
          'Cache-Control': 'public, max-age=300, stale-while-revalidate=3600',
        },
      });
    }

    if (profileImageUrl.startsWith('http://') || profileImageUrl.startsWith('https://')) {
      return NextResponse.redirect(profileImageUrl, {
        status: 302,
        headers: {
          'Cache-Control': 'public, max-age=300, stale-while-revalidate=3600',
        },
      });
    }

    return new NextResponse(null, { status: 404 });
  } catch (error) {
    console.error('Avatar endpoint error:', error);
    return new NextResponse(null, { status: 500 });
  }
}

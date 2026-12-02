import { NextRequest, NextResponse } from 'next/server';
import { getUserAvatarById } from 'app/db';

export const dynamic = 'force-dynamic';

export async function GET(
  _request: NextRequest,
  { params }: { params: { userId: string } }
) {
  const userId = parseInt(params.userId, 10);
  if (Number.isNaN(userId) || userId <= 0) {
    return new NextResponse(null, { status: 400 });
  }

  try {
    const profileImageUrl = await getUserAvatarById(userId);
    if (!profileImageUrl) {
      return new NextResponse(null, { status: 404 });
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

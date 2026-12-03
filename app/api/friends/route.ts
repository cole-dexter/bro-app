import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getFriends } from 'app/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const cookieStore = await cookies();
    const userInfoCookie = cookieStore.get('user-info');

    if (!userInfoCookie) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    let userInfo;
    try {
      userInfo = JSON.parse(userInfoCookie.value);
    } catch {
      return NextResponse.json(
        { error: 'Invalid user session' },
        { status: 401 }
      );
    }

    const friends = await getFriends(userInfo.id);

    return NextResponse.json({
      friends,
      total: friends.length,
    });
  } catch (error) {
    console.error('Get friends error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

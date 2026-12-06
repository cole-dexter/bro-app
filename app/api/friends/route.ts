import { NextResponse } from 'next/server';
import { getVerifiedSession } from 'app/auth';
import { getFriends } from 'app/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const userInfo = await getVerifiedSession();
    if (!userInfo) {
      return NextResponse.json(
        { error: 'Authentication required' },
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

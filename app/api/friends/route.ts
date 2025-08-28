import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getFriends } from 'app/db';

export async function GET(request: NextRequest) {
  try {
    const cookieStore = cookies();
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

    console.log('Getting friends for user:', userInfo);

    // Get real friends from the database
    const friends = await getFriends(userInfo.id);
    console.log('Found friends:', friends);

    return NextResponse.json({
      friends,
      total: friends.length
    });

  } catch (error) {
    console.error('Get friends error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

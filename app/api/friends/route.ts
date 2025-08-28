import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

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

    // TODO: Implement actual friends fetching logic
    // For now, return empty list since we're focusing on fixing the search and send functionality
    // In a real implementation, you would:
    // 1. Query the database for accepted friend relationships
    // 2. Include friend request status
    // 3. Include last interaction timestamps
    // 4. Handle pagination

    return NextResponse.json({
      friends: [],
      total: 0
    });

  } catch (error) {
    console.error('Get friends error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

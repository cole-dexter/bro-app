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

    // TODO: Implement actual friends fetching logic
    // For now, we'll return a mock friends list for demonstration
    // In a real implementation, you would:
    // 1. Query the database for accepted friend relationships
    // 2. Include friend request status
    // 3. Include last interaction timestamps
    // 4. Handle pagination

    const mockFriends = [
      {
        id: 'friend-1',
        username: 'john_doe',
        email: 'john@example.com',
        lastBroSent: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() // 2 hours ago
      },
      {
        id: 'friend-2',
        username: 'jane_smith',
        email: 'jane@example.com',
        lastBroSent: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString() // 1 day ago
      },
      {
        id: 'friend-3',
        username: 'bob_wilson',
        email: 'bob@example.com',
        // No lastBroSent - never sent Bro to this friend
      }
    ];

    return NextResponse.json({
      friends: mockFriends,
      total: mockFriends.length
    });

  } catch (error) {
    console.error('Get friends error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

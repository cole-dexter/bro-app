import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getUserById } from 'app/db';

export async function POST(request: NextRequest) {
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

    const { toUserId } = await request.json();

    console.log('Friend request - Current user:', userInfo);
    console.log('Friend request - To user ID:', toUserId);

    if (!toUserId) {
      return NextResponse.json(
        { error: 'Recipient user ID is required' },
        { status: 400 }
      );
    }

    if (toUserId === userInfo.id) {
      return NextResponse.json(
        { error: 'You cannot send a friend request to yourself' },
        { status: 400 }
      );
    }

    // Verify the recipient user exists
    console.log('Looking up recipient user with ID:', toUserId);
    const recipientUsers = await getUserById(parseInt(toUserId));
    console.log('Recipient users found:', recipientUsers);
    
    if (recipientUsers.length === 0) {
      console.log('No recipient user found with ID:', toUserId);
      return NextResponse.json(
        { error: 'Recipient user not found' },
        { status: 404 }
      );
    }

    const recipient = recipientUsers[0];
    console.log('Recipient user found:', recipient);
    
    if (!recipient.emailVerified) {
      return NextResponse.json(
        { error: 'Cannot send friend request to unverified user' },
        { status: 400 }
      );
    }

    // TODO: Implement actual friend request logic
    // For now, we'll just return success
    // In a real implementation, you would:
    // 1. Check if friend request already exists
    // 2. Create friend request record
    // 3. Send notification to recipient
    // 4. Handle duplicate requests

    return NextResponse.json({
      success: true,
      message: 'Friend request sent successfully',
      recipient: {
        id: recipient.id,
        username: recipient.username,
        email: recipient.email
      }
    });

  } catch (error) {
    console.error('Friend request error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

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

    // TODO: Implement fetching friend requests
    // For now, return empty array
    return NextResponse.json({
      friendRequests: []
    });

  } catch (error) {
    console.error('Get friend requests error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

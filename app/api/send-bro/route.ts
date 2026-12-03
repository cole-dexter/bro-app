import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getUserById, createBroMessage, areFriends } from 'app/db';

export async function POST(request: NextRequest) {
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

    const { toUserId } = await request.json();

    if (!toUserId) {
      return NextResponse.json(
        { error: 'Recipient user ID is required' },
        { status: 400 }
      );
    }

    if (toUserId === userInfo.id || String(toUserId) === String(userInfo.id)) {
      return NextResponse.json(
        { error: 'You cannot send Bro to yourself' },
        { status: 400 }
      );
    }

    const recipientUsers = await getUserById(parseInt(toUserId));

    if (recipientUsers.length === 0) {
      return NextResponse.json(
        { error: 'Recipient user not found' },
        { status: 404 }
      );
    }

    const recipient = recipientUsers[0];

    if (!recipient.emailVerified) {
      return NextResponse.json(
        { error: 'Cannot send Bro to unverified user' },
        { status: 400 }
      );
    }

    const friends = await areFriends(Number(userInfo.id), parseInt(toUserId));
    if (!friends) {
      return NextResponse.json(
        { error: 'You can only send Bro to friends' },
        { status: 403 }
      );
    }

    const result = await createBroMessage(userInfo.id, parseInt(toUserId));

    return NextResponse.json({
      success: true,
      message: 'Bro sent successfully!',
      recipient: {
        id: recipient.id,
        username: recipient.username,
        email: recipient.email,
      },
      timestamp: new Date().toISOString(),
      result,
    });
  } catch (error) {
    console.error('Send Bro error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

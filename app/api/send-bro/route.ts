import { waitUntil } from 'cloudflare:workers';
import { notifyFriend } from 'app/lib/push';
import { NextRequest, NextResponse } from 'next/server';
import { getVerifiedSession } from 'app/auth';
import { getUserById, createBroMessage, areFriends } from 'app/db';

export async function POST(request: NextRequest) {
  try {
    const userInfo = await getVerifiedSession();
    if (!userInfo) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const { toUserId, expectedUserId } = await request.json<{ toUserId: string | number; expectedUserId?: number }>();
    if (expectedUserId !== undefined && expectedUserId !== userInfo.id) {
      return NextResponse.json({ error: 'Account changed' }, { status: 403 });
    }

    const recipientId = Number(toUserId);
    if ((typeof toUserId !== 'string' && typeof toUserId !== 'number') ||
        !Number.isSafeInteger(recipientId) || recipientId < 1) {
      return NextResponse.json(
        { error: 'Recipient user ID is required' },
        { status: 400 }
      );
    }

    if (recipientId === userInfo.id) {
      return NextResponse.json(
        { error: 'You cannot send Bro to yourself' },
        { status: 400 }
      );
    }

    const recipientUsers = await getUserById(recipientId);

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

    const friends = await areFriends(Number(userInfo.id), recipientId);
    if (!friends) {
      return NextResponse.json(
        { error: 'You can only send Bro to friends' },
        { status: 403 }
      );
    }

    const result = await createBroMessage(userInfo.id, recipientId);

    waitUntil(notifyFriend(recipient.id, userInfo.id, userInfo.username)
      .catch(() => console.warn('Push delivery unavailable')));
    return NextResponse.json({
      success: true,
      message: 'Bro sent successfully!',
      recipient: {
        id: recipient.id,
        username: recipient.username,
        email: recipient.email,
      },
      timestamp: new Date().toISOString(),
      doubleBro: result.doubleBro,
    });
  } catch (error) {
    console.error('Send Bro error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

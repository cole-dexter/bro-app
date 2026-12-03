import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import {
  getUserById,
  createFriendRequest,
  getFriendRequests,
  getAllFriendRequestsForStatus,
  updateFriendRequestStatus,
  deleteFriendRequest,
  areFriends,
} from 'app/db';
import { sendFriendRequestEmail } from 'app/email';

export const dynamic = 'force-dynamic';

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

    const { toUserId, action } = await request.json();

    if (action === 'send') {
      if (!toUserId) {
        return NextResponse.json(
          { error: 'Recipient user ID is required' },
          { status: 400 }
        );
      }

      if (String(toUserId) === String(userInfo.id)) {
        return NextResponse.json(
          { error: 'You cannot send a friend request to yourself' },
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
          { error: 'Cannot send friend request to unverified user' },
          { status: 400 }
        );
      }

      if (await areFriends(Number(userInfo.id), parseInt(toUserId))) {
        return NextResponse.json(
          { error: 'You are already friends with this user' },
          { status: 400 }
        );
      }

      const existingRequests = await getAllFriendRequestsForStatus(userInfo.id);
      const alreadyRequested =
        existingRequests.outgoing.some(
          (req) => req.toUserId === parseInt(toUserId) && req.status === 'pending'
        ) ||
        existingRequests.incoming.some(
          (req) => req.fromUserId === parseInt(toUserId) && req.status === 'pending'
        );

      if (alreadyRequested) {
        return NextResponse.json(
          { error: 'Friend request already pending with this user' },
          { status: 400 }
        );
      }

      const result = await createFriendRequest(userInfo.id, parseInt(toUserId));

      try {
        const senderUsers = await getUserById(userInfo.id);
        const senderProfile = senderUsers[0];

        if (recipient.email && recipient.username) {
          await sendFriendRequestEmail(
            recipient.email,
            recipient.username,
            userInfo.username || userInfo.email,
            senderProfile?.displayName || userInfo.username || userInfo.email
          );
        }
      } catch (emailError) {
        console.error('Error sending friend request email:', emailError);
      }

      return NextResponse.json({
        success: true,
        message: 'Friend request sent successfully',
        recipient: {
          id: recipient.id,
          username: recipient.username,
          email: recipient.email,
        },
        result,
      });
    }

    if (action === 'accept' || action === 'decline' || action === 'cancel' || action === 'unfriend') {
      if (!toUserId) {
        return NextResponse.json(
          { error: 'Request ID is required' },
          { status: 400 }
        );
      }

      if (action === 'unfriend') {
        const friendRequests = await getFriendRequests(userInfo.id);
        const allStatus = await getAllFriendRequestsForStatus(userInfo.id);
        const acceptedRequest =
          allStatus.outgoing.find(
            (req) => req.toUserId === parseInt(toUserId) && req.status === 'accepted'
          ) ||
          allStatus.incoming.find(
            (req) => req.fromUserId === parseInt(toUserId) && req.status === 'accepted'
          ) ||
          friendRequests.outgoing.find(
            (req) => req.toUserId === parseInt(toUserId) && req.status === 'accepted'
          ) ||
          friendRequests.incoming.find(
            (req) => req.fromUserId === parseInt(toUserId) && req.status === 'accepted'
          );

        if (!acceptedRequest) {
          return NextResponse.json(
            { error: 'Friendship not found or you cannot unfriend this user' },
            { status: 404 }
          );
        }

        await deleteFriendRequest(acceptedRequest.id);

        return NextResponse.json({
          success: true,
          message: 'Friendship removed successfully',
        });
      }

      if (action === 'cancel') {
        const friendRequests = await getFriendRequests(userInfo.id);
        const outgoingRequest = friendRequests.outgoing.find(
          (req) => req.id === parseInt(toUserId)
        );

        if (!outgoingRequest) {
          return NextResponse.json(
            { error: 'Friend request not found or you cannot cancel this request' },
            { status: 404 }
          );
        }

        await deleteFriendRequest(parseInt(toUserId));

        return NextResponse.json({
          success: true,
          message: 'Friend request canceled successfully',
        });
      }

      // accept / decline — authorize that current user is the recipient
      const friendRequests = await getFriendRequests(userInfo.id);
      const incomingRequest = friendRequests.incoming.find(
        (req) => req.id === parseInt(toUserId)
      );

      if (!incomingRequest) {
        return NextResponse.json(
          { error: 'Friend request not found or you are not authorized to act on it' },
          { status: 403 }
        );
      }

      const status = action === 'accept' ? 'accepted' : 'declined';
      await updateFriendRequestStatus(parseInt(toUserId), status);

      return NextResponse.json({
        success: true,
        message: `Friend request ${status} successfully`,
      });
    }

    return NextResponse.json(
      {
        error:
          'Invalid action. Must be "send", "accept", "decline", "cancel", or "unfriend"',
      },
      { status: 400 }
    );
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

    const { searchParams } = new URL(request.url);
    const checkStatus = searchParams.get('checkStatus');

    if (checkStatus === 'true') {
      const friendRequests = await getAllFriendRequestsForStatus(userInfo.id);
      return NextResponse.json({ friendRequests });
    }

    const friendRequests = await getFriendRequests(userInfo.id);
    return NextResponse.json({ friendRequests });
  } catch (error) {
    console.error('Get friend requests error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

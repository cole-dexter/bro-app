import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getUserById, createFriendRequest, getFriendRequests, updateFriendRequestStatus, deleteFriendRequest } from 'app/db';
import { sendFriendRequestEmail } from 'app/email';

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

    const { toUserId, action } = await request.json();

    console.log('Friend request - Current user:', userInfo);
    console.log('Friend request - Action:', action);
    console.log('Friend request - To user ID:', toUserId);

    if (action === 'send') {
      // Sending a new friend request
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

      // Check if a friend request already exists
      const existingRequests = await getFriendRequests(userInfo.id);
      const alreadyRequested = existingRequests.outgoing.some(req => req.toUserId === parseInt(toUserId));
      
      if (alreadyRequested) {
        return NextResponse.json(
          { error: 'Friend request already sent to this user' },
          { status: 400 }
        );
      }

      // Create the friend request
      const result = await createFriendRequest(userInfo.id, parseInt(toUserId));
      console.log('Friend request created:', result);

      // Send email notification to recipient
      try {
        // Get sender's full profile for display name
        const senderUsers = await getUserById(userInfo.id);
        const senderProfile = senderUsers[0];
        
        // Ensure we have valid email and username values
        if (recipient.email && recipient.username) {
          const emailResult = await sendFriendRequestEmail(
            recipient.email,
            recipient.username,
            userInfo.username || userInfo.email,
            senderProfile?.displayName || userInfo.username || userInfo.email
          );
          
          if (emailResult.success) {
            console.log('Friend request email sent successfully');
          } else {
            console.error('Failed to send friend request email:', emailResult.error);
            // Don't fail the request if email fails
          }
        } else {
          console.warn('Cannot send friend request email: missing recipient email or username');
        }
      } catch (emailError) {
        console.error('Error sending friend request email:', emailError);
        // Don't fail the request if email fails
      }

      return NextResponse.json({
        success: true,
        message: 'Friend request sent successfully',
        recipient: {
          id: recipient.id,
          username: recipient.username,
          email: recipient.email
        }
      });

    } else if (action === 'accept' || action === 'decline' || action === 'cancel' || action === 'unfriend') {
      // Accepting, declining, canceling, or unfriending
      if (!toUserId) {
        return NextResponse.json(
          { error: 'Request ID is required' },
          { status: 400 }
        );
      }

      if (action === 'unfriend') {
        // For unfriending, we need to find and delete the accepted friend request
        const friendRequests = await getFriendRequests(userInfo.id);
        const acceptedRequest = friendRequests.outgoing.find(req => 
          req.toUserId === parseInt(toUserId) && req.status === 'accepted'
        ) || friendRequests.incoming.find(req => 
          req.fromUserId === parseInt(toUserId) && req.status === 'accepted'
        );
        
        if (!acceptedRequest) {
          return NextResponse.json(
            { error: 'Friendship not found or you cannot unfriend this user' },
            { status: 404 }
          );
        }

        // Delete the friend request (which removes the friendship)
        const result = await deleteFriendRequest(acceptedRequest.id);
        console.log('Friendship removed:', result);

        return NextResponse.json({
          success: true,
          message: 'Friendship removed successfully'
        });
      } else if (action === 'cancel') {
        // For canceling, we need to delete the friend request
        // First verify this is an outgoing request from the current user
        const friendRequests = await getFriendRequests(userInfo.id);
        const outgoingRequest = friendRequests.outgoing.find(req => req.id === parseInt(toUserId));
        
        if (!outgoingRequest) {
          return NextResponse.json(
            { error: 'Friend request not found or you cannot cancel this request' },
            { status: 404 }
          );
        }

        // Delete the friend request
        const result = await deleteFriendRequest(parseInt(toUserId));
        console.log('Friend request canceled:', result);

        return NextResponse.json({
          success: true,
          message: 'Friend request canceled successfully'
        });
      } else {
        // Accepting or declining
        const status = action === 'accept' ? 'accepted' : 'declined';
        const result = await updateFriendRequestStatus(parseInt(toUserId), status);
        console.log('Friend request status updated:', result);

        return NextResponse.json({
          success: true,
          message: `Friend request ${status} successfully`
        });
      }

    } else {
      return NextResponse.json(
        { error: 'Invalid action. Must be "send", "accept", "decline", "cancel", or "unfriend"' },
        { status: 400 }
      );
    }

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

    // Check if this is a status check request
    const { searchParams } = new URL(request.url);
    const checkStatus = searchParams.get('checkStatus');
    
    if (checkStatus === 'true') {
      // Use the new function for status checking (returns all requests)
      const { getAllFriendRequestsForStatus } = await import('app/db');
      const friendRequests = await getAllFriendRequestsForStatus(userInfo.id);
      console.log('Friend requests for status check:', friendRequests);

      return NextResponse.json({
        friendRequests
      });
    } else {
      // Use the original function for normal friend requests (pending only)
      const friendRequests = await getFriendRequests(userInfo.id);
      console.log('Friend requests retrieved:', friendRequests);

      return NextResponse.json({
        friendRequests
      });
    }

  } catch (error) {
    console.error('Get friend requests error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

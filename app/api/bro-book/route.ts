import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getBroBookUsers, getAllFriendRequestsForStatus } from 'app/db';

export const dynamic = 'force-dynamic';

export type BroBookRelationship =
  | 'friend'
  | 'incoming_pending'
  | 'outgoing_pending'
  | 'none';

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

    let userInfo: { id: number | string };
    try {
      userInfo = JSON.parse(userInfoCookie.value);
    } catch {
      return NextResponse.json(
        { error: 'Invalid user session' },
        { status: 401 }
      );
    }

    const currentUserId = Number(userInfo.id);
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q')?.trim() || '';

    const [directoryUsers, friendStatus] = await Promise.all([
      getBroBookUsers(currentUserId, query, 60),
      getAllFriendRequestsForStatus(currentUserId),
    ]);

    const friendIds = new Set<number>();
    const incomingPending = new Map<number, number>(); // fromUserId -> requestId
    const outgoingPending = new Map<number, number>(); // toUserId -> requestId

    for (const req of friendStatus.incoming) {
      if (req.status === 'accepted') {
        friendIds.add(req.fromUserId);
      } else if (req.status === 'pending') {
        incomingPending.set(req.fromUserId, req.id);
      }
    }

    for (const req of friendStatus.outgoing) {
      if (req.status === 'accepted') {
        friendIds.add(req.toUserId);
      } else if (req.status === 'pending') {
        outgoingPending.set(req.toUserId, req.id);
      }
    }

    const people = directoryUsers.map((user) => {
      let relationship: BroBookRelationship = 'none';
      let requestId: number | null = null;

      if (friendIds.has(user.id)) {
        relationship = 'friend';
      } else if (incomingPending.has(user.id)) {
        relationship = 'incoming_pending';
        requestId = incomingPending.get(user.id) ?? null;
      } else if (outgoingPending.has(user.id)) {
        relationship = 'outgoing_pending';
        requestId = outgoingPending.get(user.id) ?? null;
      }

      return {
        id: String(user.id),
        username: user.username || '',
        displayName: user.displayName || '',
        bio: user.bio || '',
        profileImageUrl: user.profileImageUrl || '',
        relationship,
        requestId: requestId !== null ? String(requestId) : null,
      };
    });

    return NextResponse.json({
      people,
      total: people.length,
    });
  } catch (error) {
    console.error('Bro Book API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

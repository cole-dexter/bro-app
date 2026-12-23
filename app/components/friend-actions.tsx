'use client';

import { useState, useEffect, useCallback } from 'react';
import BroButton from './bro-button';

interface FriendActionsProps {
  targetUserId: string;
  targetUsername: string;
  currentUserId: string;
}

interface FriendRequest {
  id: number;
  fromUserId: number;
  toUserId: number;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: string;
  updatedAt: string;
}

export default function FriendActions({
  targetUserId,
  targetUsername,
  currentUserId,
}: FriendActionsProps) {
  const [friendStatus, setFriendStatus] = useState<'none' | 'pending' | 'friends' | 'loading'>(
    'loading'
  );
  const [isLoading, setIsLoading] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error' | ''>('');

  const checkFriendStatus = useCallback(async () => {
    try {
      const response = await fetch('/api/friend-requests?checkStatus=true');
      if (response.ok) {
        const data = await response.json<{ friendRequests: { incoming: FriendRequest[]; outgoing: FriendRequest[] } }>();

        const isFriends =
          data.friendRequests.outgoing?.some(
            (req: FriendRequest) =>
              req.toUserId.toString() === String(targetUserId) && req.status === 'accepted'
          ) ||
          data.friendRequests.incoming?.some(
            (req: FriendRequest) =>
              req.fromUserId.toString() === String(targetUserId) && req.status === 'accepted'
          );

        if (isFriends) {
          setFriendStatus('friends');
          return;
        }

        const isPending =
          data.friendRequests.outgoing?.some(
            (req: FriendRequest) =>
              req.toUserId.toString() === String(targetUserId) && req.status === 'pending'
          ) ||
          data.friendRequests.incoming?.some(
            (req: FriendRequest) =>
              req.fromUserId.toString() === String(targetUserId) && req.status === 'pending'
          );

        setFriendStatus(isPending ? 'pending' : 'none');
      } else {
        setFriendStatus('none');
      }
    } catch {
      setFriendStatus('none');
    }
  }, [targetUserId]);

  useEffect(() => {
    checkFriendStatus();
  }, [checkFriendStatus, currentUserId]);

  const handleAddFriend = async () => {
    setIsLoading(true);
    setMessage('');

    try {
      const response = await fetch('/api/friend-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'send',
          toUserId: targetUserId,
        }),
      });

      const data = await response.json<{ error?: string }>();

      if (response.ok) {
        setMessage(`Friend request sent to @${targetUsername}`);
        setMessageType('success');
        setFriendStatus('pending');
        setTimeout(() => setMessage(''), 3000);
      } else {
        setMessage(data.error || 'Failed to send friend request.');
        setMessageType('error');
      }
    } catch {
      setMessage('An error occurred. Please try again.');
      setMessageType('error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveFriend = async () => {
    setIsLoading(true);
    setMessage('');
    setConfirmRemove(false);

    try {
      const response = await fetch('/api/friend-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'unfriend',
          toUserId: targetUserId,
        }),
      });

      const data = await response.json<{ error?: string }>();

      if (response.ok) {
        setMessage(`Removed @${targetUsername} from friends.`);
        setMessageType('success');
        setFriendStatus('none');
        setTimeout(() => setMessage(''), 3000);
      } else {
        setMessage(data.error || 'Failed to remove friend.');
        setMessageType('error');
      }
    } catch {
      setMessage('An error occurred. Please try again.');
      setMessageType('error');
    } finally {
      setIsLoading(false);
    }
  };

  const renderButton = () => {
    switch (friendStatus) {
      case 'friends':
        return confirmRemove ? (
          <div className="flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={handleRemoveFriend}
              disabled={isLoading}
              className="btn-danger text-sm"
            >
              Confirm remove
            </button>
            <button
              type="button"
              onClick={() => setConfirmRemove(false)}
              className="btn-ghost text-sm"
            >
              Cancel
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap justify-center gap-2.5">
            <BroButton id={targetUserId} username={targetUsername} label="Send Bro" disabled={isLoading} />
            <button
              type="button"
              onClick={() => setConfirmRemove(true)}
              disabled={isLoading}
              className="btn-ghost text-sm"
            >
              Remove friend
            </button>
          </div>
        );

      case 'pending':
        return (
          <span className="chip bg-[var(--accent-soft)] text-[var(--ink)]">
            Request pending
          </span>
        );

      case 'none':
        return (
          <button
            type="button"
            onClick={handleAddFriend}
            disabled={isLoading}
            className="btn-primary px-7 py-2.5 text-sm"
          >
            {isLoading ? 'Sending...' : 'Add friend'}
          </button>
        );

      default:
        return <div className="skeleton h-10 w-32 rounded-xl" />;
    }
  };

  return (
    <div className="space-y-4">
      {message && (
        <div
          role="status"
          className={`rounded-2xl px-4 py-3 text-center text-sm font-semibold ${
            messageType === 'success'
              ? 'bg-[var(--success-soft)] text-[var(--success)]'
              : 'bg-[var(--danger-soft)] text-[var(--danger)]'
          }`}
        >
          {message}
        </div>
      )}

      <div className="flex justify-center">{renderButton()}</div>
    </div>
  );
}

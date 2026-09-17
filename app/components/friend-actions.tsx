'use client';

import { useState, useEffect } from 'react';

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
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error' | ''>('');

  useEffect(() => {
    checkFriendStatus();
  }, [targetUserId, currentUserId]);

  const checkFriendStatus = async () => {
    try {
      const response = await fetch('/api/friend-requests?checkStatus=true');
      if (response.ok) {
        const data = await response.json();

        const isFriends =
          data.friendRequests.outgoing?.some(
            (req: FriendRequest) =>
              req.toUserId.toString() === targetUserId && req.status === 'accepted'
          ) ||
          data.friendRequests.incoming?.some(
            (req: FriendRequest) =>
              req.fromUserId.toString() === targetUserId && req.status === 'accepted'
          );

        if (isFriends) {
          setFriendStatus('friends');
          return;
        }

        const isPending =
          data.friendRequests.outgoing?.some(
            (req: FriendRequest) =>
              req.toUserId.toString() === targetUserId && req.status === 'pending'
          ) ||
          data.friendRequests.incoming?.some(
            (req: FriendRequest) =>
              req.fromUserId.toString() === targetUserId && req.status === 'pending'
          );

        setFriendStatus(isPending ? 'pending' : 'none');
      } else {
        setFriendStatus('none');
      }
    } catch (error) {
      console.error('Error checking friend status:', error);
      setFriendStatus('none');
    }
  };

  const handleAddFriend = async () => {
    setIsLoading(true);
    setMessage('');

    try {
      const response = await fetch('/api/friend-requests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'send',
          toUserId: targetUserId,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage(`Friend request sent to ${targetUsername}`);
        setMessageType('success');
        setFriendStatus('pending');
        setTimeout(() => setMessage(''), 3000);
      } else {
        setMessage(data.error || 'Failed to send friend request. Please try again.');
        setMessageType('error');
        setTimeout(() => setMessage(''), 5000);
      }
    } catch {
      setMessage('An error occurred. Please try again.');
      setMessageType('error');
      setTimeout(() => setMessage(''), 5000);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveFriend = async () => {
    if (!confirm(`Remove ${targetUsername} as a friend?`)) {
      return;
    }

    setIsLoading(true);
    setMessage('');

    try {
      const response = await fetch('/api/friend-requests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'unfriend',
          toUserId: targetUserId,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage(`${targetUsername} removed as a friend.`);
        setMessageType('success');
        setFriendStatus('none');
        setTimeout(() => setMessage(''), 3000);
      } else {
        setMessage(data.error || 'Failed to remove friend. Please try again.');
        setMessageType('error');
        setTimeout(() => setMessage(''), 5000);
      }
    } catch {
      setMessage('An error occurred. Please try again.');
      setMessageType('error');
      setTimeout(() => setMessage(''), 5000);
    } finally {
      setIsLoading(false);
    }
  };

  const renderButton = () => {
    switch (friendStatus) {
      case 'friends':
        return (
          <div className="flex flex-wrap justify-center gap-2">
            <a href="/send-bro" className="btn-accent">
              Send Bro
            </a>
            <button
              onClick={handleRemoveFriend}
              disabled={isLoading}
              className="btn-ghost"
            >
              {isLoading ? 'Removing...' : 'Remove friend'}
            </button>
          </div>
        );

      case 'pending':
        return <span className="chip bg-amber-100 text-amber-900">Request pending</span>;

      case 'none':
        return (
          <button onClick={handleAddFriend} disabled={isLoading} className="btn-accent">
            {isLoading ? 'Sending...' : 'Add friend'}
          </button>
        );

      default:
        return <span className="text-sm text-[var(--ink-soft)]">Loading...</span>;
    }
  };

  return (
    <div className="space-y-4">
      {message && (
        <div
          className={`rounded-2xl px-4 py-3 text-center text-sm ${
            messageType === 'success'
              ? 'bg-[var(--accent-soft)] text-[var(--accent-strong)]'
              : 'bg-red-50 text-red-800'
          }`}
        >
          {message}
        </div>
      )}

      <div className="flex justify-center">{renderButton()}</div>
    </div>
  );
}

'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import ProfileImage from '../components/profile-image';

interface ActivityItem {
  type:
    | 'friend_request_incoming'
    | 'friend_request_outgoing'
    | 'friend_request_accepted'
    | 'bro_message';
  id: string;
  timestamp: string;
  data: any;
  isCurrentUserSender?: boolean;
}

interface ActivityFeedProps {
  currentUserId: string;
}

function formatTimestamp(timestamp: string) {
  const date = new Date(timestamp);
  const now = new Date();
  const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));

  if (diffInMinutes < 1) return 'Just now';
  if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
  if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
  return `${Math.floor(diffInMinutes / 1440)}d ago`;
}

export default function ActivityFeed({ currentUserId }: ActivityFeedProps) {
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error' | ''>('');
  const [actingOn, setActingOn] = useState<string | null>(null);

  useEffect(() => {
    fetchActivity();
  }, []);

  const fetchActivity = async () => {
    try {
      const response = await fetch('/api/activity');
      const data = await response.json();

      if (response.ok) {
        setActivity(data.activity || []);
      } else {
        setMessage(data.error || 'Failed to load activity. Please try again.');
        setMessageType('error');
      }
    } catch {
      setMessage('An error occurred while loading activity. Please try again.');
      setMessageType('error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFriendRequest = async (
    requestId: string,
    action: 'accept' | 'decline' | 'cancel'
  ) => {
    setActingOn(requestId);
    try {
      const response = await fetch('/api/friend-requests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action,
          toUserId: requestId,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage(
          action === 'accept'
            ? 'Friend request accepted'
            : action === 'decline'
              ? 'Friend request declined'
              : 'Friend request canceled'
        );
        setMessageType('success');
        await fetchActivity();
      } else {
        setMessage(data.error || `Failed to ${action} friend request.`);
        setMessageType('error');
      }
    } catch {
      setMessage('An error occurred. Please try again.');
      setMessageType('error');
    } finally {
      setActingOn(null);
    }
  };

  const renderActivityItem = (item: ActivityItem) => {
    switch (item.type) {
      case 'friend_request_incoming':
        return (
          <div
            key={item.id}
            className="flex flex-col gap-3 rounded-2xl border border-[var(--mist)] bg-white/70 p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-center gap-3">
              <ProfileImage
                src={item.data.fromUser.profileImageUrl}
                alt={item.data.fromUser.username || item.data.fromUser.email}
                size="md"
                fallbackText={item.data.fromUser.username || item.data.fromUser.email}
                username={item.data.fromUser.username}
                navigateToProfile={true}
              />
              <div>
                <p className="font-medium text-[var(--ink)]">
                  <Link
                    href={`/profile/${item.data.fromUser.username}`}
                    className="font-semibold text-[var(--accent-strong)] hover:underline"
                  >
                    {item.data.fromUser.username || item.data.fromUser.email}
                  </Link>{' '}
                  wants to connect
                </p>
                <p className="text-sm text-[var(--ink-soft)]">{formatTimestamp(item.timestamp)}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => handleFriendRequest(item.id, 'accept')}
                disabled={actingOn === item.id}
                className="btn-accent px-4 py-2 text-sm"
              >
                Accept
              </button>
              <button
                onClick={() => handleFriendRequest(item.id, 'decline')}
                disabled={actingOn === item.id}
                className="btn-ghost px-4 py-2 text-sm"
              >
                Decline
              </button>
            </div>
          </div>
        );

      case 'friend_request_outgoing':
        return (
          <div
            key={item.id}
            className="flex flex-col gap-3 rounded-2xl border border-[var(--mist)] bg-white/70 p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-center gap-3">
              <ProfileImage
                src={item.data.toUser.profileImageUrl}
                alt={item.data.toUser.username || item.data.toUser.email}
                size="md"
                fallbackText={item.data.toUser.username || item.data.toUser.email}
                username={item.data.toUser.username}
                navigateToProfile={true}
              />
              <div>
                <p className="font-medium text-[var(--ink)]">
                  Request sent to{' '}
                  <Link
                    href={`/profile/${item.data.toUser.username}`}
                    className="font-semibold text-[var(--accent-strong)] hover:underline"
                  >
                    {item.data.toUser.username || item.data.toUser.email}
                  </Link>
                </p>
                <p className="text-sm text-[var(--ink-soft)]">{formatTimestamp(item.timestamp)}</p>
              </div>
            </div>
            <button
              onClick={() => handleFriendRequest(item.id, 'cancel')}
              disabled={actingOn === item.id}
              className="btn-ghost px-4 py-2 text-sm"
            >
              Cancel
            </button>
          </div>
        );

      case 'friend_request_accepted': {
        const other = item.isCurrentUserSender ? item.data.toUser : item.data.fromUser;
        return (
          <div
            key={item.id}
            className="flex items-center gap-3 rounded-2xl border border-[var(--mist)] bg-white/70 p-4"
          >
            <ProfileImage
              src={other.profileImageUrl}
              alt={other.username || other.email}
              size="md"
              fallbackText={other.username || other.email}
              username={other.username}
              navigateToProfile={true}
            />
            <div>
              <p className="font-medium text-[var(--ink)]">
                You and{' '}
                <Link
                  href={`/profile/${other.username}`}
                  className="font-semibold text-[var(--accent-strong)] hover:underline"
                >
                  {other.username || other.email}
                </Link>{' '}
                are friends
              </p>
              <p className="text-sm text-[var(--ink-soft)]">{formatTimestamp(item.timestamp)}</p>
            </div>
          </div>
        );
      }

      case 'bro_message':
        return (
          <div
            key={item.id}
            className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--accent)]/20 bg-[var(--accent-soft)]/60 p-4"
          >
            <div className="flex items-center gap-3">
              <ProfileImage
                src={item.data.fromUser.profileImageUrl}
                alt={item.data.fromUser.username || item.data.fromUser.email}
                size="md"
                fallbackText={item.data.fromUser.username || item.data.fromUser.email}
                username={item.data.fromUser.username}
                navigateToProfile={true}
              />
              <div>
                <p className="font-medium text-[var(--ink)]">
                  <Link
                    href={`/profile/${item.data.fromUser.username}`}
                    className="font-semibold text-[var(--accent-strong)] hover:underline"
                  >
                    {item.data.fromUser.username || item.data.fromUser.email}
                  </Link>{' '}
                  sent you a Bro
                </p>
                <p className="text-sm text-[var(--ink-soft)]">{formatTimestamp(item.timestamp)}</p>
              </div>
            </div>
            <Link
              href="/send-bro"
              className="btn-accent shrink-0 px-4 py-2 text-sm"
            >
              Bro back
            </Link>
          </div>
        );

      default:
        return null;
    }
  };

  if (isLoading) {
    return <div className="py-10 text-center text-[var(--ink-soft)]">Loading activity...</div>;
  }

  return (
    <div className="space-y-4">
      <p className="sr-only">User {currentUserId}</p>
      {message && (
        <div
          className={`rounded-2xl px-4 py-3 text-center text-sm font-medium ${
            messageType === 'success'
              ? 'bg-[var(--accent-soft)] text-[var(--accent-strong)]'
              : 'bg-red-50 text-red-800'
          }`}
        >
          {message}
        </div>
      )}

      {activity.length > 0 ? (
        <div className="space-y-3">{activity.map(renderActivityItem)}</div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[var(--mist)] px-6 py-12 text-center">
          <h3 className="text-lg font-semibold text-[var(--ink)]">Nothing here yet</h3>
          <p className="mt-2 text-[var(--ink-soft)]">
            Find a friend and send your first Bro.
          </p>
          <Link href="/search-friends" className="btn-primary mt-5 inline-flex">
            Find friends
          </Link>
        </div>
      )}
    </div>
  );
}

'use client';

import { useState } from 'react';
import Link from 'next/link';
import ProfileImage from '../components/profile-image';
import BroButton from '../components/bro-button';

export interface ActivityItem {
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
  activity: ActivityItem[];
  highlightedBroId?: string | null;
  onChange: () => Promise<void>;
}

type FilterTab = 'all' | 'bros' | 'requests';

function formatTimestamp(timestamp: string) {
  const date = new Date(timestamp);
  const now = new Date();
  const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));

  if (diffInMinutes < 1) return 'Just now';
  if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
  if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
  return `${Math.floor(diffInMinutes / 1440)}d ago`;
}

export default function ActivityFeed({
  currentUserId,
  activity,
  highlightedBroId,
  onChange,
}: ActivityFeedProps) {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [filter, setFilter] = useState<FilterTab>('all');
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error' | ''>('');
  const [actingOn, setActingOn] = useState<string | null>(null);
  const showToast = (text: string, type: 'success' | 'error') => {
    setMessage(text);
    setMessageType(type);
    setTimeout(() => {
      setMessage((curr) => (curr === text ? '' : curr));
    }, 3500);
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

      const data = await response.json<{ error?: string }>();

      if (response.ok) {
        showToast(
          action === 'accept'
            ? 'Friend request accepted'
            : action === 'decline'
              ? 'Friend request declined'
              : 'Friend request canceled',
          'success'
        );
        onChange();
      } else {
        showToast(data.error || `Failed to ${action} friend request.`, 'error');
      }
    } catch {
      showToast('An error occurred. Please try again.', 'error');
    } finally {
      setActingOn(null);
    }
  };

  const broCount = activity.filter((i) => i.type === 'bro_message').length;
  const pendingRequestCount = activity.filter(
    (i) => i.type === 'friend_request_incoming' || i.type === 'friend_request_outgoing'
  ).length;

  const filteredActivity = activity.filter((item) => {
    if (filter === 'bros') return item.type === 'bro_message';
    if (filter === 'requests') {
      return (
        item.type === 'friend_request_incoming' ||
        item.type === 'friend_request_outgoing'
      );
    }
    return true;
  });

  const renderActivityItem = (item: ActivityItem) => {
    const itemKey = `${item.type}-${item.id}`;

    switch (item.type) {
      case 'friend_request_incoming':
        return (
          <div
            key={itemKey}
            className="glass-row flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex min-w-0 items-center gap-3">
              <ProfileImage
                src={item.data.fromUser.profileImageUrl}
                alt={item.data.fromUser.username || item.data.fromUser.email}
                size="md"
                fallbackText={item.data.fromUser.username || item.data.fromUser.email}
                username={item.data.fromUser.username}
                navigateToProfile={true}
              />
              <div>
                <p className="text-sm font-medium text-[var(--ink)] sm:text-base">
                  <Link
                    href={`/profile/${item.data.fromUser.username}`}
                    className="font-bold text-[var(--ink)] underline-offset-2 hover:underline"
                  >
                    @{item.data.fromUser.username || item.data.fromUser.email}
                  </Link>{' '}
                  wants to be friends
                </p>
                <p className="text-xs text-[var(--ink-soft)]">
                  {formatTimestamp(item.timestamp)}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleFriendRequest(item.id, 'accept')}
                disabled={actingOn === item.id}
                className="btn-primary min-h-[42px] flex-1 rounded-xl px-4 py-2 text-sm sm:flex-none"
              >
                Accept
              </button>
              <button
                type="button"
                onClick={() => handleFriendRequest(item.id, 'decline')}
                disabled={actingOn === item.id}
                className="btn-ghost min-h-[42px] flex-1 px-3.5 py-2 text-sm sm:flex-none"
              >
                Decline
              </button>
            </div>
          </div>
        );

      case 'friend_request_outgoing':
        return (
          <div
            key={itemKey}
            className="glass-row flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex min-w-0 items-center gap-3">
              <ProfileImage
                src={item.data.toUser.profileImageUrl}
                alt={item.data.toUser.username || item.data.toUser.email}
                size="md"
                fallbackText={item.data.toUser.username || item.data.toUser.email}
                username={item.data.toUser.username}
                navigateToProfile={true}
              />
              <div>
                <p className="text-sm font-medium text-[var(--ink)] sm:text-base">
                  Friend request sent to{' '}
                  <Link
                    href={`/profile/${item.data.toUser.username}`}
                    className="font-bold text-[var(--ink)] underline-offset-2 hover:underline"
                  >
                    @{item.data.toUser.username || item.data.toUser.email}
                  </Link>
                </p>
                <p className="text-xs text-[var(--ink-soft)]">
                  {formatTimestamp(item.timestamp)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleFriendRequest(item.id, 'cancel')}
              disabled={actingOn === item.id}
              className="btn-ghost min-h-[40px] self-start px-3.5 py-2 text-sm sm:self-auto"
            >
              Cancel
            </button>
          </div>
        );

      case 'friend_request_accepted': {
        const other = item.isCurrentUserSender ? item.data.toUser : item.data.fromUser;
        return (
          <div
            key={itemKey}
            className="glass-row flex items-center justify-between gap-2 rounded-2xl p-3 sm:gap-3 sm:p-4"
          >
            <div className="flex min-w-0 items-center gap-2 sm:gap-3">
              <ProfileImage
                src={other.profileImageUrl}
                alt={other.username || other.email}
                size="md"
                fallbackText={other.username || other.email}
                username={other.username}
                navigateToProfile={true}
              />
              <div className="min-w-0">
                <p className="text-sm font-medium text-[var(--ink)] sm:text-base">
                  You and{' '}
                  <Link
                    href={`/profile/${other.username}`}
                    className="font-bold text-[var(--ink)] underline-offset-2 hover:underline"
                  >
                    @{other.username || other.email}
                  </Link>{' '}
                  are now friends
                </p>
                <p className="text-xs text-[var(--ink-soft)]">
                  {formatTimestamp(item.timestamp)}
                </p>
              </div>
            </div>
            <BroButton id={other.id} username={other.username} label="Say Bro" onSent={onChange} />
          </div>
        );
      }

      case 'bro_message': {
        const isFreshIncoming =
          highlightedBroId !== null &&
          highlightedBroId !== undefined &&
          String(item.id) === String(highlightedBroId);
        const sender = item.data.fromUser;
        return (
          <div
            key={itemKey}
            className={`glass-row-accent flex items-center justify-between gap-2 rounded-2xl p-3 sm:gap-3 sm:p-4 transition-all ${
              isFreshIncoming ? 'bro-received-glow' : ''
            }`}
          >
            <div className="flex min-w-0 items-center gap-2 sm:gap-3">
              <ProfileImage
                src={sender.profileImageUrl}
                alt={sender.username || sender.email}
                size="md"
                fallbackText={sender.username || sender.email}
                username={sender.username}
                navigateToProfile={true}
              />
              <div className="min-w-0">
                <p className="text-sm font-medium text-[var(--ink)] sm:text-base">
                  <Link
                    href={`/profile/${sender.username}`}
                    className="font-bold text-[var(--ink)] underline-offset-2 hover:underline"
                  >
                    @{sender.username || sender.email}
                  </Link>{' '}
                  sent you a <span className="font-bold">Bro</span>
                </p>
                <p className="text-xs text-[var(--ink-soft)]">
                  {formatTimestamp(item.timestamp)}
                </p>
              </div>
            </div>
            <BroButton id={sender.id} username={sender.username} label="Bro back" onSent={onChange} />
          </div>
        );
      }

      default:
        return null;
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      <p className="sr-only">User {currentUserId}</p>

      <div className="space-y-2 border-b border-[var(--mist)] pb-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xl font-bold">Activity</h2>
          <button
            type="button"
            onClick={async () => { setIsRefreshing(true); await onChange(); setIsRefreshing(false); }}
            disabled={isRefreshing}
            aria-label="Refresh activity"
            className="glass-icon-btn shrink-0 sm:w-auto sm:gap-1.5 sm:px-3"
          >
            <svg
              className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M21 12a9 9 0 1 1-2.64-6.36" />
              <polyline points="21 3 21 9 15 9" />
            </svg>
            <span className="hidden text-xs font-semibold sm:inline">
              {isRefreshing ? 'Refreshing...' : 'Refresh'}
            </span>
          </button>
        </div>
        <div className="grid grid-cols-[1fr_1.15fr_1.6fr] gap-1 sm:flex">
          {(
            [
              { id: 'all', label: 'All', count: activity.length },
              { id: 'bros', label: 'Bros', count: broCount },
              { id: 'requests', label: 'Requests', count: pendingRequestCount },
            ] as const
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(tab.id)}
                className={`inline-flex min-h-10 items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-xs font-semibold transition-colors sm:px-3.5 sm:py-2 sm:text-sm ${
                  active
                    ? 'bg-[var(--nav-active-bg)] text-[var(--nav-active-text)]'
                    : 'text-[var(--ink-soft)] hover:bg-[var(--paper-subtle)] hover:text-[var(--ink)]'
                }`}
              >
                {tab.label}
                {tab.count > 0 && (
                  <span
                    className={`rounded-full px-1 py-0.5 text-[11px] sm:px-1.5 font-bold leading-none ${
                      active
                        ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                        : 'bg-[var(--paper-subtle)] text-[var(--ink-soft)]'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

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

      {filteredActivity.length > 0 ? (
        <div className="space-y-2.5">{filteredActivity.map(renderActivityItem)}</div>
      ) : (
        <p className="py-5 text-center text-sm text-[var(--ink-soft)]">
          {filter === 'requests' ? 'No friend requests yet.' : 'Incoming Bros will appear here.'}
        </p>
      )}
    </div>
  );
}

'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import ProfileImage from '../components/profile-image';
import type { WorkspaceTab } from '../components/app-nav';

interface Friend {
  id: string;
  username: string;
  displayName?: string | null;
  email: string;
  emailVerified: boolean;
  profileImageUrl?: string;
  friendshipDate?: string;
  lastBroAt?: string | null;
}

interface SendBroFormProps {
  currentUserId: string;
  initialFriends?: Friend[];
  onSwitchTab?: (tab: WorkspaceTab) => void;
}

function formatRelativeTime(timestamp?: string | null) {
  if (!timestamp) return 'Never';
  const date = new Date(timestamp);
  const now = new Date();
  const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));

  if (diffInMinutes < 1) return 'Just now';
  if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
  if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
  return `${Math.floor(diffInMinutes / 1440)}d ago`;
}

export default function SendBroForm({
  currentUserId,
  initialFriends,
  onSwitchTab,
}: SendBroFormProps) {
  const [friends, setFriends] = useState<Friend[]>(initialFriends ?? []);
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(initialFriends === undefined);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error' | ''>('');
  const [sendingTo, setSendingTo] = useState<string | null>(null);
  const [justSentTo, setJustSentTo] = useState<string | null>(null);

  useEffect(() => {
    if (initialFriends === undefined) {
      fetchFriends();
    }
  }, [initialFriends]);

  const fetchFriends = async () => {
    try {
      const response = await fetch('/api/friends');
      const data = await response.json();

      if (response.ok) {
        setFriends(data.friends || []);
      } else {
        setMessage(data.error || 'Failed to load friends. Please try again.');
        setMessageType('error');
      }
    } catch {
      setMessage('An error occurred while loading friends. Please try again.');
      setMessageType('error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendBro = async (friendId: string, friendName: string) => {
    const previousLastBro = friends.find((f) => f.id === friendId)?.lastBroAt ?? null;
    const optimisticIso = new Date().toISOString();

    // Optimistic instant feedback on tap
    setSendingTo(friendId);
    setJustSentTo(friendId);
    setMessage(`Bro sent to @${friendName}`);
    setMessageType('success');
    setFriends((prev) =>
      prev.map((friend) =>
        friend.id === friendId ? { ...friend, lastBroAt: optimisticIso } : friend
      )
    );

    try {
      const response = await fetch('/api/send-bro', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          toUserId: friendId,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setTimeout(() => {
          setJustSentTo((curr) => (curr === friendId ? null : curr));
        }, 750);
      } else {
        setJustSentTo(null);
        setFriends((prev) =>
          prev.map((friend) =>
            friend.id === friendId ? { ...friend, lastBroAt: previousLastBro } : friend
          )
        );
        setMessage(data.error || 'Failed to send Bro. Please try again.');
        setMessageType('error');
      }
    } catch {
      setJustSentTo(null);
      setFriends((prev) =>
        prev.map((friend) =>
          friend.id === friendId ? { ...friend, lastBroAt: previousLastBro } : friend
        )
      );
      setMessage('An error occurred. Please try again.');
      setMessageType('error');
    } finally {
      setSendingTo(null);
    }
  };

  const filteredFriends = friends.filter((friend) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      (friend.username || '').toLowerCase().includes(q) ||
      (friend.displayName || '').toLowerCase().includes(q)
    );
  });

  if (isLoading) {
    return (
      <div className="space-y-3">
        <div className="skeleton h-20 w-full rounded-2xl" />
        <div className="skeleton h-20 w-full rounded-2xl" />
        <div className="skeleton h-20 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-4 fade-up">
      {friends.length > 3 && (
        <div className="relative">
          <svg
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter friends..."
            className="field-input pl-11"
          />
        </div>
      )}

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

      {friends.length > 0 ? (
        filteredFriends.length > 0 ? (
          <div className="space-y-3">
            {filteredFriends.map((friend) => {
              const isPopping = justSentTo === friend.id;
              return (
                <div
                  key={friend.id}
                  className={`surface flex items-center justify-between gap-4 rounded-2xl p-4 transition-all sm:p-5 ${
                    isPopping ? 'bro-sent bg-[var(--accent-soft)]/35' : ''
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <ProfileImage
                      src={friend.profileImageUrl}
                      alt={friend.username || friend.email}
                      size="lg"
                      fallbackText={friend.username || friend.email}
                      username={friend.username}
                      navigateToProfile={true}
                    />
                    <div className="min-w-0">
                      <Link
                        href={`/profile/${friend.username}`}
                        className="block truncate font-bold text-[var(--ink)] underline-offset-2 hover:underline"
                      >
                        {friend.displayName || friend.username || 'No username'}
                      </Link>
                      <p className="truncate text-xs text-[var(--ink-soft)] sm:text-sm">
                        @{friend.username} · Last Bro {formatRelativeTime(friend.lastBroAt)}
                      </p>
                    </div>
                  </div>

                  <div className="relative shrink-0">
                    {isPopping && (
                      <span
                        aria-hidden
                        className="sparkle-pop pointer-events-none absolute -top-5 right-2 text-xs font-bold text-[var(--accent-strong)]"
                      >
                        +1 Bro
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        handleSendBro(friend.id, friend.username || friend.email)
                      }
                      disabled={sendingTo === friend.id}
                      className="btn-accent rounded-xl px-6 py-2.5 text-sm sm:px-7"
                    >
                      {sendingTo === friend.id
                        ? 'Sending...'
                        : isPopping
                          ? 'Sent!'
                          : 'Bro'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="surface rounded-[1.5rem] px-6 py-12 text-center">
            <p className="font-semibold text-[var(--ink)]">
              No friends match &ldquo;{query}&rdquo;
            </p>
            <button
              type="button"
              onClick={() => setQuery('')}
              className="btn-ghost mt-3 text-sm"
            >
              Clear filter
            </button>
          </div>
        )
      ) : (
        <div className="surface rounded-[1.5rem] px-6 py-14 text-center">
          <h3 className="text-xl font-bold text-[var(--ink)]">No friends yet</h3>
          <p className="mx-auto mt-2 max-w-sm text-sm text-[var(--ink-soft)]">
            Add a friend first, then you can send them a Bro anytime.
          </p>
          {onSwitchTab ? (
            <button
              type="button"
              onClick={() => onSwitchTab('bro-book')}
              className="btn-primary mt-6 inline-flex"
            >
              Open Bro Book
            </button>
          ) : (
            <Link href="/protected?tab=bro-book" className="btn-primary mt-6 inline-flex">
              Open Bro Book
            </Link>
          )}
        </div>
      )}

      <p className="sr-only">Current user {currentUserId}</p>
    </div>
  );
}

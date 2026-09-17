'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import ProfileImage from '../components/profile-image';

interface Friend {
  id: string;
  username: string;
  email: string;
  emailVerified: boolean;
  profileImageUrl?: string;
  friendshipDate?: string;
  lastBroAt?: string | null;
}

interface SendBroFormProps {
  currentUserId: string;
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

export default function SendBroForm({ currentUserId }: SendBroFormProps) {
  const [friends, setFriends] = useState<Friend[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error' | ''>('');
  const [sendingTo, setSendingTo] = useState<string | null>(null);
  const [justSentTo, setJustSentTo] = useState<string | null>(null);

  useEffect(() => {
    fetchFriends();
  }, []);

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
    setSendingTo(friendId);
    setMessage('');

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
        setMessage(`Bro sent to ${friendName}`);
        setMessageType('success');
        setJustSentTo(friendId);
        setFriends((prev) =>
          prev.map((friend) =>
            friend.id === friendId
              ? { ...friend, lastBroAt: new Date().toISOString() }
              : friend
          )
        );
        setTimeout(() => setJustSentTo(null), 700);
      } else {
        setMessage(data.error || 'Failed to send Bro. Please try again.');
        setMessageType('error');
      }
    } catch {
      setMessage('An error occurred. Please try again.');
      setMessageType('error');
    } finally {
      setSendingTo(null);
    }
  };

  if (isLoading) {
    return (
      <div className="py-12 text-center text-[var(--ink-soft)]">Loading your friends...</div>
    );
  }

  return (
    <div className="space-y-5 fade-up">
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

      {friends.length > 0 ? (
        <div className="space-y-3">
          {friends.map((friend) => (
            <div
              key={friend.id}
              className={`surface flex items-center justify-between gap-4 rounded-2xl p-4 sm:p-5 ${
                justSentTo === friend.id ? 'bro-sent' : ''
              }`}
            >
              <div className="flex min-w-0 items-center gap-3">
                <ProfileImage
                  src={friend.profileImageUrl}
                  alt={friend.username || friend.email}
                  size="lg"
                  fallbackText={friend.username || friend.email}
                  username={friend.username}
                  navigateToProfile={true}
                />
                <div className="min-w-0">
                  <h3 className="truncate font-semibold text-[var(--ink)]">
                    {friend.username || 'No username'}
                  </h3>
                  <p className="text-sm text-[var(--ink-soft)]">
                    Last Bro · {formatRelativeTime(friend.lastBroAt)}
                  </p>
                </div>
              </div>

              <button
                onClick={() => handleSendBro(friend.id, friend.username || friend.email)}
                disabled={sendingTo === friend.id}
                className="btn-accent shrink-0 px-5 py-2.5 sm:px-7"
              >
                {sendingTo === friend.id ? 'Sending...' : 'Bro'}
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="surface rounded-[1.5rem] px-6 py-14 text-center">
          <h3 className="text-xl font-semibold text-[var(--ink)]">No friends yet</h3>
          <p className="mx-auto mt-2 max-w-sm text-[var(--ink-soft)]">
            Add a friend first, then you can send them a Bro anytime.
          </p>
          <Link href="/search-friends" className="btn-primary mt-6 inline-flex">
            Find friends
          </Link>
        </div>
      )}

      <p className="sr-only">Current user {currentUserId}</p>
    </div>
  );
}

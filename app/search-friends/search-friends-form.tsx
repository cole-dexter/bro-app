'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import ProfileImage from '../components/profile-image';

interface User {
  id: string;
  username: string;
  displayName?: string | null;
  email: string;
  emailVerified: boolean;
  profileImageUrl?: string;
}

interface FriendRequest {
  id: number;
  fromUserId: number;
  toUserId: number;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: string;
  updatedAt: string;
}

interface SearchFriendsFormProps {
  currentUserId: string;
}

export default function SearchFriendsForm({ currentUserId }: SearchFriendsFormProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [actingUserId, setActingUserId] = useState<string | null>(null);
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error' | ''>('');
  const [allFriendRequests, setAllFriendRequests] = useState<FriendRequest[]>([]);

  useEffect(() => {
    fetchAllFriendRequests();
  }, []);

  const fetchAllFriendRequests = async () => {
    try {
      const response = await fetch('/api/friend-requests?checkStatus=true');
      if (response.ok) {
        const data = await response.json();
        setAllFriendRequests([
          ...(data.friendRequests.outgoing || []),
          ...(data.friendRequests.incoming || []),
        ]);
      }
    } catch (error) {
      console.error('Error fetching friend requests:', error);
    }
  };

  const isFriendRequestPending = (userId: string) => {
    return (
      allFriendRequests.some(
        (req) => req.toUserId.toString() === String(userId) && req.status === 'pending'
      ) ||
      allFriendRequests.some(
        (req) => req.fromUserId.toString() === String(userId) && req.status === 'pending'
      )
    );
  };

  const isAlreadyFriend = (userId: string) => {
    return (
      allFriendRequests.some(
        (req) => req.toUserId.toString() === String(userId) && req.status === 'accepted'
      ) ||
      allFriendRequests.some(
        (req) => req.fromUserId.toString() === String(userId) && req.status === 'accepted'
      )
    );
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;

    setIsSearching(true);
    setMessage('');
    setSearchResults([]);
    setConfirmRemoveId(null);

    try {
      const response = await fetch(
        `/api/search-users?q=${encodeURIComponent(searchTerm.trim())}`
      );
      const data = await response.json();

      if (response.ok) {
        const filteredResults = data.users.filter(
          (user: User) => String(user.id) !== String(currentUserId)
        );
        setSearchResults(filteredResults);

        if (filteredResults.length === 0) {
          setMessage('No verified users found matching that search.');
          setMessageType('error');
        }
      } else {
        setMessage(data.error || 'Search failed. Please try again.');
        setMessageType('error');
      }
    } catch {
      setMessage('An error occurred during search. Please try again.');
      setMessageType('error');
    } finally {
      setIsSearching(false);
    }
  };

  const handleSendFriendRequest = async (userId: string, username: string) => {
    setActingUserId(userId);
    setMessage('');

    try {
      const response = await fetch('/api/friend-requests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'send',
          toUserId: userId,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage(`Friend request sent to @${username}`);
        setMessageType('success');
        fetchAllFriendRequests();
      } else {
        setMessage(data.error || 'Failed to send friend request. Please try again.');
        setMessageType('error');
      }
    } catch {
      setMessage('An error occurred. Please try again.');
      setMessageType('error');
    } finally {
      setActingUserId(null);
    }
  };

  const handleQuickBro = async (userId: string, username: string) => {
    setActingUserId(userId);
    setMessage('');

    try {
      const response = await fetch('/api/send-bro', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ toUserId: userId }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage(`Bro sent to @${username}`);
        setMessageType('success');
      } else {
        setMessage(data.error || 'Failed to send Bro.');
        setMessageType('error');
      }
    } catch {
      setMessage('An error occurred. Please try again.');
      setMessageType('error');
    } finally {
      setActingUserId(null);
    }
  };

  const handleRemoveFriend = async (userId: string, username: string) => {
    setActingUserId(userId);
    setMessage('');
    setConfirmRemoveId(null);

    try {
      const response = await fetch('/api/friend-requests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'unfriend',
          toUserId: userId,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage(`Removed @${username} from friends.`);
        setMessageType('success');
        fetchAllFriendRequests();
      } else {
        setMessage(data.error || 'Failed to remove friend. Please try again.');
        setMessageType('error');
      }
    } catch {
      setMessage('An error occurred. Please try again.');
      setMessageType('error');
    } finally {
      setActingUserId(null);
    }
  };

  return (
    <div className="space-y-5 fade-up">
      <form onSubmit={handleSearch} className="surface rounded-[1.5rem] p-5 sm:p-6">
        <label htmlFor="search" className="mb-2.5 block text-sm font-semibold text-[var(--ink)]">
          Username or email
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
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
              id="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search people..."
              className="field-input pl-11"
              required
            />
          </div>
          <button
            type="submit"
            disabled={isSearching || !searchTerm.trim()}
            className="btn-primary shrink-0 px-7"
          >
            {isSearching ? 'Searching...' : 'Search'}
          </button>
        </div>
      </form>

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

      {searchResults.length > 0 && (
        <div className="space-y-3">
          {searchResults.map((user) => {
            const isBusy = actingUserId === user.id;
            const isConfirming = confirmRemoveId === user.id;
            return (
              <div
                key={user.id}
                className="surface flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <ProfileImage
                    src={user.profileImageUrl}
                    alt={user.username || user.email}
                    size="lg"
                    fallbackText={user.username || user.email}
                    username={user.username}
                    navigateToProfile={true}
                  />
                  <div className="min-w-0">
                    <Link
                      href={`/profile/${user.username}`}
                      className="block truncate font-bold text-[var(--ink)] underline-offset-2 hover:underline"
                    >
                      {user.displayName || user.username || 'No username'}
                    </Link>
                    <p className="truncate text-xs text-[var(--ink-soft)] sm:text-sm">
                      @{user.username}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {isAlreadyFriend(user.id) ? (
                    isConfirming ? (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            handleRemoveFriend(user.id, user.username || user.email)
                          }
                          disabled={isBusy}
                          className="btn-danger px-3.5 py-2 text-xs sm:text-sm"
                        >
                          Confirm remove
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmRemoveId(null)}
                          className="btn-ghost px-3 py-2 text-xs sm:text-sm"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            handleQuickBro(user.id, user.username || user.email)
                          }
                          disabled={isBusy}
                          className="btn-accent rounded-xl px-4 py-2 text-sm"
                        >
                          {isBusy ? 'Sending...' : 'Bro'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmRemoveId(user.id)}
                          disabled={isBusy}
                          className="btn-ghost px-3.5 py-2 text-sm"
                        >
                          Remove
                        </button>
                      </>
                    )
                  ) : isFriendRequestPending(user.id) ? (
                    <span className="chip bg-[var(--accent-soft)] text-[var(--ink)]">
                      Pending
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        handleSendFriendRequest(user.id, user.username || user.email)
                      }
                      disabled={isBusy}
                      className="btn-primary rounded-xl px-4 py-2 text-sm"
                    >
                      {isBusy ? 'Sending...' : 'Add friend'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

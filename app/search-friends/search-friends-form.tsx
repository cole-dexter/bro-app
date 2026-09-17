'use client';

import { useState, useEffect } from 'react';
import ProfileImage from '../components/profile-image';

interface User {
  id: string;
  username: string;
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
  const [isLoading, setIsLoading] = useState(false);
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
        (req) => req.toUserId.toString() === userId && req.status === 'pending'
      ) ||
      allFriendRequests.some(
        (req) => req.fromUserId.toString() === userId && req.status === 'pending'
      )
    );
  };

  const isAlreadyFriend = (userId: string) => {
    return (
      allFriendRequests.some(
        (req) => req.toUserId.toString() === userId && req.status === 'accepted'
      ) ||
      allFriendRequests.some(
        (req) => req.fromUserId.toString() === userId && req.status === 'accepted'
      )
    );
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;

    setIsSearching(true);
    setMessage('');
    setSearchResults([]);

    try {
      const response = await fetch(
        `/api/search-users?q=${encodeURIComponent(searchTerm.trim())}`
      );
      const data = await response.json();

      if (response.ok) {
        const filteredResults = data.users.filter((user: User) => user.id !== currentUserId);
        setSearchResults(filteredResults);

        if (filteredResults.length === 0) {
          setMessage('No users found matching your search.');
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
          toUserId: userId,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage(`Friend request sent to ${username}`);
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
      setIsLoading(false);
    }
  };

  const handleRemoveFriend = async (userId: string, username: string) => {
    if (!confirm(`Remove ${username} as a friend?`)) {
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
          toUserId: userId,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage(`${username} removed as a friend.`);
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
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 fade-up">
      <form onSubmit={handleSearch} className="surface rounded-[1.5rem] p-5 sm:p-6">
        <label htmlFor="search" className="mb-3 block text-sm font-semibold text-[var(--ink)]">
          Username or email
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            id="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search people..."
            className="field-input flex-1"
            required
          />
          <button
            type="submit"
            disabled={isSearching || !searchTerm.trim()}
            className="btn-primary shrink-0"
          >
            {isSearching ? 'Searching...' : 'Search'}
          </button>
        </div>
      </form>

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

      {searchResults.length > 0 && (
        <div className="space-y-3">
          {searchResults.map((user) => (
            <div
              key={user.id}
              className="surface flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
            >
              <div className="flex items-center gap-3">
                <ProfileImage
                  src={user.profileImageUrl}
                  alt={user.username || user.email}
                  size="lg"
                  fallbackText={user.username || user.email}
                  username={user.username}
                  navigateToProfile={true}
                />
                <div>
                  <h3 className="font-semibold text-[var(--ink)]">
                    {user.username || 'No username'}
                  </h3>
                  <p className="text-sm text-[var(--ink-soft)]">{user.email}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {isAlreadyFriend(user.id) ? (
                  <>
                    <a href="/send-bro" className="btn-accent px-4 py-2 text-sm">
                      Send Bro
                    </a>
                    <button
                      onClick={() => handleRemoveFriend(user.id, user.username || user.email)}
                      disabled={isLoading}
                      className="btn-ghost px-4 py-2 text-sm"
                    >
                      Remove
                    </button>
                  </>
                ) : isFriendRequestPending(user.id) ? (
                  <span className="chip bg-amber-100 text-amber-900">Pending</span>
                ) : (
                  <button
                    onClick={() =>
                      handleSendFriendRequest(user.id, user.username || user.email)
                    }
                    disabled={isLoading}
                    className="btn-accent px-4 py-2 text-sm"
                  >
                    Add friend
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

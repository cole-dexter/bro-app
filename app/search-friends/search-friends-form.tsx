'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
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
  const router = useRouter();

  // Fetch existing friend requests when component mounts
  useEffect(() => {
    fetchAllFriendRequests();
  }, []);

  const fetchAllFriendRequests = async () => {
    try {
      const response = await fetch('/api/friend-requests?checkStatus=true');
      if (response.ok) {
        const data = await response.json();
        // Store both outgoing and incoming requests to check friendship status
        setAllFriendRequests([
          ...(data.friendRequests.outgoing || []),
          ...(data.friendRequests.incoming || [])
        ]);
      }
    } catch (error) {
      console.error('Error fetching friend requests:', error);
    }
  };

  const isFriendRequestPending = (userId: string) => {
    return allFriendRequests.some(req => 
      req.toUserId.toString() === userId && req.status === 'pending'
    ) || allFriendRequests.some(req => 
      req.fromUserId.toString() === userId && req.status === 'pending'
    );
  };

  const isAlreadyFriend = (userId: string) => {
    return allFriendRequests.some(req => 
      req.toUserId.toString() === userId && req.status === 'accepted'
    ) || allFriendRequests.some(req => 
      req.fromUserId.toString() === userId && req.status === 'accepted'
    );
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;

    setIsSearching(true);
    setMessage('');
    setSearchResults([]);

    try {
      const response = await fetch(`/api/search-users?q=${encodeURIComponent(searchTerm.trim())}`);
      const data = await response.json();

      if (response.ok) {
        // Filter out the current user from results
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
    } catch (error) {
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
        setMessage(`Friend request sent to ${username}!`);
        setMessageType('success');
        // Remove the user from search results after sending request
        setSearchResults(prev => prev.filter(user => user.id !== userId));
        // Refresh outgoing requests to update button states
        fetchAllFriendRequests();
      } else {
        setMessage(data.error || 'Failed to send friend request. Please try again.');
        setMessageType('error');
      }
    } catch (error) {
      setMessage('An error occurred. Please try again.');
      setMessageType('error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendBro = async (userId: string, username: string) => {
    setIsLoading(true);
    setMessage('');

    try {
      const response = await fetch('/api/send-bro', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          toUserId: userId,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage(`Bro sent to ${username}! 🎉`);
        setMessageType('success');
      } else {
        setMessage(data.error || 'Failed to send Bro. Please try again.');
        setMessageType('error');
      }
    } catch (error) {
      setMessage('An error occurred. Please try again.');
      setMessageType('error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveFriend = async (userId: string, username: string) => {
    if (!confirm(`Are you sure you want to remove ${username} as a friend?`)) {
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
        // Refresh outgoing requests to update button states
        fetchAllFriendRequests();
      } else {
        setMessage(data.error || 'Failed to remove friend. Please try again.');
        setMessageType('error');
      }
    } catch (error) {
      setMessage('An error occurred. Please try again.');
      setMessageType('error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Search Form */}
      <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-2xl border border-white/20">
        <form onSubmit={handleSearch} className="space-y-6">
          <div>
            <label htmlFor="search" className="block text-lg font-semibold text-gray-900 mb-3">
              Search by Username or Email
            </label>
            <div className="flex gap-4">
              <input
                type="text"
                id="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Enter username or email..."
                className="flex-1 px-6 py-3 border-2 border-gray-200 rounded-2xl focus:border-blue-500 focus:outline-none transition-colors text-lg"
                required
              />
              <button
                type="submit"
                disabled={isSearching || !searchTerm.trim()}
                className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-2xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                {isSearching ? 'Searching...' : 'Search'}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Message Display */}
      {message && (
        <div className={`p-4 rounded-2xl text-center ${
          messageType === 'success' 
            ? 'bg-green-50 border border-green-200 text-green-800' 
            : 'bg-red-50 border border-red-200 text-red-800'
        }`}>
          {message}
        </div>
      )}

      {/* Search Results */}
      {searchResults.length > 0 && (
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-2xl border border-white/20">
          <h2 className="text-2xl font-semibold text-gray-900 mb-6 text-center">
            Search Results ({searchResults.length})
          </h2>
          
          <div className="space-y-4">
            {searchResults.map((user) => (
              <div
                key={user.id}
                className="flex items-center justify-between p-6 bg-gray-50 rounded-2xl border border-gray-100"
              >
                <div className="flex items-center space-x-4">
                  <ProfileImage
                    src={user.profileImageUrl}
                    alt={user.username || user.email}
                    size="lg"
                    fallbackText={user.username || user.email}
                    username={user.username}
                    navigateToProfile={true}
                  />
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {user.username || 'No username'}
                    </h3>
                    <p className="text-gray-600 text-sm">{user.email}</p>
                    {user.emailVerified && (
                      <span className="inline-block px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full mt-1">
                        ✓ Verified
                      </span>
                    )}
                  </div>
                </div>
                
                <div className="flex space-x-3">
                  {isAlreadyFriend(user.id) ? (
                    <button
                      onClick={() => handleRemoveFriend(user.id, user.username || user.email)}
                      disabled={isLoading}
                      className="px-4 py-2 bg-red-600 text-white font-medium rounded-xl hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      Remove Friend
                    </button>
                  ) : (
                    <>
                      {isFriendRequestPending(user.id) ? (
                        <span className="px-4 py-2 bg-yellow-500 text-white font-medium rounded-xl text-center">
                          Pending
                        </span>
                      ) : (
                        <>
                          <button
                            onClick={() => handleSendFriendRequest(user.id, user.username || user.email)}
                            disabled={isLoading}
                            className="px-4 py-2 bg-green-600 text-white font-medium rounded-xl hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                          >
                            Add Friend
                          </button>
                          <button
                            onClick={() => handleSendBro(user.id, user.username || user.email)}
                            disabled={isLoading}
                            className="px-6 py-2 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                          >
                            Send Bro
                          </button>
                        </>
                      )}
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* No Results Message */}
      {searchTerm && searchResults.length === 0 && !isSearching && !message && (
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-2xl border border-white/20 text-center">
          <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-gray-400 text-2xl">🔍</span>
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Users Found</h3>
          <p className="text-gray-600">
            Try searching with a different username or email address.
          </p>
        </div>
      )}
    </div>
  );
}

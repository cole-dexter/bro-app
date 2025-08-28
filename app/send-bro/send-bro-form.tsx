'use client';

import { useState, useEffect } from 'react';

interface Friend {
  id: string;
  username: string;
  email: string;
  lastBroSent?: string;
}

interface SendBroFormProps {
  currentUserId: string;
}

export default function SendBroForm({ currentUserId }: SendBroFormProps) {
  const [friends, setFriends] = useState<Friend[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error' | ''>('');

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
    } catch (error) {
      setMessage('An error occurred while loading friends. Please try again.');
      setMessageType('error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendBro = async (friendId: string, friendName: string) => {
    setIsSending(true);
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
        setMessage(`Bro sent to ${friendName}! 🎉`);
        setMessageType('success');
        
        // Update the friend's lastBroSent timestamp
        setFriends(prev => prev.map(friend => 
          friend.id === friendId 
            ? { ...friend, lastBroSent: new Date().toISOString() }
            : friend
        ));
        
        // Clear success message after 3 seconds
        setTimeout(() => {
          setMessage('');
          setMessageType('');
        }, 3000);
      } else {
        setMessage(data.error || 'Failed to send Bro. Please try again.');
        setMessageType('error');
      }
    } catch (error) {
      setMessage('An error occurred. Please try again.');
      setMessageType('error');
    } finally {
      setIsSending(false);
    }
  };

  const formatLastBroSent = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  if (isLoading) {
    return (
      <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-12 shadow-2xl border border-white/20 text-center">
        <div className="w-16 h-16 bg-blue-200 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
          <span className="text-blue-600 text-2xl">⏳</span>
        </div>
        <p className="text-gray-600">Loading your friends...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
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

      {/* Friends List */}
      {friends.length > 0 ? (
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-2xl border border-white/20">
          <h2 className="text-2xl font-semibold text-gray-900 mb-6 text-center">
            Your Friends ({friends.length})
          </h2>
          
          <div className="grid gap-4">
            {friends.map((friend) => (
              <div
                key={friend.id}
                className="flex items-center justify-between p-6 bg-gray-50 rounded-2xl border border-gray-100 hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-blue-600 rounded-full flex items-center justify-center shadow-lg">
                    <span className="text-white text-lg font-bold">
                      {friend.username ? friend.username[0].toUpperCase() : friend.email[0].toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {friend.username || 'No username'}
                    </h3>
                    <p className="text-gray-600 text-sm">{friend.email}</p>
                    {friend.lastBroSent && (
                      <p className="text-xs text-gray-500 mt-1">
                        Last Bro: {formatLastBroSent(friend.lastBroSent)}
                      </p>
                    )}
                  </div>
                </div>
                
                <button
                  onClick={() => handleSendBro(friend.id, friend.username || friend.email)}
                  disabled={isSending}
                  className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-2xl hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                  {isSending ? 'Sending...' : 'Send Bro'}
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-12 shadow-2xl border border-white/20 text-center">
          <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
            <span className="text-white text-3xl">👥</span>
          </div>
          <h3 className="text-2xl font-semibold text-gray-900 mb-4">No Friends Yet</h3>
          <p className="text-gray-600 mb-6">
            You haven&apos;t connected with any friends yet. Start by searching for friends to add!
          </p>
          <a
            href="/search-friends"
            className="inline-block px-8 py-3 bg-blue-600 text-white font-semibold rounded-2xl hover:bg-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl"
          >
            Find Friends
          </a>
        </div>
      )}

      {/* Quick Stats */}
      {friends.length > 0 && (
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-2xl border border-white/20">
          <h3 className="text-xl font-semibold text-gray-900 mb-6 text-center">
            Your Bro Stats
          </h3>
          <div className="grid md:grid-cols-3 gap-6 text-center">
            <div>
              <div className="text-3xl font-bold text-blue-600 mb-2">{friends.length}</div>
              <p className="text-gray-600">Total Friends</p>
            </div>
            <div>
              <div className="text-3xl font-bold text-green-600 mb-2">
                {friends.filter(f => f.lastBroSent).length}
              </div>
              <p className="text-gray-600">Friends You&apos;ve Sent Bro To</p>
            </div>
            <div>
              <div className="text-3xl font-bold text-purple-600 mb-2">
                {friends.filter(f => f.lastBroSent && 
                  new Date(f.lastBroSent) > new Date(Date.now() - 24 * 60 * 60 * 1000)
                ).length}
              </div>
              <p className="text-gray-600">Bro Sent Today</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

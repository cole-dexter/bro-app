'use client';

import { useState, useEffect } from 'react';
import ProfileImage from '../components/profile-image';

interface Friend {
  id: string;
  username: string;
  email: string;
  emailVerified: boolean;
  profileImageUrl?: string;
  friendshipDate?: string;
}

interface SendBroFormProps {
  currentUserId: string;
}

export default function SendBroForm({ currentUserId }: SendBroFormProps) {
  const [friends, setFriends] = useState<Friend[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error' | ''>('');
  const [sendingTo, setSendingTo] = useState<string | null>(null);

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
        setMessage(`Bro sent to ${friendName}! 🎉`);
        setMessageType('success');
      } else {
        setMessage(data.error || 'Failed to send Bro. Please try again.');
        setMessageType('error');
      }
    } catch (error) {
      setMessage('An error occurred. Please try again.');
      setMessageType('error');
    } finally {
      setSendingTo(null);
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
      <div className="text-center py-12">
        <div className="w-16 h-16 bg-blue-200 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
          <span className="text-blue-600 text-2xl">⏳</span>
        </div>
        <p className="text-gray-600">Loading your friends...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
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
        <div className="space-y-4">
          {friends.map((friend) => (
            <div
              key={friend.id}
              className="flex items-center justify-between p-6 bg-white/80 backdrop-blur-sm rounded-2xl border border-white/20 shadow-lg"
            >
              <div className="flex items-center space-x-4">
                <ProfileImage
                  src={friend.profileImageUrl}
                  alt={friend.username || friend.email}
                  size="lg"
                  fallbackText={friend.username || friend.email}
                  username={friend.username}
                  navigateToProfile={true}
                />
                <div>
                  <h3 className="font-semibold text-gray-900">
                    {friend.username || 'No username'}
                  </h3>
                  <p className="text-gray-600 text-sm">{friend.email}</p>
                  {friend.emailVerified && (
                    <span className="inline-block px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full mt-1">
                      ✓ Verified
                    </span>
                  )}
                  <p className="text-xs text-gray-500 mt-1">
                    Last Bro: {formatLastBroSent(friend.friendshipDate || new Date().toISOString())}
                  </p>
                </div>
              </div>
              
              <button
                onClick={() => handleSendBro(friend.id, friend.username || friend.email)}
                disabled={sendingTo === friend.id}
                className="px-8 py-3 bg-gradient-to-r from-green-500 to-blue-600 text-white font-semibold rounded-2xl hover:from-green-600 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                {sendingTo === friend.id ? 'Sending...' : 'Send Bro! 🚀'}
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-gray-400 text-2xl">👥</span>
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Friends Yet</h3>
          <p className="text-gray-600 mb-6">
            You need to add some friends before you can send them Bro messages!
          </p>
          <a
            href="/search-friends"
            className="inline-block px-6 py-3 bg-blue-600 text-white font-semibold rounded-2xl hover:bg-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl"
          >
            Find Friends
          </a>
        </div>
      )}
    </div>
  );
}

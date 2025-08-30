'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import ProfileImage from '../components/profile-image';

interface ActivityItem {
  type: 'friend_request_incoming' | 'friend_request_outgoing' | 'friend_request_accepted' | 'bro_message';
  id: string;
  timestamp: string;
  data: any;
  isCurrentUserSender?: boolean; // For accepted friend requests
}

interface ActivityFeedProps {
  currentUserId: string;
}

export default function ActivityFeed({ currentUserId }: ActivityFeedProps) {
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error' | ''>('');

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
    } catch (error) {
      setMessage('An error occurred while loading activity. Please try again.');
      setMessageType('error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFriendRequest = async (requestId: string, action: 'accept' | 'decline' | 'cancel') => {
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
        setMessage(`Friend request ${action}ed successfully!`);
        setMessageType('success');
        // Refresh activity to show updated status
        setTimeout(() => fetchActivity(), 1000);
      } else {
        setMessage(data.error || `Failed to ${action} friend request. Please try again.`);
        setMessageType('error');
      }
    } catch (error) {
      setMessage('An error occurred. Please try again.');
      setMessageType('error');
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  const renderActivityItem = (item: ActivityItem) => {
    switch (item.type) {
      case 'friend_request_incoming':
        return (
          <div key={item.id} className="flex items-center justify-between p-4 bg-blue-50 rounded-2xl border border-blue-100">
            <div className="flex items-center space-x-3">
              <ProfileImage
                src={item.data.fromUser.profileImageUrl}
                alt={item.data.fromUser.username || item.data.fromUser.email}
                size="md"
                fallbackText={item.data.fromUser.username || item.data.fromUser.email}
                username={item.data.fromUser.username}
                navigateToProfile={true}
              />
              <div>
                <p className="font-medium text-gray-900">
                  <Link 
                    href={`/profile/${item.data.fromUser.username}`}
                    className="font-semibold text-blue-600 hover:text-blue-800 hover:underline transition-colors"
                  >
                    {item.data.fromUser.username || item.data.fromUser.email}
                  </Link> sent you a friend request
                </p>
                <p className="text-sm text-gray-500">{formatTimestamp(item.timestamp)}</p>
              </div>
            </div>
            <div className="flex space-x-2">
              <button onClick={() => handleFriendRequest(item.id, 'accept')} className="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-xl hover:bg-green-700 transition-colors">Accept</button>
              <button onClick={() => handleFriendRequest(item.id, 'decline')} className="px-4 py-2 bg-gray-600 text-white text-sm font-medium rounded-xl hover:bg-gray-700 transition-colors">Decline</button>
            </div>
          </div>
        );

      case 'friend_request_outgoing':
        return (
          <div key={item.id} className="flex items-center justify-between p-4 bg-purple-50 rounded-2xl border border-purple-100">
            <div className="flex items-center space-x-3">
              <ProfileImage
                src={item.data.toUser.profileImageUrl}
                alt={item.data.toUser.username || item.data.toUser.email}
                size="md"
                fallbackText={item.data.toUser.username || item.data.toUser.email}
                username={item.data.toUser.username}
                navigateToProfile={true}
              />
              <div>
                <p className="font-medium text-gray-900">
                  You sent a friend request to{' '}
                  <Link 
                    href={`/profile/${item.data.toUser.username}`}
                    className="font-semibold text-purple-600 hover:text-purple-800 hover:underline transition-colors"
                  >
                    {item.data.toUser.username || item.data.toUser.email}
                  </Link>
                </p>
                <p className="text-sm text-gray-500">{formatTimestamp(item.timestamp)}</p>
              </div>
            </div>
            <div className="flex space-x-2">
              <button onClick={() => handleFriendRequest(item.id, 'cancel')} className="px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-xl hover:bg-red-700 transition-colors">Cancel</button>
            </div>
          </div>
        );

      case 'friend_request_accepted':
        return (
          <div key={item.id} className="flex items-center justify-between p-4 bg-green-50 rounded-2xl border border-green-100">
            <div className="flex items-center space-x-3">
              <ProfileImage
                src={item.isCurrentUserSender ? item.data.toUser.profileImageUrl : item.data.fromUser.profileImageUrl}
                alt={item.isCurrentUserSender ? item.data.toUser.username || item.data.toUser.email : item.data.fromUser.username || item.data.fromUser.email}
                size="md"
                fallbackText={item.isCurrentUserSender ? item.data.toUser.username || item.data.toUser.email : item.data.fromUser.username || item.data.fromUser.email}
                username={item.isCurrentUserSender ? item.data.toUser.username : item.data.fromUser.username}
                navigateToProfile={true}
              />
              <div>
                <p className="font-medium text-gray-900">
                  {item.isCurrentUserSender ? (
                    <>
                      You and{' '}
                      <Link 
                        href={`/profile/${item.data.toUser.username}`}
                        className="font-semibold text-green-600 hover:text-green-800 hover:underline transition-colors"
                      >
                        {item.data.toUser.username || item.data.toUser.email}
                      </Link> are now friends
                    </>
                  ) : (
                    <>
                      <Link 
                        href={`/profile/${item.data.fromUser.username}`}
                        className="font-semibold text-green-600 hover:text-green-800 hover:underline transition-colors"
                      >
                        {item.data.fromUser.username || item.data.fromUser.email}
                      </Link> accepted your friend request
                    </>
                  )}
                </p>
                <p className="text-sm text-gray-500">{formatTimestamp(item.timestamp)}</p>
              </div>
            </div>
            <div className="text-2xl">👊</div>
          </div>
        );

      case 'bro_message':
        return (
          <div key={item.id} className="flex items-center justify-between p-4 bg-green-50 rounded-2xl border border-green-100">
            <div className="flex items-center space-x-3">
              <ProfileImage
                src={item.data.fromUser.profileImageUrl}
                alt={item.data.fromUser.username || item.data.fromUser.email}
                size="md"
                fallbackText={item.data.fromUser.username || item.data.fromUser.email}
                username={item.data.fromUser.username}
                navigateToProfile={true}
              />
              <div>
                <p className="font-medium text-gray-900">
                  <Link 
                    href={`/profile/${item.data.fromUser.username}`}
                    className="font-semibold text-green-600 hover:text-green-800 hover:underline transition-colors"
                  >
                    {item.data.fromUser.username || item.data.fromUser.email}
                  </Link> sent you a &quot;Bro&quot; message
                </p>
                <p className="text-sm text-gray-500">{formatTimestamp(item.timestamp)}</p>
              </div>
            </div>
            <div className="text-2xl">👊</div>
          </div>
        );

      default:
        return null;
    }
  };

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 bg-blue-200 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
          <span className="text-blue-600 text-2xl">⏳</span>
        </div>
        <p className="text-gray-600">Loading your activity...</p>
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

      {/* Activity List */}
      {activity.length > 0 ? (
        <div className="space-y-4">
          {activity.map(renderActivityItem)}
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-gray-400 text-2xl">📱</span>
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Activity Yet</h3>
          <p className="text-gray-600">
            Start connecting with friends to see your Bro interactions and friend requests!
          </p>
        </div>
      )}
    </div>
  );
}

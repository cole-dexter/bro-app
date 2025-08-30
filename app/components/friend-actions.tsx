'use client';

import { useState, useEffect } from 'react';
import ProfileImage from './profile-image';

interface FriendActionsProps {
  targetUserId: string;
  targetUsername: string;
  currentUserId: string;
}

interface FriendRequest {
  id: number;
  fromUserId: number;
  toUserId: number;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: string;
  updatedAt: string;
}

interface Friend {
  id: number;
  username: string;
  email: string;
  emailVerified: boolean;
  bio: string | null;
  displayName: string | null;
  profileImageUrl: string | null;
  friendshipDate: string;
}

export default function FriendActions({ targetUserId, targetUsername, currentUserId }: FriendActionsProps) {
  const [friendStatus, setFriendStatus] = useState<'none' | 'pending' | 'friends' | 'loading'>('loading');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error' | ''>('');

  useEffect(() => {
    checkFriendStatus();
  }, [targetUserId, currentUserId]);

  const checkFriendStatus = async () => {
    try {
      // Simple direct check - get all friend requests for this user
      const response = await fetch('/api/friend-requests?checkStatus=true');
      if (response.ok) {
        const data = await response.json();
        
        console.log('=== DEBUGGING FRIENDSHIP STATUS ===');
        console.log('Current user ID:', currentUserId, 'Type:', typeof currentUserId);
        console.log('Target user ID:', targetUserId, 'Type:', typeof targetUserId);
        console.log('Friend requests data:', data);
        
        // Check if we're already friends (accepted request in either direction)
        // For incoming: fromUserId is the other user, toUserId is current user
        // For outgoing: fromUserId is current user, toUserId is the other user
        
        // Check outgoing requests
        const outgoingMatch = data.friendRequests.outgoing.find((req: any) => {
          const matches = Number(req.toUserId) === Number(targetUserId) && req.status === 'accepted';
          console.log('Outgoing check:', req.toUserId, '===', targetUserId, '&&', req.status, '===', 'accepted', '=', matches);
          console.log('req.toUserId type:', typeof req.toUserId, 'value:', req.toUserId);
          console.log('targetUserId type:', typeof targetUserId, 'value:', targetUserId);
          console.log('req.status type:', typeof req.status, 'value:', req.status);
          console.log('Number comparison:', Number(req.toUserId), '===', Number(targetUserId), '=', Number(req.toUserId) === Number(targetUserId));
          console.log('Status comparison:', req.status, '===', 'accepted', '=', req.status === 'accepted');
          return matches;
        });
        
        // Check incoming requests
        const incomingMatch = data.friendRequests.incoming.find((req: any) => {
          const matches = Number(req.fromUserId) === Number(targetUserId) && req.status === 'accepted';
          console.log('Incoming check:', req.fromUserId, '===', targetUserId, '&&', req.status, '===', 'accepted', '=', matches);
          console.log('req.fromUserId type:', typeof req.fromUserId, 'value:', req.fromUserId);
          console.log('targetUserId type:', typeof targetUserId, 'value:', targetUserId);
          console.log('req.status type:', typeof req.status, 'value:', req.status);
          console.log('Number comparison:', Number(req.fromUserId), '===', Number(targetUserId), '=', Number(req.fromUserId) === Number(targetUserId));
          console.log('Status comparison:', req.status, '===', 'accepted', '=', req.status === 'accepted');
          return matches;
        });
        
        const isFriend = !!outgoingMatch || !!incomingMatch;
        
        console.log('Outgoing match found:', !!outgoingMatch);
        console.log('Incoming match found:', !!incomingMatch);
        console.log('Final isFriend result:', isFriend);
        console.log('=== END DEBUGGING ===');
        
        if (isFriend) {
          setFriendStatus('friends');
          return;
        }
        
        // Check if there's a pending request (either direction)
        const hasPending = data.friendRequests.outgoing.some((req: any) => 
          Number(req.toUserId) === Number(targetUserId) && req.status === 'pending'
        ) || data.friendRequests.incoming.some((req: any) => 
          Number(req.fromUserId) === Number(targetUserId) && req.status === 'pending'
        );
        
        console.log('Has pending check result:', hasPending);
        
        if (hasPending) {
          setFriendStatus('pending');
          return;
        }
        
        setFriendStatus('none');
      }
    } catch (error) {
      console.error('Error checking friend status:', error);
      setFriendStatus('none');
    }
  };

  const handleAddFriend = async () => {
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
          toUserId: targetUserId,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage(`Friend request sent to ${targetUsername}!`);
        setMessageType('success');
        setFriendStatus('pending');
        setTimeout(() => setMessage(''), 3000);
      } else {
        setMessage(data.error || 'Failed to send friend request. Please try again.');
        setMessageType('error');
        setTimeout(() => setMessage(''), 5000);
      }
    } catch (error) {
      setMessage('An error occurred. Please try again.');
      setMessageType('error');
      setTimeout(() => setMessage(''), 5000);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveFriend = async () => {
    if (!confirm(`Are you sure you want to remove ${targetUsername} as a friend?`)) {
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
          toUserId: targetUserId,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage(`${targetUsername} removed as a friend.`);
        setMessageType('success');
        setFriendStatus('none');
        setTimeout(() => setMessage(''), 3000);
      } else {
        setMessage(data.error || 'Failed to remove friend. Please try again.');
        setMessageType('error');
        setTimeout(() => setMessage(''), 5000);
      }
    } catch (error) {
      setMessage('An error occurred. Please try again.');
      setMessageType('error');
      setTimeout(() => setMessage(''), 5000);
    } finally {
      setIsLoading(false);
    }
  };

  const renderButton = () => {
    switch (friendStatus) {
      case 'friends':
        return (
          <button
            onClick={handleRemoveFriend}
            disabled={isLoading}
            className="px-6 py-3 bg-red-600 text-white font-medium rounded-2xl hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-lg"
          >
            {isLoading ? 'Removing...' : 'Remove Friend'}
          </button>
        );
      
      case 'pending':
        return (
          <span className="px-6 py-3 bg-yellow-500 text-white font-medium rounded-2xl text-center shadow-lg">
            Friend Request Pending
          </span>
        );
      
      case 'none':
        return (
          <button
            onClick={handleAddFriend}
            disabled={isLoading}
            className="px-6 py-3 bg-green-600 text-white font-medium rounded-2xl hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-lg"
          >
            {isLoading ? 'Sending...' : 'Add Friend'}
          </button>
        );
      
      default:
        return (
          <div className="px-6 py-3 bg-gray-300 text-gray-600 font-medium rounded-2xl text-center">
            Loading...
          </div>
        );
    }
  };

  return (
    <div className="space-y-4">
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

      {/* Friend Action Button */}
      <div className="flex justify-center">
        {renderButton()}
      </div>
    </div>
  );
}

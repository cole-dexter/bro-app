'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import SignOutButton from '../protected/signout-button';
import ActivityFeed from './activity-feed';
import ProfileImage from '../components/profile-image';

interface UserInfo {
  id: string;
  username: string;
  email: string;
  emailVerified: boolean;
  bio: string;
  displayName: string;
  profileImageUrl: string;
}

export default function ProtectedPage() {
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  const fetchUserInfo = useCallback(async () => {
    try {
      // Get user info from cookies
      const response = await fetch('/api/profile');
      if (response.ok) {
        const data = await response.json();
        setUserInfo(data.profile);
      } else {
        // If profile fetch fails, redirect to login
        router.push('/login');
        return;
      }
    } catch (error) {
      console.error('Error fetching user info:', error);
      router.push('/login');
      return;
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchUserInfo();
  }, [fetchUserInfo]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-blue-200 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
            <span className="text-blue-600 text-2xl">⏳</span>
          </div>
          <p className="text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (!userInfo) {
    router.push('/login');
    return null;
  }

  // Add cache-busting to ensure fresh profile images
  const timestamp = Date.now();
  const cacheBustedProfileImage = userInfo.profileImageUrl 
    ? (userInfo.profileImageUrl.includes('data:') 
        ? userInfo.profileImageUrl 
        : `${userInfo.profileImageUrl}?t=${timestamp}`)
    : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Navigation */}
      <nav className="px-6 py-4 flex justify-between items-center bg-white/80 backdrop-blur-sm border-b border-white/20">
        <div className="flex items-center space-x-4">
          <Link href="/" className="flex items-center">
            <Image
              src="/logo/logo_black_small.png"
              alt="Bro Logo"
              width={100}
              height={35}
              className="h-8 w-auto"
              priority
            />
          </Link>
          <span className="text-gray-400">|</span>
          <span className="text-gray-600">Dashboard</span>
        </div>
        <div className="flex items-center space-x-4">
          <Link href="/profile">
            <ProfileImage
              src={cacheBustedProfileImage}
              alt={userInfo.username || userInfo.email}
              size="sm"
              clickable={true}
              fallbackText={userInfo.username || userInfo.email}
            />
          </Link>
          <span className="text-sm text-gray-600">
            Welcome, <span className="font-semibold text-gray-900">{userInfo.username || userInfo.email}</span>
          </span>
          <SignOutButton />
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Welcome to Bro!</h1>
          <p className="text-xl text-gray-600">Ready to connect with your friends?</p>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-2xl border border-white/20 text-center">
            <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
              <span className="text-white text-3xl">👥</span>
            </div>
            <h3 className="text-2xl font-semibold text-gray-900 mb-4">Find Friends</h3>
            <p className="text-gray-600 mb-6">Search for friends by username or email to start connecting.</p>
            <Link 
              href="/search-friends"
              className="inline-block px-8 py-3 bg-blue-600 text-white font-semibold rounded-2xl hover:bg-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              Search Friends
            </Link>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-2xl border border-white/20 text-center">
            <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
              <span className="text-white text-3xl">💬</span>
            </div>
            <h3 className="text-2xl font-semibold text-gray-900 mb-4">Send Bro</h3>
            <p className="text-gray-600 mb-6">Tap to instantly send &quot;Bro&quot; to your connected friends.</p>
            <Link 
              href="/send-bro"
              className="inline-block px-8 py-3 bg-green-600 text-white font-semibold rounded-2xl hover:bg-green-700 transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              Send Bro
            </Link>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-2xl border border-white/20">
          <h3 className="text-2xl font-semibold text-gray-900 mb-6">Recent Activity</h3>
          <ActivityFeed currentUserId={userInfo.id} />
        </div>

        {/* User Info */}
        <div className="mt-8 text-center">
          <div className="inline-flex items-center space-x-2 text-sm text-gray-500">
            <span>Logged in as:</span>
            <span className="font-semibold text-gray-700">{userInfo.username || userInfo.email}</span>
            {userInfo.username && (
              <>
                <span>•</span>
                <span>Email: {userInfo.email}</span>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

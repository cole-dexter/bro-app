'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import ActivityFeed from './activity-feed';
import AppNav from '../components/app-nav';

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
      const response = await fetch('/api/profile');
      if (response.ok) {
        const data = await response.json();
        setUserInfo(data.profile);
      } else {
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
      <div className="app-shell flex items-center justify-center">
        <p className="text-[var(--ink-soft)]">Loading your home...</p>
      </div>
    );
  }

  if (!userInfo) {
    router.push('/login');
    return null;
  }

  const cacheBustedProfileImage = userInfo.profileImageUrl
    ? userInfo.profileImageUrl.includes('data:')
      ? userInfo.profileImageUrl
      : `${userInfo.profileImageUrl}?t=${Date.now()}`
    : null;

  return (
    <div className="app-shell">
      <AppNav
        username={userInfo.username}
        email={userInfo.email}
        profileImageUrl={cacheBustedProfileImage}
      />

      <div className="mx-auto max-w-5xl px-5 py-10">
        <section className="mb-10 fade-up">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-[var(--accent-strong)]">
            Home
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-[var(--ink)] sm:text-4xl">
            Hey {userInfo.displayName || userInfo.username || 'friend'}
          </h1>
          <p className="mt-2 max-w-xl text-[var(--ink-soft)]">
            Send a Bro, check requests, stay loosely in touch.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/send-bro" className="btn-accent px-8 py-3.5 text-base">
              Send a Bro
            </Link>
            <Link href="/search-friends" className="btn-primary px-6 py-3.5 text-base">
              Find friends
            </Link>
          </div>
        </section>

        <section className="surface rounded-[1.5rem] p-6 sm:p-8 fade-up-delay">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-[var(--ink)]">Activity</h2>
              <p className="text-sm text-[var(--ink-soft)]">Bros and friend requests in one place.</p>
            </div>
          </div>
          <ActivityFeed currentUserId={userInfo.id} />
        </section>
      </div>
    </div>
  );
}

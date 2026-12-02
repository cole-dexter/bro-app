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
      <div className="app-shell">
        <div className="h-14 border-b border-[var(--mist)] bg-[var(--paper)]/90" />
        <div className="mx-auto w-full max-w-4xl px-5 py-10">
          <div className="skeleton mb-3 h-4 w-20" />
          <div className="skeleton mb-6 h-10 w-64" />
          <div className="surface rounded-[1.5rem] p-6 sm:p-8 space-y-3">
            <div className="skeleton h-16 w-full" />
            <div className="skeleton h-16 w-full" />
            <div className="skeleton h-16 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!userInfo) {
    router.push('/login');
    return null;
  }

  const displayLabel = userInfo.displayName || userInfo.username || 'friend';

  return (
    <div className="app-shell">
      <AppNav
        username={userInfo.username}
        email={userInfo.email}
        profileImageUrl={userInfo.profileImageUrl || null}
      />

      <main className="mx-auto w-full max-w-4xl flex-1 px-5 py-10">
        <section className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between fade-up">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent-strong)]">
              Home
            </p>
            <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl">
              Hey, {displayLabel}
            </h1>
            <p className="mt-1.5 text-sm text-[var(--ink-soft)] sm:text-base">
              Tap to Bro back, accept requests, and stay effortlessly in touch.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link href="/send-bro" className="btn-accent px-6 py-3 text-sm sm:text-base">
              Send a Bro
            </Link>
            <Link href="/search-friends" className="btn-secondary px-5 py-3 text-sm sm:text-base">
              Find friends
            </Link>
          </div>
        </section>

        <section className="surface rounded-[1.5rem] p-5 sm:p-7 fade-up-delay">
          <ActivityFeed currentUserId={userInfo.id} />
        </section>
      </main>
    </div>
  );
}

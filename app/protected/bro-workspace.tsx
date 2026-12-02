'use client';

import { useState, useEffect, useCallback } from 'react';
import AppNav, { type WorkspaceTab } from '../components/app-nav';
import ActivityFeed from './activity-feed';
import SendBroForm from '../send-bro/send-bro-form';
import SearchFriendsForm from '../search-friends/search-friends-form';
import ProfileForm from '../profile/profile-form';

interface WorkspaceUser {
  id: string;
  username: string;
  displayName: string;
  email: string;
  profileImageUrl: string | null;
}

interface BroWorkspaceProps {
  user: WorkspaceUser;
  initialTab: WorkspaceTab;
}

const VALID_TABS: WorkspaceTab[] = ['home', 'send-bro', 'bro-book', 'profile'];

function parseTabFromUrl(): WorkspaceTab {
  if (typeof window === 'undefined') return 'home';
  const param = new URLSearchParams(window.location.search).get('tab');
  return VALID_TABS.includes(param as WorkspaceTab) ? (param as WorkspaceTab) : 'home';
}

export default function BroWorkspace({ user, initialTab }: BroWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>(initialTab);

  const selectTab = useCallback((tab: WorkspaceTab) => {
    setActiveTab(tab);
    if (typeof window !== 'undefined') {
      const url = tab === 'home' ? '/protected' : `/protected?tab=${tab}`;
      if (window.location.pathname + window.location.search !== url) {
        window.history.pushState({ tab }, '', url);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setActiveTab(parseTabFromUrl());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const displayLabel = user.displayName || user.username || 'friend';

  const headerCopy: Record<
    WorkspaceTab,
    { eyebrow: string; title: string; subtitle: string; maxWidth: string }
  > = {
    home: {
      eyebrow: 'Home',
      title: `Hey, ${displayLabel}`,
      subtitle: 'Tap to Bro back, accept requests, and stay effortlessly in touch.',
      maxWidth: 'max-w-4xl',
    },
    'send-bro': {
      eyebrow: 'Send Bro',
      title: "Tap a friend. That's it.",
      subtitle: 'One button. Instant connection. No message required.',
      maxWidth: 'max-w-3xl',
    },
    'bro-book': {
      eyebrow: 'Bro Book',
      title: 'Find your next Bro',
      subtitle: 'Browse everyone on Bro, filter by name or handle, and connect in one tap.',
      maxWidth: 'max-w-4xl',
    },
    profile: {
      eyebrow: 'Profile',
      title: 'Your profile',
      subtitle: 'Update how friends see you on Bro.',
      maxWidth: 'max-w-2xl',
    },
  };

  const current = headerCopy[activeTab];

  return (
    <div className="app-shell">
      <AppNav
        username={user.username}
        email={user.email}
        profileImageUrl={user.profileImageUrl}
        activeTab={activeTab}
        onSelectTab={selectTab}
      />

      <main
        className={`mx-auto w-full flex-1 px-4 pb-24 pt-7 transition-all sm:px-6 sm:pb-12 sm:pt-10 ${current.maxWidth}`}
      >
        {/* Dynamic section header */}
        <section
          key={`header-${activeTab}`}
          className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between fade-up"
        >
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent-strong)]">
              {current.eyebrow}
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl">
              {current.title}
            </h1>
            <p className="mt-1 text-sm text-[var(--ink-soft)] sm:text-base">
              {current.subtitle}
            </p>
          </div>

          {activeTab === 'home' && (
            <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap">
              <button
                type="button"
                onClick={() => selectTab('send-bro')}
                className="btn-accent min-h-[44px] px-5 py-2.5 text-sm sm:px-6 sm:py-3 sm:text-base"
              >
                Send a Bro
              </button>
              <button
                type="button"
                onClick={() => selectTab('bro-book')}
                className="btn-secondary min-h-[44px] px-4 py-2.5 text-sm sm:px-5 sm:py-3 sm:text-base"
              >
                Bro Book
              </button>
            </div>
          )}
        </section>

        {/* Dynamic in-place view */}
        <div key={`panel-${activeTab}`} className="fade-up">
          {activeTab === 'home' && (
            <section className="surface rounded-[1.5rem] p-4 sm:p-7">
              <ActivityFeed
                currentUserId={user.id}
                onSwitchTab={selectTab}
              />
            </section>
          )}

          {activeTab === 'send-bro' && (
            <SendBroForm
              currentUserId={user.id}
              onSwitchTab={selectTab}
            />
          )}

          {activeTab === 'bro-book' && (
            <SearchFriendsForm
              currentUserId={user.id}
              currentUsername={user.username}
            />
          )}

          {activeTab === 'profile' && <ProfileForm currentUserId={user.id} />}
        </div>
      </main>
    </div>
  );
}

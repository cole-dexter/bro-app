'use client';

import { useState, useEffect, useCallback, useRef, lazy, Suspense } from 'react';
import AppNav, { type WorkspaceTab } from '../components/app-nav';
import ProfileImage from '../components/profile-image';
import BroBurst from '../components/bro-burst';
import GlassSurface from '../components/glass-surface';
import ActivityFeed from './activity-feed';
import SendBroForm from '../send-bro/send-bro-form';
import { triggerBroReceivedFx, triggerBroSentFx } from '../lib/bro-fx';

const SearchFriendsForm = lazy(() => import('../search-friends/search-friends-form'));
const ProfileForm = lazy(() => import('../profile/profile-form'));

interface WorkspaceUser {
  id: string;
  username: string;
  displayName: string;
  email: string;
  profileImageUrl: string | null;
}

interface IncomingBroAlert {
  broId: string;
  fromUserId: string;
  username: string;
  displayName: string;
  profileImageUrl: string | null;
}

interface BroWorkspaceProps {
  user: WorkspaceUser;
  initialTab: WorkspaceTab;
  initialActivity?: any[];
  initialFriends?: any[];
}

const VALID_TABS: WorkspaceTab[] = ['home', 'send-bro', 'bro-book', 'profile'];

function parseTabFromUrl(): WorkspaceTab {
  if (typeof window === 'undefined') return 'home';
  const param = new URLSearchParams(window.location.search).get('tab');
  return VALID_TABS.includes(param as WorkspaceTab) ? (param as WorkspaceTab) : 'home';
}

function getLatestBroId(items: any[] | undefined): number {
  if (!items || items.length === 0) return 0;
  let maxId = 0;
  for (const item of items) {
    if (item.type === 'bro_message') {
      const numericId = Number(item.id) || 0;
      if (numericId > maxId) maxId = numericId;
    }
  }
  return maxId;
}

export default function BroWorkspace({
  user,
  initialTab,
  initialActivity,
  initialFriends,
}: BroWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>(initialTab);
  const [liveActivity, setLiveActivity] = useState<any[] | undefined>(initialActivity);
  const [incomingBro, setIncomingBro] = useState<IncomingBroAlert | null>(null);
  const [highlightedBroId, setHighlightedBroId] = useState<string | null>(null);
  const [toastReplied, setToastReplied] = useState(false);
  const lastSeenBroIdRef = useRef<number>(getLatestBroId(initialActivity));

  const [mountedTabs, setMountedTabs] = useState<Record<WorkspaceTab, boolean>>({
    home: true,
    'send-bro': true,
    'bro-book': initialTab === 'bro-book',
    profile: initialTab === 'profile',
  });

  const selectTab = useCallback((tab: WorkspaceTab) => {
    setActiveTab(tab);
    setMountedTabs((prev) => (prev[tab] ? prev : { ...prev, [tab]: true }));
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
      const tab = parseTabFromUrl();
      setActiveTab(tab);
      setMountedTabs((prev) => (prev[tab] ? prev : { ...prev, [tab]: true }));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Lightweight live poll for incoming Bros when the tab is visible
  useEffect(() => {
    let dismissTimer: ReturnType<typeof setTimeout> | null = null;

    const pollForNewBros = async () => {
      if (typeof document !== 'undefined' && document.visibilityState !== 'visible') {
        return;
      }

      try {
        const res = await fetch('/api/activity');
        if (!res.ok) return;
        const data = await res.json();
        const items: any[] = data.activity || [];
        const newestBro = items.find((item) => item.type === 'bro_message');

        if (newestBro) {
          const newestId = Number(newestBro.id) || 0;
          if (newestId > lastSeenBroIdRef.current) {
            lastSeenBroIdRef.current = newestId;
            setLiveActivity(items);
            setHighlightedBroId(String(newestBro.id));
            setToastReplied(false);
            setIncomingBro({
              broId: String(newestBro.id),
              fromUserId: String(newestBro.data.fromUser.id),
              username: newestBro.data.fromUser.username || newestBro.data.fromUser.email,
              displayName:
                newestBro.data.fromUser.displayName ||
                newestBro.data.fromUser.username ||
                'A friend',
              profileImageUrl: newestBro.data.fromUser.profileImageUrl || null,
            });
            triggerBroReceivedFx();

            if (dismissTimer) clearTimeout(dismissTimer);
            dismissTimer = setTimeout(() => {
              setIncomingBro((curr) =>
                curr?.broId === String(newestBro.id) ? null : curr
              );
            }, 6500);
          }
        }
      } catch {
        // silent background poll
      }
    };

    const interval = setInterval(pollForNewBros, 12000);
    return () => {
      clearInterval(interval);
      if (dismissTimer) clearTimeout(dismissTimer);
    };
  }, []);

  const handleToastBroBack = async () => {
    if (!incomingBro) return;
    triggerBroSentFx();
    setToastReplied(true);

    const targetId = incomingBro.fromUserId;
    try {
      await fetch('/api/send-bro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ toUserId: targetId }),
      });
    } catch {
      // ignore
    }

    setTimeout(() => {
      setIncomingBro(null);
      setToastReplied(false);
    }, 900);
  };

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

      {/* Live Incoming Bro Liquid Glass Toast */}
      {incomingBro && (
        <div
          role="status"
          aria-live="polite"
          className="bro-incoming fixed left-4 right-4 top-20 z-50 mx-auto max-w-md sm:left-auto sm:right-6 sm:top-24"
        >
          <GlassSurface
            variant="toast"
            contentClassName="flex items-center justify-between gap-3 p-3.5"
          >
            <div className="flex min-w-0 items-center gap-3">
              <ProfileImage
                src={incomingBro.profileImageUrl}
                alt={incomingBro.username}
                size="md"
                fallbackText={incomingBro.displayName}
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-[var(--ink)]">
                  @{incomingBro.username} bro&apos;d you!
                </p>
                <p className="text-xs text-[var(--ink-soft)]">Just now</p>
              </div>
            </div>

            <div className="relative flex shrink-0 items-center gap-1.5">
              <BroBurst active={toastReplied} />
              <button
                type="button"
                onClick={handleToastBroBack}
                className="btn-accent rounded-xl px-3.5 py-2 text-xs font-bold"
              >
                {toastReplied ? 'Sent!' : 'Bro back'}
              </button>
              <button
                type="button"
                onClick={() => setIncomingBro(null)}
                aria-label="Dismiss notification"
                className="btn-ghost px-2 py-1.5 text-xs"
              >
                ✕
              </button>
            </div>
          </GlassSurface>
        </div>
      )}

      <main
        className={`mx-auto w-full flex-1 px-4 pb-28 pt-7 transition-all sm:px-6 sm:pb-12 sm:pt-10 ${current.maxWidth}`}
      >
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

        {/* Keep visited tabs mounted for 0ms instant switching */}
        <div className={activeTab === 'home' ? 'block fade-up' : 'hidden'}>
          <GlassSurface variant="panel" contentClassName="p-4 sm:p-7">
            <ActivityFeed
              currentUserId={user.id}
              initialActivity={liveActivity}
              highlightedBroId={highlightedBroId}
              onSwitchTab={selectTab}
            />
          </GlassSurface>
        </div>

        {mountedTabs['send-bro'] && (
          <div className={activeTab === 'send-bro' ? 'block fade-up' : 'hidden'}>
            <SendBroForm
              currentUserId={user.id}
              initialFriends={initialFriends}
              onSwitchTab={selectTab}
            />
          </div>
        )}

        {mountedTabs['bro-book'] && (
          <div className={activeTab === 'bro-book' ? 'block fade-up' : 'hidden'}>
            <Suspense
              fallback={
                <div className="space-y-3">
                  <div className="skeleton h-14 w-full rounded-2xl" />
                  <div className="skeleton h-20 w-full rounded-2xl" />
                  <div className="skeleton h-20 w-full rounded-2xl" />
                </div>
              }
            >
              <SearchFriendsForm
                currentUserId={user.id}
                currentUsername={user.username}
              />
            </Suspense>
          </div>
        )}

        {mountedTabs.profile && (
          <div className={activeTab === 'profile' ? 'block fade-up' : 'hidden'}>
            <Suspense
              fallback={
                <div className="space-y-5">
                  <div className="skeleton h-32 w-full rounded-[1.5rem]" />
                  <div className="skeleton h-64 w-full rounded-[1.5rem]" />
                </div>
              }
            >
              <ProfileForm currentUserId={user.id} />
            </Suspense>
          </div>
        )}
      </main>
    </div>
  );
}

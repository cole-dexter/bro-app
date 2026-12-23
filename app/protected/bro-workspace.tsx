'use client';

import { useState, useEffect, useCallback, useRef, lazy, Suspense } from 'react';
import PushToggle from '../components/push-toggle';
import AppNav, { type WorkspaceTab } from '../components/app-nav';
import ProfileImage from '../components/profile-image';
import BroButton from '../components/bro-button';
import GlassSurface from '../components/glass-surface';
import ActivityFeed, { type ActivityItem } from './activity-feed';
import SendBroForm, { type Friend } from '../send-bro/send-bro-form';
import { triggerBroReceivedFx } from '../lib/bro-fx';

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
  publicKey?: string;
  user: WorkspaceUser;
  initialTab: WorkspaceTab;
  initialActivity: ActivityItem[];
  initialFriends: Friend[];
}

const VALID_TABS: WorkspaceTab[] = ['home', 'send-bro', 'bro-book', 'profile'];

function parseTabFromUrl(): WorkspaceTab {
  if (typeof window === 'undefined') return 'home';
  const param = new URLSearchParams(window.location.search).get('tab');
  return VALID_TABS.includes(param as WorkspaceTab) ? (param as WorkspaceTab) : 'home';
}

function getLatestBroId(items: ActivityItem[] | undefined): number {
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
  publicKey,
  initialTab,
  initialActivity,
  initialFriends,
}: BroWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>(initialTab);
  const [liveActivity, setLiveActivity] = useState(initialActivity);
  const [incomingBro, setIncomingBro] = useState<IncomingBroAlert | null>(null);
  const [highlightedBroId, setHighlightedBroId] = useState<string | null>(null);
  const [friends, setFriends] = useState(initialFriends);
  const [repliedId, setRepliedId] = useState<string | null>(null);
  const [syncError, setSyncError] = useState(false);
  const scrollArea = useRef<HTMLElement>(null);
  const requestId = useRef(0);
  const lastActivity = useRef(initialActivity);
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
      scrollArea.current?.scrollTo({ top: 0, behavior: 'instant' });
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const tab = parseTabFromUrl();
      scrollArea.current?.scrollTo({ top: 0, behavior: 'instant' });
      window.scrollTo({ top: 0, behavior: 'instant' });
      setActiveTab(tab);
      setMountedTabs((prev) => (prev[tab] ? prev : { ...prev, [tab]: true }));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const refresh = useCallback(async (force = true) => {
    const request = ++requestId.current;
    try {
      const response = await fetch('/api/activity', { cache: 'no-store' });
      if (!response.ok) throw new Error();
      const { activity } = await response.json<{ activity: ActivityItem[] }>();
      if (request !== requestId.current) return;
      if (force || JSON.stringify(activity) !== JSON.stringify(lastActivity.current)) {
        const result = await fetch('/api/friends', { cache: 'no-store' });
        if (!result.ok) throw new Error();
        const data = await result.json<{ friends: Friend[] }>();
        if (request !== requestId.current) return;
        setFriends(data.friends);
        setLiveActivity(activity);
        lastActivity.current = activity;
        const newest = activity.find(item => item.type === 'bro_message');
        if (newest && Number(newest.id) > lastSeenBroIdRef.current) {
          lastSeenBroIdRef.current = Number(newest.id);
          setHighlightedBroId(String(newest.id));
          const sender = newest.data.fromUser;
          setIncomingBro({
            broId: String(newest.id),
            fromUserId: String(sender.id),
            username: sender.username,
            displayName: sender.displayName || sender.username,
            profileImageUrl: sender.profileImageUrl,
          });
          triggerBroReceivedFx();
        }
      }
      setSyncError(false);
    } catch {
      if (request === requestId.current) setSyncError(true);
    }
  }, []);

  useEffect(() => {
    const poll = () => { if (!document.hidden) refresh(false); };
    const resume = () => { if (!document.hidden) refresh(); };
    const interval = setInterval(poll, 12000);
    document.addEventListener('visibilitychange', resume);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', resume);
    };
  }, [refresh]);

  useEffect(() => {
    if (!incomingBro) return;
    const timer = setTimeout(() => setIncomingBro(null), repliedId === incomingBro.broId ? 1200 : 9000);
    return () => clearTimeout(timer);
  }, [incomingBro, repliedId]);

  const revision = liveActivity.filter(item => item.type !== 'bro_message')
    .map(item => item.type + item.id).join(',');

  const displayLabel = user.displayName || user.username || 'friend';

  const headerCopy: Record<
    WorkspaceTab,
    { eyebrow: string; title: string; subtitle: string; maxWidth: string }
  > = {
    home: {
      eyebrow: '',
      title: `Hey, ${displayLabel}`,
      subtitle: '',
      maxWidth: 'max-w-2xl',
    },
    'send-bro': {
      eyebrow: '',
      title: 'Your Bros',
      subtitle: '',
      maxWidth: 'max-w-3xl',
    },
    'bro-book': {
      eyebrow: 'Friends',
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
    <div className="app-shell workspace-shell">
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
          key={incomingBro.broId}
          role="status"
          aria-live="polite"
          className="bro-incoming z-30 mx-auto mt-3 w-full max-w-md shrink-0 px-3"
        >
          <GlassSurface
            variant="toast"
            contentClassName="incoming-surface flex items-center justify-between gap-2 p-2.5 sm:p-3.5"
          >
            <div className="flex min-w-0 items-center gap-3">
              <ProfileImage
                className="arrival-avatar"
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
              <BroButton key={incomingBro.broId} id={incomingBro.fromUserId}
                username={incomingBro.username} label="Bro back" onSent={() => {
                  setRepliedId(incomingBro.broId);
                  refresh();
                }} />
              <button
                type="button"
                onClick={() => setIncomingBro(null)}
                aria-label="Dismiss notification"
                className="btn-ghost h-10 w-9 p-0 text-xs"
              >
                ✕
              </button>
            </div>
          </GlassSurface>
        </div>
      )}

      <main ref={scrollArea} className="workspace-content">
        <div className={`mx-auto w-full px-4 pb-6 pt-4 sm:px-6 sm:py-8 ${current.maxWidth}`}>
          <section
            key={`header-${activeTab}`}
            className="mb-3 sm:mb-6 fade-up"
          >
            <div className="min-w-0">
              {activeTab === 'send-bro' && <button className="btn-ghost mb-2 text-sm" onClick={() => selectTab('home')}>← Home</button>}
              {current.eyebrow && <p className="text-xs font-bold uppercase tracking-widest text-[var(--accent-strong)]">{current.eyebrow}</p>}
              <h1 className="break-words text-3xl font-bold tracking-tight sm:text-4xl">{current.title}</h1>
              {current.subtitle && <p className="mt-1 text-sm text-[var(--ink-soft)]">{current.subtitle}</p>}
            </div>
          </section>

          {syncError && <button className="btn-secondary mb-4 text-sm" onClick={() => refresh()}>Couldn’t refresh. Try again</button>}
          {(activeTab === 'home' || activeTab === 'send-bro') && (
            <SendBroForm friends={friends} expanded={activeTab === 'send-bro'}
              username={user.username} onSwitchTab={selectTab} onSent={refresh} />
          )}
          {activeTab === 'home' && (friends.length > 0 || liveActivity.length > 0) && (
            <div className="mt-5">
              <GlassSurface variant="panel" contentClassName="p-3 sm:p-6">
                <ActivityFeed currentUserId={user.id} activity={liveActivity}
                  highlightedBroId={highlightedBroId} onChange={refresh} />
              </GlassSurface>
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
                  onChange={refresh}
                  revision={revision}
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
                {publicKey && <PushToggle publicKey={publicKey} />}
                <ProfileForm currentUserId={user.id} />
              </Suspense>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

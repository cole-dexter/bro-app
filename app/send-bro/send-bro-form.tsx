'use client';

import { useState } from 'react';
import Link from 'next/link';
import ProfileImage from '../components/profile-image';
import BroButton from '../components/bro-button';
import GlassSurface from '../components/glass-surface';
import type { WorkspaceTab } from '../components/app-nav';

export interface Friend {
  id: number;
  username: string;
  displayName?: string | null;
  profileImageUrl?: string | null;
  broCount: number;
}

interface Props {
  friends: Friend[];
  username: string;
  expanded: boolean;
  onSwitchTab: (tab: WorkspaceTab) => void;
  onSent: () => void;
}

export default function SendBroForm({ friends, username, expanded, onSwitchTab, onSent }: Props) {
  const [query, setQuery] = useState('');
  const [shareStatus, setShareStatus] = useState('');
  const [showCounts, setShowCounts] = useState(false);

  async function share() {
    const url = new URL('/profile/' + encodeURIComponent(username), location.origin).href;
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Add me on Bro', url });
      } else {
        await navigator.clipboard.writeText(url);
        setShareStatus('Link copied!');
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) setShareStatus(url);
    }
  }

  if (!friends.length) return (
    <GlassSurface variant="panel" contentClassName="px-5 py-8 text-center sm:py-12">
      <h2 className="text-2xl font-bold">Who gets your first Bro?</h2>
      <p className="mx-auto mt-2 max-w-sm text-sm text-[var(--ink-soft)]">
        Find a friend by name or share your link. Once you’re friends, send a Bro in one tap.
      </p>
      <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
        <button className="btn-accent" onClick={() => onSwitchTab('bro-book')}>Find friends</button>
        <button className="btn-secondary" onClick={share}>Share my Bro link</button>
      </div>
      <p role="status" className="select-all break-all text-sm font-semibold empty:hidden mt-3">{shareStatus}</p>
    </GlassSurface>
  );

  const search = query.trim().replace(/^@/, '').toLowerCase();
  const visible = expanded
    ? friends.filter(friend => [friend.username, friend.displayName].some(name => name?.toLowerCase().includes(search)))
    : friends.slice(0, 4);

  return (
    <GlassSurface variant="panel" contentClassName="px-4 pb-1 pt-3 sm:px-6 sm:pt-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xl font-bold">{expanded ? 'All friends' : 'Your Bros'}</h2>
        {expanded ? (
          <button className="btn-ghost min-h-11 text-xs" aria-pressed={showCounts} onClick={() => setShowCounts(!showCounts)}>
            {showCounts ? 'Hide counts' : 'Show counts'}
          </button>
        ) : (
          <button className="btn-ghost min-h-11 text-sm font-bold" onClick={() => onSwitchTab('send-bro')}>
            See all ({friends.length}) <span aria-hidden>→</span>
          </button>
        )}
      </div>
      {expanded && <input type="search" aria-label="Filter friends" placeholder="Name or @handle"
        className="field-input my-2" value={query} onChange={e => setQuery(e.target.value)} />}
      <ul className="divide-y divide-[var(--mist)]">
        {visible.map(friend => (
          <li key={friend.id} className="flex items-center justify-between gap-3 py-2 sm:py-3.5">
            <Link href={'/profile/' + friend.username} className="flex min-w-0 items-center gap-3">
              <ProfileImage src={friend.profileImageUrl} alt={friend.username} fallbackText={friend.displayName || friend.username} />
              <div className="min-w-0">
                <p className="truncate font-bold">{friend.displayName || friend.username}</p>
                <p className="truncate text-xs text-[var(--ink-soft)]">
                  @{friend.username}{expanded && showCounts && ` · ${friend.broCount} ${friend.broCount === 1 ? 'Bro' : 'Bros'}`}
                </p>
              </div>
            </Link>
            <BroButton id={friend.id} username={friend.username} onSent={onSent} />
          </li>
        ))}
      </ul>
      {!visible.length && <p className="py-5 text-center text-sm">No matching friends.</p>}
    </GlassSurface>
  );
}

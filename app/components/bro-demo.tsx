'use client';

import { useState } from 'react';
import BroBurst from './bro-burst';
import GlassSurface from './glass-surface';
import { triggerBroReceivedFx, triggerBroSentFx } from '../lib/bro-fx';

interface DemoFriend {
  id: string;
  name: string;
  handle: string;
  initials: string;
  color: string;
  lastBro: string;
  broCount: number;
}

const initialFriends: DemoFriend[] = [
  {
    id: 'alex',
    name: 'Alex',
    handle: '@alex',
    initials: 'AL',
    color: 'bg-gradient-to-br from-violet-600 to-indigo-900',
    lastBro: '2m ago',
    broCount: 14,
  },
  {
    id: 'sam',
    name: 'Sam',
    handle: '@sam_k',
    initials: 'SK',
    color: 'bg-gradient-to-br from-teal-600 to-cyan-900',
    lastBro: '1h ago',
    broCount: 8,
  },
  {
    id: 'jordan',
    name: 'Jordan',
    handle: '@jrdn',
    initials: 'JR',
    color: 'bg-gradient-to-br from-rose-600 to-red-900',
    lastBro: 'Yesterday',
    broCount: 23,
  },
];

export default function BroDemo() {
  const [friends, setFriends] = useState<DemoFriend[]>(initialFriends);
  const [justSentId, setJustSentId] = useState<string | null>(null);
  const [replyBanner, setReplyBanner] = useState<string | null>(null);
  const [totalSent, setTotalSent] = useState(0);

  const handleTapBro = (friend: DemoFriend) => {
    triggerBroSentFx();
    setJustSentId(friend.id);
    setTotalSent((c) => c + 1);
    setFriends((prev) =>
      prev.map((f) =>
        f.id === friend.id
          ? { ...f, lastBro: 'Just now', broCount: f.broCount + 1 }
          : f
      )
    );

    setTimeout(() => {
      setJustSentId((curr) => (curr === friend.id ? null : curr));
    }, 650);

    setTimeout(() => {
      triggerBroReceivedFx();
      setReplyBanner(`${friend.handle} bro'd you back`);
    }, 780);
  };

  return (
    <div className="mx-auto mt-7 max-w-lg text-left">
      <GlassSurface variant="panel" contentClassName="p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--ink-soft)]">
              Try it out
            </span>
            {totalSent > 0 && (
              <span className="chip max-[419px]:sr-only bg-[var(--accent-soft)] text-[var(--ink)]">
                {totalSent} {totalSent === 1 ? 'Bro' : 'Bros'} sent
              </span>
            )}
          </div>
          {replyBanner ? (
            <span
              role="status"
              key={replyBanner + totalSent}
              className="bro-incoming text-xs font-semibold text-[var(--accent-strong)]"
            >
              {replyBanner}
            </span>
          ) : (
            <span className="text-xs text-[var(--ink-muted)]">Tap Bro</span>
          )}
        </div>

        <div className="space-y-2.5">
          {friends.map((friend) => {
            const isPopping = justSentId === friend.id;
            return (
              <div
                key={friend.id}
                className={`glass-row flex items-center justify-between gap-3 rounded-2xl px-3 py-3 transition-all sm:px-4 ${
                  isPopping ? 'bro-sent bg-[var(--accent-soft)]/50' : ''
                }`}
              >
              <div className="flex min-w-0 items-center gap-3">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${friend.color}`}
                >
                  {friend.initials}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="truncate font-semibold text-[var(--ink)]">
                      {friend.name}
                    </span>
                    <span className="hidden text-xs text-[var(--ink-muted)] sm:inline">
                      {friend.handle}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--ink-soft)]">
                    <span className="hidden min-[375px]:inline">Last Bro · </span>{friend.lastBro}
                  </p>
                </div>
              </div>

              <div className="relative shrink-0">
                <BroBurst active={isPopping} />
                <button
                  type="button"
                  aria-label={`Send Bro to ${friend.name}`}
                  onClick={() => handleTapBro(friend)}
                  className={`btn-accent bro-action ${isPopping ? 'bro-confirmed' : ''} min-h-[44px] rounded-xl px-5 py-2 text-sm`}
                >
                  {isPopping ? 'Sent!' : 'Bro'}
                </button>
              </div>
              </div>
            );
          })}
        </div>
      </GlassSurface>
    </div>
  );
}

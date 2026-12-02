'use client';

import { useState } from 'react';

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
    color: 'bg-[#111215]',
    lastBro: '2m ago',
    broCount: 14,
  },
  {
    id: 'sam',
    name: 'Sam',
    handle: '@sam_k',
    initials: 'SK',
    color: 'bg-[#3d424d]',
    lastBro: '1h ago',
    broCount: 8,
  },
  {
    id: 'jordan',
    name: 'Jordan',
    handle: '@jrdn',
    initials: 'JR',
    color: 'bg-[#73644c]',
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
    }, 550);

    setTimeout(() => {
      setReplyBanner(`${friend.handle} bro'd you back`);
    }, 750);
  };

  return (
    <div className="surface mx-auto mt-14 max-w-xl rounded-[1.75rem] p-5 text-left sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--ink-soft)]">
            Try it out
          </span>
          {totalSent > 0 && (
            <span className="chip bg-[var(--accent-soft)] text-[var(--ink)]">
              {totalSent} {totalSent === 1 ? 'Bro' : 'Bros'} sent
            </span>
          )}
        </div>
        {replyBanner ? (
          <span className="fade-up text-xs font-semibold text-[var(--accent-strong)]">
            {replyBanner}
          </span>
        ) : (
          <span className="text-xs text-[var(--ink-muted)]">Tap any button</span>
        )}
      </div>

      <div className="space-y-2.5">
        {friends.map((friend) => {
          const isPopping = justSentId === friend.id;
          return (
            <div
              key={friend.id}
              className={`flex items-center justify-between gap-3 rounded-2xl border border-[var(--mist)] bg-[var(--paper)]/70 px-4 py-3 transition-all ${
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
                    Last Bro · {friend.lastBro}
                  </p>
                </div>
              </div>

              <div className="relative shrink-0">
                {isPopping && (
                  <span
                    aria-hidden
                    className="sparkle-pop pointer-events-none absolute -top-5 right-1 text-xs font-bold text-[var(--accent-strong)]"
                  >
                    +1 Bro
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => handleTapBro(friend)}
                  className="btn-accent min-h-[44px] rounded-xl px-5 py-2 text-sm"
                >
                  {isPopping ? 'Sent!' : 'Bro'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

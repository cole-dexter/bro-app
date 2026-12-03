'use client';

import { useEffect, useState } from 'react';
import { isSoundEnabled, setSoundEnabled, triggerBroSentFx } from '../lib/bro-fx';

export default function SoundToggle({ className = '' }: { className?: string }) {
  const [enabled, setEnabled] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setEnabled(isSoundEnabled());
    setMounted(true);

    const onSync = () => setEnabled(isSoundEnabled());
    window.addEventListener('bro-sound-change', onSync);
    return () => window.removeEventListener('bro-sound-change', onSync);
  }, []);

  const toggle = () => {
    const next = !enabled;
    setEnabled(next);
    setSoundEnabled(next);
    if (next) {
      triggerBroSentFx();
    }
  };

  const label = enabled ? 'Bro sounds: On (click to mute)' : 'Bro sounds: Muted (click to unmute)';

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={mounted ? label : 'Toggle Bro sound effects'}
      title={mounted ? label : 'Toggle Bro sound effects'}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--mist)] bg-[var(--paper-strong)] text-[var(--ink-soft)] transition-colors hover:border-[var(--mist-strong)] hover:text-[var(--ink)] ${className}`}
    >
      {!mounted || enabled ? (
        <svg
          className="h-4 w-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
        </svg>
      ) : (
        <svg
          className="h-4 w-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
          <line x1="22" y1="9" x2="16" y2="15" />
          <line x1="16" y1="9" x2="22" y2="15" />
        </svg>
      )}
    </button>
  );
}

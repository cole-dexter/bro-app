'use client';

import { useEffect, useState } from 'react';

type ThemePref = 'system' | 'light' | 'dark';

const STORAGE_KEY = 'bro-theme';
const THEME_EVENT = 'bro-theme-change';
const ORDER: ThemePref[] = ['system', 'light', 'dark'];

function applyTheme(pref: ThemePref) {
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isDark = pref === 'dark' || (pref === 'system' && prefersDark);
  document.documentElement.classList.toggle('dark', isDark);
  document.documentElement.dataset.theme = pref;

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', isDark ? '#000000' : '#f6f2e8');
  }
}

export default function ThemeToggle({ className = '' }: { className?: string }) {
  const [pref, setPref] = useState<ThemePref>('system');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const saved = (localStorage.getItem(STORAGE_KEY) as ThemePref | null) || 'system';
    const valid: ThemePref = ORDER.includes(saved) ? saved : 'system';
    setPref(valid);
    applyTheme(valid);
    setMounted(true);

    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onSystemChange = () => {
      const current = (localStorage.getItem(STORAGE_KEY) as ThemePref | null) || 'system';
      if (current === 'system') {
        applyTheme('system');
      }
    };

    const onThemeEvent = (e: Event) => {
      const detail = (e as CustomEvent<ThemePref>).detail;
      if (detail && ORDER.includes(detail)) {
        setPref(detail);
      }
    };

    media.addEventListener('change', onSystemChange);
    window.addEventListener(THEME_EVENT, onThemeEvent);
    return () => {
      media.removeEventListener('change', onSystemChange);
      window.removeEventListener(THEME_EVENT, onThemeEvent);
    };
  }, []);

  const cycleTheme = () => {
    const next = ORDER[(ORDER.indexOf(pref) + 1) % ORDER.length];
    setPref(next);
    try {
      if (next === 'system') {
        localStorage.removeItem(STORAGE_KEY);
      } else {
        localStorage.setItem(STORAGE_KEY, next);
      }
    } catch {
      // ignore storage quota/privacy errors
    }
    applyTheme(next);
    window.dispatchEvent(new CustomEvent<ThemePref>(THEME_EVENT, { detail: next }));
  };

  const label =
    pref === 'system'
      ? 'Theme: System (click for Light)'
      : pref === 'light'
        ? 'Theme: Light (click for Dark)'
        : 'Theme: Dark (click for System)';

  return (
    <button
      type="button"
      onClick={cycleTheme}
      aria-label={mounted ? label : 'Toggle color theme'}
      title={mounted ? label : 'Toggle color theme'}
      className={`glass-icon-btn ${className}`}
    >
      {!mounted || pref === 'system' ? (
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
          <rect x="2" y="3" width="20" height="14" rx="2" />
          <path d="M8 21h8" />
          <path d="M12 17v4" />
        </svg>
      ) : pref === 'light' ? (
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
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2" />
          <path d="M12 20v2" />
          <path d="m4.93 4.93 1.41 1.41" />
          <path d="m17.66 17.66 1.41 1.41" />
          <path d="M2 12h2" />
          <path d="M20 12h2" />
          <path d="m6.34 17.66-1.41 1.41" />
          <path d="m19.07 4.93-1.41 1.41" />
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
          <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
        </svg>
      )}
    </button>
  );
}

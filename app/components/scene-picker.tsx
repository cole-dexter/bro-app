'use client';

import { useEffect, useState } from 'react';
import {
  DEFAULT_SCENE,
  SCENES,
  SCENE_CHANGE_EVENT,
  getScenePreference,
  setScenePreference,
  type SceneId,
} from '../lib/scenes';

type ThemePref = 'system' | 'light' | 'dark';

const THEME_STORAGE_KEY = 'bro-theme';
const THEME_EVENT = 'bro-theme-change';

function applyThemeChoice(pref: ThemePref) {
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isDark = pref === 'dark' || (pref === 'system' && prefersDark);
  document.documentElement.classList.toggle('dark', isDark);
  document.documentElement.dataset.theme = pref;

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', isDark ? '#000000' : '#f6f2e8');
  }
}

function SceneThumbnail({ id }: { id: SceneId }) {
  if (id === 'golden-horizon') {
    return (
      <div className="relative h-20 w-full overflow-hidden rounded-xl bg-gradient-to-b from-[#ffe29f] via-[#f7c873] to-[#d9a76a] dark:from-[#030306] dark:via-[#141008] dark:to-[#2a1d06]">
        <div className="absolute right-4 top-3 h-6 w-6 rounded-full bg-[#fff5d6] shadow-[0_0_20px_6px_rgba(245,184,0,0.65)] dark:bg-[#ffcf4d]" />
        <div className="absolute left-3 top-5 h-2.5 w-10 rounded-full bg-white/55 blur-[1px] dark:bg-white/10" />
        <svg
          className="absolute inset-x-0 bottom-0 h-11 w-full"
          viewBox="0 0 160 60"
          preserveAspectRatio="none"
        >
          <path
            d="M0,36 C32,20 55,24 85,34 C112,18 135,24 160,30 L160,60 L0,60 Z"
            className="fill-[#b6895b]/70 dark:fill-[#1d160b]"
          />
          <path
            d="M0,44 C40,30 75,46 112,35 C134,29 148,36 160,40 L160,60 L0,60 Z"
            className="fill-[#7c5c3e]/80 dark:fill-[#0b0907]"
          />
        </svg>
      </div>
    );
  }

  if (id === 'aurora-night') {
    return (
      <div className="relative h-20 w-full overflow-hidden rounded-xl bg-gradient-to-b from-[#c8e6ec] via-[#bfe3d8] to-[#98c1c7] dark:from-[#000000] dark:via-[#041417] dark:to-[#071f22]">
        <div className="absolute -left-3 top-2 h-8 w-28 -rotate-6 rounded-full bg-gradient-to-r from-[#2dd4bf]/60 via-[#34d399]/70 to-[#a78bfa]/60 blur-md dark:from-[#14b8a6]/65 dark:via-[#4ade80]/60 dark:to-[#8b5cf6]/55" />
        <div className="absolute right-2 top-5 h-6 w-20 rotate-6 rounded-full bg-gradient-to-r from-[#f5b800]/35 via-[#22d3ee]/55 to-transparent blur-md" />
        <svg
          className="absolute inset-x-0 bottom-0 h-10 w-full"
          viewBox="0 0 160 60"
          preserveAspectRatio="none"
        >
          <path
            d="M0,40 L30,22 L54,36 L86,18 L116,38 L142,24 L160,34 L160,60 L0,60 Z"
            className="fill-[#4d6d75]/75 dark:fill-[#070d10]"
          />
        </svg>
      </div>
    );
  }

  if (id === 'ocean-swell') {
    return (
      <div className="relative h-20 w-full overflow-hidden rounded-xl bg-gradient-to-b from-[#fce6be] via-[#bfe0e4] to-[#6aa7b8] dark:from-[#000000] dark:via-[#04111b] dark:to-[#092336]">
        <div className="absolute left-1/2 top-3 h-5 w-5 -translate-x-1/2 rounded-full bg-[#fff6dc] shadow-[0_0_16px_5px_rgba(255,214,102,0.6)] dark:bg-[#e2f1ff] dark:shadow-[0_0_16px_4px_rgba(125,211,252,0.45)]" />
        <svg
          className="absolute inset-x-0 bottom-0 h-11 w-full"
          viewBox="0 0 160 60"
          preserveAspectRatio="none"
        >
          <path
            d="M0,26 C28,16 56,36 84,26 C112,16 136,34 160,24 L160,60 L0,60 Z"
            className="fill-[#4c8fa6]/65 dark:fill-[#0e324a]/80"
          />
          <path
            d="M0,38 C32,48 64,28 96,38 C124,46 144,32 160,38 L160,60 L0,60 Z"
            className="fill-[#2f6f87]/80 dark:fill-[#061a28]"
          />
        </svg>
      </div>
    );
  }

  if (id === 'floating-lanterns') {
    return (
      <div className="relative h-20 w-full overflow-hidden rounded-xl bg-gradient-to-b from-[#f8d0b5] via-[#edb49a] to-[#c98b7c] dark:from-[#000000] dark:via-[#140a07] dark:to-[#24120a]">
        <span className="absolute left-5 top-4 h-3 w-2.5 rounded-[4px] bg-[#ffd56b] shadow-[0_0_10px_3px_rgba(245,184,0,0.7)]" />
        <span className="absolute left-1/2 top-7 h-2.5 w-2 rounded-[3px] bg-[#ffbe42] shadow-[0_0_8px_2px_rgba(245,184,0,0.65)]" />
        <span className="absolute right-6 top-3 h-3.5 w-2.5 rounded-[4px] bg-[#ffe08a] shadow-[0_0_12px_3px_rgba(245,184,0,0.75)]" />
        <svg
          className="absolute inset-x-0 bottom-0 h-9 w-full"
          viewBox="0 0 160 60"
          preserveAspectRatio="none"
        >
          <path
            d="M0,38 C42,24 92,46 160,30 L160,60 L0,60 Z"
            className="fill-[#7d4c4a]/75 dark:fill-[#0d0705]"
          />
        </svg>
      </div>
    );
  }

  // minimal
  return (
    <div className="relative h-20 w-full overflow-hidden rounded-xl bg-gradient-to-br from-[#fbf7ee] via-[#f1eadc] to-[#e9e3d5] dark:from-[#000000] dark:via-[#050505] dark:to-[#000000]">
      <div className="absolute -left-3 -top-3 h-14 w-14 rounded-full bg-[#f5b800]/30 blur-lg dark:bg-[#f5b800]/15" />
      <div className="absolute -bottom-3 -right-3 h-14 w-14 rounded-full bg-[#a8c6d6]/30 blur-lg dark:bg-[#f5b800]/10" />
    </div>
  );
}

export default function ScenePicker() {
  const [activeScene, setActiveScene] = useState<SceneId>(DEFAULT_SCENE);
  const [themePref, setThemePref] = useState<ThemePref>('system');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setActiveScene(getScenePreference());
    const savedTheme = (localStorage.getItem(THEME_STORAGE_KEY) as ThemePref | null) || 'system';
    setThemePref(
      savedTheme === 'light' || savedTheme === 'dark' || savedTheme === 'system'
        ? savedTheme
        : 'system'
    );
    setMounted(true);

    const onSceneChange = (e: Event) => {
      const detail = (e as CustomEvent<SceneId>).detail;
      if (detail) setActiveScene(detail);
    };

    const onThemeChange = (e: Event) => {
      const detail = (e as CustomEvent<ThemePref>).detail;
      if (detail) setThemePref(detail);
    };

    window.addEventListener(SCENE_CHANGE_EVENT, onSceneChange);
    window.addEventListener(THEME_EVENT, onThemeChange);
    return () => {
      window.removeEventListener(SCENE_CHANGE_EVENT, onSceneChange);
      window.removeEventListener(THEME_EVENT, onThemeChange);
    };
  }, []);

  const handleSelectScene = (sceneId: SceneId) => {
    setActiveScene(sceneId);
    setScenePreference(sceneId);
  };

  const handleSelectTheme = (next: ThemePref) => {
    setThemePref(next);
    try {
      if (next === 'system') {
        localStorage.removeItem(THEME_STORAGE_KEY);
      } else {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      }
    } catch {
      // ignore storage errors
    }
    applyThemeChoice(next);
    window.dispatchEvent(new CustomEvent<ThemePref>(THEME_EVENT, { detail: next }));
  };

  return (
    <div className="space-y-6">
      {/* Theme selector */}
      <div>
        <label className="mb-2 block text-sm font-semibold text-[var(--ink)]">
          Color mode
        </label>
        <div
          role="radiogroup"
          aria-label="Color mode"
          className="grid grid-cols-3 gap-1.5 rounded-2xl bg-[var(--paper-subtle)] p-1.5"
        >
          {(
            [
              { id: 'system', label: 'System' },
              { id: 'light', label: 'Light' },
              { id: 'dark', label: 'OLED Dark' },
            ] as const
          ).map((option) => {
            const active = mounted && themePref === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => handleSelectTheme(option.id)}
                className={`min-h-[42px] rounded-xl px-3 py-2 text-xs font-semibold transition-all sm:text-sm ${
                  active
                    ? 'bg-[var(--nav-active-bg)] text-[var(--nav-active-text)] shadow-sm'
                    : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scenic background grid */}
      <div>
        <div className="mb-2.5 flex items-baseline justify-between gap-2">
          <label className="text-sm font-semibold text-[var(--ink)]">
            Scenic background
          </label>
          <span className="text-xs text-[var(--ink-muted)]">
            Live behind Liquid Glass
          </span>
        </div>

        <div
          role="radiogroup"
          aria-label="Scenic background"
          className="grid grid-cols-2 gap-3 sm:grid-cols-3"
        >
          {SCENES.map((scene) => {
            const selected = mounted && activeScene === scene.id;
            return (
              <button
                key={scene.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => handleSelectScene(scene.id)}
                className={`group relative flex flex-col rounded-2xl p-2 text-left transition-all active:scale-[0.98] ${
                  selected
                    ? 'glass-row-accent ring-2 ring-[var(--accent)]'
                    : 'glass-row hover:border-[var(--mist-strong)]'
                }`}
              >
                <div className="relative w-full">
                  <SceneThumbnail id={scene.id} />
                  {selected && (
                    <span
                      aria-hidden
                      className="absolute right-2 top-2 inline-flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-ink)] shadow-sm"
                    >
                      <svg
                        className="h-3 w-3"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                    </span>
                  )}
                </div>

                <div className="mt-2 px-1 pb-0.5">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-sm font-bold text-[var(--ink)]">
                      {scene.name}
                    </span>
                  </div>
                  <p className="mt-0.5 line-clamp-1 text-[11px] text-[var(--ink-soft)]">
                    {scene.tagline}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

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
  if (id === 'minimal') {
    return (
      <div className="relative h-20 w-full overflow-hidden rounded-xl bg-gradient-to-br from-[#fbf7ee] via-[#f1eadc] to-[#e9e3d5] dark:from-[#000000] dark:via-[#050505] dark:to-[#000000]">
        <div className="absolute -left-3 -top-3 h-14 w-14 rounded-full bg-[#f5b800]/30 blur-lg dark:bg-[#f5b800]/15" />
        <div className="absolute -bottom-3 -right-3 h-14 w-14 rounded-full bg-[#a8c6d6]/30 blur-lg dark:bg-[#f5b800]/10" />
      </div>
    );
  }

  return (
    <div className="relative h-20 w-full overflow-hidden rounded-xl bg-[var(--paper-subtle)]">
      <img
        src={`/scenes/${id}-thumb.webp`}
        alt=""
        loading="lazy"
        decoding="async"
        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
      />
      <div className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-black/10 dark:ring-white/15" />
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
              { id: 'dark', label: 'Dark' },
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

      {/* Scenic background grid (9 options = crisp 3x3 on desktop) */}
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

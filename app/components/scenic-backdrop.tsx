'use client';

import { useEffect, useState } from 'react';
import {
  DEFAULT_SCENE,
  SCENE_CHANGE_EVENT,
  SCENE_STORAGE_KEY,
  getScenePreference,
  isValidScene,
  type SceneId,
} from '../lib/scenes';

const STARS = [
  { x: 8, y: 11, s: 2, d: 0 },
  { x: 17, y: 22, s: 1.5, d: 1.2 },
  { x: 26, y: 9, s: 2.2, d: 2.1 },
  { x: 34, y: 18, s: 1.4, d: 0.7 },
  { x: 44, y: 12, s: 1.8, d: 1.8 },
  { x: 53, y: 7, s: 2.4, d: 2.9 },
  { x: 61, y: 21, s: 1.6, d: 0.4 },
  { x: 71, y: 14, s: 2, d: 1.5 },
  { x: 79, y: 8, s: 1.5, d: 2.4 },
  { x: 87, y: 19, s: 2.2, d: 0.9 },
  { x: 93, y: 11, s: 1.6, d: 2.0 },
  { x: 14, y: 34, s: 1.4, d: 1.6 },
  { x: 48, y: 29, s: 1.5, d: 0.5 },
  { x: 67, y: 31, s: 1.7, d: 2.7 },
  { x: 84, y: 33, s: 1.4, d: 1.1 },
];

const LANTERNS = [
  { left: '10%', size: 14, dur: 19, delay: -3, sway: 18 },
  { left: '22%', size: 11, dur: 24, delay: -11, sway: -14 },
  { left: '34%', size: 17, dur: 17, delay: -6, sway: 22 },
  { left: '47%', size: 12, dur: 22, delay: -15, sway: -16 },
  { left: '58%', size: 15, dur: 20, delay: -2, sway: 15 },
  { left: '69%', size: 10, dur: 26, delay: -18, sway: -12 },
  { left: '78%', size: 16, dur: 18, delay: -9, sway: 20 },
  { left: '88%', size: 13, dur: 23, delay: -14, sway: -18 },
];

export default function ScenicBackdrop() {
  const [scene, setScene] = useState<SceneId>(DEFAULT_SCENE);

  useEffect(() => {
    setScene(getScenePreference());

    const handleSceneChange = (e: Event) => {
      const custom = e as CustomEvent<SceneId>;
      if (isValidScene(custom.detail)) {
        setScene(custom.detail);
      } else {
        setScene(getScenePreference());
      }
    };

    const handleStorage = (e: StorageEvent) => {
      if (e.key === SCENE_STORAGE_KEY) {
        setScene(getScenePreference());
      }
    };

    window.addEventListener(SCENE_CHANGE_EVENT, handleSceneChange);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(SCENE_CHANGE_EVENT, handleSceneChange);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  if (scene === 'minimal') {
    return <div className="liquid-backdrop" aria-hidden="true" />;
  }

  return (
    <div
      className={`scenic-backdrop scenic-${scene}`}
      data-scene={scene}
      aria-hidden="true"
    >
      {/* GOLDEN HORIZON */}
      {scene === 'golden-horizon' && (
        <>
          <div className="scenic-sky scenic-sky-golden" />

          {/* Subtle stars visible in OLED dark mode */}
          <div className="scenic-stars scenic-dark-only">
            {STARS.map((star, i) => (
              <span
                key={i}
                className="scenic-star"
                style={{
                  left: `${star.x}%`,
                  top: `${star.y}%`,
                  width: `${star.s}px`,
                  height: `${star.s}px`,
                  animationDelay: `${star.d}s`,
                }}
              />
            ))}
          </div>

          {/* Sun / Golden Moon orb + breathing halo */}
          <div className="scenic-orb scenic-orb-golden" />

          {/* Drifting cloud banks */}
          <div className="scenic-cloud scenic-cloud-1" />
          <div className="scenic-cloud scenic-cloud-2" />

          {/* Layered mountain silhouettes */}
          <svg
            className="scenic-landscape"
            viewBox="0 0 1440 420"
            preserveAspectRatio="none"
          >
            <path
              className="scenic-ridge-far"
              d="M0,255 C160,190 290,175 450,235 C620,295 790,165 980,210 C1150,250 1300,185 1440,220 L1440,420 L0,420 Z"
            />
            <path
              className="scenic-ridge-mid"
              d="M0,300 C210,235 370,295 570,255 C760,218 930,305 1130,258 C1270,226 1365,255 1440,275 L1440,420 L0,420 Z"
            />
            <path
              className="scenic-ridge-near"
              d="M0,348 C240,312 430,362 690,322 C930,285 1170,350 1440,318 L1440,420 L0,420 Z"
            />
          </svg>
        </>
      )}

      {/* NORTHERN LIGHTS */}
      {scene === 'aurora-night' && (
        <>
          <div className="scenic-sky scenic-sky-aurora" />

          <div className="scenic-stars">
            {STARS.map((star, i) => (
              <span
                key={i}
                className="scenic-star"
                style={{
                  left: `${star.x}%`,
                  top: `${star.y}%`,
                  width: `${star.s}px`,
                  height: `${star.s}px`,
                  animationDelay: `${star.d}s`,
                }}
              />
            ))}
          </div>

          <div className="scenic-aurora-band scenic-aurora-1" />
          <div className="scenic-aurora-band scenic-aurora-2" />
          <div className="scenic-aurora-band scenic-aurora-3" />

          <svg
            className="scenic-landscape"
            viewBox="0 0 1440 420"
            preserveAspectRatio="none"
          >
            <path
              className="scenic-alpine-far"
              d="M0,285 L165,210 L290,265 L470,178 L640,258 L810,192 L980,262 L1175,184 L1325,248 L1440,215 L1440,420 L0,420 Z"
            />
            <path
              className="scenic-alpine-near"
              d="M0,335 L210,275 L390,330 L590,268 L790,325 L1020,272 L1240,328 L1440,290 L1440,420 L0,420 Z"
            />
          </svg>
        </>
      )}

      {/* COASTAL SWELL */}
      {scene === 'ocean-swell' && (
        <>
          <div className="scenic-sky scenic-sky-ocean" />

          <div className="scenic-stars scenic-dark-only">
            {STARS.slice(0, 11).map((star, i) => (
              <span
                key={i}
                className="scenic-star"
                style={{
                  left: `${star.x}%`,
                  top: `${star.y}%`,
                  width: `${star.s}px`,
                  height: `${star.s}px`,
                  animationDelay: `${star.d}s`,
                }}
              />
            ))}
          </div>

          <div className="scenic-orb scenic-orb-ocean" />
          <div className="scenic-shimmer" />

          {/* Rolling layered waves */}
          <div className="scenic-wave-track scenic-wave-back">
            <svg viewBox="0 0 1440 240" preserveAspectRatio="none">
              <path d="M0,96 C180,52 360,140 540,96 C720,52 900,140 1080,96 C1260,52 1350,120 1440,96 L1440,240 L0,240 Z" />
            </svg>
            <svg viewBox="0 0 1440 240" preserveAspectRatio="none">
              <path d="M0,96 C180,52 360,140 540,96 C720,52 900,140 1080,96 C1260,52 1350,120 1440,96 L1440,240 L0,240 Z" />
            </svg>
          </div>

          <div className="scenic-wave-track scenic-wave-mid">
            <svg viewBox="0 0 1440 240" preserveAspectRatio="none">
              <path d="M0,122 C200,164 400,80 600,122 C800,164 1000,80 1200,122 C1320,148 1380,104 1440,122 L1440,240 L0,240 Z" />
            </svg>
            <svg viewBox="0 0 1440 240" preserveAspectRatio="none">
              <path d="M0,122 C200,164 400,80 600,122 C800,164 1000,80 1200,122 C1320,148 1380,104 1440,122 L1440,240 L0,240 Z" />
            </svg>
          </div>

          <div className="scenic-wave-track scenic-wave-front">
            <svg viewBox="0 0 1440 240" preserveAspectRatio="none">
              <path d="M0,152 C240,118 480,186 720,152 C960,118 1200,186 1440,152 L1440,240 L0,240 Z" />
            </svg>
            <svg viewBox="0 0 1440 240" preserveAspectRatio="none">
              <path d="M0,152 C240,118 480,186 720,152 C960,118 1200,186 1440,152 L1440,240 L0,240 Z" />
            </svg>
          </div>
        </>
      )}

      {/* LANTERN DUSK */}
      {scene === 'floating-lanterns' && (
        <>
          <div className="scenic-sky scenic-sky-lanterns" />

          <div className="scenic-stars scenic-dark-only">
            {STARS.map((star, i) => (
              <span
                key={i}
                className="scenic-star"
                style={{
                  left: `${star.x}%`,
                  top: `${star.y}%`,
                  width: `${star.s}px`,
                  height: `${star.s}px`,
                  animationDelay: `${star.d}s`,
                }}
              />
            ))}
          </div>

          {/* Rising glowing lanterns */}
          <div className="scenic-lanterns">
            {LANTERNS.map((l, i) => (
              <span
                key={i}
                className="scenic-lantern"
                style={
                  {
                    left: l.left,
                    width: `${l.size}px`,
                    height: `${Math.round(l.size * 1.32)}px`,
                    animationDuration: `${l.dur}s`,
                    animationDelay: `${l.delay}s`,
                    '--lantern-sway': `${l.sway}px`,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>

          <svg
            className="scenic-landscape"
            viewBox="0 0 1440 420"
            preserveAspectRatio="none"
          >
            <path
              className="scenic-hill-far"
              d="M0,295 C260,240 460,310 740,265 C1010,222 1210,290 1440,255 L1440,420 L0,420 Z"
            />
            <path
              className="scenic-hill-near"
              d="M0,340 C310,292 610,368 960,316 C1180,285 1330,322 1440,310 L1440,420 L0,420 Z"
            />
          </svg>
        </>
      )}
    </div>
  );
}

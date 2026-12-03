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
  { x: 5, y: 8, s: 2, d: 0 },
  { x: 12, y: 17, s: 1.5, d: 1.5 },
  { x: 19, y: 7, s: 2.2, d: 2.3 },
  { x: 27, y: 21, s: 1.5, d: 0.6 },
  { x: 35, y: 11, s: 2.1, d: 3.1 },
  { x: 43, y: 18, s: 1.4, d: 1.1 },
  { x: 51, y: 7, s: 2.3, d: 2.6 },
  { x: 59, y: 22, s: 1.5, d: 0.4 },
  { x: 67, y: 9, s: 2.1, d: 1.9 },
  { x: 75, y: 16, s: 1.6, d: 3.4 },
  { x: 83, y: 10, s: 2.0, d: 0.8 },
  { x: 91, y: 19, s: 1.6, d: 2.1 },
  { x: 15, y: 31, s: 1.4, d: 2.4 },
  { x: 46, y: 29, s: 1.6, d: 0.9 },
  { x: 78, y: 30, s: 1.5, d: 2.7 },
  { x: 94, y: 27, s: 1.4, d: 1.4 },
];

const COSMOS_FLARES = [
  { x: 18, y: 19, d: 0.4 },
  { x: 52, y: 14, d: 1.9 },
  { x: 31, y: 58, d: 2.8 },
  { x: 76, y: 66, d: 1.1 },
];

const DUST_MOTES = [
  { left: '12%', top: '34%', dur: 11, delay: -2 },
  { left: '28%', top: '48%', dur: 14, delay: -6 },
  { left: '46%', top: '38%', dur: 12, delay: -4 },
  { left: '63%', top: '28%', dur: 15, delay: -9 },
  { left: '76%', top: '44%', dur: 13, delay: -3 },
  { left: '86%', top: '32%', dur: 16, delay: -7 },
];

const SNOW_MOTES = [
  { left: '8%', size: 3, dur: 14, delay: -2 },
  { left: '18%', size: 2.5, dur: 18, delay: -8 },
  { left: '29%', size: 3.5, dur: 15, delay: -5 },
  { left: '41%', size: 2, dur: 20, delay: -12 },
  { left: '53%', size: 3, dur: 16, delay: -4 },
  { left: '65%', size: 2.5, dur: 19, delay: -10 },
  { left: '77%', size: 3.5, dur: 14, delay: -7 },
  { left: '89%', size: 2.5, dur: 17, delay: -3 },
];

const WATER_GLINTS = [
  { left: '43%', bottom: '28%', w: 26, delay: 0 },
  { left: '50%', bottom: '32%', w: 34, delay: 0.9 },
  { left: '47%', bottom: '22%', w: 42, delay: 1.7 },
  { left: '53%', bottom: '17%', w: 28, delay: 0.4 },
  { left: '45%', bottom: '11%', w: 46, delay: 2.2 },
];

const LANTERNS = [
  { left: '8%', size: 10, dur: 25, delay: -4, sway: 14, far: true },
  { left: '16%', size: 16, dur: 18, delay: -9, sway: 22, far: false },
  { left: '25%', size: 11, dur: 24, delay: -15, sway: -15, far: true },
  { left: '33%', size: 18, dur: 17, delay: -3, sway: 24, far: false },
  { left: '43%', size: 12, dur: 22, delay: -11, sway: -18, far: false },
  { left: '52%', size: 16, dur: 19, delay: -6, sway: -20, far: false },
  { left: '62%', size: 10, dur: 27, delay: -20, sway: 14, far: true },
  { left: '71%', size: 17, dur: 18, delay: -8, sway: 20, far: false },
  { left: '82%', size: 13, dur: 21, delay: -2, sway: -16, far: false },
  { left: '91%', size: 11, dur: 25, delay: -14, sway: 15, far: true },
];

const EMBERS = [
  { left: '14%', dur: 11, delay: -2 },
  { left: '28%', dur: 13, delay: -6 },
  { left: '44%', dur: 10, delay: -4 },
  { left: '60%', dur: 14, delay: -8 },
  { left: '76%', dur: 12, delay: -1 },
  { left: '88%', dur: 11, delay: -5 },
];

const SAKURA_PETALS = [
  { left: '5%', size: 10, dur: 13, delay: -2, drift: 90 },
  { left: '14%', size: 13, dur: 16, delay: -7, drift: 120 },
  { left: '23%', size: 9, dur: 12, delay: -4, drift: 80 },
  { left: '32%', size: 14, dur: 18, delay: -11, drift: 135 },
  { left: '42%', size: 11, dur: 14, delay: -1, drift: 95 },
  { left: '51%', size: 13, dur: 17, delay: -5, drift: 125 },
  { left: '61%', size: 10, dur: 13, delay: -12, drift: 85 },
  { left: '70%', size: 14, dur: 19, delay: -3, drift: 140 },
  { left: '80%', size: 9, dur: 14, delay: -8, drift: 100 },
  { left: '89%', size: 12, dur: 16, delay: -6, drift: 115 },
  { left: '28%', size: 10, dur: 19, delay: -15, drift: 110 },
  { left: '66%', size: 11, dur: 15, delay: -9, drift: 105 },
];

const RAIN_DROPS = [
  { left: '4%', dur: 1.5, delay: -0.2, h: 68 },
  { left: '10%', dur: 1.2, delay: -0.9, h: 54 },
  { left: '16%', dur: 1.7, delay: -0.5, h: 74 },
  { left: '22%', dur: 1.3, delay: -1.1, h: 58 },
  { left: '28%', dur: 1.6, delay: -0.3, h: 66 },
  { left: '34%', dur: 1.15, delay: -0.7, h: 52 },
  { left: '40%', dur: 1.55, delay: -1.3, h: 70 },
  { left: '46%', dur: 1.25, delay: -0.4, h: 56 },
  { left: '52%', dur: 1.65, delay: -0.8, h: 72 },
  { left: '58%', dur: 1.3, delay: -0.1, h: 60 },
  { left: '64%', dur: 1.5, delay: -1.0, h: 66 },
  { left: '70%', dur: 1.2, delay: -0.6, h: 50 },
  { left: '76%', dur: 1.7, delay: -1.2, h: 76 },
  { left: '82%', dur: 1.35, delay: -0.35, h: 62 },
  { left: '88%', dur: 1.55, delay: -0.85, h: 68 },
  { left: '94%', dur: 1.25, delay: -0.5, h: 54 },
];

const SKY_CLASS: Record<Exclude<SceneId, 'minimal'>, string> = {
  'golden-horizon': 'scenic-sky-golden',
  'aurora-night': 'scenic-sky-aurora',
  'ocean-swell': 'scenic-sky-ocean',
  'floating-lanterns': 'scenic-sky-lanterns',
  'sakura-breeze': 'scenic-sky-sakura',
  'cyber-rain': 'scenic-sky-rain',
  'desert-dunes': 'scenic-sky-desert',
  'cosmic-nebula': 'scenic-sky-cosmos',
};

export default function ScenicBackdrop() {
  const [scene, setScene] = useState<SceneId>(DEFAULT_SCENE);
  const [loadedScene, setLoadedScene] = useState<string | null>(null);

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

  const plateReady = loadedScene === scene;

  return (
    <div
      className={`scenic-backdrop scenic-${scene}`}
      data-scene={scene}
      aria-hidden="true"
    >
      {/* 0ms instant CSS fallback sky gradient */}
      <div className={`scenic-sky ${SKY_CLASS[scene]}`} />

      {/* Hybridized Painterly-Realistic WebP Plate (only active scene loads, ~38-108KB) */}
      <img
        key={scene}
        ref={(el) => {
          if (el && el.complete && el.naturalWidth > 0 && loadedScene !== scene) {
            setLoadedScene(scene);
          }
        }}
        src={`/scenes/${scene}.webp`}
        alt=""
        decoding="async"
        fetchPriority="high"
        onLoad={() => setLoadedScene(scene)}
        className={`scenic-plate ${plateReady ? 'scenic-plate-ready' : ''}`}
      />

      {/* Adaptive Light/Dark atmospheric scrim for effortless Liquid Glass readability */}
      <div className="scenic-plate-scrim" />

      {/* 1. GOLDEN HORIZON — live atmospheric overlays */}
      {scene === 'golden-horizon' && (
        <>
          <div className="scenic-sunbeam scenic-sunbeam-1" />
          <div className="scenic-sunbeam scenic-sunbeam-2" />
          <div className="scenic-motes">
            {DUST_MOTES.map((m, i) => (
              <span
                key={i}
                className="scenic-dust-mote"
                style={{
                  left: m.left,
                  top: m.top,
                  animationDuration: `${m.dur}s`,
                  animationDelay: `${m.delay}s`,
                }}
              />
            ))}
          </div>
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
            <span className="scenic-shooting-star scenic-shooting-star-1" />
          </div>
          <div className="scenic-cloud scenic-cloud-1" />
          <div className="scenic-cloud scenic-cloud-2" />
          <svg
            className="scenic-birds scenic-light-only"
            viewBox="0 0 180 60"
            fill="none"
          >
            <path d="M12,26 Q18,18 24,25 Q30,18 36,26" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <path d="M58,14 Q63,8 68,14 Q73,8 78,14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M92,32 Q96,27 100,32 Q104,27 108,32" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
          <div className="scenic-mist scenic-mist-1" />
        </>
      )}

      {/* 2. NORTHERN LIGHTS — live aurora shimmer, stars, snow & lake ripples */}
      {scene === 'aurora-night' && (
        <>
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
            <span className="scenic-star-flare" style={{ left: '53%', top: '11%' }} />
            <span className="scenic-shooting-star scenic-shooting-star-1" />
            <span className="scenic-shooting-star scenic-shooting-star-2" />
          </div>
          <div className="scenic-aurora-band scenic-aurora-1 opacity-70" />
          <div className="scenic-aurora-pillars" />
          <div className="scenic-snow">
            {SNOW_MOTES.map((mote, i) => (
              <span
                key={i}
                className="scenic-snow-mote"
                style={{
                  left: mote.left,
                  width: `${mote.size}px`,
                  height: `${mote.size}px`,
                  animationDuration: `${mote.dur}s`,
                  animationDelay: `${mote.delay}s`,
                }}
              />
            ))}
          </div>
          <div className="scenic-lake-ripples" />
        </>
      )}

      {/* 3. COASTAL SWELL — sweeping lighthouse beam, glints, clouds & seabirds */}
      {scene === 'ocean-swell' && (
        <>
          <div className="scenic-stars scenic-dark-only">
            {STARS.slice(0, 12).map((star, i) => (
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
          <div className="scenic-cloud scenic-cloud-1" />
          <div className="scenic-shimmer" />
          <svg
            className="scenic-birds scenic-birds-coastal scenic-light-only"
            viewBox="0 0 180 60"
            fill="none"
          >
            <path d="M16,28 Q22,20 28,27 Q34,20 40,28" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M64,16 Q69,10 74,16 Q79,10 84,16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <div className="scenic-glints">
            {WATER_GLINTS.map((g, i) => (
              <span
                key={i}
                className="scenic-glint"
                style={{
                  left: g.left,
                  bottom: g.bottom,
                  width: `${g.w}px`,
                  animationDelay: `${g.delay}s`,
                }}
              />
            ))}
          </div>
        </>
      )}

      {/* 4. LANTERN DUSK — rising glowing sky lanterns & warm embers */}
      {scene === 'floating-lanterns' && (
        <>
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
          <div className="scenic-embers">
            {EMBERS.map((e, i) => (
              <span
                key={i}
                className="scenic-ember"
                style={{
                  left: e.left,
                  animationDuration: `${e.dur}s`,
                  animationDelay: `${e.delay}s`,
                }}
              />
            ))}
          </div>
          <div className="scenic-lanterns">
            {LANTERNS.map((l, i) => (
              <span
                key={i}
                className={`scenic-lantern ${l.far ? 'scenic-lantern-far' : ''}`}
                style={
                  {
                    left: l.left,
                    width: `${l.size}px`,
                    height: `${Math.round(l.size * 1.34)}px`,
                    animationDuration: `${l.dur}s`,
                    animationDelay: `${l.delay}s`,
                    '--lantern-sway': `${l.sway}px`,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
          <div className="scenic-pond-glow" />
        </>
      )}

      {/* 5. SAKURA BREEZE — fluttering petals & spring mist */}
      {scene === 'sakura-breeze' && (
        <>
          <div className="scenic-stars scenic-dark-only">
            {STARS.slice(0, 12).map((star, i) => (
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
          <div className="scenic-mist scenic-mist-1" />
          <div className="scenic-petals">
            {SAKURA_PETALS.map((p, i) => (
              <span
                key={i}
                className="scenic-petal"
                style={
                  {
                    left: p.left,
                    width: `${p.size}px`,
                    height: `${Math.round(p.size * 0.65)}px`,
                    animationDuration: `${p.dur}s`,
                    animationDelay: `${p.delay}s`,
                    '--petal-drift': `${p.drift}px`,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        </>
      )}

      {/* 6. NEON RAIN — rainfall streaks, drifting neon mist & passing monorail */}
      {scene === 'cyber-rain' && (
        <>
          <div className="scenic-neon-glow scenic-neon-glow-1" />
          <div className="scenic-neon-glow scenic-neon-glow-2" />
          <div className="scenic-rain-layer">
            {RAIN_DROPS.map((r, i) => (
              <span
                key={i}
                className="scenic-raindrop"
                style={{
                  left: r.left,
                  height: `${r.h}px`,
                  animationDuration: `${r.dur}s`,
                  animationDelay: `${r.delay}s`,
                }}
              />
            ))}
          </div>
          <div className="scenic-monorail-track">
            <span className="scenic-monorail-train" />
          </div>
          <div className="scenic-wet-sheen" />
        </>
      )}

      {/* 7. DESERT MIRAGE — warm sand haze, dust motes, hawk & night stars */}
      {scene === 'desert-dunes' && (
        <>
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
            <span className="scenic-shooting-star scenic-shooting-star-1" />
          </div>
          <div className="scenic-motes">
            {DUST_MOTES.map((m, i) => (
              <span
                key={i}
                className="scenic-dust-mote"
                style={{
                  left: m.left,
                  top: m.top,
                  animationDuration: `${m.dur}s`,
                  animationDelay: `${m.delay}s`,
                }}
              />
            ))}
          </div>
          <svg
            className="scenic-birds scenic-birds-desert scenic-light-only"
            viewBox="0 0 120 40"
            fill="none"
          >
            <path d="M22,22 Q34,10 46,20 Q58,10 70,22" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
          <div className="scenic-sand-haze" />
        </>
      )}

      {/* 8. DEEP COSMOS — twinkling stars, diamond flares, nebula drift & 3 comets */}
      {scene === 'cosmic-nebula' && (
        <>
          <div className="scenic-nebula scenic-nebula-1 opacity-55" />
          <div className="scenic-nebula scenic-nebula-2 opacity-50" />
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
            {COSMOS_FLARES.map((f, i) => (
              <span
                key={i}
                className="scenic-star-flare"
                style={{ left: `${f.x}%`, top: `${f.y}%`, animationDelay: `${f.d}s` }}
              />
            ))}
            <span className="scenic-shooting-star scenic-shooting-star-1" />
            <span className="scenic-shooting-star scenic-shooting-star-2" />
            <span className="scenic-shooting-star scenic-shooting-star-3" />
          </div>
        </>
      )}
    </div>
  );
}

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
  { x: 4, y: 8, s: 2, d: 0 },
  { x: 10, y: 17, s: 1.4, d: 1.5 },
  { x: 16, y: 6, s: 2.2, d: 2.3 },
  { x: 22, y: 23, s: 1.5, d: 0.6 },
  { x: 28, y: 11, s: 2.1, d: 3.1 },
  { x: 34, y: 19, s: 1.3, d: 1.1 },
  { x: 41, y: 7, s: 1.9, d: 2.6 },
  { x: 47, y: 26, s: 1.5, d: 0.4 },
  { x: 53, y: 5, s: 2.4, d: 1.9 },
  { x: 59, y: 15, s: 1.6, d: 3.4 },
  { x: 65, y: 22, s: 1.4, d: 0.8 },
  { x: 71, y: 10, s: 2.1, d: 2.1 },
  { x: 77, y: 6, s: 1.5, d: 1.3 },
  { x: 83, y: 16, s: 2.2, d: 2.9 },
  { x: 89, y: 8, s: 1.7, d: 0.5 },
  { x: 95, y: 21, s: 1.5, d: 1.8 },
  { x: 13, y: 33, s: 1.4, d: 2.4 },
  { x: 37, y: 31, s: 1.6, d: 0.9 },
  { x: 62, y: 34, s: 1.5, d: 2.7 },
  { x: 86, y: 29, s: 1.4, d: 1.4 },
  { x: 24, y: 42, s: 1.3, d: 1.7 },
  { x: 51, y: 39, s: 1.8, d: 0.3 },
  { x: 74, y: 41, s: 1.4, d: 2.5 },
  { x: 92, y: 38, s: 1.5, d: 1.0 },
];

const COSMOS_FLARES = [
  { x: 18, y: 19, d: 0.4 },
  { x: 54, y: 14, d: 1.9 },
  { x: 31, y: 58, d: 2.8 },
  { x: 78, y: 66, d: 1.1 },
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
  { left: '7%', size: 3, dur: 14, delay: -2 },
  { left: '16%', size: 2.5, dur: 18, delay: -8 },
  { left: '26%', size: 3.5, dur: 15, delay: -5 },
  { left: '38%', size: 2, dur: 20, delay: -12 },
  { left: '49%', size: 3, dur: 16, delay: -4 },
  { left: '61%', size: 2.5, dur: 19, delay: -10 },
  { left: '72%', size: 3.5, dur: 14, delay: -7 },
  { left: '83%', size: 2, dur: 21, delay: -14 },
  { left: '92%', size: 3, dur: 17, delay: -3 },
];

const WATER_GLINTS = [
  { left: '43%', bottom: '20%', w: 28, delay: 0 },
  { left: '51%', bottom: '23%', w: 36, delay: 0.9 },
  { left: '47%', bottom: '16%', w: 44, delay: 1.7 },
  { left: '54%', bottom: '13%', w: 30, delay: 0.4 },
  { left: '45%', bottom: '9%', w: 50, delay: 2.2 },
  { left: '50%', bottom: '5%', w: 56, delay: 1.3 },
];

const LANTERNS = [
  { left: '7%', size: 10, dur: 26, delay: -4, sway: 14, far: true },
  { left: '14%', size: 16, dur: 18, delay: -9, sway: 22, far: false },
  { left: '22%', size: 11, dur: 24, delay: -15, sway: -15, far: true },
  { left: '29%', size: 19, dur: 16, delay: -3, sway: 24, far: false },
  { left: '37%', size: 12, dur: 22, delay: -11, sway: -18, far: false },
  { left: '44%', size: 9, dur: 28, delay: -19, sway: 12, far: true },
  { left: '51%', size: 17, dur: 19, delay: -6, sway: -20, far: false },
  { left: '59%', size: 13, dur: 23, delay: -14, sway: 16, far: false },
  { left: '66%', size: 10, dur: 27, delay: -21, sway: -13, far: true },
  { left: '73%', size: 18, dur: 17, delay: -8, sway: 21, far: false },
  { left: '81%', size: 14, dur: 21, delay: -2, sway: -17, far: false },
  { left: '88%', size: 11, dur: 25, delay: -16, sway: 15, far: true },
  { left: '94%', size: 15, dur: 20, delay: -10, sway: -19, far: false },
];

const POND_LANTERNS = [
  { left: '18%', delay: 0 },
  { left: '42%', delay: -4 },
  { left: '64%', delay: -2 },
  { left: '82%', delay: -6 },
];

const EMBERS = [
  { left: '12%', dur: 11, delay: -2 },
  { left: '25%', dur: 13, delay: -6 },
  { left: '39%', dur: 10, delay: -4 },
  { left: '52%', dur: 14, delay: -8 },
  { left: '64%', dur: 12, delay: -1 },
  { left: '77%', dur: 11, delay: -5 },
  { left: '89%', dur: 13, delay: -9 },
];

const SAKURA_PETALS = [
  { left: '4%', size: 10, dur: 13, delay: -2, drift: 90 },
  { left: '12%', size: 13, dur: 16, delay: -7, drift: 120 },
  { left: '20%', size: 9, dur: 12, delay: -4, drift: 80 },
  { left: '28%', size: 14, dur: 18, delay: -11, drift: 135 },
  { left: '36%', size: 11, dur: 14, delay: -1, drift: 95 },
  { left: '44%', size: 8, dur: 15, delay: -9, drift: 110 },
  { left: '52%', size: 13, dur: 17, delay: -5, drift: 125 },
  { left: '60%', size: 10, dur: 13, delay: -12, drift: 85 },
  { left: '68%', size: 14, dur: 19, delay: -3, drift: 140 },
  { left: '76%', size: 9, dur: 14, delay: -8, drift: 100 },
  { left: '84%', size: 12, dur: 16, delay: -6, drift: 115 },
  { left: '92%', size: 10, dur: 15, delay: -10, drift: 90 },
  { left: '18%', size: 11, dur: 20, delay: -15, drift: 130 },
  { left: '56%', size: 9, dur: 12, delay: -3, drift: 88 },
  { left: '79%', size: 12, dur: 17, delay: -13, drift: 118 },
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

const CITY_WINDOWS = [
  { x: 112, y: 268, w: 6, h: 8, tone: 'gold', d: 0.3 },
  { x: 128, y: 292, w: 6, h: 8, tone: 'cyan', d: 1.8 },
  { x: 248, y: 230, w: 7, h: 9, tone: 'gold', d: 2.5 },
  { x: 268, y: 256, w: 7, h: 9, tone: 'gold', d: 0.9 },
  { x: 252, y: 292, w: 7, h: 9, tone: 'cyan', d: 3.2 },
  { x: 432, y: 196, w: 8, h: 10, tone: 'cyan', d: 1.2 },
  { x: 454, y: 224, w: 8, h: 10, tone: 'gold', d: 2.9 },
  { x: 438, y: 264, w: 8, h: 10, tone: 'gold', d: 0.5 },
  { x: 642, y: 242, w: 7, h: 9, tone: 'cyan', d: 2.1 },
  { x: 664, y: 274, w: 7, h: 9, tone: 'gold', d: 1.4 },
  { x: 836, y: 174, w: 8, h: 10, tone: 'gold', d: 0.7 },
  { x: 862, y: 206, w: 8, h: 10, tone: 'cyan', d: 2.6 },
  { x: 844, y: 248, w: 8, h: 10, tone: 'gold', d: 1.9 },
  { x: 1044, y: 228, w: 7, h: 9, tone: 'cyan', d: 0.4 },
  { x: 1068, y: 262, w: 7, h: 9, tone: 'gold', d: 3.0 },
  { x: 1236, y: 204, w: 8, h: 10, tone: 'gold', d: 1.5 },
  { x: 1260, y: 240, w: 8, h: 10, tone: 'cyan', d: 2.3 },
  { x: 1344, y: 268, w: 6, h: 8, tone: 'gold', d: 0.8 },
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
      {/* 1. GOLDEN HORIZON (Default) */}
      {scene === 'golden-horizon' && (
        <>
          <div className="scenic-sky scenic-sky-golden" />

          {/* Diagonal atmospheric sunbeams */}
          <div className="scenic-sunbeam scenic-sunbeam-1" />
          <div className="scenic-sunbeam scenic-sunbeam-2" />

          {/* Floating sunlit dust motes */}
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

          {/* Stars & shooting star in OLED dark mode */}
          <div className="scenic-stars scenic-dark-only">
            {STARS.slice(0, 20).map((star, i) => (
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

          {/* Sun / Golden Moon orb */}
          <div className="scenic-orb scenic-orb-golden" />

          {/* 3-layer drifting clouds */}
          <div className="scenic-cloud scenic-cloud-1" />
          <div className="scenic-cloud scenic-cloud-2" />
          <div className="scenic-cloud scenic-cloud-3" />

          {/* Two staggered bird flocks (light mode) */}
          <svg
            className="scenic-birds scenic-light-only"
            viewBox="0 0 180 60"
            fill="none"
          >
            <path d="M12,26 Q18,18 24,25 Q30,18 36,26" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M58,14 Q63,8 68,14 Q73,8 78,14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M92,32 Q96,27 100,32 Q104,27 108,32" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <svg
            className="scenic-birds scenic-birds-distant scenic-light-only"
            viewBox="0 0 120 40"
            fill="none"
          >
            <path d="M14,20 Q18,15 22,20 Q26,15 30,20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M46,12 Q49,8 52,12 Q55,8 58,12" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
          </svg>

          {/* Drifting valley mist */}
          <div className="scenic-mist scenic-mist-1" />

          {/* 4-layer mountain silhouettes with warm rim highlights & pine treeline */}
          <svg
            className="scenic-landscape"
            viewBox="0 0 1440 420"
            preserveAspectRatio="none"
          >
            <path
              className="scenic-ridge-distant"
              d="M0,230 C190,155 340,185 520,215 C710,248 870,130 1070,182 C1220,222 1340,165 1440,192 L1440,420 L0,420 Z"
            />
            <path
              className="scenic-ridge-far"
              d="M0,265 C160,200 290,185 450,245 C620,305 790,178 980,222 C1150,260 1300,195 1440,232 L1440,420 L0,420 Z"
            />
            {/* Sunlit rim highlight along far ridge */}
            <path
              className="scenic-ridge-rim"
              fill="none"
              d="M0,265 C160,200 290,185 450,245 C620,305 790,178 980,222 C1150,260 1300,195 1440,232"
            />
            <path
              className="scenic-ridge-mid"
              d="M0,312 C210,248 370,305 570,268 C760,232 930,312 1130,270 C1270,238 1365,268 1440,285 L1440,420 L0,420 Z"
            />
            {/* Near ridge with stylized pine forest silhouettes */}
            <path
              className="scenic-ridge-near"
              d="M0,356 L22,340 L34,354 L48,334 L62,352 L76,338 L92,354 C240,322 430,368 690,330 L712,312 L724,328 L740,306 L756,326 L770,314 L784,328 C980,298 1170,352 1340,326 L1356,308 L1370,325 L1388,302 L1404,324 L1422,310 L1440,326 L1440,420 L0,420 Z"
            />
          </svg>
        </>
      )}

      {/* 2. NORTHERN LIGHTS */}
      {scene === 'aurora-night' && (
        <>
          <div className="scenic-sky scenic-sky-aurora" />

          <div className="scenic-stars">
            {STARS.slice(0, 20).map((star, i) => (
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
            {/* Bright North Star cross-flare */}
            <span className="scenic-star-flare" style={{ left: '53%', top: '11%' }} />
            <span className="scenic-shooting-star scenic-shooting-star-1" />
            <span className="scenic-shooting-star scenic-shooting-star-2" />
          </div>

          {/* Flowing aurora curtains + vertical ray shimmer */}
          <div className="scenic-aurora-band scenic-aurora-1" />
          <div className="scenic-aurora-band scenic-aurora-2" />
          <div className="scenic-aurora-band scenic-aurora-3" />
          <div className="scenic-aurora-pillars" />

          {/* Falling snow motes */}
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

          {/* Alpine peaks with snow facets, pine shores & glacial lake */}
          <svg
            className="scenic-landscape scenic-landscape-tall"
            viewBox="0 0 1440 440"
            preserveAspectRatio="none"
          >
            <path
              className="scenic-alpine-far"
              d="M0,260 L150,185 L270,242 L440,148 L600,235 L780,165 L950,240 L1145,155 L1305,228 L1440,192 L1440,360 L0,360 Z"
            />
            {/* Icy ridge facet highlights */}
            <path
              className="scenic-alpine-ice"
              d="M440,148 L474,218 L430,202 L404,225 Z M780,165 L816,228 L772,212 L750,230 Z M1145,155 L1182,224 L1138,205 L1116,228 Z"
            />
            <path
              className="scenic-alpine-near"
              d="M0,315 L180,252 L340,310 L540,242 L720,308 L940,248 L1160,312 L1340,264 L1440,295 L1440,360 L0,360 Z"
            />
            {/* Framing spruce/pine treeline on lake shores */}
            <path
              className="scenic-alpine-trees"
              d="M0,360 L0,315 L14,344 L28,302 L44,342 L60,310 L76,346 L94,322 L112,356 L190,356 L210,334 L224,356 L1220,356 L1242,332 L1260,356 L1284,320 L1304,352 L1326,306 L1348,348 L1372,298 L1396,344 L1418,312 L1440,342 L1440,360 Z"
            />
            <rect x="0" y="356" width="1440" height="84" className="scenic-lake-base" />
          </svg>
          <div className="scenic-lake-reflection" />
          <div className="scenic-lake-ripples" />
        </>
      )}

      {/* 3. COASTAL SWELL */}
      {scene === 'ocean-swell' && (
        <>
          <div className="scenic-sky scenic-sky-ocean" />

          <div className="scenic-stars scenic-dark-only">
            {STARS.slice(0, 14).map((star, i) => (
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
          <div className="scenic-cloud scenic-cloud-3" />

          <div className="scenic-orb scenic-orb-ocean" />
          <div className="scenic-shimmer" />

          {/* Gliding seabirds in light mode */}
          <svg
            className="scenic-birds scenic-birds-coastal scenic-light-only"
            viewBox="0 0 180 60"
            fill="none"
          >
            <path d="M16,28 Q22,20 28,27 Q34,20 40,28" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <path d="M64,16 Q69,10 74,16 Q79,10 84,16" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          </svg>

          {/* Distant headland + detailed lighthouse with sweeping beam */}
          <div className="scenic-lighthouse-wrap">
            <div className="scenic-lighthouse-beam" />
            <div className="scenic-lighthouse-lamp" />
            <svg viewBox="0 0 220 120" className="scenic-headland-svg" preserveAspectRatio="none">
              <path d="M0,120 L20,88 C60,72 130,68 220,76 L220,120 Z" className="scenic-headland-fill" />
              <path d="M132,74 L135,34 L145,34 L148,74 Z" className="scenic-headland-fill" />
              <rect x="131" y="32" width="18" height="4" rx="1" className="scenic-headland-fill" />
              <path d="M131,32 L140,21 L149,32 Z" className="scenic-headland-fill" />
              <rect x="138" y="45" width="4" height="6" rx="1" className="fill-[#fde68a]/80" />
            </svg>
          </div>

          {/* Gentle bobbing sailboat on the midground swell */}
          <svg className="scenic-sailboat" viewBox="0 0 64 56" fill="none">
            <path d="M28,42 L28,8 L48,38 Z" className="scenic-sail-main" />
            <path d="M25,42 L25,16 L12,38 Z" className="scenic-sail-jib" />
            <path d="M8,43 L54,43 L46,51 L15,51 Z" className="scenic-sail-hull" />
          </svg>

          {/* 4 rolling layered wave tracks with foam crest strokes */}
          <div className="scenic-wave-track scenic-wave-far">
            <svg viewBox="0 0 1440 240" preserveAspectRatio="none">
              <path d="M0,78 C180,48 360,108 540,78 C720,48 900,108 1080,78 C1260,48 1350,96 1440,78 L1440,240 L0,240 Z" />
            </svg>
            <svg viewBox="0 0 1440 240" preserveAspectRatio="none">
              <path d="M0,78 C180,48 360,108 540,78 C720,48 900,108 1080,78 C1260,48 1350,96 1440,78 L1440,240 L0,240 Z" />
            </svg>
          </div>

          <div className="scenic-wave-track scenic-wave-back">
            <svg viewBox="0 0 1440 240" preserveAspectRatio="none">
              <path d="M0,102 C180,58 360,146 540,102 C720,58 900,146 1080,102 C1260,58 1350,124 1440,102 L1440,240 L0,240 Z" />
              <path className="scenic-wave-foam" fill="none" d="M0,102 C180,58 360,146 540,102 C720,58 900,146 1080,102 C1260,58 1350,124 1440,102" />
            </svg>
            <svg viewBox="0 0 1440 240" preserveAspectRatio="none">
              <path d="M0,102 C180,58 360,146 540,102 C720,58 900,146 1080,102 C1260,58 1350,124 1440,102 L1440,240 L0,240 Z" />
              <path className="scenic-wave-foam" fill="none" d="M0,102 C180,58 360,146 540,102 C720,58 900,146 1080,102 C1260,58 1350,124 1440,102" />
            </svg>
          </div>

          <div className="scenic-wave-track scenic-wave-mid">
            <svg viewBox="0 0 1440 240" preserveAspectRatio="none">
              <path d="M0,126 C200,168 400,84 600,126 C800,168 1000,84 1200,126 C1320,152 1380,108 1440,126 L1440,240 L0,240 Z" />
              <path className="scenic-wave-foam" fill="none" d="M0,126 C200,168 400,84 600,126 C800,168 1000,84 1200,126 C1320,152 1380,108 1440,126" />
            </svg>
            <svg viewBox="0 0 1440 240" preserveAspectRatio="none">
              <path d="M0,126 C200,168 400,84 600,126 C800,168 1000,84 1200,126 C1320,152 1380,108 1440,126 L1440,240 L0,240 Z" />
              <path className="scenic-wave-foam" fill="none" d="M0,126 C200,168 400,84 600,126 C800,168 1000,84 1200,126 C1320,152 1380,108 1440,126" />
            </svg>
          </div>

          <div className="scenic-wave-track scenic-wave-front">
            <svg viewBox="0 0 1440 240" preserveAspectRatio="none">
              <path d="M0,156 C240,122 480,190 720,156 C960,122 1200,190 1440,156 L1440,240 L0,240 Z" />
              <path className="scenic-wave-foam" fill="none" d="M0,156 C240,122 480,190 720,156 C960,122 1200,190 1440,156" />
            </svg>
            <svg viewBox="0 0 1440 240" preserveAspectRatio="none">
              <path d="M0,156 C240,122 480,190 720,156 C960,122 1200,190 1440,156 L1440,240 L0,240 Z" />
              <path className="scenic-wave-foam" fill="none" d="M0,156 C240,122 480,190 720,156 C960,122 1200,190 1440,156" />
            </svg>
          </div>

          {/* Sparkling water glints */}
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

      {/* 4. LANTERN DUSK */}
      {scene === 'floating-lanterns' && (
        <>
          <div className="scenic-sky scenic-sky-lanterns" />

          <div className="scenic-stars scenic-dark-only">
            {STARS.slice(0, 20).map((star, i) => (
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

          {/* Floating warm embers */}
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

          {/* 13 depth-layered lanterns */}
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

          {/* Rolling dusk hills + lakeside pagoda + pond */}
          <svg
            className="scenic-landscape"
            viewBox="0 0 1440 420"
            preserveAspectRatio="none"
          >
            <path
              className="scenic-hill-far"
              d="M0,275 C260,220 460,295 740,248 C1010,205 1210,275 1440,238 L1440,368 L0,368 Z"
            />
            <path
              className="scenic-hill-near"
              d="M0,322 C310,278 610,348 960,298 C1180,268 1330,305 1440,292 L1440,368 L0,368 Z"
            />
            {/* Lakeside Pagoda Silhouette on right hill */}
            <g className="scenic-pagoda">
              <path d="M1178,242 L1200,226 L1222,242 Z" />
              <rect x="1186" y="242" width="28" height="14" />
              <path d="M1170,256 L1200,244 L1230,256 Z" />
              <rect x="1180" y="256" width="40" height="18" />
              <path d="M1162,274 L1200,260 L1238,274 Z" />
              <rect x="1174" y="274" width="52" height="24" />
              <rect x="1194" y="280" width="12" height="14" rx="2" className="scenic-pagoda-light" />
              <rect x="1196" y="261" width="8" height="8" rx="1" className="scenic-pagoda-light" />
            </g>
            <rect x="0" y="365" width="1440" height="55" className="scenic-pond-base" />
          </svg>
          <div className="scenic-pond-glow" />
          {/* Floating water lotus lanterns on the pond */}
          <div className="scenic-pond-lanterns">
            {POND_LANTERNS.map((p, i) => (
              <span
                key={i}
                className="scenic-pond-lantern"
                style={{ left: p.left, animationDelay: `${p.delay}s` }}
              />
            ))}
          </div>
        </>
      )}

      {/* 5. SAKURA BREEZE */}
      {scene === 'sakura-breeze' && (
        <>
          <div className="scenic-sky scenic-sky-sakura" />

          <div className="scenic-stars scenic-dark-only">
            {STARS.slice(0, 20).map((star, i) => (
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

          <div className="scenic-orb scenic-orb-sakura" />
          <div className="scenic-cloud scenic-cloud-1" />
          <div className="scenic-cloud scenic-cloud-2" />

          {/* Overhanging swaying sakura boughs (top-left & top-right) */}
          <svg className="scenic-bough scenic-bough-left" viewBox="0 0 320 180" fill="none">
            <path d="M-10,18 C60,30 130,52 215,96 C248,112 276,120 302,126" className="scenic-branch-stroke" strokeWidth="5" strokeLinecap="round" />
            <path d="M98,44 C132,30 165,24 205,30" className="scenic-branch-stroke" strokeWidth="3" strokeLinecap="round" />
            <circle cx="115" cy="36" r="14" className="scenic-blossom-fill" />
            <circle cx="134" cy="48" r="11" className="scenic-blossom-fill-alt" />
            <circle cx="185" cy="30" r="13" className="scenic-blossom-fill" />
            <circle cx="204" cy="42" r="9" className="scenic-blossom-fill-alt" />
            <circle cx="222" cy="96" r="15" className="scenic-blossom-fill" />
            <circle cx="246" cy="108" r="11" className="scenic-blossom-fill-alt" />
            <circle cx="286" cy="122" r="10" className="scenic-blossom-fill" />
          </svg>

          <svg className="scenic-bough scenic-bough-right" viewBox="0 0 280 160" fill="none">
            <path d="M290,14 C225,28 168,52 96,94 C66,112 42,118 20,122" className="scenic-branch-stroke" strokeWidth="4.5" strokeLinecap="round" />
            <circle cx="186" cy="46" r="13" className="scenic-blossom-fill" />
            <circle cx="164" cy="58" r="10" className="scenic-blossom-fill-alt" />
            <circle cx="104" cy="92" r="14" className="scenic-blossom-fill" />
            <circle cx="80" cy="104" r="10" className="scenic-blossom-fill-alt" />
            <circle cx="38" cy="118" r="9" className="scenic-blossom-fill" />
          </svg>

          {/* Snow-capped Mt. Fuji peak + foothills + Torii gate + lake */}
          <svg
            className="scenic-landscape"
            viewBox="0 0 1440 420"
            preserveAspectRatio="none"
          >
            <path
              className="scenic-sakura-peak"
              d="M360,350 C520,275 615,205 680,142 L760,142 C825,205 920,275 1080,350 Z"
            />
            <path
              className="scenic-sakura-snow"
              d="M680,142 L760,142 C778,162 798,180 818,198 L785,188 L758,202 L722,186 L690,200 L664,188 L624,196 C644,180 662,162 680,142 Z"
            />
            <path
              className="scenic-sakura-hill-far"
              d="M0,300 C240,250 460,310 720,285 C980,260 1200,315 1440,275 L1440,372 L0,372 Z"
            />
            <path
              className="scenic-sakura-hill-near"
              d="M0,340 C320,308 660,362 1040,320 C1220,300 1350,326 1440,316 L1440,372 L0,372 Z"
            />
            {/* Lakeside Torii Gate */}
            <g className="scenic-torii">
              <path d="M232,318 C258,324 282,324 308,318 L305,325 C282,330 258,330 235,325 Z" />
              <rect x="240" y="330" width="60" height="4" />
              <rect x="248" y="324" width="6" height="46" />
              <rect x="286" y="324" width="6" height="46" />
            </g>
            <rect x="0" y="370" width="1440" height="50" className="scenic-sakura-lake" />
          </svg>

          {/* Fluttering cherry blossom petals */}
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

      {/* 6. NEON RAIN */}
      {scene === 'cyber-rain' && (
        <>
          <div className="scenic-sky scenic-sky-rain" />

          <div className="scenic-neon-glow scenic-neon-glow-1" />
          <div className="scenic-neon-glow scenic-neon-glow-2" />

          {/* Gentle angled rain streaks */}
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

          {/* Animated gliding elevated monorail light streak */}
          <div className="scenic-monorail-track">
            <span className="scenic-monorail-train" />
          </div>

          {/* Detailed city skyline + spires + blinking beacons + neon strips + windows */}
          <svg
            className="scenic-landscape scenic-landscape-tall"
            viewBox="0 0 1440 440"
            preserveAspectRatio="none"
          >
            {/* Far skyline */}
            <path
              className="scenic-city-far"
              d="M0,360 L0,260 L75,260 L75,220 L145,220 L145,275 L210,275 L210,195 L295,195 L295,250 L365,250 L365,165 L445,165 L445,245 L525,245 L525,210 L610,210 L610,270 L690,270 L690,185 L775,185 L775,235 L850,235 L850,150 L935,150 L935,240 L1015,240 L1015,200 L1110,200 L1110,265 L1190,265 L1190,178 L1285,178 L1285,245 L1365,245 L1365,218 L1440,218 L1440,440 L0,440 Z"
            />
            {/* Near skyline */}
            <path
              className="scenic-city-near"
              d="M0,440 L0,295 L95,295 L95,255 L175,255 L175,320 L230,320 L230,215 L315,215 L315,310 L415,310 L415,180 L495,180 L495,305 L620,305 L620,230 L710,230 L710,318 L818,318 L818,162 L905,162 L905,295 L1025,295 L1025,218 L1115,218 L1115,312 L1215,312 L1215,192 L1310,192 L1310,260 L1390,260 L1390,300 L1440,300 L1440,440 Z"
            />
            {/* Rooftop spires & antennas */}
            <rect x="452" y="138" width="3" height="42" className="scenic-city-near" />
            <rect x="859" y="114" width="3.5" height="48" className="scenic-city-near" />
            <rect x="1260" y="152" width="3" height="40" className="scenic-city-near" />
            {/* Blinking red aviation beacons */}
            <circle cx="453.5" cy="138" r="3" className="scenic-beacon" />
            <circle cx="860.8" cy="114" r="3.5" className="scenic-beacon" style={{ animationDelay: '1.1s' }} />
            <circle cx="1261.5" cy="152" r="3" className="scenic-beacon" style={{ animationDelay: '0.6s' }} />
            {/* Vertical neon sign strips */}
            <rect x="484" y="198" width="4" height="58" rx="2" className="scenic-neon-strip-cyan" />
            <rect x="826" y="182" width="4" height="68" rx="2" className="scenic-neon-strip-gold" />
            <rect x="1224" y="212" width="4" height="50" rx="2" className="scenic-neon-strip-cyan" />
            {/* Twinkling city windows */}
            {CITY_WINDOWS.map((w, i) => (
              <rect
                key={i}
                x={w.x}
                y={w.y}
                width={w.w}
                height={w.h}
                rx="1"
                className={w.tone === 'cyan' ? 'scenic-win-cyan' : 'scenic-win-gold'}
                style={{ animationDelay: `${w.d}s` }}
              />
            ))}
          </svg>
          <div className="scenic-wet-sheen" />
        </>
      )}

      {/* 7. DESERT MIRAGE (NEW) */}
      {scene === 'desert-dunes' && (
        <>
          <div className="scenic-sky scenic-sky-desert" />

          {/* Night stars & shooting star */}
          <div className="scenic-stars scenic-dark-only">
            {STARS.slice(0, 20).map((star, i) => (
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

          {/* Desert sun / golden crescent */}
          <div className="scenic-orb scenic-orb-desert" />

          {/* Floating golden sand dust motes */}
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

          {/* Soaring desert hawk (light mode) */}
          <svg
            className="scenic-birds scenic-birds-desert scenic-light-only"
            viewBox="0 0 120 40"
            fill="none"
          >
            <path d="M22,22 Q34,10 46,20 Q58,10 70,22" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          </svg>

          {/* Drifting warm sand haze */}
          <div className="scenic-sand-haze" />

          {/* Sculpted wind-swept dunes + oasis palm silhouettes */}
          <svg
            className="scenic-landscape"
            viewBox="0 0 1440 420"
            preserveAspectRatio="none"
          >
            <path
              className="scenic-dune-far"
              d="M0,255 C220,185 410,205 650,268 C890,330 1120,175 1440,235 L1440,420 L0,420 Z"
            />
            <path
              className="scenic-dune-mid"
              d="M0,308 C240,232 470,318 760,268 C1020,224 1230,295 1440,270 L1440,420 L0,420 Z"
            />
            <path
              className="scenic-dune-rim"
              fill="none"
              d="M0,308 C240,232 470,318 760,268 C1020,224 1230,295 1440,270"
            />
            {/* Distant oasis palm silhouettes */}
            <g className="scenic-palms">
              <path d="M1140,285 Q1145,250 1152,228" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
              <path d="M1152,228 Q1136,220 1122,228 M1152,228 Q1140,212 1128,212 M1152,228 Q1168,216 1180,224 M1152,228 Q1166,224 1176,236" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
              <path d="M1184,292 Q1181,264 1176,246" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
              <path d="M1176,246 Q1162,240 1152,248 M1176,246 Q1190,238 1200,246 M1176,246 Q1186,248 1196,258" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            </g>
            <path
              className="scenic-dune-near"
              d="M0,352 C290,305 560,382 910,332 C1160,296 1310,342 1440,326 L1440,420 L0,420 Z"
            />
          </svg>
        </>
      )}

      {/* 8. DEEP COSMOS (NEW) */}
      {scene === 'cosmic-nebula' && (
        <>
          <div className="scenic-sky scenic-sky-cosmos" />

          {/* Swirling multi-tone nebula clouds */}
          <div className="scenic-nebula scenic-nebula-1" />
          <div className="scenic-nebula scenic-nebula-2" />
          <div className="scenic-nebula scenic-nebula-3" />

          {/* Deep starfield + cross-flares + 3 comets */}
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

          {/* Floating Ringed Planet */}
          <div className="scenic-planet-wrap">
            <div className="scenic-planet-ring scenic-planet-ring-back" />
            <div className="scenic-planet-body" />
            <div className="scenic-planet-ring scenic-planet-ring-front" />
          </div>
        </>
      )}
    </div>
  );
}

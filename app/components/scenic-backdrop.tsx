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
  { x: 5, y: 9, s: 2, d: 0 },
  { x: 11, y: 18, s: 1.4, d: 1.5 },
  { x: 17, y: 7, s: 2.2, d: 2.3 },
  { x: 23, y: 24, s: 1.5, d: 0.6 },
  { x: 29, y: 12, s: 2.1, d: 3.1 },
  { x: 35, y: 19, s: 1.3, d: 1.1 },
  { x: 42, y: 8, s: 1.9, d: 2.6 },
  { x: 48, y: 27, s: 1.5, d: 0.4 },
  { x: 54, y: 6, s: 2.4, d: 1.9 },
  { x: 60, y: 16, s: 1.6, d: 3.4 },
  { x: 66, y: 23, s: 1.4, d: 0.8 },
  { x: 72, y: 11, s: 2.1, d: 2.1 },
  { x: 78, y: 6, s: 1.5, d: 1.3 },
  { x: 84, y: 17, s: 2.2, d: 2.9 },
  { x: 90, y: 9, s: 1.7, d: 0.5 },
  { x: 95, y: 22, s: 1.5, d: 1.8 },
  { x: 14, y: 33, s: 1.4, d: 2.4 },
  { x: 38, y: 31, s: 1.6, d: 0.9 },
  { x: 63, y: 34, s: 1.5, d: 2.7 },
  { x: 87, y: 30, s: 1.4, d: 1.4 },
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
  { left: '43%', bottom: '20%', w: 26, delay: 0 },
  { left: '51%', bottom: '23%', w: 34, delay: 0.9 },
  { left: '47%', bottom: '16%', w: 42, delay: 1.7 },
  { left: '54%', bottom: '13%', w: 28, delay: 0.4 },
  { left: '45%', bottom: '9%', w: 48, delay: 2.2 },
  { left: '50%', bottom: '5%', w: 54, delay: 1.3 },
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

          {/* Stars & occasional shooting star in OLED dark mode */}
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

          {/* Sun / Golden Moon orb + breathing halo */}
          <div className="scenic-orb scenic-orb-golden" />

          {/* 3-layer drifting clouds */}
          <div className="scenic-cloud scenic-cloud-1" />
          <div className="scenic-cloud scenic-cloud-2" />
          <div className="scenic-cloud scenic-cloud-3" />

          {/* Gliding mountain birds (light mode) */}
          <svg
            className="scenic-birds scenic-light-only"
            viewBox="0 0 180 60"
            fill="none"
          >
            <path d="M12,26 Q18,18 24,25 Q30,18 36,26" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M58,14 Q63,8 68,14 Q73,8 78,14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M92,32 Q96,27 100,32 Q104,27 108,32" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>

          {/* Drifting valley mist */}
          <div className="scenic-mist scenic-mist-1" />

          {/* 4-layer mountain silhouettes */}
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
            <path
              className="scenic-ridge-mid"
              d="M0,312 C210,248 370,305 570,268 C760,232 930,312 1130,270 C1270,238 1365,268 1440,285 L1440,420 L0,420 Z"
            />
            <path
              className="scenic-ridge-near"
              d="M0,356 C240,320 430,368 690,330 C930,295 1170,356 1440,326 L1440,420 L0,420 Z"
            />
          </svg>
        </>
      )}

      {/* 2. NORTHERN LIGHTS */}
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
            <span className="scenic-shooting-star scenic-shooting-star-1" />
            <span className="scenic-shooting-star scenic-shooting-star-2" />
          </div>

          {/* 4 flowing aurora curtains + vertical ray shimmer */}
          <div className="scenic-aurora-band scenic-aurora-1" />
          <div className="scenic-aurora-band scenic-aurora-2" />
          <div className="scenic-aurora-band scenic-aurora-3" />
          <div className="scenic-aurora-pillars" />

          {/* Soft falling snow motes */}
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

          {/* Alpine peaks + reflective glacial lake */}
          <svg
            className="scenic-landscape scenic-landscape-tall"
            viewBox="0 0 1440 440"
            preserveAspectRatio="none"
          >
            <path
              className="scenic-alpine-far"
              d="M0,260 L150,185 L270,242 L440,148 L600,235 L780,165 L950,240 L1145,155 L1305,228 L1440,192 L1440,360 L0,360 Z"
            />
            <path
              className="scenic-alpine-near"
              d="M0,315 L180,252 L340,310 L540,242 L720,308 L940,248 L1160,312 L1340,264 L1440,295 L1440,360 L0,360 Z"
            />
            {/* Reflective glacial lake band */}
            <rect x="0" y="356" width="1440" height="84" className="scenic-lake-base" />
          </svg>
          <div className="scenic-lake-reflection" />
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

          {/* Distant headland + lighthouse with sweeping beam */}
          <div className="scenic-lighthouse-wrap">
            <div className="scenic-lighthouse-beam" />
            <div className="scenic-lighthouse-lamp" />
            <svg viewBox="0 0 220 120" className="scenic-headland-svg" preserveAspectRatio="none">
              <path d="M0,120 L20,88 C60,72 130,68 220,76 L220,120 Z" className="scenic-headland-fill" />
              <rect x="134" y="34" width="12" height="40" rx="2" className="scenic-headland-fill" />
              <path d="M131,36 L140,24 L149,36 Z" className="scenic-headland-fill" />
            </svg>
          </div>

          {/* 4 rolling layered wave tracks */}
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
            </svg>
            <svg viewBox="0 0 1440 240" preserveAspectRatio="none">
              <path d="M0,102 C180,58 360,146 540,102 C720,58 900,146 1080,102 C1260,58 1350,124 1440,102 L1440,240 L0,240 Z" />
            </svg>
          </div>

          <div className="scenic-wave-track scenic-wave-mid">
            <svg viewBox="0 0 1440 240" preserveAspectRatio="none">
              <path d="M0,126 C200,168 400,84 600,126 C800,168 1000,84 1200,126 C1320,152 1380,108 1440,126 L1440,240 L0,240 Z" />
            </svg>
            <svg viewBox="0 0 1440 240" preserveAspectRatio="none">
              <path d="M0,126 C200,168 400,84 600,126 C800,168 1000,84 1200,126 C1320,152 1380,108 1440,126 L1440,240 L0,240 Z" />
            </svg>
          </div>

          <div className="scenic-wave-track scenic-wave-front">
            <svg viewBox="0 0 1440 240" preserveAspectRatio="none">
              <path d="M0,156 C240,122 480,190 720,156 C960,122 1200,190 1440,156 L1440,240 L0,240 Z" />
            </svg>
            <svg viewBox="0 0 1440 240" preserveAspectRatio="none">
              <path d="M0,156 C240,122 480,190 720,156 C960,122 1200,190 1440,156 L1440,240 L0,240 Z" />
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

          {/* Rolling dusk hills + tranquil lantern-lit water reflection */}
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
            <rect x="0" y="365" width="1440" height="55" className="scenic-pond-base" />
          </svg>
          <div className="scenic-pond-glow" />
        </>
      )}

      {/* 5. SAKURA BREEZE (NEW) */}
      {scene === 'sakura-breeze' && (
        <>
          <div className="scenic-sky scenic-sky-sakura" />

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

          <div className="scenic-orb scenic-orb-sakura" />
          <div className="scenic-cloud scenic-cloud-1" />
          <div className="scenic-cloud scenic-cloud-2" />

          {/* Snow-capped iconic peak + layered foothills */}
          <svg
            className="scenic-landscape"
            viewBox="0 0 1440 420"
            preserveAspectRatio="none"
          >
            {/* Distant Fuji-inspired peak */}
            <path
              className="scenic-sakura-peak"
              d="M360,360 C520,285 615,215 680,152 L760,152 C825,215 920,285 1080,360 Z"
            />
            {/* Snow cap */}
            <path
              className="scenic-sakura-snow"
              d="M680,152 L760,152 C778,172 798,190 818,208 L785,198 L758,212 L722,196 L690,210 L664,198 L624,206 C644,190 662,172 680,152 Z"
            />
            <path
              className="scenic-sakura-hill-far"
              d="M0,310 C240,260 460,320 720,295 C980,270 1200,325 1440,285 L1440,420 L0,420 Z"
            />
            <path
              className="scenic-sakura-hill-near"
              d="M0,352 C320,318 660,378 1040,332 C1220,310 1350,336 1440,326 L1440,420 L0,420 Z"
            />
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

      {/* 6. NEON RAIN (NEW) */}
      {scene === 'cyber-rain' && (
        <>
          <div className="scenic-sky scenic-sky-rain" />

          {/* Ambient drifting neon/storm horizon glow */}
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

          {/* Layered city skyline silhouette + twinkling windows */}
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
        </>
      )}
    </div>
  );
}

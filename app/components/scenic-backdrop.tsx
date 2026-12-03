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
  { x: 44, y: 74, d: 2.2 },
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
  { left: '6%', size: 10, dur: 26, delay: -4, sway: 14, far: true },
  { left: '13%', size: 16, dur: 18, delay: -9, sway: 22, far: false },
  { left: '20%', size: 11, dur: 24, delay: -15, sway: -15, far: true },
  { left: '27%', size: 19, dur: 16, delay: -3, sway: 24, far: false },
  { left: '35%', size: 12, dur: 22, delay: -11, sway: -18, far: false },
  { left: '42%', size: 9, dur: 28, delay: -19, sway: 12, far: true },
  { left: '49%', size: 17, dur: 19, delay: -6, sway: -20, far: false },
  { left: '56%', size: 13, dur: 23, delay: -14, sway: 16, far: false },
  { left: '63%', size: 10, dur: 27, delay: -21, sway: -13, far: true },
  { left: '70%', size: 18, dur: 17, delay: -8, sway: 21, far: false },
  { left: '78%', size: 14, dur: 21, delay: -2, sway: -17, far: false },
  { left: '86%', size: 11, dur: 25, delay: -16, sway: 15, far: true },
  { left: '93%', size: 15, dur: 20, delay: -10, sway: -19, far: false },
];

const POND_LANTERNS = [
  { left: '14%', delay: 0 },
  { left: '32%', delay: -3 },
  { left: '48%', delay: -5 },
  { left: '64%', delay: -2 },
  { left: '79%', delay: -6 },
  { left: '90%', delay: -1 },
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
  { x: 108, y: 266, w: 6, h: 8, tone: 'gold', d: 0.3 },
  { x: 124, y: 266, w: 6, h: 8, tone: 'gold', d: 2.1 },
  { x: 124, y: 292, w: 6, h: 8, tone: 'cyan', d: 1.8 },
  { x: 144, y: 280, w: 6, h: 8, tone: 'gold', d: 0.9 },
  { x: 244, y: 228, w: 7, h: 9, tone: 'gold', d: 2.5 },
  { x: 264, y: 228, w: 7, h: 9, tone: 'cyan', d: 1.2 },
  { x: 264, y: 256, w: 7, h: 9, tone: 'gold', d: 0.9 },
  { x: 248, y: 290, w: 7, h: 9, tone: 'cyan', d: 3.2 },
  { x: 428, y: 194, w: 8, h: 10, tone: 'cyan', d: 1.2 },
  { x: 448, y: 194, w: 8, h: 10, tone: 'gold', d: 2.4 },
  { x: 452, y: 224, w: 8, h: 10, tone: 'gold', d: 2.9 },
  { x: 434, y: 262, w: 8, h: 10, tone: 'gold', d: 0.5 },
  { x: 456, y: 286, w: 8, h: 10, tone: 'cyan', d: 1.7 },
  { x: 638, y: 240, w: 7, h: 9, tone: 'cyan', d: 2.1 },
  { x: 660, y: 240, w: 7, h: 9, tone: 'gold', d: 0.6 },
  { x: 660, y: 274, w: 7, h: 9, tone: 'gold', d: 1.4 },
  { x: 836, y: 174, w: 8, h: 10, tone: 'gold', d: 0.7 },
  { x: 858, y: 174, w: 8, h: 10, tone: 'cyan', d: 3.1 },
  { x: 862, y: 206, w: 8, h: 10, tone: 'cyan', d: 2.6 },
  { x: 842, y: 248, w: 8, h: 10, tone: 'gold', d: 1.9 },
  { x: 866, y: 278, w: 8, h: 10, tone: 'gold', d: 0.4 },
  { x: 1040, y: 226, w: 7, h: 9, tone: 'cyan', d: 0.4 },
  { x: 1064, y: 226, w: 7, h: 9, tone: 'gold', d: 2.2 },
  { x: 1064, y: 262, w: 7, h: 9, tone: 'gold', d: 3.0 },
  { x: 1236, y: 204, w: 8, h: 10, tone: 'gold', d: 1.5 },
  { x: 1260, y: 204, w: 8, h: 10, tone: 'cyan', d: 0.8 },
  { x: 1260, y: 240, w: 8, h: 10, tone: 'cyan', d: 2.3 },
  { x: 1240, y: 274, w: 8, h: 10, tone: 'gold', d: 1.1 },
  { x: 1340, y: 268, w: 6, h: 8, tone: 'gold', d: 0.8 },
];

export default function ScenicBackdrop() {
  const [scene, setScene] = useState<SceneId>(DEFAULT_SCENE);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    setScene(getScenePreference());
    setPaused(document.hidden);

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

    const handleVisibility = () => {
      setPaused(document.hidden);
    };

    window.addEventListener(SCENE_CHANGE_EVENT, handleSceneChange);
    window.addEventListener('storage', handleStorage);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener(SCENE_CHANGE_EVENT, handleSceneChange);
      window.removeEventListener('storage', handleStorage);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  if (scene === 'minimal') {
    return <div className="liquid-backdrop" aria-hidden="true" />;
  }

  return (
    <div
      className={`scenic-backdrop scenic-${scene} ${paused ? 'scenic-paused' : ''}`}
      data-scene={scene}
      aria-hidden="true"
    >
      {/* 1. GOLDEN HORIZON (Default) — Firewatch-inspired flat-vector alpine vista */}
      {scene === 'golden-horizon' && (
        <>
          <div className="scenic-sky scenic-sky-golden" />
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

          <div className="scenic-orb scenic-orb-golden" />
          <div className="scenic-cloud scenic-cloud-1" />
          <div className="scenic-cloud scenic-cloud-2" />
          <div className="scenic-cloud scenic-cloud-3" />

          <svg className="scenic-birds scenic-light-only" viewBox="0 0 180 60" fill="none">
            <path d="M12,26 Q18,18 24,25 Q30,18 36,26" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M58,14 Q63,8 68,14 Q73,8 78,14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M92,32 Q96,27 100,32 Q104,27 108,32" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <svg className="scenic-birds scenic-birds-distant scenic-light-only" viewBox="0 0 120 40" fill="none">
            <path d="M14,20 Q18,15 22,20 Q26,15 30,20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M46,12 Q49,8 52,12 Q55,8 58,12" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
          </svg>

          <div className="scenic-mist scenic-mist-1" />

          {/* Detailed 5-layer flat-vector mountains, sunlit facets, valley river, fire-lookout tower & dense pines */}
          <svg className="scenic-landscape scenic-landscape-tall" viewBox="0 0 1440 440" preserveAspectRatio="none">
            {/* Layer 1: Distant hazy peaks */}
            <path
              className="scenic-ridge-distant"
              d="M0,220 L130,158 L250,195 L390,138 L525,202 L680,155 L825,208 L995,126 L1145,186 L1295,148 L1440,188 L1440,440 L0,440 Z"
            />
            {/* Layer 2: Far rocky mountain range */}
            <path
              className="scenic-ridge-far"
              d="M0,258 L175,182 L310,235 L475,172 L620,248 L800,186 L955,244 L1135,168 L1285,228 L1440,200 L1440,440 L0,440 Z"
            />
            {/* Flat-shaded sunlit mountain faces */}
            <path
              className="scenic-ridge-lit-face"
              d="M175,182 L222,248 L148,255 Z M475,172 L532,248 L448,252 Z M800,186 L855,252 L772,256 Z M1135,168 L1198,244 L1106,248 Z"
            />
            <path
              className="scenic-ridge-rim"
              fill="none"
              d="M0,258 L175,182 L310,235 L475,172 L620,248 L800,186 L955,244 L1135,168 L1285,228 L1440,200"
            />
            {/* Layer 3: Mid pine-forested valley slopes */}
            <path
              className="scenic-ridge-mid"
              d="M0,305 C180,252 340,296 540,270 C740,244 920,312 1120,266 C1265,232 1365,264 1440,280 L1440,440 L0,440 Z"
            />
            {/* Winding golden valley river catching the sunlight */}
            <path
              className="scenic-valley-river"
              d="M620,300 C650,316 580,334 640,352 C700,370 610,396 710,440 L768,440 C680,396 752,368 688,350 C636,334 692,316 650,300 Z"
            />
            {/* Wooden Fire Lookout Tower on left ridge */}
            <g className="scenic-lookout">
              <path d="M188,266 L216,252 L244,266 Z" />
              <rect x="196" y="266" width="40" height="16" />
              <rect x="202" y="270" width="28" height="7" className="scenic-pagoda-light" />
              <rect x="190" y="282" width="52" height="3.5" />
              <path d="M198,285 L190,330 M234,285 L242,330 M196,304 L236,318 M236,304 L196,318" stroke="currentColor" strokeWidth="3" />
            </g>
            {/* Layer 4: Foreground ridge with dense multi-height pine forest silhouettes */}
            <path
              className="scenic-ridge-near"
              d="M0,344 L14,316 L24,338 L38,298 L52,336 L64,312 L78,342 L94,320 L108,348 C210,322 330,356 460,342 L474,318 L486,338 L502,304 L516,336 L530,316 L544,344 C640,346 740,356 840,336 L856,310 L870,334 L886,296 L902,332 L918,312 L934,340 C1040,322 1140,348 1240,328 L1258,298 L1272,326 L1290,286 L1308,324 L1326,300 L1342,328 L1360,290 L1378,326 L1396,304 L1412,330 L1428,308 L1440,326 L1440,440 L0,440 Z"
            />
          </svg>
        </>
      )}

      {/* 2. NORTHERN LIGHTS — Alto's Odyssey-style faceted peaks, A-frame cabin & mirrored glacial lake */}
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
            <span className="scenic-star-flare" style={{ left: '53%', top: '11%' }} />
            <span className="scenic-shooting-star scenic-shooting-star-1" />
            <span className="scenic-shooting-star scenic-shooting-star-2" />
          </div>

          <div className="scenic-aurora-band scenic-aurora-1" />
          <div className="scenic-aurora-band scenic-aurora-2" />
          <div className="scenic-aurora-band scenic-aurora-3" />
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

          <svg className="scenic-landscape scenic-landscape-tall" viewBox="0 0 1440 440" preserveAspectRatio="none">
            {/* Jagged alpine peaks */}
            <path
              className="scenic-alpine-far"
              d="M0,260 L150,185 L270,242 L440,142 L600,235 L780,158 L950,240 L1145,148 L1305,228 L1440,192 L1440,350 L0,350 Z"
            />
            {/* Crisp flat-shaded snow & ice faces */}
            <path
              className="scenic-alpine-ice"
              d="M150,185 L186,244 L138,236 Z M440,142 L488,228 L434,208 L402,232 Z M780,158 L826,232 L772,216 L746,236 Z M1145,148 L1194,230 L1138,208 L1112,234 Z"
            />
            <path
              className="scenic-alpine-near"
              d="M0,310 L180,248 L340,308 L540,238 L720,306 L940,244 L1160,310 L1340,260 L1440,292 L1440,350 L0,350 Z"
            />
            {/* Cozy A-frame cabin with warm glowing window on left shore */}
            <g className="scenic-cabin">
              <path d="M236,350 L264,302 L292,350 Z" />
              <polygon points="256,348 264,322 272,348" className="scenic-pagoda-light" />
              <rect x="276" y="308" width="5" height="14" />
            </g>
            {/* Detailed spruce forest silhouettes framing both shores */}
            <path
              className="scenic-alpine-trees"
              d="M0,352 L0,304 L14,336 L26,288 L42,334 L56,298 L72,338 L88,284 L106,336 L124,306 L140,342 L158,296 L176,340 L194,314 L212,348 L314,348 L330,322 L346,348 L1120,348 L1140,320 L1158,348 L1182,306 L1202,344 L1224,292 L1246,340 L1268,308 L1288,344 L1312,286 L1336,338 L1358,300 L1382,340 L1406,292 L1426,334 L1440,314 L1440,352 Z"
            />
            {/* Glacial lake + mirrored inverted peak silhouette */}
            <rect x="0" y="348" width="1440" height="92" className="scenic-lake-base" />
            <path
              className="scenic-lake-mirror"
              d="M270,350 L440,424 L600,350 L780,416 L950,350 L1145,420 L1305,350 Z"
            />
          </svg>
          <div className="scenic-lake-reflection" />
          <div className="scenic-lake-ripples" />
        </>
      )}

      {/* 3. COASTAL SWELL — Flat-vector striped lighthouse, cottage, sea-stack arch, sailboat & foam waves */}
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

          <svg className="scenic-birds scenic-birds-coastal scenic-light-only" viewBox="0 0 180 60" fill="none">
            <path d="M16,28 Q22,20 28,27 Q34,20 40,28" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <path d="M64,16 Q69,10 74,16 Q79,10 84,16" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          </svg>

          {/* Distant sea-stack rock arch on left horizon */}
          <svg className="scenic-seastack" viewBox="0 0 180 90" preserveAspectRatio="none">
            <path
              className="scenic-headland-fill"
              d="M0,90 L14,48 C28,26 58,20 82,34 L108,54 C124,42 146,44 166,90 L124,90 C118,68 94,64 84,90 Z"
            />
          </svg>

          {/* Coastal cliff + classic red/white striped lighthouse + keeper's cottage + sweeping beam */}
          <div className="scenic-lighthouse-wrap">
            <div className="scenic-lighthouse-beam" />
            <div className="scenic-lighthouse-lamp" />
            <svg viewBox="0 0 240 130" className="scenic-headland-svg" preserveAspectRatio="none">
              <path d="M0,130 L24,92 C66,74 142,68 240,76 L240,130 Z" className="scenic-headland-fill" />
              <path d="M46,130 L68,98 C108,84 176,80 240,86 L240,130 Z" className="scenic-headland-mid" />
              {/* Keeper's cottage */}
              <path d="M160,76 L178,62 L196,76 Z" className="scenic-headland-fill" />
              <rect x="163" y="76" width="30" height="16" className="scenic-headland-fill" />
              <rect x="174" y="80" width="7" height="7" rx="1" className="scenic-pagoda-light" />
              {/* Striped lighthouse tower */}
              <path d="M132,82 L136,34 L148,34 L152,82 Z" className="scenic-lighthouse-body" />
              <path d="M134,58 L150,58 L151,68 L133,68 Z" className="scenic-lighthouse-stripe" />
              <path d="M135,40 L149,40 L150,48 L134,48 Z" className="scenic-lighthouse-stripe" />
              <rect x="132" y="31" width="20" height="4" rx="1" className="scenic-headland-fill" />
              <path d="M133,31 L142,19 L151,31 Z" className="scenic-lighthouse-stripe" />
            </svg>
          </div>

          {/* Bobbing flat-vector sailboat */}
          <svg className="scenic-sailboat" viewBox="0 0 64 56" fill="none">
            <path d="M28,42 L28,8 L48,38 Z" className="scenic-sail-main" />
            <path d="M25,42 L25,16 L12,38 Z" className="scenic-sail-jib" />
            <path d="M8,43 L54,43 L46,51 L15,51 Z" className="scenic-sail-hull" />
          </svg>

          {/* 4 rolling wave tracks with crisp foam crests */}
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

      {/* 4. LANTERN DUSK — Curved-eave pagoda, arched wooden bridge, 13 rising lanterns & floating lotus pond */}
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

          <svg className="scenic-landscape scenic-landscape-tall" viewBox="0 0 1440 440" preserveAspectRatio="none">
            <path
              className="scenic-hill-far"
              d="M0,275 C260,220 460,295 740,248 C1010,205 1210,275 1440,238 L1440,368 L0,368 Z"
            />
            <path
              className="scenic-hill-near"
              d="M0,322 C310,278 610,348 960,298 C1180,268 1330,305 1440,292 L1440,368 L0,368 Z"
            />
            {/* Arched wooden footbridge spanning the left cove */}
            <g className="scenic-pagoda">
              <path d="M120,368 Q230,318 340,368 L322,368 Q230,330 138,368 Z" />
              <path d="M124,358 Q230,308 336,358" fill="none" stroke="currentColor" strokeWidth="3.5" />
              <rect x="172" y="336" width="4" height="16" />
              <rect x="228" y="324" width="4" height="16" />
              <rect x="284" y="336" width="4" height="16" />
            </g>
            {/* Multi-tiered curved-eave Pagoda on right bluff */}
            <g className="scenic-pagoda">
              <rect x="1198" y="198" width="4" height="18" />
              <path d="M1174,230 Q1200,220 1226,230 L1200,212 Z" />
              <rect x="1186" y="230" width="28" height="16" />
              <path d="M1164,252 Q1200,240 1236,252 L1200,236 Z" />
              <rect x="1178" y="252" width="44" height="20" />
              <path d="M1154,278 Q1200,264 1246,278 L1200,260 Z" />
              <rect x="1170" y="278" width="60" height="28" />
              {/* Glowing pagoda windows & hanging eaves lanterns */}
              <rect x="1194" y="284" width="12" height="16" rx="2" className="scenic-pagoda-light" />
              <rect x="1195" y="258" width="10" height="9" rx="1.5" className="scenic-pagoda-light" />
              <circle cx="1160" cy="283" r="3" className="scenic-pagoda-light" />
              <circle cx="1240" cy="283" r="3" className="scenic-pagoda-light" />
            </g>
            <rect x="0" y="365" width="1440" height="75" className="scenic-pond-base" />
          </svg>
          <div className="scenic-pond-glow" />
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

      {/* 5. SAKURA BREEZE — Flat-vector Mt. Fuji, Torii + lake reflection, shrine & overhanging blossom boughs */}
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

          {/* Overhanging swaying sakura boughs */}
          <svg className="scenic-bough scenic-bough-left" viewBox="0 0 340 190" fill="none">
            <path d="M-10,18 C64,30 136,54 222,98 C258,116 286,124 316,130" className="scenic-branch-stroke" strokeWidth="5.5" strokeLinecap="round" />
            <path d="M98,44 C136,28 172,22 216,30" className="scenic-branch-stroke" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M160,68 C176,96 184,118 194,142" className="scenic-branch-stroke" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="96" cy="36" r="15" className="scenic-blossom-fill" />
            <circle cx="118" cy="48" r="12" className="scenic-blossom-fill-alt" />
            <circle cx="148" cy="28" r="13" className="scenic-blossom-fill" />
            <circle cx="188" cy="30" r="14" className="scenic-blossom-fill-alt" />
            <circle cx="212" cy="40" r="10" className="scenic-blossom-fill" />
            <circle cx="188" cy="126" r="13" className="scenic-blossom-fill-alt" />
            <circle cx="226" cy="98" r="16" className="scenic-blossom-fill" />
            <circle cx="252" cy="112" r="12" className="scenic-blossom-fill-alt" />
            <circle cx="294" cy="126" r="11" className="scenic-blossom-fill" />
          </svg>

          <svg className="scenic-bough scenic-bough-right" viewBox="0 0 300 170" fill="none">
            <path d="M310,14 C240,28 178,54 102,96 C70,114 44,120 20,124" className="scenic-branch-stroke" strokeWidth="5" strokeLinecap="round" />
            <path d="M210,44 C180,30 148,26 118,34" className="scenic-branch-stroke" strokeWidth="2.8" strokeLinecap="round" />
            <circle cx="214" cy="42" r="14" className="scenic-blossom-fill" />
            <circle cx="188" cy="54" r="11" className="scenic-blossom-fill-alt" />
            <circle cx="144" cy="32" r="12" className="scenic-blossom-fill" />
            <circle cx="110" cy="92" r="15" className="scenic-blossom-fill-alt" />
            <circle cx="84" cy="106" r="11" className="scenic-blossom-fill" />
            <circle cx="42" cy="120" r="10" className="scenic-blossom-fill-alt" />
          </svg>

          <svg className="scenic-landscape scenic-landscape-tall" viewBox="0 0 1440 440" preserveAspectRatio="none">
            {/* Mt. Fuji + two-tone snow cap */}
            <path
              className="scenic-sakura-peak"
              d="M350,352 C515,272 615,200 680,136 L760,136 C825,200 925,272 1090,352 Z"
            />
            <path
              className="scenic-sakura-peak-shadow"
              d="M720,136 L760,136 C825,200 925,272 1090,352 L760,352 Z"
            />
            <path
              className="scenic-sakura-snow"
              d="M680,136 L760,136 C778,158 798,178 820,196 L786,186 L758,202 L722,184 L690,200 L664,186 L622,194 C644,176 662,158 680,136 Z"
            />
            <path
              className="scenic-sakura-hill-far"
              d="M0,300 C240,250 460,310 720,285 C980,260 1200,315 1440,275 L1440,368 L0,368 Z"
            />
            <path
              className="scenic-sakura-hill-near"
              d="M0,338 C320,306 660,360 1040,318 C1220,298 1350,324 1440,314 L1440,368 L0,368 Z"
            />
            {/* Distant shrine pagoda on right shore */}
            <g className="scenic-sakura-hill-near">
              <path d="M1110,278 L1128,266 L1146,278 Z" />
              <rect x="1118" y="278" width="20" height="12" />
              <path d="M1104,292 L1128,280 L1152,292 Z" />
              <rect x="1114" y="292" width="28" height="24" />
            </g>
            {/* Lakeside Vermilion Torii Gate */}
            <g className="scenic-torii">
              <path d="M230,314 C258,321 282,321 310,314 L306,322 C282,327 258,327 234,322 Z" />
              <rect x="238" y="327" width="64" height="4.5" />
              <rect x="247" y="321" width="6.5" height="48" />
              <rect x="286" y="321" width="6.5" height="48" />
            </g>
            {/* Tranquil lake + inverted Torii & Fuji reflections */}
            <rect x="0" y="366" width="1440" height="74" className="scenic-sakura-lake" />
            <g className="scenic-torii-reflect">
              <rect x="247" y="368" width="6.5" height="36" />
              <rect x="286" y="368" width="6.5" height="36" />
              <rect x="238" y="394" width="64" height="4" />
            </g>
          </svg>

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

      {/* 6. NEON RAIN — 3-tier cyberpunk skyline, skybridges, beacons, neon strips, monorail & bay reflection */}
      {scene === 'cyber-rain' && (
        <>
          <div className="scenic-sky scenic-sky-rain" />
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

          <svg className="scenic-landscape scenic-landscape-tall" viewBox="0 0 1440 440" preserveAspectRatio="none">
            {/* Far skyline */}
            <path
              className="scenic-city-far"
              d="M0,360 L0,256 L75,256 L75,214 L145,214 L145,270 L210,270 L210,188 L295,188 L295,246 L365,246 L365,158 L445,158 L445,240 L525,240 L525,204 L610,204 L610,266 L690,266 L690,178 L775,178 L775,232 L850,232 L850,144 L935,144 L935,236 L1015,236 L1015,196 L1110,196 L1110,260 L1190,260 L1190,172 L1285,172 L1285,240 L1365,240 L1365,214 L1440,214 L1440,440 L0,440 Z"
            />
            {/* Elevated skybridges connecting towers */}
            <rect x="310" y="254" width="110" height="7" className="scenic-city-near" />
            <rect x="900" y="246" width="130" height="7" className="scenic-city-near" />
            {/* Near architectural skyline */}
            <path
              className="scenic-city-near"
              d="M0,440 L0,295 L95,295 L95,255 L175,255 L175,320 L230,320 L230,215 L315,215 L315,310 L415,310 L415,180 L495,180 L495,305 L620,305 L620,230 L710,230 L710,318 L818,318 L818,162 L905,162 L905,295 L1025,295 L1025,218 L1115,218 L1115,312 L1215,312 L1215,192 L1310,192 L1310,260 L1390,260 L1390,300 L1440,300 L1440,440 Z"
            />
            {/* Rooftop spires & blinking red aviation beacons */}
            <rect x="452" y="134" width="3" height="46" className="scenic-city-near" />
            <rect x="859" y="110" width="3.5" height="52" className="scenic-city-near" />
            <rect x="1260" y="148" width="3" height="44" className="scenic-city-near" />
            <circle cx="453.5" cy="134" r="3" className="scenic-beacon" />
            <circle cx="860.8" cy="110" r="3.5" className="scenic-beacon" style={{ animationDelay: '1.1s' }} />
            <circle cx="1261.5" cy="148" r="3" className="scenic-beacon" style={{ animationDelay: '0.6s' }} />
            {/* Glowing vertical neon sign strips */}
            <rect x="298" y="232" width="3.5" height="46" rx="1.5" className="scenic-neon-strip-gold" />
            <rect x="484" y="196" width="4" height="62" rx="2" className="scenic-neon-strip-cyan" />
            <rect x="826" y="178" width="4" height="72" rx="2" className="scenic-neon-strip-gold" />
            <rect x="1032" y="234" width="3.5" height="44" rx="1.5" className="scenic-neon-strip-cyan" />
            <rect x="1224" y="210" width="4" height="54" rx="2" className="scenic-neon-strip-cyan" />
            {/* 29 twinkling city windows */}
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

      {/* 7. DESERT MIRAGE — Journey/Monument Valley two-tone sculpted dunes, mesas, oasis pool, palms & caravan */}
      {scene === 'desert-dunes' && (
        <>
          <div className="scenic-sky scenic-sky-desert" />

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

          <div className="scenic-orb scenic-orb-desert" />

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

          <svg className="scenic-birds scenic-birds-desert scenic-light-only" viewBox="0 0 120 40" fill="none">
            <path d="M22,22 Q34,10 46,20 Q58,10 70,22" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          </svg>

          <div className="scenic-sand-haze" />

          <svg className="scenic-landscape scenic-landscape-tall" viewBox="0 0 1440 440" preserveAspectRatio="none">
            {/* Distant flat-topped sandstone mesas / buttes */}
            <path
              className="scenic-mesa"
              d="M80,255 L118,210 L212,210 L244,255 Z M980,248 L1010,208 L1082,208 L1106,248 Z"
            />
            {/* Far wind-swept dunes */}
            <path
              className="scenic-dune-far"
              d="M0,258 C220,192 410,210 650,274 C890,334 1120,182 1440,240 L1440,440 L0,440 Z"
            />
            {/* Mid sculpted dune + crisp shadowed leeward slope */}
            <path
              className="scenic-dune-mid"
              d="M0,312 C240,236 470,322 760,272 C1020,228 1230,298 1440,274 L1440,440 L0,440 Z"
            />
            <path
              className="scenic-dune-shadow"
              d="M240,264 C340,286 430,326 520,360 L0,360 L0,312 Z M1020,250 C1120,278 1210,320 1310,360 L880,360 Z"
            />
            <path
              className="scenic-dune-rim"
              fill="none"
              d="M0,312 C240,236 470,322 760,272 C1020,228 1230,298 1440,274"
            />
            {/* Tiny distant camel caravan cresting the left dune */}
            <g className="scenic-palms">
              <path d="M352,292 C355,286 361,286 364,292 L366,298 L363,298 L362,294 L355,294 L354,298 L351,298 Z" />
              <path d="M374,295 C377,289 383,289 386,295 L388,301 L385,301 L384,297 L377,297 L376,301 L373,301 Z" />
              <path d="M396,298 C399,292 405,292 408,298 L410,304 L407,304 L406,300 L399,300 L398,304 L395,304 Z" />
            </g>
            {/* Shimmering turquoise desert oasis pool + 5 oasis palms */}
            <ellipse cx="1156" cy="316" rx="76" ry="12" className="scenic-oasis-pool" />
            <g className="scenic-palms">
              <path d="M1098,312 Q1102,278 1108,256" fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" />
              <path d="M1108,256 Q1094,250 1082,258 M1108,256 Q1098,242 1088,244 M1108,256 Q1122,246 1134,254 M1108,256 Q1120,254 1128,264" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M1142,306 Q1147,266 1155,240" fill="none" stroke="currentColor" strokeWidth="4.2" strokeLinecap="round" />
              <path d="M1155,240 Q1138,232 1124,240 M1155,240 Q1142,222 1130,224 M1155,240 Q1172,226 1184,236 M1155,240 Q1170,236 1180,248" fill="none" stroke="currentColor" strokeWidth="2.7" strokeLinecap="round" />
              <path d="M1190,310 Q1187,280 1182,260" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" />
              <path d="M1182,260 Q1168,254 1158,262 M1182,260 Q1196,252 1206,260 M1182,260 Q1194,262 1202,272" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" />
              <path d="M1224,314 Q1228,288 1234,270" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
              <path d="M1234,270 Q1220,264 1212,272 M1234,270 Q1246,262 1256,270" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            </g>
            {/* Foreground sweeping dune */}
            <path
              className="scenic-dune-near"
              d="M0,362 C290,315 560,392 910,342 C1160,306 1310,352 1440,336 L1440,440 L0,440 Z"
            />
          </svg>
        </>
      )}

      {/* 8. DEEP COSMOS — Flat-vector ringed gas giant, orbiting moon, crescent exoplanet, orbital rings & comets */}
      {scene === 'cosmic-nebula' && (
        <>
          <div className="scenic-sky scenic-sky-cosmos" />

          <div className="scenic-nebula scenic-nebula-1" />
          <div className="scenic-nebula scenic-nebula-2" />
          <div className="scenic-nebula scenic-nebula-3" />

          {/* Subtle geometric orbital rings */}
          <div className="scenic-orbit-arc scenic-orbit-arc-1" />
          <div className="scenic-orbit-arc scenic-orbit-arc-2" />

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

          {/* Distant crescent exoplanet (lower-left) */}
          <div className="scenic-exoplanet" />

          {/* Banded Ringed Gas Giant + Orbiting Moon (upper-right) */}
          <div className="scenic-planet-wrap">
            <div className="scenic-planet-ring scenic-planet-ring-back" />
            <div className="scenic-planet-body">
              <div className="scenic-planet-bands" />
            </div>
            <div className="scenic-planet-ring scenic-planet-ring-front" />
            <span className="scenic-planet-moon" />
          </div>
        </>
      )}
    </div>
  );
}

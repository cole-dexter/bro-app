export type SceneId =
  | 'golden-horizon'
  | 'aurora-night'
  | 'ocean-swell'
  | 'floating-lanterns'
  | 'sakura-breeze'
  | 'cyber-rain'
  | 'desert-dunes'
  | 'cosmic-nebula'
  | 'minimal';

export interface SceneOption {
  id: SceneId;
  name: string;
  tagline: string;
}

export const SCENE_STORAGE_KEY = 'bro-scene';
export const SCENE_CHANGE_EVENT = 'bro-scene-change';
export const DEFAULT_SCENE: SceneId = 'golden-horizon';

export const SCENES: SceneOption[] = [
  {
    id: 'golden-horizon',
    name: 'Golden Horizon',
    tagline: 'Sunbeams, pines & drifting mist',
  },
  {
    id: 'aurora-night',
    name: 'Northern Lights',
    tagline: 'Aurora curtains & glacial lake',
  },
  {
    id: 'ocean-swell',
    name: 'Coastal Swell',
    tagline: 'Sailboat, waves & lighthouse',
  },
  {
    id: 'floating-lanterns',
    name: 'Lantern Dusk',
    tagline: 'Pagoda, lanterns & embers',
  },
  {
    id: 'sakura-breeze',
    name: 'Sakura Breeze',
    tagline: 'Blossom boughs, torii & petals',
  },
  {
    id: 'cyber-rain',
    name: 'Neon Rain',
    tagline: 'Skyline beacons, rail & rain',
  },
  {
    id: 'desert-dunes',
    name: 'Desert Mirage',
    tagline: 'Sculpted dunes, palms & haze',
  },
  {
    id: 'cosmic-nebula',
    name: 'Deep Cosmos',
    tagline: 'Ringed planet, nebula & comets',
  },
  {
    id: 'minimal',
    name: 'Pure Minimal',
    tagline: 'Clean ambient glass & OLED black',
  },
];

const VALID_SCENE_IDS = new Set<string>(SCENES.map((s) => s.id));

export function isValidScene(value: string | null | undefined): value is SceneId {
  return typeof value === 'string' && VALID_SCENE_IDS.has(value);
}

export function getScenePreference(): SceneId {
  if (typeof window === 'undefined') return DEFAULT_SCENE;
  try {
    const saved = localStorage.getItem(SCENE_STORAGE_KEY);
    if (isValidScene(saved)) return saved;
    const attr = document.documentElement.dataset.scene;
    if (isValidScene(attr)) return attr;
  } catch {
    // ignore storage access errors
  }
  return DEFAULT_SCENE;
}

export function setScenePreference(scene: SceneId): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(SCENE_STORAGE_KEY, scene);
  } catch {
    // ignore storage quota/privacy errors
  }
  document.documentElement.dataset.scene = scene;
  window.dispatchEvent(new CustomEvent<SceneId>(SCENE_CHANGE_EVENT, { detail: scene }));
}

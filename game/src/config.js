// Jack Phil: Ring Rush — tuning numbers and colours in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to
// the window, so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720, floorY: 620 };

/** The simulation's fixed step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

export const PLAYER = {
  width: 84,
  height: 118,
  speed: 620,
  invulnerable: 1.5,
  punchCooldown: 0.35,
  punchTime: 0.22,
  punchReach: 130,
  punchWidth: 110,
};

export const LIVES = 3;

export const GLOVE = {
  width: 54,
  height: 54,
  speed: 250,
  speedPerWave: 32,
  speedJitter: 90,
  interval: 0.62,
  intervalScale: 0.88,
  minInterval: 0.18,
  punchPoints: 25,
};

export const BELT = {
  size: 34,
  speed: 190,
  speedPerWave: 14,
  interval: 1.5,
  intervalJitter: 0.9,
  points: 10,
};

export const FOE = {
  width: 96,
  height: 110,
  speed: 130,
  speedPerWave: 10,
  interval: 9,
  punchPoints: 50,
};

/** Seconds of play per wave; speeds and spawn rates stop growing at max wave. */
export const WAVE = { seconds: 15, max: 12 };

/** Opponents, one per wave, cycling after the named three. */
export const OPPONENTS = [
  { name: 'THE GIANT', color: '#8b5cf6', skin: '#d9a066' },
  { name: 'ROCCO THE LOUDMOUTH', color: '#22c55e', skin: '#e8b98a' },
  { name: "THE EX'S NEW BOYFRIEND", color: '#f97316', skin: '#c98a5e' },
];

export function opponentForWave(wave) {
  return OPPONENTS[(wave - 1) % OPPONENTS.length];
}

/** How many falling things can exist at once; the pool is allocated once. */
export const POOL_SIZE = 72;

export const PALETTE = {
  backdrop: '#0d0f16',
  crowdBack: '#171a26',
  ringApron: '#1e2436',
  ringFloor: '#2b3a67',
  ringFloorLight: '#33477e',
  ropeRed: '#e5534b',
  ropeWhite: '#eef1f5',
  ropeBlue: '#4fc3f7',
  post: '#3a4258',
  jackSuit: '#1f2a44',
  jackShirt: '#f5f0e6',
  jackTie: '#c0392b',
  jackSkin: '#e8b98a',
  jackHair: '#2b2b2b',
  jackGlove: '#c0392b',
  glove: '#e5534b',
  gloveCuff: '#f5f0e6',
  belt: '#f2c94c',
  beltGem: '#e5534b',
  panel: '#202634',
  text: '#f4f6fa',
  muted: '#aab2c2',
  gold: '#f2c94c',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'jack-phil-ring-rush.best';

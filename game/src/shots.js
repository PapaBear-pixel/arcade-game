// The screenshot scenes behind ?shot=start|play|end. Each one plays the
// real rules forward from a fresh world for a fixed number of steps,
// steered by a simple autopilot (keep clear of falling gloves, chase the
// lowest belt, punch anything in range), so the frame is what a short game
// really looks like and the same seed always gives the same frame.
import { FIELD, PLAYER, STEP } from './config.js';
import { EVENT_OVER, KIND_BELT, KIND_GLOVE } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 5;
const PLAY_SECONDS = 26;
const END_LIMIT_SECONDS = 600;
const HORIZON_PLAY = 0.7;
const HORIZON_END = 0.2;
const SAMPLE = 1 / 30;
const DIRECTIONS = [0, -1, 1];
const MARGIN = 12;

/** Seconds until moving in `direction` runs Jack into a glove; Infinity when never. */
function timeToHit(state, direction, horizon) {
  const player = state.player;
  for (let t = SAMPLE; t <= horizon; t += SAMPLE) {
    const x = Math.min(FIELD.width - player.width, Math.max(0, player.x + direction * PLAYER.speed * t));
    for (const item of state.items) {
      if (!item.active || item.kind === KIND_BELT) continue;
      const y = item.y + item.speed * t;
      if (y + item.height > player.y && y < player.y + player.height
        && item.x < x + player.width + MARGIN && item.x + item.width > x - MARGIN) return t;
    }
  }
  return Infinity;
}

function punchInRange(state) {
  const player = state.player;
  const top = player.y - PLAYER.punchReach;
  for (const item of state.items) {
    if (!item.active || item.kind === KIND_BELT) continue;
    if (item.y + item.height > top && item.y < player.y + 20
      && item.x + item.width > player.x - 20 && item.x < player.x + player.width + 20) return true;
  }
  return false;
}

/** Of the safe ways to move, the one toward the lowest belt (or the centre). */
function autopilot(state, horizon, canPunch) {
  const player = state.player;
  let belt = null;
  for (const item of state.items) {
    if (item.active && item.kind === KIND_BELT && (belt === null || item.y > belt.y)) belt = item;
  }
  const target = belt === null ? FIELD.width / 2 : belt.x + belt.width / 2;
  const centre = player.x + player.width / 2;
  const wanted = target > centre + 8 ? 1 : target < centre - 8 ? -1 : 0;
  let best = wanted;
  let bestTime = timeToHit(state, wanted, horizon);
  for (const dir of DIRECTIONS) {
    if (bestTime === Infinity) break;
    const time = timeToHit(state, dir, horizon);
    if (time > bestTime) { bestTime = time; best = dir; }
  }
  return { direction: best, punch: canPunch && punchInRange(state) };
}

/** Set `world` to the named scene and return the screen to draw and the best score. */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end') {
    for (let i = 0; i < START_SECONDS / STEP; i += 1) world.step(STEP, 0, false, true);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  const limit = name === 'end' ? END_LIMIT_SECONDS : PLAY_SECONDS;
  const horizon = name === 'end' ? HORIZON_END : HORIZON_PLAY;
  const canPunch = name === 'play';
  for (let i = 0; i < limit / STEP; i += 1) {
    const move = autopilot(world.state, horizon, canPunch);
    if (world.step(STEP, move.direction, move.punch, false) & EVENT_OVER) break;
  }
  const over = world.state.lives === 0;
  return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
}

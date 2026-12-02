// The game's rules and state, with no drawing and no browser in it: Jack,
// the falling gloves, belts and challenger boxers, punching, collisions,
// score, lives and wave. step() advances one fixed step and returns what
// happened as bit flags, so the caller can react without the world knowing
// about screens or sound. Nothing here allocates after createWorld returns.
import {
  BELT, FIELD, FOE, GLOVE, LIVES, OPPONENTS, PLAYER, POOL_SIZE, WAVE,
} from './config.js';

export const KIND_GLOVE = 0;
export const KIND_BELT = 1;
export const KIND_FOE = 2;

export const EVENT_PUNCH = 1;
export const EVENT_COLLECT = 2;
export const EVENT_HIT = 4;
export const EVENT_OVER = 8;
export const EVENT_WAVE = 16;

function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x
    && a.y < b.y + b.height && a.y + a.height > b.y;
}

export function createWorld(random) {
  const player = {
    x: 0, y: FIELD.floorY - PLAYER.height, width: PLAYER.width,
    height: PLAYER.height, invulnerable: 0, punchTimer: 0, punchCooldown: 0,
    facing: 1, punched: false,
  };
  const items = [];
  for (let i = 0; i < POOL_SIZE; i += 1) {
    items.push({ active: false, kind: KIND_GLOVE, x: 0, y: 0, width: 0, height: 0, speed: 0, foe: 0 });
  }
  const state = {
    player, items, score: 0, lives: LIVES, wave: 1, elapsed: 0,
    gloveTimer: 0, beltTimer: 0, foeTimer: 0, combo: 0,
  };

  function reset() {
    player.x = (FIELD.width - player.width) / 2;
    player.invulnerable = 0;
    player.punchTimer = 0;
    player.punchCooldown = 0;
    player.facing = 1;
    for (const item of items) item.active = false;
    state.score = 0;
    state.lives = LIVES;
    state.wave = 1;
    state.elapsed = 0;
    state.combo = 0;
    state.gloveTimer = GLOVE.interval;
    state.beltTimer = BELT.interval;
    state.foeTimer = FOE.interval;
  }

  function freeItem() {
    for (let i = 0; i < items.length; i += 1) if (!items[i].active) return items[i];
    return null;
  }

  function spawnGlove() {
    const item = freeItem();
    if (!item) return;
    item.active = true;
    item.kind = KIND_GLOVE;
    item.width = GLOVE.width;
    item.height = GLOVE.height;
    item.x = random() * (FIELD.width - item.width);
    item.y = -item.height;
    item.speed = GLOVE.speed + GLOVE.speedPerWave * (state.wave - 1) + random() * GLOVE.speedJitter;
    item.foe = 0;
  }

  function spawnBelt() {
    const item = freeItem();
    if (!item) return;
    item.active = true;
    item.kind = KIND_BELT;
    item.width = BELT.size;
    item.height = BELT.size;
    item.x = random() * (FIELD.width - item.width);
    item.y = -item.height;
    item.speed = BELT.speed + BELT.speedPerWave * (state.wave - 1);
    item.foe = 0;
  }

  function spawnFoe() {
    const item = freeItem();
    if (!item) return;
    item.active = true;
    item.kind = KIND_FOE;
    item.width = FOE.width;
    item.height = FOE.height;
    item.x = random() * (FIELD.width - item.width);
    item.y = -item.height;
    item.speed = FOE.speed + FOE.speedPerWave * (state.wave - 1);
    item.foe = state.wave % OPPONENTS.length;
  }

  function gloveInterval() {
    return Math.max(GLOVE.minInterval, GLOVE.interval * GLOVE.intervalScale ** (state.wave - 1));
  }

  /** The punch zone: a box just above Jack, in the direction he faces. */
  function punchZone() {
    const cx = player.x + player.width / 2;
    const half = PLAYER.punchWidth / 2;
    return {
      x: cx - half, y: player.y - PLAYER.punchReach,
      width: PLAYER.punchWidth, height: PLAYER.punchReach + player.height * 0.4,
    };
  }

  function doPunch() {
    let events = 0;
    const zone = punchZone();
    for (let i = 0; i < items.length; i += 1) {
      const item = items[i];
      if (!item.active) continue;
      if (!overlaps(zone, item)) continue;
      item.active = false;
      if (item.kind === KIND_GLOVE) {
        state.combo += 1;
        state.score += GLOVE.punchPoints + Math.min(state.combo - 1, 4) * 5;
        events |= EVENT_PUNCH;
      } else if (item.kind === KIND_FOE) {
        state.combo += 1;
        state.score += FOE.punchPoints;
        events |= EVENT_PUNCH;
      } else {
        state.score += BELT.points;
        events |= EVENT_COLLECT;
      }
    }
    return events;
  }

  /**
   * One fixed step. `direction` is -1, 0 or 1. `punch` starts a punch.
   * With `harmless` set (the title screen's backdrop) things fall but
   * nothing touches Jack and nothing scores.
   */
  function step(dt, direction, punch, harmless) {
    let events = 0;
    const prevWave = state.wave;
    state.elapsed += dt;
    state.wave = Math.min(WAVE.max, 1 + Math.floor(state.elapsed / WAVE.seconds));
    if (state.wave !== prevWave) events |= EVENT_WAVE;

    if (direction !== 0) player.facing = direction;
    player.x = Math.min(FIELD.width - player.width, Math.max(0, player.x + direction * PLAYER.speed * dt));
    if (player.invulnerable > 0) player.invulnerable = Math.max(0, player.invulnerable - dt);
    if (player.punchCooldown > 0) player.punchCooldown = Math.max(0, player.punchCooldown - dt);
    if (player.punchTimer > 0) player.punchTimer = Math.max(0, player.punchTimer - dt);

    if (punch && player.punchCooldown === 0 && !harmless) {
      player.punchTimer = PLAYER.punchTime;
      player.punchCooldown = PLAYER.punchCooldown;
      player.punched = true;
      events |= doPunch();
    }

    state.gloveTimer -= dt;
    if (state.gloveTimer <= 0) { spawnGlove(); state.gloveTimer += gloveInterval(); }
    state.beltTimer -= dt;
    if (state.beltTimer <= 0) { spawnBelt(); state.beltTimer += BELT.interval + random() * BELT.intervalJitter; }
    state.foeTimer -= dt;
    if (state.foeTimer <= 0) { spawnFoe(); state.foeTimer += FOE.interval; }

    for (let i = 0; i < items.length; i += 1) {
      const item = items[i];
      if (!item.active) continue;
      item.y += item.speed * dt;
      if (item.y > FIELD.floorY + 40) {
        item.active = false;
        continue;
      }
      if (harmless || !overlaps(item, player)) continue;
      if (item.kind === KIND_BELT) {
        item.active = false;
        state.score += BELT.points;
        events |= EVENT_COLLECT;
      } else if (player.invulnerable === 0) {
        item.active = false;
        state.lives -= 1;
        state.combo = 0;
        player.invulnerable = PLAYER.invulnerable;
        events |= EVENT_HIT;
        if (state.lives === 0) { events |= EVENT_OVER; break; }
      } else if (item.kind !== KIND_BELT) {
        // A glove that touches Jack while he is invulnerable passes through.
        if (item.y > player.y + player.height * 0.6) item.active = false;
      }
    }
    return events;
  }

  reset();
  return { state, reset, step, punchZone };
}

// Drawing only: the world's state and the current screen in, pixels out.
// The 1280x720 playfield is scaled to fit the window and centred. Flat
// canvas shapes, no images: Jack Phil in his suit, the ring, the crowd,
// falling gloves, gold belts and challenger boxers. Text that holds a
// number is rebuilt only when the number changes.
import { FIELD, FONT, LIVES, PALETTE, opponentForWave } from './config.js';
import { KIND_BELT, KIND_FOE } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const PANEL = { width: 780, top: 150, line: 34, bottom: 76 };

function cachedLabel(prefix) {
  let value = -1;
  let text = '';
  return function label(next) {
    if (next !== value) { value = next; text = prefix + next; }
    return text;
  };
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  const scoreLabel = cachedLabel('SCORE ');
  const waveLabel = cachedLabel('WAVE ');
  const finalLabel = cachedLabel('FINAL SCORE ');
  const bestLabel = cachedLabel('BEST ');

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  const fonts = new Map();
  function text(value, x, y, size, color, align) {
    if (!fonts.has(size)) fonts.set(size, `bold ${size}px ${FONT}`);
    context.font = fonts.get(size);
    context.fillStyle = color;
    context.textAlign = align;
    context.fillText(value, x, y);
  }
  function plain(value, x, y, size, color, align) {
    if (!fonts.has(size)) fonts.set(size, `bold ${size}px ${FONT}`);
    context.font = fonts.get(size);
    context.fillStyle = color;
    context.textAlign = align;
    context.fillText(value, x, y);
  }

  function drawCrowd() {
    context.fillStyle = PALETTE.crowdBack;
    context.fillRect(0, 0, FIELD.width, 118);
    // Rows of heads: deterministic pseudo-random by column, no Math.random.
    for (let row = 0; row < 2; row += 1) {
      for (let col = 0; col < 32; col += 1) {
        const x = 20 + col * 40 + (row % 2) * 20;
        const y = 34 + row * 44;
        const r = 13 + ((col * 7 + row * 11) % 5);
        context.fillStyle = ['#3d4a6b', '#5b3d6b', '#6b4a3d', '#2f5b4a', '#6b5b2f'][(col + row) % 5];
        context.beginPath();
        context.arc(x, y, r, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = '#232838';
        context.fillRect(x - r, y + r - 4, r * 2, 22);
      }
    }
    // Flash bulbs.
    context.fillStyle = '#f2c94c';
    for (let i = 0; i < 6; i += 1) {
      const x = 90 + i * 210;
      context.beginPath();
      context.arc(x, 22 + (i % 2) * 60, 4, 0, Math.PI * 2);
      context.fill();
    }
  }

  function drawRing() {
    context.fillStyle = PALETTE.ringApron;
    context.fillRect(0, 118, FIELD.width, FIELD.height - 118);
    context.fillStyle = PALETTE.ringFloor;
    context.fillRect(60, 150, FIELD.width - 120, FIELD.height - 150 - 40);
    context.fillStyle = PALETTE.ringFloorLight;
    context.fillRect(60, 150, FIELD.width - 120, 26);
    // Centre logo circle.
    context.strokeStyle = '#4a5a8a';
    context.lineWidth = 4;
    context.beginPath();
    context.arc(FIELD.width / 2, 430, 150, 0, Math.PI * 2);
    context.stroke();
    context.fillStyle = '#4a5a8a';
    context.font = `bold 26px ${FONT}`;
    context.textAlign = 'center';
    context.fillText('JACK PHIL', FIELD.width / 2, 438);
    // Corner posts and ropes.
    context.fillStyle = PALETTE.post;
    for (const [x, y] of [[60, 150], [FIELD.width - 60, 150], [60, FIELD.height - 40], [FIELD.width - 60, FIELD.height - 40]]) {
      context.fillRect(x - 9, y - 9, 18, 18);
    }
    const ropes = [PALETTE.ropeRed, PALETTE.ropeWhite, PALETTE.ropeBlue];
    for (let r = 0; r < 3; r += 1) {
      context.strokeStyle = ropes[r];
      context.lineWidth = 6;
      const y = 190 + r * 56;
      context.beginPath();
      context.moveTo(60, y); context.lineTo(FIELD.width - 60, y);
      context.stroke();
    }
  }

  function drawJack(player) {
    const x = player.x;
    const y = player.y;
    const w = player.width;
    const blink = player.invulnerable === 0 || Math.floor(player.invulnerable * 10) % 2 === 1;
    if (!blink) return;
    const cx = x + w / 2;
    // Legs (trousers).
    context.fillStyle = '#141b2e';
    context.fillRect(x + 22, y + 78, 16, 40);
    context.fillRect(x + 46, y + 78, 16, 40);
    // Suit jacket.
    context.fillStyle = PALETTE.jackSuit;
    context.beginPath();
    context.moveTo(x + 12, y + 44);
    context.lineTo(x + w - 12, y + 44);
    context.lineTo(x + w - 6, y + 84);
    context.lineTo(x + 6, y + 84);
    context.closePath();
    context.fill();
    // Shirt and tie.
    context.fillStyle = PALETTE.jackShirt;
    context.beginPath();
    context.moveTo(cx - 10, y + 44);
    context.lineTo(cx + 10, y + 44);
    context.lineTo(cx, y + 78);
    context.closePath();
    context.fill();
    context.fillStyle = PALETTE.jackTie;
    context.fillRect(cx - 3, y + 46, 6, 26);
    // Head.
    context.fillStyle = PALETTE.jackSkin;
    context.beginPath();
    context.arc(cx, y + 26, 20, 0, Math.PI * 2);
    context.fill();
    // Hair and moustache.
    context.fillStyle = PALETTE.jackHair;
    context.beginPath();
    context.arc(cx, y + 20, 20, Math.PI, Math.PI * 2);
    context.fill();
    context.fillRect(cx - 12, y + 26, 24, 3);
    // Eyes.
    context.fillStyle = '#141414';
    context.fillRect(cx - 10, y + 22, 4, 4);
    context.fillRect(cx + 6, y + 22, 4, 4);
    // Gloves: one cocked, one extended while punching.
    const punch = player.punchTimer > 0;
    const reach = punch ? 46 : 0;
    context.fillStyle = PALETTE.jackGlove;
    context.beginPath();
    context.arc(x + 6, y + 62, 14, 0, Math.PI * 2);
    context.fill();
    context.beginPath();
    context.arc(x + w - 6, y + 62 - reach, 15, 0, Math.PI * 2);
    context.fill();
    if (punch) {
      context.strokeStyle = PALETTE.jackGlove;
      context.lineWidth = 10;
      context.beginPath();
      context.moveTo(x + w - 6, y + 62);
      context.lineTo(x + w - 6, y + 62 - reach);
      context.stroke();
      // Impact star.
      context.fillStyle = PALETTE.gold;
      context.beginPath();
      context.arc(x + w - 6, y + 30 - reach, 10, 0, Math.PI * 2);
      context.fill();
    }
  }

  function drawGlove(item) {
    context.fillStyle = PALETTE.glove;
    context.beginPath();
    context.arc(item.x + item.width / 2, item.y + item.height / 2, 24, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = PALETTE.gloveCuff;
    context.fillRect(item.x + 8, item.y + item.height - 12, item.width - 16, 10);
    context.fillStyle = '#7e1f1a';
    context.beginPath();
    context.arc(item.x + item.width / 2 - 8, item.y + item.height / 2 - 4, 4, 0, Math.PI * 2);
    context.fill();
  }

  function drawBelt(item) {
    context.fillStyle = PALETTE.belt;
    context.fillRect(item.x, item.y + 8, item.width, 18);
    context.fillStyle = PALETTE.beltGem;
    context.beginPath();
    context.arc(item.x + item.width / 2, item.y + 17, 8, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#fff3c4';
    context.beginPath();
    context.arc(item.x + item.width / 2, item.y + 17, 3, 0, Math.PI * 2);
    context.fill();
  }

  function drawFoe(item, wave) {
    const opp = opponentForWave(wave);
    const x = item.x;
    const y = item.y;
    context.fillStyle = opp.color;
    context.fillRect(x + 14, y + 52, item.width - 28, item.height - 52);
    context.fillStyle = opp.skin;
    context.beginPath();
    context.arc(x + item.width / 2, y + 30, 24, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#141414';
    context.fillRect(x + item.width / 2 - 16, y + 18, 32, 8);
    context.fillStyle = '#141414';
    context.fillRect(x + item.width / 2 - 12, y + 28, 5, 5);
    context.fillRect(x + item.width / 2 + 7, y + 28, 5, 5);
    context.fillStyle = PALETTE.glove;
    context.beginPath();
    context.arc(x + 8, y + 66, 15, 0, Math.PI * 2);
    context.fill();
    context.beginPath();
    context.arc(x + item.width - 8, y + 66, 15, 0, Math.PI * 2);
    context.fill();
  }

  function drawField(state) {
    drawCrowd();
    drawRing();
    for (const item of state.items) {
      if (!item.active) continue;
      if (item.kind === KIND_BELT) drawBelt(item);
      else if (item.kind === KIND_FOE) drawFoe(item, state.wave);
      else drawGlove(item);
    }
    drawJack(state.player);
  }

  function drawHud(state) {
    context.fillStyle = 'rgba(10, 12, 20, 0.85)';
    context.fillRect(0, 0, FIELD.width, 68);
    context.textBaseline = 'top';
    const opp = opponentForWave(state.wave);
    plain(`${waveLabel(state.wave)} — ${opp.name}`, 24, 16, 24, PALETTE.text, 'left');
    text(scoreLabel(state.score), FIELD.width / 2, 12, 30, PALETTE.text, 'center');
    // Lives, top right: glove pips plus a count.
    const firstLife = FIELD.width - 24 - LIVES * 30;
    plain('LIVES', firstLife - 14, 18, 24, PALETTE.text, 'right');
    for (let life = 0; life < LIVES; life += 1) {
      context.fillStyle = life < state.lives ? PALETTE.glove : '#3a4258';
      context.beginPath();
      context.arc(firstLife + life * 30 + 12, 30, 11, 0, Math.PI * 2);
      context.fill();
    }
    plain(`COMBO x${state.combo}`, FIELD.width - 24, 52, 18, PALETTE.muted, 'right');
  }

  function drawPanel(title, lines, prompt) {
    const height = PANEL.top + lines.length * PANEL.line + PANEL.bottom;
    const x = (FIELD.width - PANEL.width) / 2;
    const y = (FIELD.height - height) / 2;
    context.fillStyle = 'rgba(10, 12, 20, 0.72)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    context.fillStyle = PALETTE.panel;
    context.fillRect(x, y, PANEL.width, height);
    context.strokeStyle = PALETTE.gold;
    context.lineWidth = 3;
    context.strokeRect(x, y, PANEL.width, height);
    context.textBaseline = 'alphabetic';
    text(title, FIELD.width / 2, y + 78, 46, PALETTE.text, 'center');
    for (let i = 0; i < lines.length; i += 1) {
      plain(lines[i], FIELD.width / 2, y + PANEL.top + i * PANEL.line, 22, PALETTE.muted, 'center');
    }
    text(prompt, FIELD.width / 2, y + height - 36, 24, PALETTE.gold, 'center');
  }

  const TITLE_LINES = [
    'Jack Phil steps into the ring. Punch the falling gloves,',
    'grab the gold belts, and knock out each challenger.',
    'Move with ← → or A D, or the mouse.',
    'Punch with SPACE or click. Three lives.',
    'A new challenger every wave. Good luck, champ.',
  ];
  const PAUSED_LINES = ['The challengers will wait for you.'];
  const OVER_LINES = ['', ''];

  function draw(state, screen, best) {
    resize();
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    context.textBaseline = 'top';
    if (screen === SCREEN_TITLE) {
      drawField(state);
      drawPanel('JACK PHIL: RING RUSH', TITLE_LINES, 'Press SPACE or click to start');
    } else if (screen === SCREEN_PLAY) {
      drawField(state);
      drawHud(state);
    } else if (screen === SCREEN_PAUSED) {
      drawField(state);
      drawHud(state);
      drawPanel('PAUSED', PAUSED_LINES, 'Press P or SPACE to keep fighting');
    } else {
      drawField(state);
      drawHud(state);
      const opp = opponentForWave(state.wave);
      const lines = [
        `${finalLabel(state.score)}   •   ${bestLabel(best)}`,
        `You reached WAVE ${state.wave} — ${opp.name}`,
        '',
      ];
      drawPanel('GAME OVER', lines, 'Press SPACE or click to fight again');
    }
  }

  return { draw };
}

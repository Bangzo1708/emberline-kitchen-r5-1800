// All drawing: a high-contrast volcano kitchen where cards, intents and
// the room map stay readable even when the screenshot is shrunk to a
// contact-sheet thumbnail. Fixed 1280x720 logical space.

import { cardNumbers } from './cards.js';
import { MOVE_TEXT } from './enemies.js';
import { NODE_ICON, NODE_LABEL } from './map.js';
import { addZone, clearZones } from './input.js';

export const W = 1280;
export const H = 720;
const FONT = '"Trebuchet MS", "Segoe UI", Verdana, sans-serif';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color = '#fff', align = 'center', weight = 800) {
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; ctx.shadowColor = 'transparent';
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

function wrap(ctx, str, x, y, maxWidth, size, color, lineHeight) {
  ctx.font = `700 ${size}px ${FONT}`;
  const words = str.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) { lines.push(line); line = word; }
    else line = trial;
  }
  if (line) lines.push(line);
  lines.slice(0, 4).forEach((l, i) => text(ctx, l, x, y + i * lineHeight, size, color));
  return lines.length;
}

/** Small vector icons, drawn by name so cards/relics/map share one set. */
export function drawIcon(ctx, name, x, y, s, color = '#fff') {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(2, s * 0.09);
  ctx.lineCap = 'round';
  const u = s / 2;
  if (name === 'flame') {
    ctx.beginPath();
    ctx.moveTo(0, -u);
    ctx.bezierCurveTo(u * 0.9, -u * 0.2, u * 0.7, u * 0.8, 0, u);
    ctx.bezierCurveTo(-u * 0.7, u * 0.8, -u * 0.9, -u * 0.2, 0, -u);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    ctx.beginPath(); ctx.ellipse(0, u * 0.45, u * 0.32, u * 0.45, 0, 0, 7); ctx.fill();
  } else if (name === 'shield') {
    ctx.beginPath();
    ctx.moveTo(0, -u); ctx.lineTo(u * 0.85, -u * 0.6); ctx.lineTo(u * 0.85, u * 0.2);
    ctx.quadraticCurveTo(u * 0.85, u * 0.85, 0, u);
    ctx.quadraticCurveTo(-u * 0.85, u * 0.85, -u * 0.85, u * 0.2);
    ctx.lineTo(-u * 0.85, -u * 0.6); ctx.closePath(); ctx.fill();
  } else if (name === 'knife' || name === 'knives') {
    const draw = (dx, flip) => {
      ctx.save(); ctx.translate(dx, 0); ctx.scale(flip, 1); ctx.rotate(0.6);
      ctx.beginPath();
      ctx.moveTo(0, -u); ctx.quadraticCurveTo(u * 0.55, -u * 0.1, u * 0.3, u * 0.35);
      ctx.lineTo(-u * 0.15, u * 0.35); ctx.closePath(); ctx.fill();
      ctx.fillRect(-u * 0.12, u * 0.35, u * 0.3, u * 0.65);
      ctx.restore();
    };
    draw(name === 'knives' ? -u * 0.35 : 0, 1);
    if (name === 'knives') draw(u * 0.35, -1);
  } else if (name === 'heart') {
    ctx.beginPath();
    ctx.moveTo(0, u * 0.9);
    ctx.bezierCurveTo(-u * 1.2, 0, -u * 0.7, -u, 0, -u * 0.35);
    ctx.bezierCurveTo(u * 0.7, -u, u * 1.2, 0, 0, u * 0.9);
    ctx.fill();
  } else if (name === 'coin') {
    ctx.beginPath(); ctx.arc(0, 0, u * 0.9, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,.45)';
    text(ctx, 'G', 0, 1, s * 0.62, 'rgba(0,0,0,.5)');
  } else if (name === 'crown') {
    ctx.beginPath();
    ctx.moveTo(-u, u * 0.7); ctx.lineTo(-u, -u * 0.5); ctx.lineTo(-u * 0.35, u * 0.05);
    ctx.lineTo(0, -u * 0.85); ctx.lineTo(u * 0.35, u * 0.05); ctx.lineTo(u, -u * 0.5);
    ctx.lineTo(u, u * 0.7); ctx.closePath(); ctx.fill();
  } else if (name === 'skull') {
    ctx.beginPath(); ctx.arc(0, -u * 0.15, u * 0.85, 0, 7); ctx.fill();
    ctx.fillRect(-u * 0.45, u * 0.35, u * 0.9, u * 0.55);
    ctx.fillStyle = 'rgba(0,0,0,.65)';
    ctx.beginPath(); ctx.arc(-u * 0.35, -u * 0.1, u * 0.22, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(u * 0.35, -u * 0.1, u * 0.22, 0, 7); ctx.fill();
  } else if (name === 'spoon') {
    ctx.beginPath(); ctx.ellipse(0, -u * 0.45, u * 0.5, u * 0.62, 0, 0, 7); ctx.fill();
    ctx.fillRect(-u * 0.09, u * 0.1, u * 0.18, u * 0.9);
  } else if (name === 'pan' || name === 'wok') {
    ctx.beginPath(); ctx.arc(-u * 0.15, 0, u * 0.78, 0, 7); ctx.fill();
    ctx.fillRect(u * 0.5, -u * 0.11, u * 0.75, u * 0.22);
    ctx.fillStyle = 'rgba(255,255,255,.5)';
    ctx.beginPath(); ctx.arc(-u * 0.15, 0, u * 0.5, 0, 7); ctx.fill();
  } else if (name === 'pot' || name === 'bowl' || name === 'souffle') {
    rr(ctx, -u * 0.9, -u * 0.25, u * 1.8, u * 1.05, u * 0.25); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, -u * 0.35, u * 0.95, u * 0.42, 0, Math.PI, 0); ctx.fill();
  } else if (name === 'cloche' || name === 'plate') {
    ctx.beginPath(); ctx.ellipse(0, u * 0.35, u * 0.95, u * 0.75, 0, Math.PI, 0); ctx.fill();
    ctx.fillRect(-u, u * 0.45, u * 2, u * 0.18);
    ctx.beginPath(); ctx.arc(0, -u * 0.45, u * 0.18, 0, 7); ctx.fill();
  } else if (name === 'lemon') {
    ctx.beginPath(); ctx.ellipse(0, 0, u * 0.95, u * 0.65, -0.6, 0, 7); ctx.fill();
  } else if (name === 'steam') {
    for (const dx of [-0.45, 0, 0.45]) {
      ctx.beginPath();
      ctx.moveTo(dx * u, u * 0.9);
      ctx.bezierCurveTo(dx * u - u * 0.4, u * 0.3, dx * u + u * 0.4, -u * 0.3, dx * u, -u * 0.9);
      ctx.stroke();
    }
  } else if (name === 'skewer') {
    ctx.beginPath(); ctx.moveTo(-u, u); ctx.lineTo(u, -u); ctx.stroke();
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.arc(-u * 0.45 + i * u * 0.45, u * 0.45 - i * u * 0.45, u * 0.34, 0, 7); ctx.fill();
    }
  } else if (name === 'menu' || name === 'board') {
    rr(ctx, -u * 0.75, -u, u * 1.5, u * 2, 4); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,.4)';
    for (let i = 0; i < 3; i++) ctx.fillRect(-u * 0.45, -u * 0.5 + i * u * 0.5, u * 0.9, u * 0.14);
  } else if (name === 'salt') {
    rr(ctx, -u * 0.55, -u * 0.35, u * 1.1, u * 1.3, u * 0.2); ctx.fill();
    ctx.fillRect(-u * 0.62, -u * 0.95, u * 1.24, u * 0.45);
    ctx.fillStyle = 'rgba(0,0,0,.35)';
    for (const dx of [-0.3, 0, 0.3]) { ctx.beginPath(); ctx.arc(dx * u, -u * 0.72, u * 0.1, 0, 7); ctx.fill(); }
  } else if (name === 'mill') {
    rr(ctx, -u * 0.5, -u * 0.55, u, u * 1.5, u * 0.3); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -u * 0.8, u * 0.42, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,.35)';
    ctx.fillRect(-u * 0.5, u * 0.15, u, u * 0.16);
  } else if (name === 'question') {
    text(ctx, '?', 0, 2, s * 1.05, color, 'center', 900);
  } else {
    ctx.beginPath(); ctx.arc(0, 0, u * 0.8, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.65)';
    ctx.beginPath(); ctx.arc(-u * 0.25, -u * 0.25, u * 0.3, 0, 7); ctx.fill();
  }
  ctx.restore();
}

function background(ctx, mood = 'battle') {
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  if (mood === 'map') { grad.addColorStop(0, '#0d2b33'); grad.addColorStop(1, '#123a2e'); }
  else { grad.addColorStop(0, '#17262e'); grad.addColorStop(0.62, '#2a1d1c'); grad.addColorStop(1, '#571f10'); }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  // Tiled kitchen wall.
  ctx.strokeStyle = 'rgba(255,255,255,.055)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= W; x += 80) { ctx.beginPath(); ctx.moveTo(x, 110); ctx.lineTo(x, 470); ctx.stroke(); }
  for (let y = 110; y <= 470; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  // Hanging pans (battle mood only; the map stays clean).
  if (mood !== 'map')   for (const [x, r] of [[120, 34], [330, 26], [560, 38], [800, 27], [1030, 36], [1200, 25]]) {
    ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x, 108); ctx.lineTo(x, 140); ctx.stroke();
    ctx.fillStyle = 'rgba(12,18,22,.72)';
    ctx.beginPath(); ctx.arc(x, 140 + r, r, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.10)';
    ctx.beginPath(); ctx.arc(x - r * 0.3, 140 + r - r * 0.3, r * 0.45, 0, 7); ctx.fill();
  }
  // Lava glow along the floor.
  const glow = ctx.createRadialGradient(640, 740, 60, 640, 740, 780);
  glow.addColorStop(0, 'rgba(255,110,30,.5)');
  glow.addColorStop(1, 'rgba(255,110,30,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 380, W, 340);
}

function topBar(ctx, state) {
  ctx.fillStyle = '#0b151a';
  ctx.fillRect(0, 0, W, 62);
  ctx.fillStyle = '#ff7a1a';
  ctx.fillRect(0, 62, W, 4);
  drawIcon(ctx, 'flame', 34, 31, 38, '#ff8c2e');
  text(ctx, 'EMBERLINE KITCHEN', 58, 32, 29, '#fff', 'left', 900);
  // HP bar
  const hpFrac = Math.max(0, state.hp / state.maxHp);
  rr(ctx, 430, 14, 230, 34, 9); ctx.fillStyle = '#3a1114'; ctx.fill();
  rr(ctx, 430, 14, 230 * hpFrac, 34, 9); ctx.fillStyle = '#e83a3a'; ctx.fill();
  drawIcon(ctx, 'heart', 452, 31, 24, '#fff');
  text(ctx, `${Math.max(0, state.hp)} / ${state.maxHp} HP`, 552, 32, 22, '#fff');
  // Gold
  drawIcon(ctx, 'coin', 700, 31, 34, '#ffd23f');
  text(ctx, `${state.gold} GOLD`, 724, 32, 22, '#ffd23f', 'left');
  // Deck size
  text(ctx, `DECK ${state.deck.length}`, 872, 32, 20, '#9fe8ff', 'left');
  // Relic row
  state.relics.slice(0, 6).forEach((relic, i) => {
    const x = 1010 + i * 44;
    ctx.beginPath(); ctx.arc(x, 31, 19, 0, 7);
    ctx.fillStyle = '#173a44'; ctx.fill();
    ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 2.5; ctx.stroke();
    drawIcon(ctx, relic.icon, x, 31, 24, '#ffd23f');
  });
  if (!state.relics.length) text(ctx, 'NO RELICS YET', 1120, 32, 17, '#8fb6c2');
}

/** One-line room strip: every floor to the BOSS, current room lit. */
function mapStrip(ctx, state) {
  ctx.fillStyle = 'rgba(6,14,17,.92)';
  ctx.fillRect(0, 66, W, 44);
  text(ctx, 'ROOMS', 16, 88, 17, '#9fe8ff', 'left');
  const nodes = state.map.nodes;
  const currentFloor = state.floor;
  for (let floor = 0; floor < state.map.floors; floor++) {
    const x = 148 + floor * 82;
    const here = floor === currentFloor;
    const done = floor < currentFloor;
    const isBoss = floor === state.map.floors - 1;
    if (floor > 0) {
      ctx.strokeStyle = done || here ? '#ffb03a' : 'rgba(255,255,255,.28)';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x - 82 + 17, 88); ctx.lineTo(x - 17, 88); ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(x, 88, isBoss ? 19 : 16, 0, 7);
    ctx.fillStyle = isBoss ? '#c81e3a' : here ? '#ff8c2e' : done ? '#1f7a5c' : '#274b57';
    ctx.fill();
    ctx.strokeStyle = here ? '#fff' : 'rgba(255,255,255,.5)';
    ctx.lineWidth = here ? 4 : 2;
    ctx.stroke();
    const types = nodes.filter((n) => n.floor === floor).map((n) => n.type);
    const icon = isBoss ? 'crown' : types.includes('elite') ? 'skull'
      : types.includes('shop') ? 'coin' : types.includes('rest') ? 'flame' : 'knife';
    drawIcon(ctx, icon, x, 88, isBoss ? 24 : 19, '#fff');
    if (isBoss) text(ctx, 'BOSS', x, 88 + 0, 1, 'transparent');
  }
  text(ctx, `FLOOR ${Math.min(currentFloor + 1, 13)}/13`, 1266, 88, 18, '#ffd23f', 'right');
}

function eyes(ctx, x, y, gap, size, angry = true) {
  for (const s of [-1, 1]) {
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.ellipse(x + s * gap, y, size, size * 1.15, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#14181c';
    ctx.beginPath(); ctx.arc(x + s * gap, y + size * 0.15, size * 0.48, 0, 7); ctx.fill();
    if (angry) {
      ctx.strokeStyle = '#14181c'; ctx.lineWidth = size * 0.42; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + s * gap - s * size * 1.15, y - size * 1.5);
      ctx.lineTo(x + s * gap + s * size * 0.9, y - size * 0.85);
      ctx.stroke();
    }
  }
}

function mouth(ctx, x, y, w, fangs = false) {
  ctx.fillStyle = '#3d0d12';
  ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.55, 0, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#fff';
  const teeth = fangs ? [-0.62, 0.62] : [-0.55, -0.18, 0.18, 0.55];
  for (const t of teeth) {
    ctx.beginPath();
    ctx.moveTo(x + t * w - w * 0.13, y);
    ctx.lineTo(x + t * w + w * 0.13, y);
    ctx.lineTo(x + t * w, y + w * (fangs ? 0.62 : 0.4));
    ctx.closePath(); ctx.fill();
  }
}

function limbs(ctx, x, y, spread, color) {
  ctx.strokeStyle = color; ctx.lineWidth = 15; ctx.lineCap = 'round';
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(x + s * spread * 0.7, y);
    ctx.quadraticCurveTo(x + s * spread * 1.25, y - 18, x + s * spread * 1.32, y - 52); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + s * spread * 0.45, y + 78);
    ctx.lineTo(x + s * spread * 0.62, y + 118); ctx.stroke();
  }
}

/** Big ingredient-monster silhouettes, one painter per kind. */
export function drawEnemy(ctx, enemy, x, y, scale = 1) {
  const s = scale * (enemy.scale || 1);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,.45)';
  ctx.beginPath(); ctx.ellipse(0, 122, 88, 17, 0, 0, 7); ctx.fill();
  const kind = enemy.kind;
  if (kind === 'chili') {
    limbs(ctx, 0, 20, 52, '#8f1420');
    ctx.fillStyle = '#e8232e';
    ctx.beginPath();
    ctx.moveTo(-18, -105);
    ctx.bezierCurveTo(72, -80, 78, 55, 6, 118);
    ctx.bezierCurveTo(-8, 128, -20, 112, -14, 92);
    ctx.bezierCurveTo(28, 30, 10, -55, -46, -88);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    ctx.beginPath(); ctx.ellipse(18, -28, 13, 52, 0.25, 0, 7); ctx.fill();
    ctx.fillStyle = '#1f9d55';
    ctx.beginPath(); ctx.ellipse(-28, -102, 42, 17, -0.5, 0, 7); ctx.fill();
    ctx.strokeStyle = '#14663a'; ctx.lineWidth = 11;
    ctx.beginPath(); ctx.moveTo(-30, -108); ctx.quadraticCurveTo(-52, -140, -28, -152); ctx.stroke();
    eyes(ctx, 2, -38, 24, 13); mouth(ctx, 4, 6, 27);
    drawIcon(ctx, 'flame', -86, -72, 44, '#ff8c2e');
  } else if (kind === 'onion') {
    limbs(ctx, 0, 30, 58, '#5b2a72');
    for (const [r, c] of [[86, '#8e44ad'], [70, '#b06cc4'], [52, '#d3a1e2']]) {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.moveTo(0, -128);
      ctx.bezierCurveTo(r, -70, r * 0.92, 70, 0, 112);
      ctx.bezierCurveTo(-r * 0.92, 70, -r, -70, 0, -128);
      ctx.fill();
    }
    ctx.strokeStyle = '#c9d4da'; ctx.lineWidth = 13;
    ctx.beginPath(); ctx.arc(0, -42, 62, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    drawIcon(ctx, 'shield', -98, 42, 88, '#c7d8e2');
    drawIcon(ctx, 'shield', -98, 42, 56, '#7d97a6');
    drawIcon(ctx, 'flame', -98, 40, 30, '#ffd23f');
    eyes(ctx, 0, -22, 25, 13); mouth(ctx, 0, 28, 26);
  } else if (kind === 'shroom') {
    limbs(ctx, 0, 42, 56, '#d8c9a8');
    ctx.fillStyle = '#efe3c2';
    rr(ctx, -46, -34, 92, 142, 38); ctx.fill();
    ctx.fillStyle = '#d92b3a';
    ctx.beginPath(); ctx.ellipse(0, -52, 112, 72, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff3d6';
    for (const [dx, dy, r] of [[-58, -82, 17], [8, -108, 21], [62, -76, 14], [-16, -66, 11]]) {
      ctx.beginPath(); ctx.arc(dx, dy, r, 0, 7); ctx.fill();
    }
    eyes(ctx, 0, 8, 24, 12); mouth(ctx, 0, 52, 30);
  } else if (kind === 'squid') {
    ctx.strokeStyle = '#6c3fa0'; ctx.lineWidth = 17; ctx.lineCap = 'round';
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(i * 26, 62);
      ctx.bezierCurveTo(i * 34, 102, i * 18 - 22, 112, i * 30, 132); ctx.stroke();
    }
    limbs(ctx, 0, 6, 60, '#6c3fa0');
    ctx.fillStyle = '#8b5cc7';
    ctx.beginPath();
    ctx.moveTo(0, -132);
    ctx.bezierCurveTo(76, -96, 82, 30, 44, 78);
    ctx.lineTo(-44, 78);
    ctx.bezierCurveTo(-82, 30, -76, -96, 0, -132);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.3)';
    for (const [dx, dy] of [[-34, -70], [30, -92], [44, -18]]) {
      ctx.beginPath(); ctx.arc(dx, dy, 10, 0, 7); ctx.fill();
    }
    eyes(ctx, 0, -34, 27, 15); mouth(ctx, 0, 22, 24);
  } else if (kind === 'egg') {
    limbs(ctx, 0, 34, 54, '#cbb98a');
    ctx.fillStyle = '#fdf6e3';
    ctx.beginPath(); ctx.ellipse(0, -8, 78, 112, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#b8a678'; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-58, -78); ctx.lineTo(-30, -56); ctx.lineTo(-48, -34); ctx.lineTo(-18, -16);
    ctx.stroke();
    ctx.fillStyle = '#ffb703';
    ctx.beginPath(); ctx.arc(6, 6, 47, 0, 7); ctx.fill();
    eyes(ctx, 6, -8, 20, 11); mouth(ctx, 6, 30, 21);
  } else if (kind === 'pepper') {
    limbs(ctx, 0, 30, 58, '#14663a');
    for (const [dx, c] of [[-44, '#1f9d55'], [0, '#27c46b'], [44, '#1f9d55']]) {
      ctx.fillStyle = c;
      rr(ctx, dx - 42, -82, 84, 190, 40); ctx.fill();
    }
    ctx.fillStyle = '#0f5c33';
    rr(ctx, -34, -112, 68, 42, 14); ctx.fill();
    ctx.strokeStyle = '#0f5c33'; ctx.lineWidth = 13;
    ctx.beginPath(); ctx.moveTo(0, -108); ctx.quadraticCurveTo(8, -142, 34, -148); ctx.stroke();
    eyes(ctx, 0, -24, 25, 13); mouth(ctx, 0, 28, 28);
  } else if (kind === 'crab') {
    ctx.strokeStyle = '#b94a16'; ctx.lineWidth = 13; ctx.lineCap = 'round';
    for (const sgn of [-1, 1]) for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(sgn * 62, 34 + i * 26);
      ctx.lineTo(sgn * (112 + i * 8), 74 + i * 26); ctx.stroke();
    }
    ctx.fillStyle = '#f06423';
    ctx.beginPath(); ctx.ellipse(0, 8, 96, 78, 0, 0, 7); ctx.fill();
    for (const sgn of [-1, 1]) {
      ctx.beginPath(); ctx.arc(sgn * 108, -58, 42, 0, 7); ctx.fill();
      ctx.fillStyle = '#2a1d1c';
      ctx.beginPath();
      ctx.moveTo(sgn * 108, -58); ctx.lineTo(sgn * 146, -88); ctx.lineTo(sgn * 140, -34);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f06423';
      ctx.strokeStyle = '#f06423'; ctx.lineWidth = 12;
      ctx.beginPath(); ctx.moveTo(sgn * 40, -58); ctx.lineTo(sgn * 34, -104); ctx.stroke();
    }
    eyes(ctx, 0, -104, 34, 14); mouth(ctx, 0, 34, 34);
  } else if (kind === 'garlic') {
    ctx.fillStyle = '#4a1030';
    ctx.beginPath();
    ctx.moveTo(-70, -70); ctx.lineTo(-118, 122); ctx.lineTo(118, 122); ctx.lineTo(70, -70);
    ctx.closePath(); ctx.fill();
    limbs(ctx, 0, 30, 56, '#d9c9a8');
    for (const [dx, c] of [[-42, '#e6d7b8'], [0, '#f7ecd2'], [42, '#e6d7b8']]) {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.moveTo(dx, -126);
      ctx.bezierCurveTo(dx + 48, -60, dx + 42, 66, dx, 108);
      ctx.bezierCurveTo(dx - 42, 66, dx - 48, -60, dx, -126);
      ctx.fill();
    }
    eyes(ctx, 0, -30, 24, 12); mouth(ctx, 0, 24, 27, true);
  } else { // souffle boss
    limbs(ctx, 0, 22, 74, '#8a4b16');
    ctx.fillStyle = '#31566b';
    ctx.beginPath();
    ctx.moveTo(-96, -6); ctx.lineTo(96, -6); ctx.lineTo(78, 116); ctx.lineTo(-78, 116);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 6;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(i * 34, 2); ctx.lineTo(i * 28, 110); ctx.stroke();
    }
    ctx.fillStyle = '#f2a93b';
    ctx.beginPath();
    ctx.moveTo(-88, -8);
    ctx.bezierCurveTo(-96, -96, -40, -118, -34, -146);
    ctx.bezierCurveTo(-16, -178, 44, -176, 56, -140);
    ctx.bezierCurveTo(96, -112, 92, -44, 88, -8);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c97b1e';
    ctx.beginPath(); ctx.ellipse(8, -132, 52, 24, -0.12, 0, 7); ctx.fill();
    drawIcon(ctx, 'crown', 4, -174, 62, '#ffd23f');
    drawIcon(ctx, 'flame', -104, -120, 52, '#ff7a1a');
    drawIcon(ctx, 'flame', 108, -104, 44, '#ffb03a');
    eyes(ctx, 2, -84, 30, 16); mouth(ctx, 2, -28, 38, true);
  }
  if (enemy.flash > 0) {
    ctx.globalAlpha = Math.min(0.55, enemy.flash);
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.ellipse(0, -10, 96, 122, 0, 0, 7); ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

export function drawChef(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(0,0,0,.45)';
  ctx.beginPath(); ctx.ellipse(0, 124, 82, 16, 0, 0, 7); ctx.fill();
  // Legs and shoes
  ctx.fillStyle = '#26343c';
  rr(ctx, -44, 58, 34, 58, 10); ctx.fill();
  rr(ctx, 12, 58, 34, 58, 10); ctx.fill();
  ctx.fillStyle = '#14181c';
  rr(ctx, -54, 108, 48, 18, 8); ctx.fill();
  rr(ctx, 8, 108, 48, 18, 8); ctx.fill();
  // Apron body
  ctx.fillStyle = '#f4f7f5';
  rr(ctx, -58, -52, 116, 122, 26); ctx.fill();
  ctx.fillStyle = '#0e7c86';
  rr(ctx, -46, -6, 92, 80, 16); ctx.fill();
  ctx.fillStyle = '#ff7a1a';
  ctx.beginPath();
  ctx.moveTo(-30, -52); ctx.lineTo(30, -52); ctx.lineTo(0, -14); ctx.closePath(); ctx.fill();
  drawIcon(ctx, 'flame', 0, 34, 44, '#ffd23f');
  // Arms: cleaver up, pan forward
  ctx.strokeStyle = '#e8b08a'; ctx.lineWidth = 19; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(50, -34); ctx.quadraticCurveTo(96, -58, 104, -104); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-50, -30); ctx.quadraticCurveTo(-92, -6, -104, 26); ctx.stroke();
  ctx.save();
  ctx.translate(108, -118); ctx.rotate(0.5);
  ctx.fillStyle = '#d7e3ea';
  ctx.beginPath();
  ctx.moveTo(-14, -62); ctx.lineTo(46, -62); ctx.lineTo(46, 8);
  ctx.quadraticCurveTo(10, 22, -14, 10); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#7d97a6'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#31566b';
  ctx.beginPath(); ctx.arc(28, -44, 7, 0, 7); ctx.fill();
  ctx.fillStyle = '#6b4226';
  rr(ctx, -4, 12, 16, 44, 7); ctx.fill();
  ctx.restore();
  drawIcon(ctx, 'pan', -122, 34, 76, '#31566b');
  drawIcon(ctx, 'flame', -132, 22, 34, '#ff8c2e');
  // Head and tall hat
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(0, -88, 42, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff';
  rr(ctx, -40, -138, 80, 34, 10); ctx.fill();
  for (const dx of [-30, 0, 30]) {
    ctx.beginPath(); ctx.arc(dx, -140, 27, 0, 7); ctx.fill();
  }
  eyes(ctx, 0, -92, 17, 8, false);
  ctx.strokeStyle = '#8a4b16'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(0, -72, 17, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.fillStyle = '#5b3a24';
  rr(ctx, -26, -58, 52, 12, 6); ctx.fill();
  ctx.restore();
}

/** One big readable card: cost orb, name, art band, type, effect text. */
export function drawCard(ctx, card, x, y, w = 168, h = 228, opts = {}) {
  const nums = cardNumbers(card);
  const hue = nums.hue;
  ctx.save();
  if (opts.dim) ctx.globalAlpha = 0.55;
  ctx.shadowColor = 'rgba(0,0,0,.55)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 6;
  rr(ctx, x, y, w, h, 16);
  ctx.fillStyle = opts.selected ? '#fff3cf' : '#fdf8ec';
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = opts.selected ? 6 : 4;
  ctx.strokeStyle = opts.selected ? '#ffd23f' : `hsl(${hue} 72% 34%)`;
  ctx.stroke();
  // Art band
  const grad = ctx.createLinearGradient(x, y, x, y + h * 0.46);
  grad.addColorStop(0, `hsl(${hue} 88% 52%)`);
  grad.addColorStop(1, `hsl(${(hue + 34) % 360} 85% 34%)`);
  rr(ctx, x + 9, y + 34, w - 18, h * 0.4, 11);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.20)';
  for (const [dx, dy, r] of [[0.2, 0.16, 17], [0.82, 0.3, 24], [0.62, 0.1, 11]]) {
    ctx.beginPath(); ctx.arc(x + w * dx, y + h * dy, r, 0, 7); ctx.fill();
  }
  drawIcon(ctx, nums.icon, x + w / 2, y + h * 0.27, h * 0.3, '#fff');
  // Name, shrunk to fit beside the cost orb
  const nameSize = nums.name.length > 11 ? 14 : nums.name.length > 10 ? 16 : 19;
  text(ctx, nums.name.toUpperCase(), x + w / 2 + 8, y + 19, nameSize, '#1d262c');
  if (card.up) text(ctx, '+', x + w - 30, y + 19, 22, '#e83a3a');
  // Type ribbon
  const typeColor = nums.type === 'attack' ? '#c81e3a' : nums.type === 'power' ? '#6c3fa0' : '#0e7c86';
  rr(ctx, x + w / 2 - 52, y + h * 0.47, 104, 27, 13);
  ctx.fillStyle = typeColor;
  ctx.fill();
  text(ctx, nums.type.toUpperCase(), x + w / 2, y + h * 0.47 + 14, 16, '#fff');
  // Effect text, large enough to read in a thumbnail
  const textSize = Math.round(h * 0.078);
  wrap(ctx, nums.displayText, x + w / 2, y + h * 0.62, w - 24, textSize, '#26343c', textSize + 5);
  // Rarity label and gem
  text(ctx, nums.rarity.toUpperCase(), x + w / 2, y + h - 36, 13, '#8a97a0', 'center', 900);
  ctx.fillStyle = nums.rarity === 'rare' ? '#ffd23f' : nums.rarity === 'uncommon' ? '#7fd4ff' : '#b9c6cc';
  ctx.save();
  ctx.translate(x + w / 2, y + h - 15);
  ctx.rotate(Math.PI / 4);
  ctx.fillRect(-7, -7, 14, 14);
  ctx.restore();
  // Cost orb
  ctx.beginPath(); ctx.arc(x + 4, y + 4, 27, 0, 7);
  ctx.fillStyle = '#ff7a1a'; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.stroke();
  text(ctx, String(nums.cost), x + 4, y + 5, 30, '#fff', 'center', 900);
  ctx.restore();
}

function button(ctx, x, y, w, h, label, action, data = null, color = '#ff7a1a', size = 24) {
  ctx.shadowColor = 'rgba(0,0,0,.5)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  rr(ctx, x, y, w, h, 14);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(255,255,255,.85)';
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, size, '#fff', 'center', 900);
  addZone(x, y, w, h, action, data);
}

function intentPill(ctx, enemy, x, y) {
  const label = MOVE_TEXT[enemy.intent] || enemy.intent.toUpperCase();
  const isAttack = label.startsWith('ATK') || label.startsWith('DRAIN');
  ctx.font = `900 23px ${FONT}`;
  const w = ctx.measureText(label).width + 58;
  rr(ctx, x - w / 2, y - 21, w, 42, 21);
  ctx.fillStyle = isAttack ? '#c81e3a' : '#0e7c86';
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = '#fff';
  ctx.stroke();
  drawIcon(ctx, isAttack ? 'knife' : enemy.intent === 'block' ? 'shield' : 'flame',
    x - w / 2 + 24, y, 26, '#fff');
  text(ctx, label, x + 13, y + 1, 23, '#fff', 'center', 900);
}

function statusChips(ctx, enemy, x, y) {
  const chips = [];
  if (enemy.burn) chips.push([`BURN ${enemy.burn}`, '#ff7a1a']);
  if (enemy.vuln) chips.push([`VULN ${enemy.vuln}`, '#b06cc4']);
  if (enemy.weak) chips.push([`WEAK ${enemy.weak}`, '#7fd4ff']);
  if (enemy.strength) chips.push([`STR +${enemy.strength}`, '#ffd23f']);
  if (enemy.block) chips.push([`BLOCK ${enemy.block}`, '#9fb7c4']);
  const total = chips.length * 96;
  chips.forEach(([label, color], i) => {
    const cx = x - total / 2 + i * 96 + 46;
    rr(ctx, cx - 45, y - 13, 90, 26, 13);
    ctx.fillStyle = 'rgba(8,14,17,.9)';
    ctx.fill();
    ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, label, cx, y + 1, 15, color);
  });
}

function drawBattle(ctx, state) {
  background(ctx);
  topBar(ctx, state);
  mapStrip(ctx, state);
  const b = state.battle;
  text(ctx, state.roomTitle || 'BATTLE', 24, 132, 23, '#ffd23f', 'left', 900);
  // Player
  drawChef(ctx, 205, 312, 0.98);
  text(ctx, 'YOU · THE LAST CHEF', 205, 452, 18, '#fff', 'center', 900);
  if (b.block > 0) {
    ctx.beginPath(); ctx.arc(118, 300, 34, 0, 7);
    ctx.fillStyle = '#0e7c86'; ctx.fill();
    ctx.lineWidth = 3.5; ctx.strokeStyle = '#fff'; ctx.stroke();
    drawIcon(ctx, 'shield', 118, 292, 30, '#fff');
    text(ctx, String(b.block), 118, 316, 21, '#fff', 'center', 900);
  }
  if (b.strength > 0) text(ctx, `STR +${b.strength}`, 320, 452, 18, '#ffd23f', 'left', 900);
  // Enemies, big silhouettes with intent pills above their heads.
  // Name sits under the intent; HP bar and status chips stay clear of the hand.
  const spots = b.enemies.length === 1 ? [[905, 306, 1.05]]
    : b.enemies.length === 2 ? [[730, 308, 0.95], [1040, 308, 0.95]]
    : [[625, 310, 0.86], [880, 304, 0.92], [1130, 310, 0.86]];
  b.enemies.forEach((enemy, i) => {
    let [x, y, s] = spots[Math.min(i, spots.length - 1)];
    if (enemy.kind === 'souffle') { s = 0.62; y = 326; }
    enemy.x = x; enemy.y = y;
    const targeted = state.selected !== null && state.targetIndex === i;
    if (targeted) {
      ctx.beginPath(); ctx.ellipse(x, y + 122 * s, 104 * s, 22, 0, 0, 7);
      ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 6; ctx.stroke();
    }
    drawEnemy(ctx, enemy, x, y, s);
    const intentY = Math.max(138, y - 168 * s * (enemy.scale || 1));
    intentPill(ctx, enemy, x, intentY);
    text(ctx, enemy.name.toUpperCase(), x, intentY + 36, 19, '#fff', 'center', 900);
    const bw = 168 * s;
    rr(ctx, x - bw / 2, 438, bw, 22, 8);
    ctx.fillStyle = '#3a1114'; ctx.fill();
    rr(ctx, x - bw / 2, 438, bw * Math.max(0, enemy.hp / enemy.maxHp), 22, 8);
    ctx.fillStyle = '#e83a3a'; ctx.fill();
    text(ctx, `${Math.max(0, enemy.hp)} / ${enemy.maxHp} HP`, x, 449, 16, '#fff');
    statusChips(ctx, enemy, x, 420);
    addZone(x - 105 * s, intentY - 24, 210 * s, 470 - intentY, 'enemy', i);
  });
  // Heat meter, clear of the first card
  drawIcon(ctx, 'flame', 40, 482, 34, '#ff8c2e');
  text(ctx, `HEAT ${b.heat}/10`, 62, 482, 20, '#ffb03a', 'left', 900);
  for (let i = 0; i < 10; i++) {
    ctx.beginPath(); ctx.arc(34 + i * 16, 506, 6.5, 0, 7);
    ctx.fillStyle = i < b.heat ? '#ff7a1a' : 'rgba(255,255,255,.22)';
    ctx.fill();
  }
  // Deck and discard piles
  for (const [x, label, count, color] of [
    [18, 'DECK', b.drawPile.length, '#0e7c86'],
    [1186, 'DISCARD', b.discard.length, '#5b3a24'],
  ]) {
    rr(ctx, x, 536, 76, 104, 12);
    ctx.fillStyle = color; ctx.fill();
    ctx.lineWidth = 3.5; ctx.strokeStyle = '#fff'; ctx.stroke();
    drawIcon(ctx, 'flame', x + 38, 570, 36, '#fff');
    text(ctx, String(count), x + 38, 606, 29, '#fff', 'center', 900);
    text(ctx, label, x + 38, 628, 13, '#fff');
  }
  if (b.exhausted.length) text(ctx, `EXHAUSTED ${b.exhausted.length}`, 1224, 522, 14, '#c9b8ff');
  // Energy orb
  ctx.beginPath(); ctx.arc(146, 600, 48, 0, 7);
  ctx.fillStyle = '#ff7a1a'; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = '#fff'; ctx.stroke();
  drawIcon(ctx, 'flame', 146, 578, 30, '#fff');
  text(ctx, `${b.energy}/${b.maxEnergy}`, 146, 614, 32, '#fff', 'center', 900);
  text(ctx, 'ENERGY', 146, 664, 16, '#ffb03a', 'center', 900);
  // Hand of cards
  const hand = b.hand;
  const cardW = 168, cardH = 200;
  const spacing = hand.length > 5 ? Math.min(172, 850 / hand.length) : 172;
  const startX = 640 - ((hand.length - 1) * spacing) / 2 - cardW / 2;
  hand.forEach((card, i) => {
    const nums = cardNumbers(card);
    const lift = state.selected === i ? 24 : state.hoverCard === i ? 12 : 0;
    const x = startX + i * spacing;
    const y = 494 - lift;
    drawCard(ctx, card, x, y, cardW, cardH, {
      selected: state.selected === i,
      dim: nums.cost > b.energy,
    });
    text(ctx, String(i + 1), x + cardW - 16, y + cardH - 16, 17, '#8a97a0');
    addZone(x, y, cardW, cardH, 'card', i);
  });
  if (state.selected !== null) {
    text(ctx, '▼ TARGET ▼', 330, 478, 17, '#ffd23f', 'center', 900);
  }
  button(ctx, 1092, 656, 170, 50, 'END TURN ▸', 'end-turn', null, '#c81e3a', 22);
  text(ctx, `TURN ${b.turn} · ${b.log}`, 640, 710, 16, 'rgba(255,255,255,.82)');
  drawFloaters(ctx, b);
}

function drawFloaters(ctx, b) {
  const now = performance.now();
  b.floaters = b.floaters.filter((f) => now - f.born < 1100);
  for (const f of b.floaters) {
    const age = (now - f.born) / 1100;
    ctx.globalAlpha = 1 - age;
    text(ctx, f.text, f.x, f.y - age * 54, 34, f.color, 'center', 900);
    ctx.globalAlpha = 1;
  }
}

function drawTitle(ctx, state) {
  background(ctx);
  topBar(ctx, state);
  drawChef(ctx, 300, 400, 1.25);
  drawEnemy(ctx, { kind: 'chili', scale: 1, flash: 0 }, 905, 392, 1.1);
  drawEnemy(ctx, { kind: 'onion', scale: 1, flash: 0 }, 1115, 410, 0.95);
  text(ctx, 'EMBERLINE', 640, 150, 96, '#fff', 'center', 900);
  text(ctx, 'K I T C H E N', 640, 228, 72, '#ff8c2e', 'center', 900);
  text(ctx, 'A roguelike deckbuilder up a volcano: cook the pantry before it cooks you.', 640, 282, 25, '#ffe9c9');
  // Four promises, readable at a glance
  const promises = [
    ['knife', '24 RECIPE CARDS', 'Heat & Encore combos'],
    ['flame', 'ENEMY INTENTS', 'Plan every turn'],
    ['coin', 'RELICS + SHOPS', 'Draft after each fight'],
    ['crown', '13 ROOMS TO BOSS', 'Branching climb'],
  ];
  promises.forEach(([icon, title, sub], i) => {
    const x = 118 + i * 272;
    rr(ctx, x, 512, 252, 104, 16);
    ctx.fillStyle = 'rgba(8,18,22,.92)'; ctx.fill();
    ctx.strokeStyle = '#ff8c2e'; ctx.lineWidth = 3; ctx.stroke();
    drawIcon(ctx, icon, x + 42, 552, 46, '#ffd23f');
    text(ctx, title, x + 74, 542, 20, '#fff', 'left', 900);
    text(ctx, sub, x + 74, 572, 17, '#cfe6ec', 'left', 700);
  });
  button(ctx, 490, 330, 300, 72, '▶  START THE CLIMB', 'start-run', null, '#ff7a1a', 28);
  text(ctx, 'Mouse: click cards & rooms · Keys 1-9 cards · E end turn · M map · R restart', 640, 438, 20, '#cfe6ec');
  text(ctx, `Seed ${state.seed} — same seed, same climb`, 640, 652, 18, 'rgba(255,255,255,.7)');
}

/** Screen Y for a map node, by how many rooms share its floor. */
function mapY(node) {
  if (node.rows === 1) return 380;
  if (node.rows === 2) return node.row === 0 ? 272 : 488;
  return 228 + node.row * 152;
}

function drawMap(ctx, state) {
  background(ctx, 'map');
  topBar(ctx, state);
  text(ctx, 'THE CLIMB — CHOOSE YOUR NEXT ROOM', 640, 102, 36, '#fff', 'center', 900);
  text(ctx, 'Glowing rooms are reachable. Elites pay relics. The crown ends the run.', 640, 138, 21, '#cfe6ec');
  const { nodes } = state.map;
  const available = new Set(state.available || []);
  // Edges first
  for (const node of nodes) {
    for (const nextId of node.next) {
      const target = nodes.find((n) => n.id === nextId);
      const live = available.has(nextId) && (state.currentId === node.id || state.currentId === null);
      ctx.strokeStyle = live ? '#ffd23f' : 'rgba(255,255,255,.30)';
      ctx.lineWidth = live ? 6 : 3.5;
      ctx.setLineDash(live ? [] : [8, 8]);
      ctx.beginPath();
      ctx.moveTo(node.x, mapY(node));
      ctx.quadraticCurveTo((node.x + target.x) / 2, (mapY(node) + mapY(target)) / 2, target.x, mapY(target));
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  const pulse = 1 + Math.sin(performance.now() / 260) * 0.07;
  for (const node of nodes) {
    const isAvailable = available.has(node.id);
    const isCurrent = state.currentId === node.id;
    const r = (node.type === 'boss' ? 46 : 36) * (isAvailable ? pulse : 1);
    const y = mapY(node);
    ctx.beginPath(); ctx.arc(node.x, y, r, 0, 7);
    ctx.fillStyle = node.type === 'boss' ? '#c81e3a'
      : node.type === 'elite' ? '#6c3fa0'
      : node.type === 'rest' ? '#1f7a5c'
      : node.type === 'shop' ? '#b8860b'
      : node.type === 'event' ? '#0e7c86' : '#31566b';
    if (node.done) ctx.fillStyle = '#173a30';
    ctx.fill();
    ctx.lineWidth = isAvailable || isCurrent ? 6 : 3;
    ctx.strokeStyle = isAvailable ? '#ffd23f' : isCurrent ? '#fff' : 'rgba(255,255,255,.55)';
    ctx.stroke();
    drawIcon(ctx, NODE_ICON[node.type], node.x, y, r * 1.05, '#fff');
    text(ctx, NODE_LABEL[node.type], node.x, y + r + 17, node.type === 'boss' ? 21 : 16,
      isAvailable ? '#ffd23f' : '#e8f4f7', 'center', 900);
    if (node.done) text(ctx, '✓', node.x + r * 0.72, y - r * 0.72, 28, '#3ddc97', 'center', 900);
    if (isCurrent) {
      rr(ctx, node.x - 34, y - r - 34, 68, 28, 14);
      ctx.fillStyle = '#ffd23f'; ctx.fill();
      text(ctx, '▼ YOU', node.x, y - r - 19, 17, '#1d262c', 'center', 900);
    }
    if (isAvailable) addZone(node.x - 52, y - 52, 104, 124, 'room', node.id);
  }
  // Legend
  const legend = [['knife', 'BATTLE: draft'], ['skull', 'ELITE: relic'],
    ['flame', 'REST: heal'], ['coin', 'SHOP: spend'],
    ['question', 'MYSTERY: risk'], ['crown', 'BOSS: finale']];
  legend.forEach(([icon, label], i) => {
    const x = 46 + i * 206;
    drawIcon(ctx, icon, x, 688, 28, '#ffd23f');
    text(ctx, label, x + 22, 689, 17, '#e8f4f7', 'left', 700);
  });
}

function drawDraft(ctx, state) {
  background(ctx);
  topBar(ctx, state);
  mapStrip(ctx, state);
  text(ctx, 'VICTORY!  SERVICE!', 640, 158, 52, '#ffd23f', 'center', 900);
  drawIcon(ctx, 'coin', 500, 206, 36, '#ffd23f');
  text(ctx, `+${state.rewardGold} GOLD`, 528, 207, 27, '#ffd23f', 'left', 900);
  if (state.draftRelic) {
    rr(ctx, 700, 182, 330, 50, 14);
    ctx.fillStyle = '#173a44'; ctx.fill();
    ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3; ctx.stroke();
    drawIcon(ctx, state.draftRelic.icon, 736, 207, 34, '#ffd23f');
    text(ctx, `RELIC: ${state.draftRelic.name.toUpperCase()}`, 762, 207, 21, '#fff', 'left', 900);
  }
  text(ctx, 'Choose 1 card for your deck:', 640, 258, 27, '#fff');
  state.draft.forEach((card, i) => {
    const x = 268 + i * 272;
    drawCard(ctx, card, x, 292, 196, 266, { selected: state.hoverCard === i });
    addZone(x, 292, 196, 266, 'draft-card', i);
  });
  button(ctx, 540, 600, 200, 56, 'SKIP CARD', 'draft-skip', null, '#31566b', 22);
  text(ctx, `Deck will grow to ${state.deck.length + 1} cards · HP ${state.hp}/${state.maxHp}`, 640, 686, 19, '#cfe6ec');
}

function drawShop(ctx, state) {
  background(ctx);
  topBar(ctx, state);
  mapStrip(ctx, state);
  text(ctx, 'THE PANTRY SHOP', 640, 158, 48, '#ffd23f', 'center', 900);
  text(ctx, `You have ${state.gold} gold. Click to buy.`, 640, 202, 24, '#ffe9c9');
  state.shop.cards.forEach((item, i) => {
    const x = 150 + i * 252;
    drawCard(ctx, item.card, x, 240, 196, 266, { dim: item.sold || state.gold < item.price });
    if (item.sold) text(ctx, 'SOLD', x + 98, 373, 40, '#3ddc97', 'center', 900);
    else {
      drawIcon(ctx, 'coin', x + 62, 532, 30, '#ffd23f');
      text(ctx, `${item.price} GOLD`, x + 84, 533, 24, '#ffd23f', 'left', 900);
      addZone(x, 240, 196, 320, 'shop-card', i);
    }
  });
  // Relic and heal stalls
  const stalls = [
    { x: 930, icon: state.shop.relic.icon, title: state.shop.relic.name.toUpperCase(),
      sub: state.shop.relic.text, price: state.shop.relicPrice, action: 'shop-relic', sold: state.shop.relicSold },
    { x: 930, icon: 'heart', title: 'HOT SOUP', sub: 'Heal 18 HP now.',
      price: 55, action: 'shop-heal', sold: state.shop.healSold },
  ];
  stalls.forEach((stall, i) => {
    const y = 240 + i * 168;
    rr(ctx, stall.x, y, 300, 150, 16);
    ctx.fillStyle = 'rgba(8,18,22,.94)'; ctx.fill();
    ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3; ctx.stroke();
    drawIcon(ctx, stall.icon, stall.x + 52, y + 52, 56, '#ffd23f');
    text(ctx, stall.title, stall.x + 92, y + 38, 23, '#fff', 'left', 900);
    wrap(ctx, stall.sub, stall.x + 150, y + 82, 270, 18, '#cfe6ec', 22);
    if (stall.sold) text(ctx, 'SOLD', stall.x + 150, y + 126, 24, '#3ddc97', 'center', 900);
    else {
      text(ctx, `${stall.price} GOLD`, stall.x + 150, y + 126, 24, '#ffd23f', 'center', 900);
      addZone(stall.x, y, 300, 150, stall.action);
    }
  });
  button(ctx, 500, 612, 280, 60, 'LEAVE SHOP ▸', 'leave-room', null, '#1f7a5c', 25);
}

function drawRest(ctx, state) {
  background(ctx);
  topBar(ctx, state);
  mapStrip(ctx, state);
  text(ctx, 'REST BY THE EMBERS', 640, 158, 48, '#ffd23f', 'center', 900);
  drawIcon(ctx, 'flame', 640, 300, 150, '#ff8c2e');
  drawChef(ctx, 330, 400, 1.05);
  text(ctx, `HP ${state.hp} / ${state.maxHp}`, 640, 412, 28, '#fff', 'center', 900);
  button(ctx, 430, 452, 420, 68, `♥  FEAST — HEAL ${Math.round(state.maxHp * 0.3)} HP`, 'rest-heal', null, '#1f7a5c', 26);
  text(ctx, 'or sharpen one card (click it):', 640, 556, 23, '#ffe9c9');
  const shown = state.deck.filter((c) => !c.up).slice(0, 6);
  shown.forEach((card, i) => {
    const x = 190 + i * 156;
    drawCard(ctx, card, x, 584, 132, 120, {});
    addZone(x, 584, 132, 120, 'rest-upgrade', card.uid);
  });
  if (!shown.length) text(ctx, 'Every card is already sharpened.', 640, 640, 22, '#cfe6ec');
}

function drawEvent(ctx, state) {
  background(ctx);
  topBar(ctx, state);
  mapStrip(ctx, state);
  text(ctx, 'A MYSTERY POT', 640, 160, 50, '#7fd4ff', 'center', 900);
  drawIcon(ctx, 'pot', 640, 320, 190, '#31566b');
  drawIcon(ctx, 'steam', 640, 238, 90, '#cfe6ec');
  wrap(ctx, state.event.text, 640, 452, 820, 25, '#ffe9c9', 32);
  button(ctx, 210, 548, 400, 84, state.event.a, 'event-a', null, '#0e7c86', 23);
  button(ctx, 670, 548, 400, 84, state.event.b, 'event-b', null, '#6c3fa0', 23);
}

function drawEnd(ctx, state) {
  background(ctx);
  topBar(ctx, state);
  const won = state.screen === 'victory';
  if (won) {
    drawChef(ctx, 640, 360, 1.35);
    drawIcon(ctx, 'crown', 640, 150, 84, '#ffd23f');
    text(ctx, 'THE KITCHEN IS YOURS!', 640, 228, 56, '#ffd23f', 'center', 900);
    text(ctx, 'The Grand Souffle deflates. Dinner is served, chef.', 640, 478, 26, '#ffe9c9');
  } else {
    drawEnemy(ctx, { kind: 'souffle', scale: 1, flash: 0 }, 640, 350, 1.05);
    text(ctx, 'YOU GOT COOKED', 640, 168, 60, '#ff5a5a', 'center', 900);
    text(ctx, `The pantry wins on floor ${state.floor + 1}. The embers remember you.`, 640, 512, 26, '#ffe9c9');
  }
  text(ctx, `Deck ${state.deck.length} cards · ${state.relics.length} relics · ${state.gold} gold · Seed ${state.seed}`,
    640, 556, 23, '#cfe6ec');
  button(ctx, 490, 596, 300, 68, '↻  NEW RUN (R)', 'restart', null, '#ff7a1a', 27);
}

export function draw(ctx, state) {
  clearZones();
  if (state.screen === 'title') drawTitle(ctx, state);
  else if (state.screen === 'map') drawMap(ctx, state);
  else if (state.screen === 'battle') drawBattle(ctx, state);
  else if (state.screen === 'draft') drawDraft(ctx, state);
  else if (state.screen === 'shop') drawShop(ctx, state);
  else if (state.screen === 'rest') drawRest(ctx, state);
  else if (state.screen === 'event') drawEvent(ctx, state);
  else drawEnd(ctx, state);
  if (state.toast && performance.now() < state.toastUntil) {
    rr(ctx, 340, 664, 600, 44, 22);
    ctx.fillStyle = 'rgba(8,18,22,.95)'; ctx.fill();
    ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 2.5; ctx.stroke();
    text(ctx, state.toast, 640, 687, 21, '#ffd23f');
  }
}

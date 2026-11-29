// The storm over the Volthalla Dome: rain streaking down the dome glass, a forked lightning bolt that
// cracks across the lattice every few seconds with a cold flash, and the nine storm banners of the
// clans hung around the stands, each with its own glyph. All of it is dim and desaturated so the
// fighters stay the brightest thing on screen. Everything is a pure function of the clock, so a
// screenshot is repeatable.
import { LOGICAL } from '../config.js';

function hash(i, k) { return Math.abs(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1; }

export function drawRain(ctx, clock) {
  ctx.save();
  ctx.strokeStyle = 'rgba(160,190,255,0.14)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i < 120; i += 1) {
    const sp = 520 + hash(i, 1) * 300;
    const x = ((hash(i, 2) * 1500 + clock * 140) % 1500) - 110;
    const y = ((hash(i, 3) * 520 + clock * sp) % 520) - 40;
    ctx.moveTo(x, y); ctx.lineTo(x - 9, y + 26);
  }
  ctx.stroke();
  ctx.restore();
}

// Seconds into the 4-second storm cycle when the bolt strikes; the flash fades over 0.35 s.
export function lightningAmount(clock) {
  const t = clock % 4;
  return t < 0.35 ? 1 - t / 0.35 : 0;
}

export function drawLightning(ctx, clock) {
  const k = lightningAmount(clock);
  if (k <= 0) return;
  const n = Math.floor(clock / 4);
  let x = 360 + hash(n, 7) * 560, y = -10;
  ctx.save();
  ctx.fillStyle = `rgba(170,200,255,${0.035 * k})`; ctx.fillRect(-40, -40, LOGICAL.width + 80, 560);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const pts = [[x, y]];
  for (let i = 0; i < 8; i += 1) { x += (hash(n, i) - 0.5) * 90; y += 30 + hash(n, i + 20) * 14; pts.push([x, y]); }
  for (const [w, col] of [[9, `rgba(120,170,255,${0.25 * k})`], [3, `rgba(235,245,255,${0.85 * k})`]]) {
    ctx.strokeStyle = col; ctx.lineWidth = w;
    ctx.beginPath(); pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
    // One fork off the fourth joint.
    ctx.moveTo(pts[4][0], pts[4][1]); ctx.lineTo(pts[4][0] + 60, pts[4][1] + 40); ctx.lineTo(pts[4][0] + 80, pts[4][1] + 90);
    ctx.stroke();
  }
  ctx.restore();
}

const CLANS = [
  ['#2f6df6', 'bolt'], ['#f6324f', 'spark'], ['#38e8c6', 'wave'], ['#ffc24d', 'sun'], ['#7a39d6', 'eye'],
  ['#ff7a1a', 'anvil'], ['#8fd0ff', 'drop'], ['#ff8ab0', 'spiral'], ['#9be35a', 'leaf'],
];

function glyph(ctx, kind, x, y, s) {
  ctx.beginPath();
  if (kind === 'bolt') { ctx.moveTo(x + s * 0.2, y - s); ctx.lineTo(x - s * 0.5, y + s * 0.1); ctx.lineTo(x, y + s * 0.1); ctx.lineTo(x - s * 0.2, y + s); ctx.lineTo(x + s * 0.5, y - s * 0.1); ctx.lineTo(x, y - s * 0.1); ctx.closePath(); ctx.fill(); return; }
  if (kind === 'spark') { for (let i = 0; i < 8; i += 1) { const a = i * Math.PI / 4, r = i % 2 ? s * 0.4 : s; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } ctx.closePath(); ctx.fill(); return; }
  if (kind === 'sun' || kind === 'eye') { ctx.arc(x, y, s * 0.55, 0, 7); ctx.fill(); if (kind === 'eye') { ctx.fillStyle = 'rgba(10,8,24,0.9)'; ctx.beginPath(); ctx.arc(x, y, s * 0.22, 0, 7); ctx.fill(); } return; }
  if (kind === 'drop' || kind === 'leaf') { ctx.moveTo(x, y - s); ctx.quadraticCurveTo(x + s * 0.8, y + s * 0.3, x, y + s * 0.8); ctx.quadraticCurveTo(x - s * 0.8, y + s * 0.3, x, y - s); ctx.fill(); return; }
  if (kind === 'anvil') { ctx.fillRect(x - s * 0.8, y - s * 0.5, s * 1.6, s * 0.5); ctx.fillRect(x - s * 0.3, y, s * 0.6, s * 0.7); return; }
  ctx.lineWidth = s * 0.25; ctx.strokeStyle = ctx.fillStyle;
  if (kind === 'wave') { ctx.moveTo(x - s, y); ctx.bezierCurveTo(x - s * 0.5, y - s, x, y + s, x + s, y - s * 0.2); ctx.stroke(); return; }
  for (let a = 0; a < 12; a += 0.4) { const r = s * a / 12; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
  ctx.stroke();
}

// The nine banners hang in an arc across the upper stands (drawn in that layer's coordinates).
export function drawStormBanners(ctx, clock, x0, x1) {
  const step = (x1 - x0 - 120) / 8;
  CLANS.forEach(([color, kind], i) => {
    const x = x0 + 60 + i * step, top = 108 + Math.abs(i - 4) * 6, sway = Math.sin(clock * 1.3 + i) * 3;
    ctx.save();
    ctx.globalAlpha = 0.36;
    ctx.fillStyle = '#0c0a1c'; ctx.fillRect(x - 40, top - 8, 80, 6);
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.moveTo(x - 30, top); ctx.lineTo(x + 30, top); ctx.lineTo(x + 30 + sway, top + 104); ctx.lineTo(x + sway, top + 126); ctx.lineTo(x - 30 + sway, top + 104); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 0.6; ctx.fillStyle = '#0c0a1c'; glyph(ctx, kind, x + sway * 0.5, top + 52, 20);
    ctx.restore();
  });
}

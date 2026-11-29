// Cartoon faces in three-quarter view, looking right. The expression follows the fight: a focused
// glare at rest, a shout on an attack, gritted teeth on guard, squeezed eyes when hit, X eyes on a
// K.O. and a grin on the victory screen.
import { INK } from './body-parts.js';

function eye(ctx, x, y, rx, ry, look) {
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.arc(x + rx * 0.35 * look, y + ry * 0.1, Math.min(rx, ry) * 0.55, 0, Math.PI * 2); ctx.fill();
}

function squint(ctx, x, y, s) {
  ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - s, y - s * 0.7); ctx.lineTo(x + s * 0.6, y); ctx.lineTo(x - s, y + s * 0.7); ctx.stroke();
}

function xEye(ctx, x, y, s) {
  ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - s, y - s); ctx.lineTo(x + s, y + s); ctx.moveTo(x + s, y - s); ctx.lineTo(x - s, y + s); ctx.stroke();
}

function brow(ctx, x, y, w, tilt, color) {
  ctx.strokeStyle = color; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - w / 2, y - tilt); ctx.lineTo(x + w / 2, y + tilt); ctx.stroke();
}

// expr: neutral | yell | grit | hurt | ko | grin. browColor follows the hair.
export function drawFace(ctx, hx, hy, r, expr, browColor) {
  const e1x = hx + r * 0.62, e2x = hx + r * 0.18, ey = hy - r * 0.05;
  const er = r * 0.19;
  if (expr === 'ko') { xEye(ctx, e1x, ey, er * 0.8); xEye(ctx, e2x, ey, er * 0.9); }
  else if (expr === 'hurt') { squint(ctx, e1x, ey, er); squint(ctx, e2x, ey, er * 1.1); }
  else if (expr === 'grin') { arcEye(ctx, e1x, ey, er); arcEye(ctx, e2x, ey, er * 1.1); }
  else { eye(ctx, e1x, ey, er * 0.8, er * (expr === 'yell' ? 1.05 : 0.95), 1); eye(ctx, e2x, ey, er, er * (expr === 'yell' ? 1.15 : 1.05), 1); }

  // Brows slope down toward the nose when fierce, up when in pain.
  const tilt = expr === 'hurt' || expr === 'ko' ? -r * 0.1 : expr === 'grin' ? -r * 0.04 : r * 0.12;
  brow(ctx, e1x, ey - er * 1.6, r * 0.34, tilt, browColor);
  brow(ctx, e2x, ey - er * 1.7, r * 0.4, tilt, browColor);

  // Nose.
  ctx.fillStyle = 'rgba(120,60,40,0.45)';
  ctx.beginPath(); ctx.moveTo(hx + r * 0.88, hy + r * 0.0); ctx.lineTo(hx + r * 1.04, hy + r * 0.22); ctx.lineTo(hx + r * 0.84, hy + r * 0.26); ctx.fill();

  // Mouth.
  const mx = hx + r * 0.5, my = hy + r * 0.5;
  ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.lineCap = 'round';
  if (expr === 'yell' || expr === 'hurt' || expr === 'ko') {
    const h = expr === 'yell' ? r * 0.3 : r * 0.24;
    ctx.fillStyle = '#5a0f1e';
    ctx.beginPath(); ctx.ellipse(mx, my, r * 0.24, h, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.fillRect(mx - r * 0.18, my - h * 0.75, r * 0.36, h * 0.3);
  } else if (expr === 'grit') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(mx - r * 0.24, my - r * 0.08, r * 0.48, r * 0.17); ctx.strokeRect(mx - r * 0.24, my - r * 0.08, r * 0.48, r * 0.17);
    ctx.beginPath(); ctx.moveTo(mx, my - r * 0.08); ctx.lineTo(mx, my + r * 0.09); ctx.stroke();
  } else if (expr === 'grin') {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(mx - r * 0.3, my - r * 0.06); ctx.quadraticCurveTo(mx, my + r * 0.4, mx + r * 0.32, my - r * 0.1); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(mx - r * 0.2, my); ctx.lineTo(mx + r * 0.22, my - r * 0.05); ctx.stroke();
  }
}

function arcEye(ctx, x, y, s) {
  ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x, y + s * 0.4, s, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
}

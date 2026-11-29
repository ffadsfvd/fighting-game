// A head-and-shoulders portrait for the HUD and the character-select grid, drawn with the same
// costume and face as the fighter on the stage (hair, helmet, hood, beard), so bar and fighter match.
import { LOOKS } from '../render/costumes.js';
import { drawFace } from '../render/faces.js';
import { blob, shade } from '../render/body-parts.js';

export function drawPortrait(ctx, def, x, y, size, flip, expr = 'neutral') {
  const pal = def.palette, look = LOOKS[def.id] || LOOKS.jolt;
  ctx.save();
  ctx.translate(x, y);
  const bg = ctx.createLinearGradient(0, 0, 0, size);
  bg.addColorStop(0, shade(pal.suit, -0.15)); bg.addColorStop(1, '#0a0c16');
  ctx.fillStyle = bg; roundRect(ctx, 0, 0, size, size, 8); ctx.fill();
  ctx.save();
  ctx.beginPath(); roundRect(ctx, 3, 3, size - 6, size - 6, 6); ctx.clip();
  if (flip) { ctx.translate(size, 0); ctx.scale(-1, 1); }
  const k = size / 128;
  ctx.translate(size * 0.45, size * 0.6); ctx.scale(k, k);
  // Shoulders in the costume colour, then the head as drawn in the fight.
  ctx.fillStyle = look.c.torso; ctx.strokeStyle = '#0b0a14'; ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.ellipse(-4, 78, 70, 46, 0, Math.PI, Math.PI * 2); ctx.closePath(); ctx.fill(); ctx.stroke();
  if (look.back && def.id === 'hex') look.back(ctx, { head: [0, 0] }, 200, 0);
  const r = 34;
  blob(ctx, 0, 0, r, pal.skin);
  if (look.underFace) look.underFace(ctx, 0, 0, r);
  if (look.headgear) look.headgear(ctx, 0, 0, r, 0);
  drawFace(ctx, 0, 0, r, expr, look.c.hair === '#eae6ff' ? '#b9b0dd' : look.c.hair);
  ctx.restore();
  ctx.strokeStyle = pal.trim; ctx.lineWidth = 3; roundRect(ctx, 1.5, 1.5, size - 3, size - 3, 7); ctx.stroke();
  ctx.restore();
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

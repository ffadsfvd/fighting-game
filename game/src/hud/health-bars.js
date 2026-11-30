// A health bar fed from a fighter's live health. It keeps a slower "chip" trail behind the bar so a
// big hit reads as a visible chunk lost, and mirrors for player two.
import { MAX_HEALTH, MAX_GUARD } from '../config.js';
import { roundRect } from './portrait.js';

export function drawHealthBar(ctx, x, y, w, h, fighter, trail, flip, guard) {
  const ratio = fighter.health / MAX_HEALTH;
  ctx.save();
  if (flip) { ctx.translate(x + w, y); ctx.scale(-1, 1); ctx.translate(-x, -y); }
  // Frame.
  ctx.fillStyle = '#0a0c16'; roundRect(ctx, x - 3, y - 3, w + 6, h + 6, 6); ctx.fill();
  ctx.fillStyle = '#20131a'; roundRect(ctx, x, y, w, h, 4); ctx.fill();
  // Chip trail.
  ctx.fillStyle = '#ff9a3c'; roundRect(ctx, x, y, w * Math.max(ratio, trail), h, 4); ctx.fill();
  // Health.
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, ratio > 0.3 ? '#8affc0' : '#ff6a6a');
  grad.addColorStop(1, ratio > 0.3 ? '#2fd07a' : '#d02f2f');
  ctx.fillStyle = grad; roundRect(ctx, x, y, w * ratio, h, 4); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.5; roundRect(ctx, x, y, w, h, 4); ctx.stroke();
  // Guard meter beneath.
  const gr = guard / MAX_GUARD;
  ctx.fillStyle = '#0a0c16'; ctx.fillRect(x, y + h + 4, w, 7);
  ctx.fillStyle = gr > 0.3 ? '#6cc6ff' : '#ff7a1a'; ctx.fillRect(x, y + h + 4, w * gr, 7);
  ctx.restore();
}

// The health as a number inside the bar, at the portrait end, so a hit reads as points lost.
export function drawHpNumber(ctx, x, y, w, h, fighter, flip) {
  ctx.save();
  ctx.font = '900 17px system-ui, sans-serif'; ctx.textBaseline = 'middle';
  ctx.textAlign = flip ? 'right' : 'left';
  const tx = flip ? x + w - 10 : x + 10, ty = y + h / 2 + 1;
  const s = `${Math.ceil(fighter.health)} / ${MAX_HEALTH}`;
  ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = '#0a0c16'; ctx.strokeText(s, tx, ty);
  ctx.fillStyle = '#ffffff'; ctx.fillText(s, tx, ty);
  ctx.restore();
}
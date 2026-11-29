// The super meter, drawn as four EX pips that fill toward a full super. It reads from the fighter's
// live meter so the bar shows exactly what a player can spend (EX at 50, super at 100, burst at 50).
import { MAX_METER } from '../config.js';
import { roundRect } from './portrait.js';

export function drawSuperMeter(ctx, x, y, w, h, fighter, flip) {
  ctx.save();
  if (flip) { ctx.translate(x + w, y); ctx.scale(-1, 1); ctx.translate(-x, -y); }
  const ratio = fighter.meter / MAX_METER;
  ctx.fillStyle = '#0a0c16'; roundRect(ctx, x - 2, y - 2, w + 4, h + 4, 4); ctx.fill();
  ctx.fillStyle = '#161a2c'; roundRect(ctx, x, y, w, h, 3); ctx.fill();
  const full = ratio >= 1;
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, full ? '#ffe14d' : '#7a39d6');
  grad.addColorStop(1, full ? '#ff8ab0' : '#38e8c6');
  ctx.fillStyle = grad; roundRect(ctx, x, y, w * ratio, h, 3); ctx.fill();
  // Divider at the 50% EX mark.
  ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + w * 0.5, y); ctx.lineTo(x + w * 0.5, y + h); ctx.stroke();
  ctx.fillStyle = full ? '#1a0a16' : '#cfe6ff';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = flip ? 'right' : 'left';
  if (flip) { ctx.save(); ctx.translate(x + w, y); ctx.scale(-1, 1); ctx.fillText(full ? 'SUPER!' : 'SUPER', 6, h / 2); ctx.restore(); }
  else ctx.fillText(full ? 'SUPER!' : 'SUPER', x + 6, y + h / 2);
  ctx.restore();
}

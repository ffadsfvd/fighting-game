// Shows the reach of the move a fighter is throwing, in the scene: a faint arc swept from the body's
// front edge out to the hitbox tip, a lit bar on the floor of the same length, and the distance in
// metres at its end. It is drawn from the live move data, so a long staff poke and a short knuckle
// jab show their real difference.
import { FLOOR_Y } from '../config.js';
import { movePhase, reachMetres } from '../moves/move.js';

function visibility(f) {
  if (f.state !== 'attack' || !f.move || f.move.proj || f.move.type === 'throw') return 0;
  const ph = movePhase(f.move, f.moveFrame);
  if (ph === 'active') return 1;
  if (ph === 'startup') return 0.35 + 0.5 * (f.moveFrame / Math.max(1, f.move.startup));
  const into = f.moveFrame - f.move.startup - f.move.active;
  return Math.max(0, 0.8 - into / 14);
}

// layer 'arc' is drawn behind the fighters, layer 'bar' (floor bar and label) in front of them.
export function drawReachMarker(ctx, f, layer) {
  const k = visibility(f);
  if (k <= 0) return;
  const m = f.move, dir = f.facing, x0 = f.frontX, tip = x0 + dir * m.reach;
  const cy = f.y + m.hit.oy + m.hit.h / 2;
  const color = f.palette.accent;
  ctx.save();
  if (layer === 'arc') {
  ctx.globalAlpha = 0.28 * k;
  ctx.fillStyle = color;
  const a0 = dir > 0 ? -0.55 : Math.PI - 0.35, a1 = dir > 0 ? 0.35 : Math.PI + 0.55;
  ctx.beginPath(); ctx.moveTo(x0, cy); ctx.arc(x0, cy, m.reach, a0, a1); ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 0.7 * k; ctx.strokeStyle = color; ctx.lineWidth = 4; ctx.setLineDash([12, 8]);
  ctx.beginPath(); ctx.arc(x0, cy, m.reach, a0, a1); ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore(); return;
  }
  // Floor bar with end ticks.
  const fy = FLOOR_Y + 4;
  ctx.globalAlpha = 0.85 * k;
  ctx.fillStyle = '#0a0c16'; ctx.fillRect(Math.min(x0, tip) - 3, fy - 3, Math.abs(tip - x0) + 6, 14);
  ctx.fillStyle = color; ctx.fillRect(Math.min(x0, tip), fy, Math.abs(tip - x0), 8);
  ctx.fillRect(tip - 3, fy - 16, 6, 32); ctx.fillRect(x0 - 2, fy - 10, 4, 20);
  // Distance label at the tip.
  ctx.font = 'italic 900 30px system-ui, sans-serif'; ctx.textAlign = dir > 0 ? 'left' : 'right'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.lineWidth = 7; ctx.strokeStyle = '#0a0c16';
  const lx = tip + dir * 12;
  ctx.strokeText(reachMetres(m), lx, fy - 22); ctx.fillStyle = color; ctx.fillText(reachMetres(m), lx, fy - 22);
  ctx.restore();
}

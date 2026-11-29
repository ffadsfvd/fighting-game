// Draws one frame of the live fight in back-to-front order: the stage, the projectiles, both
// fighters, the particle effects, then the HUD on top. The camera centre tracks the midpoint of the
// two fighters so the parallax background reacts to where the action is.
import { drawStage } from '../stages/stage.js';
import { drawFighter } from './fighter-renderer.js';

function drawProjectile(ctx, pr, clock) {
  const g = ctx.createRadialGradient(pr.x, pr.y, 2, pr.x, pr.y, pr.w);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.4, pr.color); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(pr.x, pr.y, pr.w, 0, Math.PI * 2); ctx.fill();
  // Crackle.
  ctx.strokeStyle = pr.color; ctx.lineWidth = 2;
  ctx.beginPath();
  for (let k = 0; k < 4; k += 1) {
    const a = clock * 20 + k * 1.6;
    ctx.moveTo(pr.x, pr.y); ctx.lineTo(pr.x + Math.cos(a) * pr.w * 1.3, pr.y + Math.sin(a) * pr.w * 1.3);
  }
  ctx.stroke();
}

export function drawFightScene(ctx, match, effects, hud, clock, showLegend) {
  const centre = (match.f[0].x + match.f[1].x) / 2;
  drawStage(ctx, clock, centre, match.hitstop.flash);
  for (const pr of match.projectiles) drawProjectile(ctx, pr, clock);
  // Draw the fighter farther back first so the nearer one overlaps cleanly.
  const order = match.f[0].x <= match.f[1].x ? [1, 0] : [0, 1];
  for (const i of order) drawFighter(ctx, match.f[i], match.f[i].palette.accent);
  effects.draw(ctx);
  hud.draw(ctx, match, showLegend);
}

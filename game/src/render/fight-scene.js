// Draws one frame of the live fight in back-to-front order: the stage, the projectiles, both
// fighters, the particle effects, then the HUD on top. The camera centre tracks the midpoint of the
// two fighters and zooms in as they close, so the parallax background reacts to where the action is.
import { drawStage } from '../stages/stage.js';
import { drawFighter } from './fighter-renderer.js';
import { frameFighters, applyCamera } from './camera.js';
import { drawReachMarker } from './reach-marker.js';
import { drawImpactLines } from './impact-lines.js';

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
  const cam = frameFighters(match.f[0], match.f[1], match.camera);
  match.camera = cam;
  drawStage(ctx, clock, cam, match.hitstop.flash);
  ctx.save();
  applyCamera(ctx, cam, 1);
  drawImpactLines(ctx, match.hitstop);
  for (const pr of match.projectiles) drawProjectile(ctx, pr, clock);
  drawReachMarker(ctx, match.f[0], 'arc'); drawReachMarker(ctx, match.f[1], 'arc');
  // The fighter being hit is drawn first so the attacker's blow lands over it.
  const order = match.f[0].state === 'hurt' || match.f[0].state === 'ko' ? [0, 1] : [1, 0];
  for (const i of order) {
    const f = match.f[i];
    // A dash leaves two fading after-images behind the fighter.
    if (f.state === 'dash') for (const k of [2, 1]) { ctx.save(); ctx.globalAlpha = 0.16 * k; ctx.translate(-f.vx * 0.025 * k, 0); drawFighter(ctx, f, f.palette.accent); ctx.restore(); }
    drawFighter(ctx, f, f.palette.accent);
  }
  drawReachMarker(ctx, match.f[0], 'bar'); drawReachMarker(ctx, match.f[1], 'bar');
  effects.draw(ctx);
  ctx.restore();
  vignette(ctx);
  hud.draw(ctx, match, showLegend);
}

// A soft edge vignette so the centre action pops, especially at thumbnail size.
let VIG = null;
function vignette(ctx) {
  const W = 1280, H = 800;
  if (!VIG) {
    VIG = ctx.createRadialGradient(W / 2, H / 2 + 40, 260, W / 2, H / 2, 820);
    VIG.addColorStop(0, 'rgba(0,0,0,0)'); VIG.addColorStop(1, 'rgba(4,4,12,0.5)');
  }
  ctx.fillStyle = VIG; ctx.fillRect(0, 0, W, H);
}
// The Volthalla Dome: the stage the fights take place in, drawn in four parallax layers behind the
// fighters. A night sky under the dome's lattice with a warm and a cool searchlight; the upper stands
// with a cheering silhouette crowd; the front barrier with its LED rail and two tesla pylons; and the
// lit arena floor. The palette is darker and calmer than the fighters so they always read first.
import { LOGICAL, FLOOR_Y } from '../config.js';
import { applyCamera } from '../render/camera.js';
import { drawCrowdRow, drawCrowdSparkles } from './crowd.js';
import { drawArenaFloor } from './arena-floor.js';

const X0 = -260, X1 = 1540;

function layer(ctx, cam, factor, draw) { ctx.save(); applyCamera(ctx, cam, factor); draw(); ctx.restore(); }

function sky(ctx, clock) {
  const g = ctx.createLinearGradient(0, 0, 0, LOGICAL.height);
  g.addColorStop(0, '#07061a'); g.addColorStop(0.45, '#1a1240'); g.addColorStop(1, '#281a4c');
  ctx.fillStyle = g; ctx.fillRect(-30, -30, LOGICAL.width + 60, LOGICAL.height + 60);
  // Dome lattice.
  ctx.strokeStyle = 'rgba(130,150,255,0.13)'; ctx.lineWidth = 3;
  for (let k = 0; k < 6; k += 1) { ctx.beginPath(); ctx.ellipse(640, 470, 280 + k * 150, 120 + k * 75, 0, Math.PI, Math.PI * 2); ctx.stroke(); }
  for (let k = -5; k <= 5; k += 1) { ctx.beginPath(); ctx.moveTo(640, 470); ctx.lineTo(640 + k * 260, -40); ctx.stroke(); }
  // A searchlight each side: warm from the left, cool from the right, sweeping slowly.
  beam(ctx, 120, -40, 0.75 + Math.sin(clock * 0.5) * 0.18, 'rgba(255,160,70,0.16)');
  beam(ctx, 1160, -40, 2.39 + Math.sin(clock * 0.6 + 1) * 0.18, 'rgba(90,200,255,0.16)');
  // Storm flicker high in the dome.
  if (Math.floor(clock * 3) % 11 === 0) {
    ctx.strokeStyle = 'rgba(190,230,255,0.5)'; ctx.lineWidth = 2;
    ctx.beginPath(); let x = 300 + (Math.floor(clock) * 197) % 700, y = 0; ctx.moveTo(x, y);
    for (let i = 0; i < 6; i += 1) { x += Math.sin(i * 2.3 + clock) * 30; y += 26; ctx.lineTo(x, y); }
    ctx.stroke();
  }
}

function beam(ctx, x, y, ang, color) {
  const len = 900, spread = 0.12;
  const g = ctx.createRadialGradient(x, y, 10, x, y, len);
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(x, y);
  ctx.lineTo(x + Math.cos(ang - spread) * len, y + Math.sin(ang - spread) * len);
  ctx.lineTo(x + Math.cos(ang + spread) * len, y + Math.sin(ang + spread) * len);
  ctx.closePath(); ctx.fill();
}

function upperStands(ctx, clock) {
  ctx.fillStyle = '#120d2a'; ctx.fillRect(X0, 250, X1 - X0, 260);
  // Hanging banners in the fighters' colours, dimmed.
  [['#2f6df6', -60], ['#f6324f', 260], ['#7a39d6', 900], ['#ff7a1a', 1220]].forEach(([c, x]) => {
    ctx.globalAlpha = 0.45; ctx.fillStyle = c;
    ctx.beginPath(); ctx.moveTo(x, 120); ctx.lineTo(x + 70, 120); ctx.lineTo(x + 70, 230); ctx.lineTo(x + 35, 255); ctx.lineTo(x, 230); ctx.fill();
    ctx.globalAlpha = 1;
  });
  drawCrowdSparkles(ctx, clock, 260, 420, 4);
  drawCrowdRow(ctx, clock, 262, 12, '#1d1740', 1, X0, X1);
  drawCrowdRow(ctx, clock, 300, 14, '#221b4a', 2, X0, X1);
  drawCrowdRow(ctx, clock, 342, 16, '#271f52', 3, X0, X1);
  drawCrowdRow(ctx, clock, 388, 18, '#2b2258', 4, X0, X1);
}

function pylon(ctx, x, clock, seed) {
  ctx.fillStyle = '#0d0a1e'; ctx.fillRect(x - 16, 260, 32, 300);
  for (let k = 0; k < 5; k += 1) { ctx.fillStyle = '#2a3566'; ctx.beginPath(); ctx.ellipse(x, 290 + k * 16, 30 - k * 3, 7, 0, 0, Math.PI * 2); ctx.fill(); }
  const g = ctx.createRadialGradient(x, 262, 4, x, 262, 90);
  g.addColorStop(0, 'rgba(120,220,255,0.55)'); g.addColorStop(1, 'rgba(120,220,255,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, 262, 90, 0, Math.PI * 2); ctx.fill();
  if ((Math.floor(clock * 7) + seed) % 4 === 0) {
    ctx.strokeStyle = 'rgba(170,235,255,0.8)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); let lx = x, ly = 262; ctx.moveTo(lx, ly);
    for (let k = 0; k < 5; k += 1) { lx += Math.sin(clock * 23 + k * 1.7 + seed) * 26; ly -= 22; ctx.lineTo(lx, ly); }
    ctx.stroke();
  }
}

function barrier(ctx, clock) {
  drawCrowdRow(ctx, clock, 418, 24, '#150f2c', 7, X0, X1);
  pylon(ctx, 60, clock, 0); pylon(ctx, 1220, clock, 2);
  const g = ctx.createLinearGradient(0, 470, 0, 560);
  g.addColorStop(0, '#221a44'); g.addColorStop(1, '#130e28');
  ctx.fillStyle = g; ctx.fillRect(X0, 470, X1 - X0, 90);
  // LED rail chasing along the barrier.
  for (let x = X0; x < X1; x += 22) {
    const on = (Math.floor(x / 22 + clock * 10) % 12) < 3;
    ctx.fillStyle = on ? 'rgba(120,220,255,0.75)' : 'rgba(120,140,255,0.18)';
    ctx.fillRect(x, 480, 14, 5);
  }
  // Warm lamps on the barrier for a second light colour.
  for (const x of [200, 640, 1080]) {
    const lg = ctx.createRadialGradient(x, 520, 2, x, 520, 70);
    lg.addColorStop(0, 'rgba(255,170,80,0.5)'); lg.addColorStop(1, 'rgba(255,170,80,0)');
    ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(x, 520, 70, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawStage(ctx, clock, cam, flash) {
  const c = cam && typeof cam === 'object' ? cam : { cx: LOGICAL.width / 2, z: 1 };
  sky(ctx, clock);
  layer(ctx, c, 0.3, () => upperStands(ctx, clock));
  layer(ctx, c, 0.6, () => barrier(ctx, clock));
  layer(ctx, c, 1, () => drawArenaFloor(ctx, clock, X0, X1, FLOOR_Y));
  if (flash > 0) { ctx.fillStyle = `rgba(200,240,255,${Math.min(0.1, flash * 0.012)})`; ctx.fillRect(0, 0, LOGICAL.width, LOGICAL.height); }
}

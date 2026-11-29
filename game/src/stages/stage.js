// The Thunderdome: a layered stage with depth. Far skyline, two arcing tesla coils, a bobbing crowd
// in the stands and a lit arena floor, with an occasional lightning flash. Parallax shifts the back
// layers against the camera centre so the scene has depth at a glance.
import { LOGICAL, FLOOR_Y, WALL_LEFT, WALL_RIGHT } from '../config.js';

function windows(ctx, x, y, w, h, seed) {
  ctx.fillStyle = 'rgba(140,200,255,0.5)';
  let s = seed;
  for (let gy = y + 8; gy < y + h - 6; gy += 16) {
    for (let gx = x + 6; gx < x + w - 6; gx += 12) {
      s = (s * 1103515245 + 12345) & 0x7fffffff;
      if ((s >> 8) % 3 === 0) ctx.fillRect(gx, gy, 6, 9);
    }
  }
}

export function drawStage(ctx, clock, centreX, flash) {
  const sky = ctx.createLinearGradient(0, 0, 0, FLOOR_Y + 60);
  sky.addColorStop(0, '#120a2a');
  sky.addColorStop(0.5, '#241253');
  sky.addColorStop(1, '#3a1f6e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, LOGICAL.width, LOGICAL.height);

  // Arc-reactor sun behind the skyline.
  const cx = 640 - centreX * 0.02;
  const g = ctx.createRadialGradient(cx, 210, 20, cx, 210, 260);
  g.addColorStop(0, 'rgba(120,230,255,0.55)');
  g.addColorStop(1, 'rgba(120,230,255,0)');
  ctx.fillStyle = g; ctx.fillRect(cx - 280, -60, 560, 520);
  ctx.strokeStyle = 'rgba(160,240,255,0.5)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(cx, 210, 120, 0, Math.PI * 2); ctx.stroke();

  // Far skyline (slow parallax).
  const px = -centreX * 0.04;
  ctx.fillStyle = '#160d33';
  const towers = [[80, 230, 120, 230], [230, 180, 90, 280], [360, 260, 150, 200], [560, 150, 110, 310],
    [700, 240, 130, 220], [860, 190, 100, 270], [1000, 250, 140, 210], [1160, 200, 90, 260]];
  for (const [x, y, w, h] of towers) { ctx.fillRect(x + px, y, w, h); windows(ctx, x + px, y, w, h, x * 97 + 13); }

  // Tesla coils (mid layer) with flickering arcs.
  for (const bx of [210, 1070]) {
    const x = bx - centreX * 0.07;
    ctx.fillStyle = '#0c1430';
    ctx.fillRect(x - 14, 300, 28, 300);
    ctx.fillStyle = '#2a3f7a';
    ctx.beginPath(); ctx.ellipse(x, 296, 40, 20, 0, 0, Math.PI * 2); ctx.fill();
    if ((Math.floor(clock * 8) + bx) % 5 === 0) {
      ctx.strokeStyle = 'rgba(150,230,255,0.9)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x, 290);
      let lx = x, ly = 290;
      for (let k = 0; k < 4; k += 1) { lx += (Math.sin(clock * 20 + k) * 40); ly -= 30; ctx.lineTo(lx, ly); }
      ctx.stroke();
    }
  }

  // Crowd stands with bobbing silhouettes and glow sticks.
  ctx.fillStyle = '#0a0f24';
  ctx.fillRect(0, 430, LOGICAL.width, 110);
  for (let i = 0; i < 64; i += 1) {
    const x = 20 + i * 20;
    const bob = Math.sin(clock * 3 + i) * 3;
    ctx.fillStyle = i % 4 === 0 ? '#1d2b55' : '#131d3f';
    ctx.beginPath(); ctx.arc(x, 500 + bob, 9, 0, Math.PI * 2); ctx.fill();
    if (i % 5 === 0) { ctx.fillStyle = ['#38e8c6', '#ff8ab0', '#ffe14d'][i % 3]; ctx.fillRect(x - 1, 470 + bob, 3, 24); }
  }

  // Arena floor.
  const floor = ctx.createLinearGradient(0, FLOOR_Y, 0, LOGICAL.height);
  floor.addColorStop(0, '#2b2050'); floor.addColorStop(1, '#0d0a1c');
  ctx.fillStyle = floor; ctx.fillRect(0, FLOOR_Y, LOGICAL.width, LOGICAL.height - FLOOR_Y);
  ctx.strokeStyle = '#6cc6ff'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(WALL_LEFT - 30, FLOOR_Y); ctx.lineTo(WALL_RIGHT + 30, FLOOR_Y); ctx.stroke();
  ctx.strokeStyle = 'rgba(108,198,255,0.25)'; ctx.lineWidth = 2;
  for (let x = WALL_LEFT; x <= WALL_RIGHT; x += 60) { ctx.beginPath(); ctx.moveTo(x, FLOOR_Y + 6); ctx.lineTo(x - 40, LOGICAL.height); ctx.stroke(); }

  if (flash > 0) { ctx.fillStyle = `rgba(200,240,255,${flash * 0.05})`; ctx.fillRect(0, 0, LOGICAL.width, LOGICAL.height); }
}

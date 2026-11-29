// The arena floor of the Volthalla Dome: steel deck panels running toward the viewer, a glowing
// ring edge where the fighters stand, the dome's bolt emblem painted in the centre and a warm pool
// of light under the action. The walls at the edges are marked by the pylons' cool glow.
import { WALL_LEFT, WALL_RIGHT } from '../config.js';

export function drawArenaFloor(ctx, clock, x0, x1, floorY) {
  const top = floorY - 50, bottom = floorY + 260;
  const g = ctx.createLinearGradient(0, top, 0, bottom);
  g.addColorStop(0, '#2c2350'); g.addColorStop(0.25, '#231a42'); g.addColorStop(1, '#0c0818');
  ctx.fillStyle = g; ctx.fillRect(x0, top, x1 - x0, bottom - top);

  // Deck seams converging on a vanishing point above the arena.
  ctx.strokeStyle = 'rgba(140,150,255,0.14)'; ctx.lineWidth = 2;
  for (let x = x0; x <= x1; x += 80) {
    ctx.beginPath(); ctx.moveTo(640 + (x - 640) * 0.55, top); ctx.lineTo(640 + (x - 640) * 1.6, bottom); ctx.stroke();
  }
  for (const y of [floorY - 24, floorY + 30, floorY + 90, floorY + 170]) {
    ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
  }

  // Warm light pool under the fighters.
  const pool = ctx.createRadialGradient(640, floorY + 10, 20, 640, floorY + 10, 520);
  pool.addColorStop(0, 'rgba(255,170,90,0.2)'); pool.addColorStop(1, 'rgba(255,170,90,0)');
  ctx.fillStyle = pool; ctx.beginPath(); ctx.ellipse(640, floorY + 10, 620, 120, 0, 0, Math.PI * 2); ctx.fill();

  // Painted emblem: a ring with a bolt through it.
  ctx.save();
  ctx.translate(640, floorY + 44); ctx.scale(1, 0.22);
  ctx.strokeStyle = 'rgba(120,220,255,0.22)'; ctx.lineWidth = 14;
  ctx.beginPath(); ctx.arc(0, 0, 230, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = 'rgba(255,225,77,0.14)';
  ctx.beginPath(); ctx.moveTo(-40, -190); ctx.lineTo(60, -190); ctx.lineTo(10, -20); ctx.lineTo(90, -20); ctx.lineTo(-60, 200); ctx.lineTo(-10, 20); ctx.lineTo(-90, 20); ctx.closePath(); ctx.fill();
  ctx.restore();

  // Glowing ring edge, pulsing gently, and wall posts.
  const pulse = 0.55 + Math.sin(clock * 2) * 0.15;
  ctx.strokeStyle = `rgba(108,198,255,${pulse})`; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(WALL_LEFT - 60, floorY + 2); ctx.lineTo(WALL_RIGHT + 60, floorY + 2); ctx.stroke();
  // Lit range markings: a tick every metre (100 units) out from the centre line, brighter every 2 m.
  for (let m = -5; m <= 5; m += 1) {
    const x = 640 + m * 100, major = m % 2 === 0;
    ctx.fillStyle = m === 0 ? 'rgba(255,225,77,0.75)' : major ? 'rgba(120,220,255,0.6)' : 'rgba(120,220,255,0.3)';
    ctx.fillRect(x - 2, floorY + 6, 4, major ? 22 : 12);
  }
  ctx.fillStyle = 'rgba(120,220,255,0.5)'; ctx.font = 'bold 14px system-ui, sans-serif'; ctx.textAlign = 'center';
  for (const m of [-4, -2, 2, 4]) ctx.fillText(Math.abs(m) + ' m', 640 + m * 100, floorY + 44);
  for (const x of [WALL_LEFT - 40, WALL_RIGHT + 40]) {
    ctx.fillStyle = '#16112e'; ctx.fillRect(x - 10, floorY - 70, 20, 76);
    ctx.fillStyle = 'rgba(120,220,255,0.8)'; ctx.fillRect(x - 6, floorY - 64, 12, 6);
  }
}

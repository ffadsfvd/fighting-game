// The crowd in the stands: rows of silhouettes that bob, cheer with raised arms and wave glow
// sticks. Drawn dark and low in contrast so the audience feels alive without competing with the
// fighters. A fixed hash per seat keeps the crowd the same every frame and every screenshot.
function seat(i, k) { return Math.abs(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1; }

export function drawCrowdRow(ctx, clock, baseY, size, color, seed, x0 = -220, x1 = 1500) {
  const step = size * 1.55;
  let i = 0;
  for (let x = x0; x < x1; x += step) {
    i += 1;
    const r1 = seat(i, seed), r2 = seat(i, seed + 1);
    const hype = Math.max(0, Math.sin(clock * (2 + r1 * 2) + r2 * 6));
    const bob = hype * size * 0.25;
    const px = x + (r1 - 0.5) * size * 0.6;
    const py = baseY - bob - r2 * size * 0.3;
    ctx.fillStyle = color;
    // Shoulders and head.
    ctx.beginPath(); ctx.ellipse(px, py + size * 0.95, size * 0.62, size * 0.55, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillRect(px - size * 0.62, py + size * 0.94, size * 1.24, size * 0.8);
    ctx.beginPath(); ctx.arc(px, py + size * 0.18, size * 0.36, 0, Math.PI * 2); ctx.fill();
    // Some fans throw an arm up when the crowd surges.
    if (r1 > 0.62) {
      const side = r2 > 0.5 ? 1 : -1;
      ctx.strokeStyle = color; ctx.lineWidth = size * 0.24; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(px + side * size * 0.45, py + size * 0.7);
      ctx.lineTo(px + side * size * (0.6 + hype * 0.2), py - size * (0.25 + hype * 0.55)); ctx.stroke();
      if (r1 > 0.86) {
        ctx.fillStyle = ['#38e8c6', '#ff8ab0', '#ffc24d'][i % 3];
        ctx.globalAlpha = 0.55;
        ctx.fillRect(px + side * size * (0.6 + hype * 0.2) - 2, py - size * (0.75 + hype * 0.55), 4, size * 0.5);
        ctx.globalAlpha = 1;
      }
    }
  }
}

// Phone lights and camera flashes twinkling across the stands.
export function drawCrowdSparkles(ctx, clock, y0, y1, seed) {
  for (let i = 0; i < 70; i += 1) {
    const x = -200 + seat(i, seed) * 1700, y = y0 + seat(i, seed + 3) * (y1 - y0);
    const tw = Math.sin(clock * (1.5 + seat(i, seed + 5) * 3) + i);
    if (tw < 0.55) continue;
    ctx.fillStyle = i % 9 === 0 ? 'rgba(255,255,255,0.8)' : 'rgba(180,220,255,0.45)';
    ctx.beginPath(); ctx.arc(x, y, i % 9 === 0 ? 3 : 1.8, 0, Math.PI * 2); ctx.fill();
  }
}

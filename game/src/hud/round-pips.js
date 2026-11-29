// Round pips: one lit dot per round won, out of the two needed to take the match (best of three).
import { ROUNDS_TO_WIN } from '../config.js';

export function drawRoundPips(ctx, x, y, wins, color, flip) {
  for (let i = 0; i < ROUNDS_TO_WIN; i += 1) {
    const px = x + (flip ? -1 : 1) * i * 24;
    ctx.beginPath(); ctx.arc(px, y, 8, 0, Math.PI * 2);
    ctx.fillStyle = i < wins ? color : '#2a2f44';
    ctx.fill();
    ctx.strokeStyle = '#0a0c16'; ctx.lineWidth = 2; ctx.stroke();
    if (i < wins) { ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.arc(px - 2, y - 2, 2.5, 0, Math.PI * 2); ctx.fill(); }
  }
}

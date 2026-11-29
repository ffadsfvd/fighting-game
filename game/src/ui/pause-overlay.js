// The pause overlay drawn over a frozen fight: Enter resumes, Esc again quits to the title.
import { LOGICAL } from '../config.js';

export function drawPause(ctx) {
  const W = LOGICAL.width, H = LOGICAL.height;
  ctx.save();
  ctx.fillStyle = 'rgba(6,6,16,0.62)'; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '900 84px system-ui, sans-serif'; ctx.lineJoin = 'round'; ctx.lineWidth = 12; ctx.strokeStyle = '#0a0c16';
  ctx.strokeText('PAUSED', W / 2, H / 2 - 30); ctx.fillStyle = '#ffe14d'; ctx.fillText('PAUSED', W / 2, H / 2 - 30);
  ctx.font = 'bold 24px system-ui, sans-serif'; ctx.fillStyle = '#cfe6ff';
  ctx.fillText('ENTER resume   \u00b7   ESC quit to title', W / 2, H / 2 + 40);
  ctx.restore();
}

// Settings: master volume and mute. The slider reads and writes the sound board so the change is
// audible at once; left/right adjust, M mutes.
import { LOGICAL } from '../config.js';

export function drawSettings(ctx, volume, muted) {
  const W = LOGICAL.width, cx = W / 2;
  ctx.fillStyle = 'rgba(8,8,18,0.82)'; ctx.fillRect(0, 0, W, LOGICAL.height);
  ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = '900 46px system-ui, sans-serif';
  ctx.fillText('SETTINGS', cx, 150);

  ctx.font = 'bold 26px system-ui, sans-serif'; ctx.fillStyle = '#ffe14d';
  ctx.fillText('MASTER VOLUME', cx, 280);
  const barW = 420, x = cx - barW / 2, y = 310;
  ctx.fillStyle = '#1a2038'; ctx.fillRect(x, y, barW, 20);
  const v = muted ? 0 : volume;
  const grad = ctx.createLinearGradient(x, 0, x + barW, 0);
  grad.addColorStop(0, '#38e8c6'); grad.addColorStop(1, '#ff8ab0');
  ctx.fillStyle = grad; ctx.fillRect(x, y, barW * v, 20);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.strokeRect(x, y, barW, 20);
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x + barW * v, y + 10, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#cfe6ff'; ctx.font = '20px system-ui, sans-serif';
  ctx.fillText(muted ? 'MUTED' : Math.round(volume * 100) + '%', cx, y + 70);

  ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText('← → adjust volume   ·   M mute   ·   ESC or ENTER to go back', cx, LOGICAL.height - 34);
}

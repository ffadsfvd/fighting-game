// The READS counter under each health bar (whiff punishes, counter-hits and parries this match) and
// the one-line caption under the big callout that says what the last read was, frame by frame.
import { roundRect } from './portrait.js';

export function drawReadsCounter(ctx, x, y, count, accent, alignRight) {
  const w = 104, h = 22;
  const bx = alignRight ? x - w : x;
  ctx.save();
  ctx.fillStyle = 'rgba(8,10,20,0.88)'; roundRect(ctx, bx, y, w, h, 6); ctx.fill();
  ctx.strokeStyle = count > 0 ? accent : '#3a4466'; ctx.lineWidth = 2; roundRect(ctx, bx, y, w, h, 6); ctx.stroke();
  ctx.textBaseline = 'middle';
  ctx.font = '900 14px system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = '#9fb4d8';
  ctx.fillText('READS', bx + 9, y + h / 2 + 1);
  ctx.font = '900 19px system-ui, sans-serif'; ctx.textAlign = 'right'; ctx.fillStyle = count > 0 ? '#ffffff' : '#6c789a';
  ctx.fillText(String(count), bx + w - 10, y + h / 2 + 1);
  // One pip per read, up to three.
  ctx.fillStyle = accent;
  for (let k = 0; k < Math.min(3, count); k += 1) { ctx.beginPath(); ctx.arc(bx + 64 + k * 7, y + h / 2, 3, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}

export function drawReadCaption(ctx, reads, W, y) {
  if (!reads.showing || !reads.caption) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, reads.timer / 20);
  ctx.font = 'bold 21px system-ui, sans-serif';
  const tw = Math.min(W - 80, ctx.measureText(reads.caption).width + 36);
  ctx.fillStyle = 'rgba(8,10,20,0.86)'; roundRect(ctx, W / 2 - tw / 2, y - 16, tw, 32, 16); ctx.fill();
  ctx.strokeStyle = reads.color; ctx.lineWidth = 2; roundRect(ctx, W / 2 - tw / 2, y - 16, tw, 32, 16); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(reads.caption, W / 2, y + 1, tw - 28);
  ctx.restore();
}

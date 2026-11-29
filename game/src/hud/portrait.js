// A small head-and-shoulders portrait for the HUD and the character-select grid, drawn from a
// fighter's palette so the bar and the cast read the same colours as the fighter on the stage.
export function drawPortrait(ctx, pal, x, y, size, flip) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#0a0c16';
  roundRect(ctx, 0, 0, size, size, 8); ctx.fill();
  ctx.strokeStyle = pal.trim; ctx.lineWidth = 3; roundRect(ctx, 1.5, 1.5, size - 3, size - 3, 7); ctx.stroke();
  ctx.save();
  ctx.beginPath(); roundRect(ctx, 3, 3, size - 6, size - 6, 6); ctx.clip();
  if (flip) { ctx.translate(size, 0); ctx.scale(-1, 1); }
  const cx = size * 0.5, cy = size * 0.56, r = size * 0.3;
  // Shoulders.
  ctx.fillStyle = pal.suit; ctx.beginPath(); ctx.ellipse(cx, size * 1.05, size * 0.46, size * 0.4, 0, 0, Math.PI * 2); ctx.fill();
  // Head.
  ctx.fillStyle = pal.skin; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  // Hair.
  ctx.fillStyle = pal.hair; ctx.beginPath(); ctx.arc(cx, cy - r * 0.25, r, Math.PI * 0.9, Math.PI * 2.15); ctx.fill();
  // Visor.
  ctx.fillStyle = pal.accent; ctx.fillRect(cx - r * 0.1, cy - r * 0.1, r * 0.9, r * 0.28);
  ctx.restore();
  ctx.restore();
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

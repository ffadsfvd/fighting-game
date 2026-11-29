// The side combo readout: hit count, its name and the running damage while a combo is live. One per
// player, tucked under that player's health bar so a flashy string is credited to who landed it.
function inked(ctx, text, x, y, font, color, w) {
  ctx.font = font; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.strokeStyle = '#0a0c16';
  ctx.strokeText(text, x, y); ctx.fillStyle = color; ctx.fillText(text, x, y);
}

export function drawComboDisplay(ctx, x, y, combo, align) {
  if (!combo.active || combo.hits < 2) return;
  ctx.save();
  ctx.textAlign = align;
  const pop = 1 + Math.max(0, (combo.timer - 42) / 6) * 0.3;
  ctx.save(); ctx.translate(x, y); ctx.scale(pop, pop);
  inked(ctx, `${combo.hits}`, 0, 0, 'italic 900 78px system-ui, sans-serif', '#ffe14d', 10);
  ctx.restore();
  const tx = x + (align === 'left' ? 1 : -1) * (combo.hits >= 10 ? 96 : 54);
  inked(ctx, 'HITS', tx, y - 30, 'italic 900 28px system-ui, sans-serif', '#ffffff', 7);
  if (combo.label()) inked(ctx, combo.label(), tx, y - 2, 'italic 900 24px system-ui, sans-serif', '#ff8ab0', 6);
  inked(ctx, `${combo.damage} dmg`, x, y + 28, 'bold 18px system-ui, sans-serif', '#cfe6ff', 5);
  ctx.restore();
}

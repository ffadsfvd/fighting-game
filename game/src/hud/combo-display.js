// The side combo readout: hit count, its name and the running damage while a combo is live. One per
// player, tucked under that player's health bar so a flashy string is credited to who landed it.
export function drawComboDisplay(ctx, x, y, combo, align) {
  if (!combo.active || combo.hits < 2) return;
  ctx.save();
  ctx.textAlign = align;
  ctx.fillStyle = '#ffe14d';
  ctx.font = 'italic bold 40px system-ui, sans-serif';
  const pop = 1 + Math.max(0, (combo.timer - 42) / 6) * 0.3;
  ctx.save(); ctx.translate(x, y); ctx.scale(pop, pop);
  ctx.fillText(`${combo.hits}`, 0, 0);
  ctx.restore();
  ctx.fillStyle = '#cfe6ff'; ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText('HITS', x + (align === 'left' ? 46 : -46), y - 4);
  if (combo.label()) { ctx.fillStyle = '#ff8ab0'; ctx.font = 'bold 15px system-ui, sans-serif'; ctx.fillText(combo.label(), x + (align === 'left' ? 46 : -46), y + 14); }
  ctx.fillStyle = '#9fb0d0'; ctx.font = '13px system-ui, sans-serif';
  ctx.fillText(`${combo.damage} dmg`, x, y + 26);
  ctx.restore();
}

// The control legend along the bottom: both players' keys, so anyone can sit down and play. It also
// names the meter options (EX, Super, Burst) that make the meter a choice.
export function drawInputLegend(ctx, w, h) {
  const y = h - 30;
  ctx.save();
  ctx.fillStyle = 'rgba(8,10,20,0.72)';
  ctx.fillRect(0, h - 48, w, 48);
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f6324f'; ctx.fillText('P1', 20, y - 7);
  ctx.fillStyle = '#cfe6ff'; ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('WASD move/jump  ·  F/G/H light·heavy·special  ·  R block/parry  ·  T throw  ·  V super', 46, y - 7);
  ctx.fillStyle = '#38a0ff'; ctx.font = 'bold 13px system-ui, sans-serif'; ctx.fillText('P2', 20, y + 11);
  ctx.fillStyle = '#cfe6ff'; ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('Arrows move/jump  ·  J/K/L light·heavy·special  ·  R-Shift block  ·  U throw  ·  M super', 46, y + 11);
  ctx.textAlign = 'right'; ctx.fillStyle = '#9fb0d0'; ctx.font = '11px system-ui, sans-serif';
  ctx.fillText('special+block = EX · dbl-tap = dash · throw+block while hit = burst', w - 18, y + 2);
  ctx.restore();
}

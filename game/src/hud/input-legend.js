// The control legend along the bottom: both players' keys drawn as key caps, so anyone can sit down
// and play. It also names the meter options (EX, Super, Burst) that make the meter a choice.
const P1 = [['WASD', 'move'], ['F', 'light'], ['G', 'heavy'], ['H', 'special'], ['R', 'block'], ['T', 'throw'], ['V', 'super']];
const P2 = [['\u2190\u2191\u2192\u2193', 'move'], ['J', 'light'], ['K', 'heavy'], ['L', 'special'], ['R-Shift', 'block'], ['U', 'throw'], ['M', 'super']];

function row(ctx, x, y, tag, color, keys) {
  ctx.fillStyle = color; ctx.font = '900 15px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(tag, x, y);
  x += 30;
  for (const [key, what] of keys) {
    ctx.font = '900 13px system-ui, sans-serif';
    const kw = ctx.measureText(key).width + 12;
    ctx.fillStyle = '#e6eeff'; ctx.beginPath(); ctx.roundRect(x, y - 10, kw, 20, 4); ctx.fill();
    ctx.fillStyle = '#0a0c16'; ctx.fillText(key, x + 6, y + 1);
    x += kw + 5;
    ctx.font = 'bold 14px system-ui, sans-serif'; ctx.fillStyle = '#cfe6ff'; ctx.fillText(what, x, y + 1);
    x += ctx.measureText(what).width + 14;
  }
}

export function drawInputLegend(ctx, w, h) {
  ctx.save();
  ctx.fillStyle = 'rgba(8,10,20,0.8)';
  ctx.fillRect(0, h - 62, w, 62);
  ctx.textBaseline = 'middle';
  row(ctx, 16, h - 48, 'P1', '#f6324f', P1);
  row(ctx, 16, h - 23, 'P2', '#38a0ff', P2);
  ctx.textAlign = 'right'; ctx.fillStyle = '#ffe14d'; ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillText('special + block = EX   \u00b7   double-tap = dash', w - 22, h - 48);
  ctx.fillText('throw + block while hit = burst   \u00b7   tap block = parry', w - 22, h - 23);
  ctx.restore();
}

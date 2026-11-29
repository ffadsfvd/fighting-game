// The freeze frame of a heavy hit: while hit-stop holds the action, pale speed lines burst from the
// contact point behind the fighters, so a still frame reads as a blow that stopped time. Lines are
// laid out from a fixed hash, so the same hit always draws the same burst.
function hash(i) { return Math.abs(Math.sin(i * 91.17 + 3.1) * 43758.5453) % 1; }

export function drawImpactLines(ctx, hitstop) {
  if (!hitstop.at || hitstop.freeze <= 0 || hitstop.power < 2) return;
  const { x, y } = hitstop.at;
  const k = Math.min(1, hitstop.freeze / 6);
  ctx.save();
  ctx.globalAlpha = (hitstop.power >= 3 ? 0.18 : 0.12) * k;
  ctx.fillStyle = '#fff4d6';
  for (let i = 0; i < 44; i += 1) {
    const a = (i / 44) * Math.PI * 2 + hash(i) * 0.08, w = 0.012 + hash(i + 50) * 0.02;
    const r0 = 150 + hash(i + 99) * 90, r1 = 1500;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0);
    ctx.lineTo(x + Math.cos(a - w) * r1, y + Math.sin(a - w) * r1);
    ctx.lineTo(x + Math.cos(a + w) * r1, y + Math.sin(a + w) * r1);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

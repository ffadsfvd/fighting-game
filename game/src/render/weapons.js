// The weapons that give the cast different reach. HEX's crystal staff and ANVIL's chained forge
// hammer extend to the live move's hitbox tip while it swings (strike.tip, strike.k from the
// renderer); SURGE's volt knuckles sit on the fist of the shortest arms in the cast.
import { shape, blob, pen, OUTLINE } from './body-parts.js';

const lerp = (a, b, k) => a + (b - a) * k;

function inkLine(ctx, a, b, w, color) {
  ctx.lineCap = 'round';
  ctx.strokeStyle = pen.ink; ctx.lineWidth = w + OUTLINE * 2;
  ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.stroke();
}

// A two-metre staff: upright at rest, levelled at the target as a poke or sweep lands.
export function crystalStaff(ctx, J, H, t, strike) {
  const [x, y] = J.fh;
  let dx = 0.06, dy = -1, len = 0.42 * H;
  if (strike && strike.k > 0) {
    const tx = strike.tip[0] - x, ty = strike.tip[1] - y, d = Math.hypot(tx, ty) || 1;
    dx = lerp(dx, tx / d, strike.k); dy = lerp(dy, ty / d, strike.k);
    const n = Math.hypot(dx, dy) || 1; dx /= n; dy /= n;
    len = lerp(len, d, strike.k);
  }
  const butt = [x - dx * 0.3 * H, y - dy * 0.3 * H], head = [x + dx * len, y + dy * len];
  inkLine(ctx, butt, head, 8, '#c99a5b');
  ctx.strokeStyle = '#38e8c6'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + dx * 0.1 * H, y + dy * 0.1 * H); ctx.lineTo(x + dx * 0.16 * H, y + dy * 0.16 * H); ctx.stroke();
  const g = ctx.createRadialGradient(head[0], head[1], 2, head[0], head[1], 0.13 * H);
  g.addColorStop(0, 'rgba(159,247,230,0.95)'); g.addColorStop(1, 'rgba(56,232,198,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(head[0], head[1], 0.13 * H, 0, 7); ctx.fill();
  const s = 0.05 * H, px = -dy, py = dx;
  shape(ctx, [[head[0] + dx * s * 1.4, head[1] + dy * s * 1.4], [head[0] + px * s * 0.7, head[1] + py * s * 0.7],
    [head[0] - dx * s, head[1] - dy * s], [head[0] - px * s * 0.7, head[1] - py * s * 0.7]], '#9ff7e6');
}

// A forge hammer on a chain: it rests on the floor by the lead foot and flies out to the reach tip on a swing.
export function chainHammer(ctx, J, H, t, strike) {
  const [x, y] = J.fh;
  const rest = [x + 0.16 * H + Math.sin(t * 3) * 0.008 * H, -0.06 * H];
  const k = strike ? strike.k : 0;
  const head = [lerp(rest[0], strike ? strike.tip[0] : rest[0], k), lerp(rest[1], strike ? strike.tip[1] : rest[1], k)];
  // Chain links between fist and hammer.
  const n = 12;
  for (let i = 1; i < n; i += 1) {
    const q = i / n, sag = Math.sin(q * Math.PI) * (1 - k) * 0.04 * H;
    const cx = lerp(x, head[0], q), cy = lerp(y, head[1], q) + sag;
    ctx.beginPath(); ctx.ellipse(cx, cy, 0.022 * H, 0.014 * H, Math.atan2(head[1] - y, head[0] - x) + (i % 2) * 1.2, 0, 7);
    ctx.lineWidth = 6; ctx.strokeStyle = pen.ink; ctx.stroke();
    ctx.lineWidth = 3; ctx.strokeStyle = '#c9d3e0'; ctx.stroke();
  }
  // Hammer head: a steel block with an orange hot band.
  const ang = Math.atan2(head[1] - y, head[0] - x) - Math.PI / 2;
  ctx.save(); ctx.translate(head[0], head[1]); ctx.rotate(ang);
  const w = 0.17 * H, h = 0.115 * H;
  shape(ctx, [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], '#7d8899');
  ctx.fillStyle = '#ff7a1a'; ctx.fillRect(-w / 2 + 3, -h * 0.12, w - 6, h * 0.24);
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-w / 2 + 4, -h / 2 + 4, w * 0.35, h * 0.2);
  ctx.restore();
  if (strike && strike.active) {
    ctx.save(); ctx.globalAlpha = 0.5; ctx.strokeStyle = '#ffc24d'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(x, y, Math.hypot(head[0] - x, head[1] - y), Math.atan2(head[1] - y, head[0] - x) - 0.6, Math.atan2(head[1] - y, head[0] - x)); ctx.stroke();
    ctx.restore();
  }
}

// Brass knuckles with three studs over the fist.
export function voltKnuckles(ctx, fh, H) {
  const [x, y] = fh, r = 0.05 * H;
  shape(ctx, [[x + r * 0.2, y - r * 1.05], [x + r * 1.05, y - r * 0.9], [x + r * 1.05, y + r * 0.9], [x + r * 0.2, y + r * 1.05]], '#ffd23f');
  for (const dy of [-0.6, 0, 0.6]) blob(ctx, x + r * 1.1, y + dy * r, r * 0.26, '#fff3a6');
  ctx.strokeStyle = '#ff8ab0'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + r * 1.4, y - r * 0.8); ctx.lineTo(x + r * 1.8, y - r * 0.2); ctx.lineTo(x + r * 1.5, y + r * 0.1); ctx.lineTo(x + r * 1.9, y + r * 0.7); ctx.stroke();
}

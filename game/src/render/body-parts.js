// Drawing helpers for the cartoon bodies: thick two-segment limbs with a bold outline, a tapered
// torso shaped along the spine, fists, boots and colour shading. Every part is drawn opaque with a
// dark ink outline so the fighters stay solid and readable at thumbnail size.
export const INK = '#0b0a14';
export const OUTLINE = 4.5;
// The current outline colour; the renderer switches it to white for the frame a fighter is hit.
export const pen = { ink: INK };

export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v) => Math.max(0, Math.min(255, Math.round(v + amt * 255)));
  const r = ch((n >> 16) & 255), g = ch((n >> 8) & 255), b = ch(n & 255);
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}

// A limb through three points (shoulder-elbow-hand or hip-knee-foot), w1 at the root, w2 at the end.
export function limb(ctx, a, b, c, w1, w2, color, ink) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = ink || pen.ink;
  ctx.lineWidth = w1 + OUTLINE * 2; seg(ctx, a, b);
  ctx.lineWidth = w2 + OUTLINE * 2; seg(ctx, b, c);
  ctx.strokeStyle = color;
  ctx.lineWidth = w1; seg(ctx, a, b);
  ctx.lineWidth = w2; seg(ctx, b, c);
  // Joint fill so the elbow/knee has no seam.
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(b[0], b[1], Math.min(w1, w2) / 2, 0, Math.PI * 2); ctx.fill();
  // A lit stripe along the upper side of each segment gives the limb some volume.
  if (color[0] === '#') {
    ctx.strokeStyle = shade(color, 0.16);
    litStripe(ctx, a, b, w1); litStripe(ctx, b, c, w2);
  }
}

function litStripe(ctx, a, b, w) {
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
  if (len < 4) return;
  const nx = dy / len, ny = -dx / len, s = nx * ny > 0 || ny < 0 ? 1 : -1, off = w * 0.22 * s;
  ctx.lineWidth = w * 0.26;
  ctx.beginPath(); ctx.moveTo(a[0] + nx * off + dx * 0.15, a[1] + ny * off + dy * 0.15); ctx.lineTo(b[0] + nx * off - dx * 0.15, b[1] + ny * off - dy * 0.15); ctx.stroke();
}

function seg(ctx, a, b) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }

// Tapered torso from the hip to the chest: shoulders wide, waist narrower, with a lit front edge.
export function torso(ctx, hip, chest, shoulderW, waistW, color, ink) {
  const dx = chest[0] - hip[0], dy = chest[1] - hip[1];
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len, ny = dx / len;
  const top = [chest[0] - dx * 0.12 / 1, chest[1] - dy * 0.12];
  const pts = [
    [hip[0] + nx * waistW / 2, hip[1] + ny * waistW / 2],
    [top[0] + nx * shoulderW / 2, top[1] + ny * shoulderW / 2],
    [top[0] - nx * shoulderW / 2, top[1] - ny * shoulderW / 2],
    [hip[0] - nx * waistW / 2, hip[1] - ny * waistW / 2],
  ];
  // Rounded corners: each corner is cut by a curve that starts 30% along its edges.
  ctx.beginPath();
  const n = pts.length;
  const mid = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  ctx.moveTo(...mid(pts[0], pts[1], 0.3));
  for (let i = 1; i <= n; i += 1) {
    const p = pts[i % n], prev = pts[i - 1], next = pts[(i + 1) % n];
    const a = mid(prev, p, 0.7), c = mid(p, next, 0.3);
    ctx.lineTo(a[0], a[1]); ctx.quadraticCurveTo(p[0], p[1], c[0], c[1]);
  }
  ctx.closePath();
  const g = ctx.createLinearGradient(pts[1][0], 0, pts[2][0], 0);
  g.addColorStop(0, shade(color, -0.12)); g.addColorStop(1, shade(color, 0.12));
  ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = OUTLINE; ctx.strokeStyle = ink || pen.ink; ctx.lineJoin = 'round'; ctx.stroke();
  return { nx, ny, top, pts };
}

export function blob(ctx, x, y, r, color, ink) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = color; ctx.fill();
  ctx.lineWidth = OUTLINE; ctx.strokeStyle = ink || pen.ink; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath(); ctx.arc(x + r * 0.25, y - r * 0.3, r * 0.35, 0, Math.PI * 2); ctx.fill();
}

// A boot pointing forward from the foot joint.
export function boot(ctx, foot, len, h, color, ink) {
  ctx.beginPath();
  ctx.ellipse(foot[0] + len * 0.35, foot[1] - h * 0.45, len * 0.7, h * 0.62, 0, 0, Math.PI * 2);
  ctx.fillStyle = color; ctx.fill();
  ctx.lineWidth = OUTLINE; ctx.strokeStyle = ink || pen.ink; ctx.stroke();
  ctx.fillStyle = shade(color, -0.25);
  ctx.fillRect(foot[0] - len * 0.3, foot[1] - h * 0.16, len * 1.3, h * 0.16);
}

// Flat polygon with outline, for capes, plates, robes and crests.
export function shape(ctx, pts, color, ink) {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i += 1) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.fillStyle = color; ctx.fill();
  ctx.lineWidth = OUTLINE; ctx.lineJoin = 'round'; ctx.strokeStyle = ink || pen.ink; ctx.stroke();
}

// A clenched hand: the fist, a thumb wrapped over the front and two knuckle creases.
export function hand(ctx, x, y, r, color) {
  blob(ctx, x, y, r, color);
  ctx.beginPath(); ctx.ellipse(x + r * 0.15, y + r * 0.35, r * 0.62, r * 0.32, -0.25, 0, Math.PI * 2);
  ctx.fillStyle = shade(color, -0.08); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = pen.ink; ctx.stroke();
  ctx.lineWidth = 2.5; ctx.beginPath();
  ctx.moveTo(x + r * 0.55, y - r * 0.55); ctx.lineTo(x + r * 0.75, y - r * 0.15);
  ctx.moveTo(x + r * 0.2, y - r * 0.8); ctx.lineTo(x + r * 0.4, y - r * 0.4); ctx.stroke();
}
// The four costumes. Each look sets the body proportions (ANVIL broad and heavy, JOLT a balanced
// knight, SURGE slim and quick, HEX a robed mage) and the part colours, and adds its own details:
// ANVIL's steel pauldron, goggles and beard; JOLT's crested helmet and cape; SURGE's spiky hair and
// trailing scarf; HEX's tall hood, long hair, robe and crystal staff.
import { shape, blob, shade, pen, OUTLINE } from './body-parts.js';

// Hair or helmet over the crown and the back of the head, leaving the face clear.
function hairCap(ctx, hx, hy, r, color, from, to) {
  ctx.beginPath(); ctx.arc(hx, hy, r * 1.04, from, to);
  ctx.lineTo(hx + r * 0.25, hy - r * 0.42); ctx.lineTo(hx - r * 0.3, hy - r * 0.1); ctx.lineTo(hx - r * 0.5, hy + r * 0.45); ctx.closePath();
  ctx.fillStyle = color; ctx.fill(); ctx.lineWidth = OUTLINE; ctx.strokeStyle = pen.ink; ctx.stroke();
}

function wave(t, k) { return Math.sin(t * 7 + k) * 0.03; }

const anvil = {
  headR: 0.1, shoulderW: 0.44, waistW: 0.29, arm: [0.105, 0.1], leg: [0.115, 0.1], fist: 0.072, foot: [0.12, 0.065],
  c: { torso: '#8a9ab0', upperArm: '#d39f78', foreArm: '#5d6a80', fist: '#c9d3e0', thigh: '#3a3f52', shin: '#2e3344', boot: '#ff7a1a', belt: '#ff7a1a', hair: '#3a2418' },
  chest(ctx, T, J, H) {
    // Riveted chest plate and a heavy belt with a big buckle.
    const [hx, hy] = J.hip;
    ctx.fillStyle = shade('#8a9ab0', 0.15);
    ctx.beginPath(); ctx.ellipse(T.top[0] + 0.02 * H, T.top[1] + 0.12 * H, 0.12 * H, 0.08 * H, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffc24d';
    for (const [dx, dy] of [[-0.08, 0.08], [0.1, 0.08], [-0.06, 0.2], [0.1, 0.2]]) { ctx.beginPath(); ctx.arc(T.top[0] + dx * H, T.top[1] + dy * H, 3.5, 0, 7); ctx.fill(); }
    shape(ctx, [[hx - 0.15 * H, hy - 0.05 * H], [hx + 0.15 * H, hy - 0.05 * H], [hx + 0.15 * H, hy + 0.02 * H], [hx - 0.15 * H, hy + 0.02 * H]], '#ff7a1a');
    shape(ctx, [[hx + 0.02 * H, hy - 0.07 * H], [hx + 0.11 * H, hy - 0.07 * H], [hx + 0.11 * H, hy + 0.04 * H], [hx + 0.02 * H, hy + 0.04 * H]], '#ffc24d');
  },
  underFace(ctx, hx, hy, r) {
    // Bald dome with a shine; a full beard under the jaw.
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(hx - r * 0.1, hy - r * 0.6, r * 0.35, r * 0.15, -0.3, 0, 7); ctx.fill();
    shape(ctx, [[hx - r * 0.7, hy + r * 0.1], [hx + r * 0.95, hy + r * 0.25], [hx + r * 0.75, hy + r * 1.0], [hx + r * 0.1, hy + r * 1.25], [hx - r * 0.55, hy + r * 0.8]], '#3a2418');
  },
  headgear(ctx, hx, hy, r) {
    // Welding goggles pushed up on the brow.
    ctx.fillStyle = '#20232e'; ctx.fillRect(hx - r * 1.02, hy - r * 0.58, r * 2.0, r * 0.22);
    blob(ctx, hx + r * 0.6, hy - r * 0.5, r * 0.24, '#ffc24d');
  },
  shoulder(ctx, J, H) {
    const [x, y] = J.fs;
    ctx.beginPath(); ctx.arc(x, y + 0.01 * H, 0.085 * H, Math.PI, Math.PI * 2.05); ctx.closePath();
    ctx.fillStyle = '#c9d3e0'; ctx.fill(); ctx.lineWidth = OUTLINE; ctx.strokeStyle = pen.ink; ctx.stroke();
    ctx.fillStyle = '#ff7a1a'; ctx.fillRect(x - 0.085 * H, y - 0.005 * H, 0.17 * H, 0.025 * H);
  },
};

const jolt = {
  headR: 0.11, shoulderW: 0.3, waistW: 0.19, arm: [0.068, 0.062], leg: [0.08, 0.07], fist: 0.055, foot: [0.1, 0.055],
  c: { torso: '#2f6df6', upperArm: '#2f6df6', foreArm: '#1f4fc0', fist: '#ffe14d', thigh: '#24315e', shin: '#2f6df6', boot: '#ffe14d', belt: '#ffe14d', hair: '#1a2740' },
  back(ctx, J, H, t) {
    // Short cape from the shoulders, fluttering behind.
    const [cx, cy] = J.chest;
    shape(ctx, [[cx - 0.04 * H, cy - 0.04 * H], [cx + 0.04 * H, cy - 0.02 * H], [J.hip[0] - 0.1 * H, J.hip[1] + 0.22 * H], [J.hip[0] - (0.3 + wave(t, 0)) * H, J.hip[1] + (0.17 + wave(t, 2)) * H]], '#c8202f');
  },
  chest(ctx, T, J, H) {
    const x = T.top[0] + 0.02 * H, y = T.top[1] + 0.1 * H;
    shape(ctx, [[x - 0.01 * H, y - 0.06 * H], [x + 0.05 * H, y - 0.06 * H], [x + 0.01 * H, y], [x + 0.05 * H, y], [x - 0.03 * H, y + 0.09 * H], [x - 0.005 * H, y + 0.02 * H], [x - 0.04 * H, y + 0.02 * H]], '#ffe14d');
    const [hx, hy] = J.hip;
    shape(ctx, [[hx - 0.1 * H, hy - 0.04 * H], [hx + 0.1 * H, hy - 0.04 * H], [hx + 0.1 * H, hy + 0.01 * H], [hx - 0.1 * H, hy + 0.01 * H]], '#ffe14d');
  },
  headgear(ctx, hx, hy, r) {
    // Helmet dome with a brim and a lightning crest.
    shape(ctx, [[hx - r * 0.2, hy - r * 0.95], [hx - r * 0.5, hy - r * 1.75], [hx - r * 0.15, hy - r * 1.45], [hx - r * 0.3, hy - r * 2.05], [hx + r * 0.35, hy - r * 1.0]], '#ffe14d');
    hairCap(ctx, hx, hy, r, '#2f6df6', Math.PI * 0.82, Math.PI * 1.98);
    ctx.fillStyle = '#8fd0ff'; ctx.fillRect(hx - r * 0.1, hy - r * 0.74, r * 1.0, r * 0.12);
    blob(ctx, hx - r * 0.38, hy + r * 0.05, r * 0.26, '#ffe14d');
  },
};

const surge = {
  headR: 0.115, shoulderW: 0.24, waistW: 0.15, arm: [0.055, 0.05], leg: [0.068, 0.058], fist: 0.048, foot: [0.095, 0.05],
  c: { torso: '#f6324f', upperArm: '#f6324f', foreArm: '#d79a76', fist: '#ffd23f', thigh: '#2a1030', shin: '#2a1030', boot: '#f6324f', belt: '#ffd23f', hair: '#2a1030' },
  back(ctx, J, H, t) {
    // Long scarf streaming back from the neck.
    const [cx, cy] = J.chest;
    for (const k of [0, 1]) {
      const off = k * 0.05;
      shape(ctx, [[cx, cy - 0.06 * H], [cx - (0.3 + off) * H, cy + (wave(t, k) - 0.04 + off) * H], [cx - (0.48 + off) * H, cy + (wave(t, k + 2) + 0.02 + off) * H], [cx - (0.28 + off) * H, cy + (wave(t, k + 1) + 0.03 + off) * H], [cx, cy - 0.01 * H]], k ? '#e0a800' : '#ffd23f');
    }
  },
  chest(ctx, T, J, H) {
    const [hx, hy] = J.hip;
    ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(T.top[0] - 0.05 * H, T.top[1] + 0.02 * H); ctx.lineTo(hx + 0.05 * H, hy - 0.06 * H); ctx.stroke();
    shape(ctx, [[hx - 0.08 * H, hy - 0.035 * H], [hx + 0.08 * H, hy - 0.035 * H], [hx + 0.08 * H, hy + 0.01 * H], [hx - 0.08 * H, hy + 0.01 * H]], '#ffd23f');
  },
  headgear(ctx, hx, hy, r) {
    // Swept-back spikes.
    const spikes = [[-0.2, -1.0, -1.1, -1.9], [-0.5, -0.8, -1.6, -1.3], [-0.8, -0.4, -1.75, -0.55], [0.2, -1.0, -0.4, -2.0], [0.55, -0.85, 0.1, -1.75]];
    for (const [ax, ay, tx, ty] of spikes) shape(ctx, [[hx + ax * r - r * 0.3, hy + ay * r + r * 0.2], [hx + tx * r, hy + ty * r], [hx + ax * r + r * 0.3, hy + ay * r + r * 0.1]], '#2a1030');
    hairCap(ctx, hx, hy, r, '#2a1030', Math.PI * 0.78, Math.PI * 1.9);
    ctx.fillStyle = '#ff8ab0'; ctx.fillRect(hx - r * 0.3, hy - r * 0.78, r * 1.2, r * 0.14);
  },
};

const hex = {
  headR: 0.11, shoulderW: 0.27, waistW: 0.22, arm: [0.066, 0.07], leg: [0.065, 0.058], fist: 0.048, foot: [0.1, 0.05],
  c: { torso: '#7a39d6', upperArm: '#7a39d6', foreArm: '#5d27b0', fist: '#e2c39a', thigh: '#3d1c78', shin: '#3d1c78', boot: '#38e8c6', belt: '#38e8c6', hair: '#eae6ff' },
  back(ctx, J, H) {
    // Long white hair down the back.
    const [x, y] = J.head;
    shape(ctx, [[x - 0.02 * H, y - 0.06 * H], [x - 0.13 * H, y + 0.02 * H], [x - 0.16 * H, y + 0.24 * H], [x - 0.03 * H, y + 0.18 * H]], '#eae6ff');
  },
  skirt(ctx, J, H) {
    // Robe hem that hangs to the shins and swings with the legs.
    const [hx, hy] = J.hip;
    const fx = Math.max(J.fk[0], hx + 0.1 * H), bx = Math.min(J.bk[0], hx - 0.1 * H);
    const hem = Math.min(-0.1 * H, hy + 0.36 * H);
    shape(ctx, [[hx - 0.12 * H, hy - 0.04 * H], [hx + 0.12 * H, hy - 0.04 * H], [fx + 0.06 * H, hem], [bx - 0.06 * H, hem]], '#5d27b0');
    ctx.fillStyle = '#38e8c6'; ctx.fillRect(bx - 0.04 * H, hem - 0.03 * H, fx - bx + 0.08 * H, 0.025 * H);
  },
  chest(ctx, T, J, H) {
    const [hx, hy] = J.hip;
    shape(ctx, [[T.top[0] + 0.02 * H, T.top[1]], [T.top[0] + 0.08 * H, T.top[1] + 0.02 * H], [hx + 0.04 * H, hy - 0.04 * H], [hx - 0.02 * H, hy - 0.04 * H]], '#38e8c6');
  },
  headgear(ctx, hx, hy, r) {
    // Tall hood that curls back at the tip.
    shape(ctx, [[hx - r * 1.1, hy + r * 0.2], [hx - r * 0.9, hy - r * 1.0], [hx - r * 1.6, hy - r * 2.4], [hx - r * 0.1, hy - r * 1.4], [hx + r * 0.9, hy - r * 0.55], [hx + r * 0.2, hy - r * 0.7], [hx - r * 0.55, hy + r * 0.3]], '#5d27b0');
    ctx.fillStyle = '#38e8c6'; ctx.beginPath(); ctx.arc(hx - r * 1.6, hy - r * 2.4, r * 0.18, 0, 7); ctx.fill();
  },
  weapon(ctx, J, H, t) {
    // Crystal staff held upright in the lead hand.
    const [x, y] = J.fh;
    ctx.lineCap = 'round';
    ctx.strokeStyle = pen.ink; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(x - 0.02 * H, y + 0.3 * H); ctx.lineTo(x + 0.02 * H, y - 0.34 * H); ctx.stroke();
    ctx.strokeStyle = '#c99a5b'; ctx.lineWidth = 6; ctx.stroke();
    const gx = x + 0.02 * H, gy = y - 0.4 * H;
    const g = ctx.createRadialGradient(gx, gy, 2, gx, gy, 0.12 * H);
    g.addColorStop(0, 'rgba(56,232,198,0.9)'); g.addColorStop(1, 'rgba(56,232,198,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(gx, gy, 0.12 * H, 0, 7); ctx.fill();
    shape(ctx, [[gx, gy - 0.07 * H], [gx + 0.035 * H, gy], [gx, gy + 0.06 * H], [gx - 0.035 * H, gy]], '#9ff7e6');
  },
};

export const LOOKS = { anvil, jolt, surge, hex };

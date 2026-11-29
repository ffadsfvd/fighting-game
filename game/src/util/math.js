// Small numeric helpers shared across systems. Kept pure so the fight stays deterministic.
export const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const approach = (v, target, rate) =>
  v < target ? Math.min(v + rate, target) : Math.max(v - rate, target);
export const sign = (v) => (v < 0 ? -1 : v > 0 ? 1 : 0);

// Axis-aligned box overlap. Boxes are { x, y, w, h } with x,y the top-left corner.
export function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

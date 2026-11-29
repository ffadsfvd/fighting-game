// The fight camera. It frames the two fighters: centred on their midpoint and zoomed in when they
// are close (up to about half the frame height per fighter), out when they spread apart, never
// showing past the arena edges. Stage layers use a parallax factor so far layers move and zoom less.
import { LOGICAL, FLOOR_Y } from '../config.js';

export const FLOOR_SCREEN_Y = 706;
const MIN_Z = 1.0, MAX_Z = 1.62;

export function frameFighters(a, b, prev) {
  // A knocked-down fighter is framed by its body lying behind it, not by its feet.
  const ax = a.state === 'ko' ? a.x - a.facing * a.stats.height * 0.3 : a.x;
  const bx = b.state === 'ko' ? b.x - b.facing * b.stats.height * 0.3 : b.x;
  a = { x: ax, y: a.y }; b = { x: bx, y: b.y };
  const dist = Math.abs(a.x - b.x);
  const high = Math.max(FLOOR_Y - a.y, FLOOR_Y - b.y, 0);
  let z = 1040 / (dist + 460) - high * 0.0009;
  z = Math.max(MIN_Z, Math.min(MAX_Z, z));
  const half = LOGICAL.width / 2 / z;
  let cx = (a.x + b.x) / 2;
  cx = Math.max(half, Math.min(LOGICAL.width - half, cx));
  if (prev) { z = prev.z + (z - prev.z) * 0.18; cx = prev.cx + (cx - prev.cx) * 0.25; }
  return { cx, z };
}

// Applies the camera for a layer with the given parallax factor (1 = the fighters' plane).
export function applyCamera(ctx, cam, factor = 1) {
  const z = 1 + (cam.z - 1) * factor;
  ctx.translate(LOGICAL.width / 2, FLOOR_SCREEN_Y);
  ctx.scale(z, z);
  ctx.translate(-(LOGICAL.width / 2 + (cam.cx - LOGICAL.width / 2) * factor), -FLOOR_Y);
}

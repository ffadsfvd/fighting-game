// Turns a fighter's current move into a world-space hitbox, and exposes the body hurtbox every
// fighter carries. A hitbox exists only while the move is in its active window and has not yet
// connected. All boxes are { x, y, w, h } with y measured up from the floor baseline.
import { ST } from '../fighters/fighter.js';
import { movePhase } from '../moves/move.js';
import { WALL_LEFT, WALL_RIGHT } from '../config.js';

export function hurtbox(f) {
  const h = f.state === ST.CROUCH ? f.stats.height * 0.62 : f.stats.height;
  const w = f.halfW * 2;
  return { x: f.x - w / 2, y: f.y - h, w, h };
}

// Null when the move has no live hitbox this frame (startup, recovery, already hit, or a projectile
// move whose bolt has already been spawned).
export function activeHitbox(f) {
  if (f.state !== ST.ATTACK || !f.move || f.moveHit) return null;
  if (f.move.proj) return null; // projectile moves strike through their spawned bolt instead
  if (movePhase(f.move, f.moveFrame) !== 'active') return null;
  const m = f.move.hit;
  const front = f.frontX;
  const x = f.facing > 0 ? front + m.ox - m.w * 0 : front - m.ox - m.w;
  const y = f.y + m.oy; // oy is negative (up from the floor)
  return { x: f.facing > 0 ? front + m.ox : front - m.ox - m.w, y, w: m.w, h: m.h };
}

// Whether the move wants to spawn its projectile this frame (first active frame only).
export function spawnsProjectileThisFrame(f) {
  return f.state === ST.ATTACK && f.move && f.move.proj && !f.moveHit &&
    f.moveFrame === f.move.startup;
}

// Bodies never overlap: two fighters closer than their half-widths are pushed apart evenly,
// never through a wall.
export function separateBodies(a, b) {
  const minGap = a.halfW + b.halfW;
  const dx = b.x - a.x;
  if (Math.abs(dx) >= minGap) return;
  const push = (minGap - Math.abs(dx)) / 2;
  const dir = dx >= 0 ? 1 : -1;
  a.x -= dir * push; b.x += dir * push;
  a.x = Math.max(WALL_LEFT + a.halfW, a.x); b.x = Math.min(WALL_RIGHT - b.halfW, b.x);
}
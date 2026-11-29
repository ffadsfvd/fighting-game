// Key poses for the cartoon fighters. Each pose places the skeleton's joints in units of the
// fighter's height, facing right, feet at the origin (y up is negative). poseFor() picks the pose
// for the fighter's state and move, eases into it by the move's phase and adds the idle bob and
// walk cycle, so every state (idle, walk, jump, crouch, attacks, throw, block, hit, KO, victory)
// reads as its own silhouette.
import { ST } from '../fighters/fighter.js';
import { movePhase } from '../moves/move.js';

const J = ['hip', 'chest', 'head', 'fe', 'fh', 'be', 'bh', 'fk', 'ff', 'bk', 'bf'];

function P(arr) { const o = {}; J.forEach((k, i) => { o[k] = [arr[i * 2], arr[i * 2 + 1]]; }); return o; }

export const POSES = {
  idle: P([0, -0.46, 0.03, -0.78, 0.06, -0.92, 0.17, -0.66, 0.24, -0.8, 0.1, -0.63, 0.17, -0.74, 0.12, -0.25, 0.17, 0, -0.08, -0.24, -0.14, 0]),
  crouch: P([0, -0.28, 0.06, -0.56, 0.11, -0.69, 0.2, -0.47, 0.26, -0.58, 0.13, -0.43, 0.2, -0.52, 0.22, -0.2, 0.16, 0, -0.12, -0.13, -0.19, 0]),
  jump: P([0, -0.5, 0.02, -0.8, 0.05, -0.94, 0.16, -0.72, 0.21, -0.85, -0.06, -0.67, 0.02, -0.78, 0.17, -0.42, 0.07, -0.24, 0.02, -0.34, -0.1, -0.2]),
  light: P([0.02, -0.46, 0.08, -0.77, 0.12, -0.9, 0.3, -0.76, 0.5, -0.77, 0.1, -0.63, 0.16, -0.74, 0.14, -0.24, 0.22, 0, -0.1, -0.23, -0.18, 0]),
  heavy: P([0.04, -0.45, 0.14, -0.74, 0.19, -0.86, 0.36, -0.73, 0.6, -0.75, 0, -0.62, -0.08, -0.7, 0.2, -0.22, 0.3, 0, -0.12, -0.2, -0.25, 0]),
  kick: P([-0.02, -0.47, -0.08, -0.77, -0.08, -0.91, 0.04, -0.66, 0.12, -0.77, -0.18, -0.62, -0.22, -0.52, 0.25, -0.56, 0.52, -0.62, -0.04, -0.24, -0.06, 0]),
  sweep: P([-0.02, -0.26, 0, -0.54, 0.03, -0.67, 0.12, -0.45, 0.17, -0.56, -0.1, -0.4, -0.14, -0.28, 0.25, -0.1, 0.54, -0.04, -0.1, -0.17, -0.17, 0]),
  special: P([0.02, -0.45, 0.1, -0.75, 0.13, -0.88, 0.3, -0.71, 0.5, -0.71, 0.27, -0.62, 0.47, -0.63, 0.16, -0.23, 0.27, 0, -0.1, -0.22, -0.23, 0]),
  throw: P([0.02, -0.46, 0.12, -0.76, 0.16, -0.89, 0.27, -0.82, 0.38, -0.9, 0.24, -0.66, 0.36, -0.7, 0.16, -0.23, 0.26, 0, -0.1, -0.22, -0.21, 0]),
  air: P([0, -0.52, -0.02, -0.82, 0.01, -0.96, 0.12, -0.74, 0.18, -0.86, -0.12, -0.7, -0.16, -0.6, 0.2, -0.42, 0.44, -0.32, 0, -0.34, -0.12, -0.24]),
  // Wind-up: weight back, lead hand cocked at the shoulder, before a standing strike.
  windup: P([-0.01, -0.46, -0.04, -0.77, -0.05, -0.91, 0.03, -0.63, -0.02, -0.76, 0.15, -0.66, 0.25, -0.73, 0.13, -0.25, 0.2, 0, -0.1, -0.24, -0.17, 0]),
  block: P([-0.02, -0.45, -0.03, -0.76, -0.02, -0.9, 0.12, -0.68, 0.15, -0.88, 0.1, -0.61, 0.17, -0.78, 0.1, -0.23, 0.15, 0, -0.12, -0.22, -0.21, 0]),
  hurt: P([-0.04, -0.45, -0.14, -0.74, -0.2, -0.86, -0.02, -0.62, 0.1, -0.56, -0.24, -0.62, -0.33, -0.72, 0.08, -0.23, 0.15, 0, -0.12, -0.22, -0.19, 0]),
  dash: P([0.02, -0.42, 0.16, -0.7, 0.22, -0.82, 0.21, -0.58, 0.24, -0.47, -0.06, -0.58, -0.19, -0.5, 0.22, -0.24, 0.25, 0, -0.13, -0.2, -0.31, -0.04]),
  victory: P([0, -0.47, 0, -0.79, 0.02, -0.93, 0.1, -0.98, 0.13, -1.17, -0.13, -0.62, -0.06, -0.48, 0.08, -0.24, 0.13, 0, -0.08, -0.24, -0.15, 0]),
  ko: P([-0.06, -0.08, -0.37, -0.09, -0.53, -0.1, -0.33, -0.03, -0.18, -0.02, -0.41, -0.19, -0.3, -0.27, 0.12, -0.17, 0.3, -0.04, 0.15, -0.05, 0.34, 0]),
};

function lerpPose(a, b, k) {
  const o = {};
  for (const j of J) o[j] = [a[j][0] + (b[j][0] - a[j][0]) * k, a[j][1] + (b[j][1] - a[j][1]) * k];
  return o;
}

function attackPose(move) {
  const n = move.name;
  if (move.key === 'air') return POSES.air;
  if (move.key === 'crouch' || /Sweep|Ankle|Breaker/.test(n)) return POSES.sweep;
  if (move.key === 'throw') return POSES.throw;
  if (/Kick|Knee/.test(n)) return POSES.kick;
  if (move.key === 'special' || move.key === 'exSpecial' || move.key === 'super') return POSES.special;
  if (move.key === 'heavy') return POSES.heavy;
  return POSES.light;
}

export function attackEase(f) {
  const m = f.move, ph = movePhase(m, f.moveFrame);
  if (ph === 'startup') return Math.min(1, 0.25 + 0.75 * (f.moveFrame / Math.max(1, m.startup)));
  if (ph === 'active') return 1;
  return Math.max(0, 1 - (f.moveFrame - m.startup - m.active) / Math.max(1, m.recovery));
}

// Returns { joints, expr } for a fighter. `override` forces a named pose (menus, victory screen).
export function poseFor(f, override) {
  const t = f.poseClock || 0;
  let base = POSES.idle, expr = 'neutral';
  if (override) { base = POSES[override] || base; expr = override === 'victory' ? 'grin' : override === 'ko' ? 'ko' : 'neutral'; }
  else if (f.state === ST.KO) { base = POSES.ko; expr = 'ko'; }
  else if (f.state === ST.HURT) { base = f.blockLock ? POSES.block : POSES.hurt; expr = f.blockLock ? 'grit' : 'hurt'; }
  else if (f.state === ST.BLOCK) { base = POSES.block; expr = 'grit'; }
  else if (f.state === ST.CROUCH) base = POSES.crouch;
  else if (f.state === ST.JUMP) base = POSES.jump;
  else if (f.state === ST.DASH) base = POSES.dash;
  else if (f.state === ST.ATTACK && f.move) {
    const from = f.move.key === 'air' ? POSES.jump : f.move.key === 'crouch' ? POSES.crouch : POSES.idle;
    const target = attackPose(f.move), m = f.move;
    const k = f.moveFrame / Math.max(1, m.startup);
    if (movePhase(m, f.moveFrame) === 'startup' && from === POSES.idle && target !== POSES.throw) {
      base = k < 0.55 ? lerpPose(from, POSES.windup, k / 0.55) : lerpPose(POSES.windup, target, (k - 0.55) / 0.45);
    } else base = lerpPose(from, target, attackEase(f));
    expr = 'yell';
  }
  const j = lerpPose(base, base, 0);
  if (base === POSES.idle || override === 'victory' || (!override && f.state === ST.BLOCK)) {
    const bob = Math.sin(t * 4) * 0.008;
    for (const k of ['hip', 'chest', 'head', 'fe', 'fh', 'be', 'bh']) j[k][1] += bob * (k === 'hip' ? 0.6 : 1);
    j.fk[1] += bob * 0.5; j.bk[1] += bob * 0.5;
  }
  if (!override && f.state === ST.WALK) {
    const s = Math.sin(t * 11), c = Math.cos(t * 11);
    j.ff[0] = 0.04 + s * 0.13; j.ff[1] = -Math.max(0, c) * 0.06;
    j.bf[0] = -0.02 - s * 0.13; j.bf[1] = -Math.max(0, -c) * 0.06;
    j.fk[0] = 0.08 + s * 0.06; j.bk[0] = 0.02 - s * 0.06;
    j.hip[1] += Math.abs(c) * 0.012;
  }
  return { joints: j, expr };
}

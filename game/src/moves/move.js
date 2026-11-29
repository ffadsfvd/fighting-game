// A move is frame data plus a hitbox. normalizeMove fills defaults so each fighter file states only
// what makes its move distinct. Frames are simulation steps (1/60 s). The hitbox { ox, oy, w, h }
// is placed in front of the fighter (ox measured from the fighter's front edge) while the move is
// in its active window.
export const STRIKE = 'strike';
export const THROW = 'throw';
export const PROJECTILE = 'projectile';

const DEFAULTS = {
  type: STRIKE,
  startup: 6,
  active: 3,
  recovery: 10,
  damage: 6,
  chip: 1, // damage dealt through a block
  guard: 8, // guard-meter damage on block
  meterGain: 6,
  meterOnHit: 10,
  hitstun: 16,
  blockstun: 10,
  knockback: 170,
  launch: 0,
  pushSelf: 0, // forward lunge on startup
  cost: 0,
  ex: false,
  super: false,
  reach: 90,
  hit: { ox: 44, oy: -150, w: 92, h: 56 },
  proj: null,
};

export function normalizeMove(name, data) {
  const hit = { ...DEFAULTS.hit, ...(data.hit || {}) };
  return { ...DEFAULTS, ...data, hit, name: data.name || name, total: 0, key: name };
}

export function moveTotal(move) {
  return move.startup + move.active + move.recovery;
}

// Phase of a move at local frame f: 'startup' | 'active' | 'recovery'.
export function movePhase(move, f) {
  if (f < move.startup) return 'startup';
  if (f < move.startup + move.active) return 'active';
  return 'recovery';
}

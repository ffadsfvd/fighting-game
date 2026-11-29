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
  reach: 0, // derived from the hitbox for melee moves; projectiles state their travel
  kind: 'poke', // poke | anti-air | launcher | lunge | sweep | dive | throw | projectile | super
  hit: { ox: 44, oy: -150, w: 92, h: 56 },
  proj: null,
};

export function normalizeMove(name, data) {
  const hit = { ...DEFAULTS.hit, ...(data.hit || {}) };
  const move = { ...DEFAULTS, ...data, hit, name: data.name || name, total: 0, key: name };
  // Reach is how far the hitbox tip sits in front of the body, so the number shown is the box used.
  if (!move.proj) move.reach = hit.ox + hit.w;
  move.onBlock = move.type === THROW ? null : onBlockAdvantage(move);
  return move;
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

// Frame advantage when the move is blocked on its first active frame: the defender's blockstun
// minus the attacker's remaining active and recovery frames. Negative means the attacker is unsafe.
export function onBlockAdvantage(move) {
  return move.blockstun - (move.active - 1 + move.recovery);
}

// Reach in metres for the HUD (the world is drawn at 100 units to the metre).
export function reachMetres(move) {
  return (move.reach / 100).toFixed(1) + ' m';
}

export function signed(n) { return n > 0 ? '+' + n : String(n); }
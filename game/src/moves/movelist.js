// Turns a fighter definition's move data into ready frame data, filling defaults from move.js and
// counting totals. The HUD and the character-select move list read from the same normalized source,
// so what the screen shows is the data the fight actually uses.
import { normalizeMove, moveTotal } from './move.js';

const ORDER = ['light', 'heavy', 'special', 'exSpecial', 'super', 'throw', 'crouch', 'air'];

export function buildMovelist(fighter) {
  const out = {};
  for (const key of ORDER) {
    if (!fighter.moves[key]) continue;
    const move = normalizeMove(key, fighter.moves[key]);
    move.total = moveTotal(move);
    out[key] = move;
  }
  return out;
}

// A compact table for the character-select move list: name, the three frame-data numbers and reach.
export function moveTable(fighter) {
  const list = buildMovelist(fighter);
  return ORDER.filter((k) => list[k]).map((k) => {
    const m = list[k];
    return {
      slot: k,
      name: m.name,
      frames: `${m.startup}/${m.active}/${m.recovery}`,
      damage: m.damage,
      reach: m.reach,
    };
  });
}

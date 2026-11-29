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

// Counts for the title screen's feature line, from the real move data: the number of moves in the
// cast and the shortest and longest melee reach.
export function castFacts(roster) {
  let moves = 0, minReach = Infinity, maxReach = 0;
  for (const def of roster) {
    for (const m of Object.values(buildMovelist(def))) {
      moves += 1;
      if (m.proj || m.type === 'throw') continue;
      minReach = Math.min(minReach, m.reach); maxReach = Math.max(maxReach, m.reach);
    }
  }
  return { fighters: roster.length, moves, minReach, maxReach };
}
// The playable cast in select order. Each entry is a raw fighter definition; buildMovelist turns its
// move data into normalized frame data on demand.
import { jolt } from './jolt.js';
import { surge } from './surge.js';
import { anvil } from './anvil.js';
import { hex } from './hex.js';

export const ROSTER = [jolt, surge, anvil, hex];

export function fighterById(id) {
  return ROSTER.find((f) => f.id === id) || ROSTER[0];
}

export function rosterCount() {
  return ROSTER.length;
}

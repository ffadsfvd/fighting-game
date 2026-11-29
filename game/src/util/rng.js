// Deterministic pseudo-random generator (mulberry32). A seed makes the screenshot scenes and the
// CPU's choices reproducible, so ?seed=N always draws the same frame.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function rngRange(rng, lo, hi) {
  return lo + (hi - lo) * rng();
}

export function rngPick(rng, list) {
  return list[Math.floor(rng() * list.length) % list.length];
}

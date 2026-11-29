// ANVIL — the heavy grappler. Slow and wide with the longest normal reach and a brutal command
// throw. Seismic Drop crashes down with armour-like commitment; Meltdown is a close-range KO super.
import { STRIKE, THROW } from '../moves/move.js';

export const anvil = {
  id: 'anvil',
  name: 'ANVIL',
  title: 'Iron-Dynamo',
  reachLabel: 'Heavy / Long reach',
  bio: 'A wall that walks. Long buttons keep foes out; Pile Crush ends their escape. Hard to move, hard to beat.',
  palette: { skin: '#caa07e', suit: '#5a6472', trim: '#ff7a1a', hair: '#15181f', accent: '#ffc24d' },
  stats: { walkSpeed: 222, dashSpeed: 430, jumpVel: 660, weight: 1.38, height: 246, build: 'heavy' },
  moves: {
    light: { name: 'Hammer Fist', startup: 6, active: 3, recovery: 11, damage: 7, reach: 120,
      hit: { ox: 54, oy: -168, w: 124, h: 56 }, hitstun: 16, blockstun: 11, knockback: 150 },
    heavy: { name: 'Overhead Slam', startup: 13, active: 5, recovery: 22, damage: 15, reach: 134,
      hit: { ox: 48, oy: -196, w: 140, h: 120 }, hitstun: 26, blockstun: 16, knockback: 240, launch: 160, meterGain: 10 },
    special: { name: 'Seismic Drop', startup: 15, active: 6, recovery: 24, damage: 16, reach: 128,
      hit: { ox: 30, oy: -150, w: 150, h: 150 }, hitstun: 28, blockstun: 18, knockback: 300, pushSelf: 120, meterGain: 14 },
    exSpecial: { name: 'EX Seismic Drop', startup: 11, active: 8, recovery: 20, damage: 24, reach: 150,
      hit: { ox: 24, oy: -160, w: 180, h: 180 }, hitstun: 34, blockstun: 20, knockback: 360, cost: 50, ex: true, launch: 260 },
    super: { name: 'Meltdown', startup: 9, active: 10, recovery: 34, damage: 42, reach: 150, type: STRIKE,
      hit: { ox: 20, oy: -200, w: 180, h: 200 }, hitstun: 46, blockstun: 24, knockback: 420, cost: 100, super: true, launch: 360, chip: 7 },
    throw: { name: 'Pile Crush', type: THROW, startup: 6, active: 2, recovery: 24, damage: 20, reach: 82,
      hit: { ox: 22, oy: -180, w: 82, h: 170 }, knockback: 300, meterGain: 10 },
    crouch: { name: 'Ground Breaker', startup: 8, active: 4, recovery: 16, damage: 9, reach: 126,
      hit: { ox: 50, oy: -70, w: 140, h: 50 }, hitstun: 20, blockstun: 12, knockback: 170, launch: 130 },
    air: { name: 'Anvil Drop', startup: 7, active: 8, recovery: 12, damage: 12, reach: 110,
      hit: { ox: 30, oy: -130, w: 130, h: 110 }, hitstun: 22, blockstun: 14, knockback: 200 },
  },
};

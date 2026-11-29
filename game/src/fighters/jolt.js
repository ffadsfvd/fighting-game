// JOLT — the balanced storm-knight. Even reach, even speed; the fighter to learn the game on.
// Signature Thunder Clap advances and hits mid; the Overvolt super is a two-hit gut-to-jaw launcher.
import { STRIKE, THROW } from '../moves/move.js';

export const jolt = {
  id: 'jolt',
  name: 'JOLT',
  title: 'Storm-Knight',
  reachLabel: 'Balanced',
  bio: 'An even stance and honest buttons. Thunder Clap closes the gap; punish anything unsafe.',
  palette: { skin: '#e8b48a', suit: '#2f6df6', trim: '#8fd0ff', hair: '#1a2740', accent: '#ffe14d' },
  stats: { walkSpeed: 300, dashSpeed: 560, jumpVel: 860, weight: 1.0, height: 212, build: 'medium' },
  moves: {
    light: { name: 'Jab', startup: 4, active: 3, recovery: 8, damage: 5, reach: 96,
      hit: { ox: 46, oy: -158, w: 100, h: 46 }, hitstun: 14, blockstun: 9, knockback: 120 },
    heavy: { name: 'Thunder Cross', startup: 9, active: 4, recovery: 16, damage: 11, reach: 118,
      hit: { ox: 52, oy: -150, w: 128, h: 58 }, hitstun: 22, blockstun: 13, knockback: 240, pushSelf: 60, meterGain: 9 },
    special: { name: 'Thunder Clap', startup: 12, active: 5, recovery: 20, damage: 13, reach: 150,
      hit: { ox: 40, oy: -168, w: 150, h: 96 }, hitstun: 26, blockstun: 15, knockback: 300, pushSelf: 210, meterGain: 14 },
    exSpecial: { name: 'EX Thunder Clap', startup: 9, active: 6, recovery: 18, damage: 20, reach: 165,
      hit: { ox: 40, oy: -176, w: 170, h: 120 }, hitstun: 30, blockstun: 18, knockback: 360, pushSelf: 260, cost: 50, ex: true, launch: 220 },
    super: { name: 'Overvolt', startup: 7, active: 10, recovery: 30, damage: 38, reach: 170, type: STRIKE,
      hit: { ox: 36, oy: -190, w: 180, h: 150 }, hitstun: 44, blockstun: 22, knockback: 460, pushSelf: 240, cost: 100, super: true, launch: 420, chip: 6 },
    throw: { name: 'Grid Toss', type: THROW, startup: 5, active: 2, recovery: 22, damage: 15, reach: 70,
      hit: { ox: 20, oy: -170, w: 70, h: 150 }, knockback: 380, meterGain: 8 },
    crouch: { name: 'Low Sweep', startup: 6, active: 3, recovery: 14, damage: 7, reach: 108,
      hit: { ox: 48, oy: -70, w: 120, h: 46 }, hitstun: 18, blockstun: 11, knockback: 150, launch: 120 },
    air: { name: 'Dive Elbow', startup: 5, active: 6, recovery: 10, damage: 9, reach: 96,
      hit: { ox: 36, oy: -120, w: 110, h: 90 }, hitstun: 18, blockstun: 12, knockback: 180 },
  },
};

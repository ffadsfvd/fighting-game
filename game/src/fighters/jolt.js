// JOLT, the Thunder Courier: the balanced fighter with bare storm gauntlets. Medium reach and
// speed; a rising Thunder Cross anti-air and a Thunder Clap lunge; the Overvolt super launches.
import { STRIKE, THROW } from '../moves/move.js';

export const jolt = {
  id: 'jolt',
  name: 'JOLT',
  title: 'The Thunder Courier',
  weapon: 'Storm gauntlets',
  winQuote: 'Signed, sealed, electrified.',
  reachLabel: 'Balanced / Mid reach',
  bio: 'Delivers lightning by hand. Even reach, honest frames: Thunder Clap closes the gap, Thunder Cross swats jumps.',
  palette: { skin: '#e8b48a', suit: '#2f6df6', trim: '#8fd0ff', hair: '#1a2740', accent: '#ffe14d' },
  stats: { walkSpeed: 300, dashSpeed: 560, jumpVel: 860, weight: 1.0, height: 212, build: 'medium' },
  moves: {
    light: { name: 'Jab', kind: 'poke', startup: 4, active: 3, recovery: 8, damage: 5,
      hit: { ox: 6, oy: -160, w: 100, h: 46 }, hitstun: 14, blockstun: 9, knockback: 120 },
    heavy: { name: 'Thunder Cross', kind: 'anti-air', startup: 8, active: 4, recovery: 16, damage: 11,
      hit: { ox: 8, oy: -236, w: 120, h: 150 }, hitstun: 22, blockstun: 13, knockback: 230, pushSelf: 60, meterGain: 9, launch: 150 },
    special: { name: 'Thunder Clap', kind: 'lunge', startup: 12, active: 5, recovery: 20, damage: 13,
      hit: { ox: 0, oy: -170, w: 150, h: 96 }, hitstun: 26, blockstun: 15, knockback: 300, pushSelf: 210, meterGain: 14 },
    exSpecial: { name: 'EX Thunder Clap', kind: 'launcher', startup: 9, active: 6, recovery: 18, damage: 20,
      hit: { ox: 0, oy: -178, w: 164, h: 120 }, hitstun: 30, blockstun: 18, knockback: 360, pushSelf: 260, cost: 50, ex: true, launch: 220 },
    super: { name: 'Overvolt', kind: 'super', startup: 7, active: 10, recovery: 30, damage: 38, type: STRIKE,
      hit: { ox: 0, oy: -192, w: 172, h: 150 }, hitstun: 44, blockstun: 22, knockback: 460, pushSelf: 240, cost: 100, super: true, launch: 420, chip: 6 },
    throw: { name: 'Grid Toss', kind: 'throw', type: THROW, startup: 5, active: 2, recovery: 22, damage: 15,
      hit: { ox: 0, oy: -170, w: 64, h: 150 }, knockback: 380, meterGain: 8 },
    crouch: { name: 'Low Sweep', kind: 'sweep', startup: 6, active: 3, recovery: 14, damage: 7,
      hit: { ox: 8, oy: -70, w: 112, h: 46 }, hitstun: 18, blockstun: 11, knockback: 150, launch: 120 },
    air: { name: 'Dive Elbow', kind: 'dive', startup: 5, active: 6, recovery: 10, damage: 9,
      hit: { ox: 4, oy: -124, w: 100, h: 90 }, hitstun: 18, blockstun: 12, knockback: 180 },
  },
};

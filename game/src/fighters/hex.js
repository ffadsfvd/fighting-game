// HEX — the arc-mage zoner. Medium speed, a cane for poking, and the only projectile in the cast.
// Volt Bolt controls space from afar; Arc Rain drops a curtain of bolts as a full-screen super.
import { STRIKE, THROW, PROJECTILE } from '../moves/move.js';

export const hex = {
  id: 'hex',
  name: 'HEX',
  title: 'Arc-Mage',
  reachLabel: 'Zoner / Projectile',
  bio: 'Rules the space you want to stand in. Volt Bolt walls foes out; weak once they are in your face.',
  palette: { skin: '#e2c39a', suit: '#7a39d6', trim: '#38e8c6', hair: '#eae6ff', accent: '#b98bff' },
  stats: { walkSpeed: 272, dashSpeed: 520, jumpVel: 820, weight: 0.9, height: 208, build: 'robed' },
  moves: {
    light: { name: 'Cane Poke', startup: 5, active: 3, recovery: 9, damage: 5, reach: 112,
      hit: { ox: 50, oy: -156, w: 116, h: 40 }, hitstun: 14, blockstun: 9, knockback: 130 },
    heavy: { name: 'Arc Swing', startup: 9, active: 4, recovery: 16, damage: 11, reach: 124,
      hit: { ox: 48, oy: -176, w: 128, h: 96 }, hitstun: 22, blockstun: 13, knockback: 230, launch: 140, meterGain: 9 },
    special: { name: 'Volt Bolt', type: PROJECTILE, startup: 11, active: 2, recovery: 20, damage: 10, reach: 640,
      hit: { ox: 40, oy: -158, w: 44, h: 44 }, hitstun: 22, blockstun: 12, knockback: 220, meterGain: 12,
      proj: { speed: 560, w: 44, h: 44, life: 1.6, color: '#38e8c6' } },
    exSpecial: { name: 'EX Volt Bolt', type: PROJECTILE, startup: 8, active: 2, recovery: 16, damage: 16, reach: 680,
      hit: { ox: 40, oy: -158, w: 60, h: 60 }, hitstun: 26, blockstun: 15, knockback: 280, cost: 50, ex: true,
      proj: { speed: 680, w: 60, h: 60, life: 1.8, color: '#b98bff' } },
    super: { name: 'Arc Rain', type: PROJECTILE, startup: 12, active: 4, recovery: 34, damage: 34, reach: 900,
      hit: { ox: 40, oy: -158, w: 70, h: 70 }, hitstun: 40, blockstun: 22, knockback: 300, cost: 100, super: true, chip: 6,
      proj: { speed: 720, w: 70, h: 70, life: 2.0, color: '#ffe14d', rain: true } },
    throw: { name: 'Hex Bind', type: THROW, startup: 6, active: 2, recovery: 22, damage: 12, reach: 64,
      hit: { ox: 18, oy: -166, w: 64, h: 150 }, knockback: 360, meterGain: 8 },
    crouch: { name: 'Low Sparkle', startup: 6, active: 3, recovery: 13, damage: 6, reach: 104,
      hit: { ox: 46, oy: -66, w: 112, h: 44 }, hitstun: 17, blockstun: 10, knockback: 140, launch: 100 },
    air: { name: 'Falling Star', startup: 6, active: 6, recovery: 11, damage: 9, reach: 92,
      hit: { ox: 32, oy: -118, w: 100, h: 92 }, hitstun: 18, blockstun: 12, knockback: 170 },
  },
};

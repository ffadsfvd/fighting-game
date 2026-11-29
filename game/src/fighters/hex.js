// HEX, the Arc Hermit: the zoner with a long crystal staff and the cast's only projectile. Long
// staff pokes and Volt Bolt control space; the weakest throw and slow recovery up close.
import { STRIKE, THROW, PROJECTILE } from '../moves/move.js';

export const hex = {
  id: 'hex',
  name: 'HEX',
  title: 'The Arc Hermit',
  weapon: 'Crystal staff',
  winQuote: 'You stood exactly where I wanted.',
  reachLabel: 'Zoner / Long staff',
  bio: 'A hermit mage with a two-metre crystal staff. Rules the space you want to stand in; weak once you are in her face.',
  palette: { skin: '#e2c39a', suit: '#7a39d6', trim: '#38e8c6', hair: '#eae6ff', accent: '#b98bff' },
  stats: { walkSpeed: 272, dashSpeed: 520, jumpVel: 820, weight: 0.9, height: 208, build: 'robed' },
  moves: {
    light: { name: 'Staff Poke', kind: 'poke', startup: 6, active: 3, recovery: 12, damage: 5,
      hit: { ox: 36, oy: -156, w: 140, h: 40 }, hitstun: 14, blockstun: 9, knockback: 130 },
    heavy: { name: 'Arc Sweep', kind: 'anti-air', startup: 10, active: 4, recovery: 18, damage: 11,
      hit: { ox: 20, oy: -250, w: 156, h: 170 }, hitstun: 22, blockstun: 13, knockback: 230, launch: 140, meterGain: 9 },
    special: { name: 'Volt Bolt', kind: 'projectile', type: PROJECTILE, startup: 11, active: 2, recovery: 20, damage: 10, reach: 640,
      hit: { ox: 40, oy: -158, w: 44, h: 44 }, hitstun: 22, blockstun: 12, knockback: 220, meterGain: 12,
      proj: { speed: 560, w: 44, h: 44, life: 1.6, color: '#38e8c6' } },
    exSpecial: { name: 'EX Volt Bolt', kind: 'projectile', type: PROJECTILE, startup: 8, active: 2, recovery: 16, damage: 16, reach: 680,
      hit: { ox: 40, oy: -158, w: 60, h: 60 }, hitstun: 26, blockstun: 15, knockback: 280, cost: 50, ex: true,
      proj: { speed: 680, w: 60, h: 60, life: 1.8, color: '#b98bff' } },
    super: { name: 'Arc Rain', kind: 'super', type: PROJECTILE, startup: 12, active: 4, recovery: 34, damage: 34, reach: 900,
      hit: { ox: 40, oy: -158, w: 70, h: 70 }, hitstun: 40, blockstun: 22, knockback: 300, cost: 100, super: true, chip: 6,
      proj: { speed: 720, w: 70, h: 70, life: 2.0, color: '#ffe14d', rain: true } },
    throw: { name: 'Hex Bind', kind: 'throw', type: THROW, startup: 7, active: 2, recovery: 24, damage: 11,
      hit: { ox: 0, oy: -166, w: 56, h: 150 }, knockback: 360, meterGain: 8 },
    crouch: { name: 'Low Staff', kind: 'sweep', startup: 7, active: 3, recovery: 15, damage: 6,
      hit: { ox: 30, oy: -66, w: 140, h: 44 }, hitstun: 17, blockstun: 10, knockback: 140, launch: 100 },
    air: { name: 'Falling Star', kind: 'dive', startup: 6, active: 6, recovery: 11, damage: 9,
      hit: { ox: 8, oy: -122, w: 120, h: 92 }, hitstun: 18, blockstun: 12, knockback: 170 },
  },
};

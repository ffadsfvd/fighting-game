// ANVIL, the Foundry Wrecker: the heavy who swings a chained forge hammer. The longest melee reach
// and the slowest recovery; Chain Lash keeps foes out, Pile Crush ends their escape up close.
import { STRIKE, THROW } from '../moves/move.js';

export const anvil = {
  id: 'anvil',
  name: 'ANVIL',
  title: 'The Foundry Wrecker',
  weapon: 'Chain hammer',
  winQuote: 'Forged. Hammered. Finished.',
  reachLabel: 'Heavy / Longest reach',
  bio: 'Swings a forge hammer on a chain. Huge reach and damage, but every whiff leaves him open for a long time.',
  palette: { skin: '#caa07e', suit: '#5a6472', trim: '#ff7a1a', hair: '#15181f', accent: '#ffc24d' },
  stats: { walkSpeed: 222, dashSpeed: 430, jumpVel: 660, weight: 1.38, height: 246, build: 'heavy' },
  moves: {
    light: { name: 'Chain Lash', kind: 'poke', startup: 7, active: 3, recovery: 14, damage: 7,
      hit: { ox: 24, oy: -170, w: 150, h: 56 }, hitstun: 16, blockstun: 11, knockback: 150 },
    heavy: { name: 'Wrecking Swing', kind: 'launcher', startup: 14, active: 5, recovery: 24, damage: 15,
      hit: { ox: 20, oy: -200, w: 186, h: 120 }, hitstun: 26, blockstun: 16, knockback: 240, launch: 160, meterGain: 10 },
    special: { name: 'Seismic Drop', kind: 'lunge', startup: 15, active: 6, recovery: 24, damage: 16,
      hit: { ox: 0, oy: -150, w: 170, h: 150 }, hitstun: 28, blockstun: 18, knockback: 300, pushSelf: 120, meterGain: 14 },
    exSpecial: { name: 'EX Seismic Drop', kind: 'launcher', startup: 11, active: 8, recovery: 20, damage: 24,
      hit: { ox: 0, oy: -160, w: 190, h: 180 }, hitstun: 34, blockstun: 20, knockback: 360, cost: 50, ex: true, launch: 260 },
    super: { name: 'Meltdown', kind: 'super', startup: 9, active: 10, recovery: 34, damage: 42, type: STRIKE,
      hit: { ox: 0, oy: -200, w: 180, h: 200 }, hitstun: 46, blockstun: 24, knockback: 420, cost: 100, super: true, launch: 360, chip: 7 },
    throw: { name: 'Pile Crush', kind: 'throw', type: THROW, startup: 6, active: 2, recovery: 24, damage: 20,
      hit: { ox: 0, oy: -180, w: 88, h: 170 }, knockback: 300, meterGain: 10 },
    crouch: { name: 'Chain Sweep', kind: 'sweep', startup: 9, active: 4, recovery: 18, damage: 9,
      hit: { ox: 20, oy: -70, w: 166, h: 50 }, hitstun: 20, blockstun: 12, knockback: 170, launch: 130 },
    air: { name: 'Anvil Drop', kind: 'dive', startup: 7, active: 8, recovery: 12, damage: 12,
      hit: { ox: 6, oy: -132, w: 124, h: 110 }, hitstun: 22, blockstun: 14, knockback: 200 },
  },
};

// SURGE — the rushdown sprinter. Fast and light with short reach; wins up close and loses at range.
// Blink Slash teleport-dashes through space; Static Storm is a flurry super that pins a cornered foe.
import { STRIKE, THROW } from '../moves/move.js';

export const surge = {
  id: 'surge',
  name: 'SURGE',
  title: 'Live-Wire',
  reachLabel: 'Fast / Short reach',
  bio: 'Lightning footsies. Dash in, stagger with jabs, cash out with Blink Slash. Fragile if read.',
  palette: { skin: '#d79a76', suit: '#f6324f', trim: '#ffd23f', hair: '#2a1030', accent: '#ff8ab0' },
  stats: { walkSpeed: 366, dashSpeed: 700, jumpVel: 900, weight: 0.82, height: 198, build: 'lean' },
  moves: {
    light: { name: 'Spark Jab', startup: 3, active: 2, recovery: 7, damage: 4, reach: 80,
      hit: { ox: 40, oy: -150, w: 84, h: 42 }, hitstun: 13, blockstun: 8, knockback: 100, meterGain: 7 },
    heavy: { name: 'Spin Kick', startup: 7, active: 4, recovery: 14, damage: 10, reach: 104,
      hit: { ox: 44, oy: -140, w: 112, h: 70 }, hitstun: 20, blockstun: 12, knockback: 210, pushSelf: 80 },
    special: { name: 'Blink Slash', startup: 9, active: 5, recovery: 18, damage: 12, reach: 130,
      hit: { ox: 34, oy: -160, w: 130, h: 70 }, hitstun: 24, blockstun: 13, knockback: 250, pushSelf: 340, meterGain: 14 },
    exSpecial: { name: 'EX Blink Slash', startup: 6, active: 6, recovery: 15, damage: 18, reach: 150,
      hit: { ox: 30, oy: -168, w: 150, h: 92 }, hitstun: 28, blockstun: 16, knockback: 300, pushSelf: 420, cost: 50, ex: true, launch: 180 },
    super: { name: 'Static Storm', startup: 6, active: 16, recovery: 28, damage: 36, reach: 150, type: STRIKE,
      hit: { ox: 30, oy: -176, w: 160, h: 120 }, hitstun: 40, blockstun: 20, knockback: 380, pushSelf: 300, cost: 100, super: true, launch: 240, chip: 5 },
    throw: { name: 'Arc Suplex', type: THROW, startup: 5, active: 2, recovery: 20, damage: 13, reach: 66,
      hit: { ox: 18, oy: -168, w: 66, h: 148 }, knockback: 340, meterGain: 8 },
    crouch: { name: 'Ankle Cut', startup: 5, active: 3, recovery: 12, damage: 6, reach: 92,
      hit: { ox: 44, oy: -64, w: 104, h: 42 }, hitstun: 16, blockstun: 10, knockback: 130, launch: 110 },
    air: { name: 'Flash Knee', startup: 4, active: 6, recovery: 9, damage: 8, reach: 86,
      hit: { ox: 32, oy: -116, w: 96, h: 84 }, hitstun: 17, blockstun: 11, knockback: 160 },
  },
};

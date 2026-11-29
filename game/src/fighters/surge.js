// SURGE, the Back-Alley Spark: the short, fast brawler in volt knuckles. The shortest reach in the
// cast and the quickest frames; Blink Slash dashes through space; Static Storm pins a cornered foe.
import { STRIKE, THROW } from '../moves/move.js';

export const surge = {
  id: 'surge',
  name: 'SURGE',
  title: 'The Back-Alley Spark',
  weapon: 'Volt knuckles',
  winQuote: 'Too slow. Way, way too slow.',
  reachLabel: 'Fast / Short reach',
  bio: 'A street brawler in brass volt knuckles. Shortest arms, fastest hands: dash in, stagger with jabs, cash out with Blink Slash.',
  palette: { skin: '#d79a76', suit: '#f6324f', trim: '#ffd23f', hair: '#2a1030', accent: '#ff8ab0' },
  stats: { walkSpeed: 370, dashSpeed: 720, jumpVel: 900, weight: 0.82, height: 198, build: 'lean' },
  moves: {
    light: { name: 'Knuckle Jab', kind: 'poke', startup: 3, active: 2, recovery: 6, damage: 4,
      hit: { ox: 0, oy: -152, w: 70, h: 44 }, hitstun: 14, blockstun: 9, knockback: 90, meterGain: 7 },
    heavy: { name: 'Rising Hook', kind: 'launcher', startup: 6, active: 4, recovery: 12, damage: 10,
      hit: { ox: 0, oy: -200, w: 88, h: 120 }, hitstun: 20, blockstun: 12, knockback: 200, pushSelf: 90, launch: 170 },
    special: { name: 'Blink Slash', kind: 'lunge', startup: 9, active: 5, recovery: 17, damage: 12,
      hit: { ox: 0, oy: -162, w: 108, h: 72 }, hitstun: 24, blockstun: 13, knockback: 250, pushSelf: 380, meterGain: 14 },
    exSpecial: { name: 'EX Blink Slash', kind: 'launcher', startup: 6, active: 6, recovery: 15, damage: 18,
      hit: { ox: 0, oy: -170, w: 120, h: 92 }, hitstun: 28, blockstun: 16, knockback: 300, pushSelf: 440, cost: 50, ex: true, launch: 180 },
    super: { name: 'Static Storm', kind: 'super', startup: 6, active: 16, recovery: 28, damage: 36, type: STRIKE,
      hit: { ox: 0, oy: -178, w: 128, h: 120 }, hitstun: 40, blockstun: 20, knockback: 380, pushSelf: 320, cost: 100, super: true, launch: 240, chip: 5 },
    throw: { name: 'Arc Suplex', kind: 'throw', type: THROW, startup: 5, active: 2, recovery: 20, damage: 13,
      hit: { ox: 0, oy: -168, w: 64, h: 148 }, knockback: 340, meterGain: 8 },
    crouch: { name: 'Ankle Cut', kind: 'sweep', startup: 4, active: 3, recovery: 11, damage: 6,
      hit: { ox: 0, oy: -64, w: 78, h: 42 }, hitstun: 16, blockstun: 10, knockback: 130, launch: 110 },
    air: { name: 'Flash Knee', kind: 'dive', startup: 4, active: 6, recovery: 9, damage: 8,
      hit: { ox: 0, oy: -118, w: 76, h: 84 }, hitstun: 17, blockstun: 11, knockback: 160 },
  },
};

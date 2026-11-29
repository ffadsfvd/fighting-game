// How to play: the controls for both players and the core read game (the strike/throw/block
// triangle, the parry, spacing with reach and recovery, and what the super meter buys).
import { LOGICAL } from '../config.js';

const LINES = [
  ['CONTROLS', '#ffe14d'],
  ['P1  —  move WASD · jump W · crouch S · F light · G heavy · H special · R block · T throw · V super', '#cfe6ff'],
  ['P2  —  move/jump/crouch arrows · J light · K heavy · L special · Right-Shift block · U throw · M super', '#cfe6ff'],
  ['ESC pauses a fight (ENTER resumes, ESC again quits)', '#9fb0d0'],
  ['', '#fff'],
  ['THE READ', '#ffe14d'],
  ['STRIKE beats THROW  —  a jab stuffs a grab before it lands', '#8affc0'],
  ['THROW beats BLOCK  —  grab a turtling opponent out of their guard', '#ff8ab0'],
  ['BLOCK beats STRIKE  —  hold block to eat chip instead of the full hit', '#8fd0ff'],
  ['PARRY  —  tap block the instant a hit arrives to negate it and gain meter', '#38e8c6'],
  ['', '#fff'],
  ['SPACING', '#ffe14d'],
  ['Each move has its own REACH, STARTUP and RECOVERY: the move panel shows them as it lands.', '#cfe6ff'],
  ['Whiff a slow move and its recovery can be punished: WHIFF PUNISH! A blocked heavy shows how unsafe it was.', '#ff7a1a'],
  ['', '#fff'],
  ['THE METER', '#ffe14d'],
  ['50% → EX special (special + block)   ·   100% → Super   ·   50% → Burst (throw + block while reeling)', '#cfe6ff'],
  ['Double-tap a direction to dash in or dodge back. Guard bar breaks if you only ever block.', '#9fb0d0'],
  ['Knock a reeling foe into a wall and the tesla pylon shocks them: WALL SHOCK!', '#8fe8ff'],
];

export function drawHowTo(ctx) {
  const W = LOGICAL.width;
  ctx.fillStyle = 'rgba(8,8,18,0.82)'; ctx.fillRect(0, 0, W, LOGICAL.height);
  ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = '900 46px system-ui, sans-serif';
  ctx.fillText('HOW TO PLAY', W / 2, 90);
  ctx.textAlign = 'left';
  let y = 150;
  for (const [text, color] of LINES) {
    if (text === '') { y += 14; continue; }
    const header = color === '#ffe14d';
    ctx.font = header ? 'bold 26px system-ui, sans-serif' : '18px system-ui, sans-serif';
    ctx.fillStyle = color;
    ctx.fillText(text, 150, y);
    y += header ? 40 : 30;
  }
  ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText('ESC or ENTER to go back', W / 2, LOGICAL.height - 34);
}

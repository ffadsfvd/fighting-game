// The title screen: the game's name, the full cast posed along the stage, the menu (Versus, Versus
// CPU, How to Play, Settings) and a feature line counted from the real roster and move data.
import { LOGICAL } from '../config.js';
import { drawFighter } from '../render/fighter-renderer.js';

export const TITLE_MENU = ['VERSUS', 'VERSUS CPU', 'HOW TO PLAY', 'SETTINGS'];

export function drawTitle(ctx, castFighters, selected, clock, featureLine) {
  const W = LOGICAL.width, cx = W / 2;
  // The cast along the floor.
  const spots = [360, 560, 760, 960];
  castFighters.forEach((f, i) => { f.poseClock = clock + i; f.x = spots[i]; drawFighter(ctx, f); });

  // Darken for legibility.
  ctx.fillStyle = 'rgba(8,8,18,0.45)'; ctx.fillRect(0, 0, W, 420);

  // Title.
  ctx.textAlign = 'center';
  ctx.save();
  ctx.translate(cx, 150);
  const pulse = 1 + Math.sin(clock * 2) * 0.012;
  ctx.scale(pulse, pulse);
  ctx.font = '900 118px system-ui, sans-serif';
  ctx.lineWidth = 12; ctx.strokeStyle = '#0a0c16'; ctx.strokeText('VOLTHALLA', 0, 0);
  const g = ctx.createLinearGradient(0, -70, 0, 20);
  g.addColorStop(0, '#8fe8ff'); g.addColorStop(0.5, '#ffe14d'); g.addColorStop(1, '#ff8ab0');
  ctx.fillStyle = g; ctx.fillText('VOLTHALLA', 0, 0);
  ctx.restore();
  ctx.fillStyle = '#9fd8ff'; ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText('CLASH OF THE NINE STORMS', cx, 196);

  // Menu.
  ctx.font = 'bold 30px system-ui, sans-serif';
  TITLE_MENU.forEach((item, i) => {
    const y = 272 + i * 46;
    const on = i === selected;
    if (on) {
      ctx.fillStyle = 'rgba(108,198,255,0.18)'; ctx.fillRect(cx - 190, y - 30, 380, 40);
      ctx.fillStyle = '#ffe14d'; ctx.fillText('▶ ' + item + ' ◀', cx, y);
    } else { ctx.fillStyle = '#cfe6ff'; ctx.fillText(item, cx, y); }
  });

  // Feature line + prompt.
  ctx.fillStyle = '#8fd0ff'; ctx.font = '16px system-ui, sans-serif';
  ctx.fillText(featureLine, cx, 474);
  ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.font = 'bold 18px system-ui, sans-serif';
  if (Math.floor(clock * 2) % 2 === 0) ctx.fillText('ENTER to choose   ·   ↑ ↓ to move', cx, LOGICAL.height - 40);
}

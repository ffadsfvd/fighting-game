// The title screen: the game's name, the full cast posed along the stage, the menu (Versus, Versus
// CPU, How to Play, Settings) and a feature line counted from the real roster and move data.
import { LOGICAL } from '../config.js';
import { drawFighterAt } from '../render/fighter-renderer.js';

export const TITLE_MENU = ['VERSUS', 'VERSUS CPU', 'HOW TO PLAY', 'SETTINGS'];

export function drawTitle(ctx, castFighters, selected, clock, featureLine) {
  const W = LOGICAL.width, cx = W / 2;
  // The cast along the floor.
  const spots = [215, 480, 800, 1070], poses = ['idle', 'light', 'block', 'special'];
  castFighters.forEach((f, i) => { f.poseClock = clock + i; drawFighterAt(ctx, f, spots[i], 742, 1.3, poses[i], i < 2 ? 1 : -1); });
  castFighters.forEach((f, i) => nameplate(ctx, f, spots[i], 772));

  // Darken behind the title and menu for legibility.
  const shadeTop = ctx.createLinearGradient(0, 0, 0, 420);
  shadeTop.addColorStop(0, 'rgba(8,8,18,0.7)'); shadeTop.addColorStop(1, 'rgba(8,8,18,0)');
  ctx.fillStyle = shadeTop; ctx.fillRect(0, 0, W, 420);

  // Title.
  ctx.textAlign = 'center';
  ctx.save();
  ctx.translate(cx, 126);
  const pulse = 1 + Math.sin(clock * 2) * 0.012;
  ctx.scale(pulse, pulse);
  ctx.font = '900 118px system-ui, sans-serif';
  ctx.lineWidth = 12; ctx.strokeStyle = '#0a0c16'; ctx.strokeText('VOLTHALLA', 0, 0);
  const g = ctx.createLinearGradient(0, -70, 0, 20);
  g.addColorStop(0, '#8fe8ff'); g.addColorStop(0.5, '#ffe14d'); g.addColorStop(1, '#ff8ab0');
  ctx.fillStyle = g; ctx.fillText('VOLTHALLA', 0, 0);
  ctx.restore();
  ctx.fillStyle = '#9fd8ff'; ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText('CLASH OF THE NINE STORMS', cx, 168);

  // Menu.
  ctx.font = 'bold 30px system-ui, sans-serif';
  TITLE_MENU.forEach((item, i) => {
    const y = 226 + i * 44;
    const on = i === selected;
    if (on) {
      ctx.fillStyle = 'rgba(108,198,255,0.18)'; ctx.fillRect(cx - 190, y - 30, 380, 40);
      ctx.fillStyle = '#ffe14d'; ctx.fillText('▶ ' + item + ' ◀', cx, y);
    } else { ctx.fillStyle = '#cfe6ff'; ctx.fillText(item, cx, y); }
  });

  // Feature line + prompt.
  ctx.fillStyle = '#8fd0ff'; ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.fillText(featureLine, cx, 408);
  ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.font = 'bold 18px system-ui, sans-serif';
  if (Math.floor(clock * 2) % 2 === 0) ctx.fillText('ENTER to choose   ·   ↑ ↓ to move', cx, 26);
}

// Name and title under each fighter on the title screen.
function nameplate(ctx, f, x, y) {
  ctx.save();
  ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#0a0c16';
  ctx.font = '900 30px system-ui, sans-serif'; ctx.lineWidth = 8;
  ctx.strokeText(f.name, x, y - 8); ctx.fillStyle = '#ffffff'; ctx.fillText(f.name, x, y - 8);
  ctx.font = 'italic bold 17px system-ui, sans-serif'; ctx.lineWidth = 6;
  ctx.strokeText(f.def.title, x, y + 14); ctx.fillStyle = f.palette.accent; ctx.fillText(f.def.title, x, y + 14);
  ctx.restore();
}
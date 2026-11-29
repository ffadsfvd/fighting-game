// The result screen: the winner posed large, a WINNER / K.O. headline, the round result as pips and
// the match stats both fighters earned (damage dealt, longest combo, parries, blocks). Rematch and
// Character Select are always shown; Enter takes the highlighted one.
import { LOGICAL } from '../config.js';
import { drawFighter } from '../render/fighter-renderer.js';
import { drawRoundPips } from '../hud/round-pips.js';

export const RESULT_MENU = ['REMATCH', 'CHARACTER SELECT', 'TITLE'];

export function drawWinner(ctx, result, winnerFighter, selected, clock) {
  const W = LOGICAL.width;
  ctx.fillStyle = 'rgba(6,6,14,0.72)'; ctx.fillRect(0, 0, W, LOGICAL.height);

  // Winner pose, large, victorious.
  if (winnerFighter) {
    winnerFighter.poseClock = clock * 1.5;
    winnerFighter.x = 300; winnerFighter.y = LOGICAL.height - 90; winnerFighter.facing = 1;
    ctx.save(); ctx.translate(0, 0); drawFighter(ctx, winnerFighter); ctx.restore();
  }

  ctx.textAlign = 'center';
  // Headline.
  ctx.save(); ctx.translate(W / 2 + 160, 170); ctx.scale(1 + Math.sin(clock * 3) * 0.02, 1 + Math.sin(clock * 3) * 0.02);
  ctx.font = '900 92px system-ui, sans-serif'; ctx.lineWidth = 10; ctx.strokeStyle = '#0a0c16';
  ctx.strokeText('WINNER', 0, 0);
  const g = ctx.createLinearGradient(0, -60, 0, 20); g.addColorStop(0, '#ffe14d'); g.addColorStop(1, '#ff8ab0');
  ctx.fillStyle = g; ctx.fillText('WINNER', 0, 0);
  ctx.restore();
  ctx.fillStyle = '#fff'; ctx.font = '900 54px system-ui, sans-serif';
  ctx.fillText(result.names[result.winner], W / 2 + 160, 240);

  // Round result pips.
  drawRoundPips(ctx, W / 2 + 120, 285, result.wins[result.winner], '#ffe14d', false);
  ctx.fillStyle = '#9fb0d0'; ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText(`${result.wins[0]} — ${result.wins[1]}`, W / 2 + 160, 320);

  // Match stats table.
  const bx = W / 2 - 40, by = 370;
  ctx.fillStyle = 'rgba(10,12,22,0.85)'; ctx.fillRect(bx, by, 460, 180);
  ctx.strokeStyle = '#6cc6ff'; ctx.lineWidth = 2; ctx.strokeRect(bx, by, 460, 180);
  ctx.textAlign = 'left'; ctx.fillStyle = '#8fd0ff'; ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText('MATCH STATS', bx + 20, by + 30);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
  ctx.fillText(result.names[0], bx + 160, by + 30); ctx.fillText(result.names[1], bx + 360, by + 30);
  const rows = [['Damage dealt', result.stats.damage], ['Longest combo', result.stats.longestCombo], ['Parries', result.stats.parries], ['Blocks', result.stats.blocks]];
  rows.forEach(([label, pair], i) => {
    const ry = by + 62 + i * 28;
    ctx.textAlign = 'left'; ctx.fillStyle = '#9fb0d0'; ctx.font = '15px system-ui, sans-serif'; ctx.fillText(label, bx + 20, ry);
    ctx.textAlign = 'center'; ctx.fillStyle = '#cfe6ff'; ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText(String(pair[0]), bx + 160, ry); ctx.fillText(String(pair[1]), bx + 360, ry);
  });

  // Menu buttons.
  RESULT_MENU.forEach((item, i) => {
    const x = 250 + i * 290, y = LOGICAL.height - 60, on = i === selected;
    ctx.fillStyle = on ? '#ffe14d' : 'rgba(10,12,22,0.85)';
    ctx.fillRect(x - 120, y - 28, 240, 44);
    ctx.strokeStyle = on ? '#fff' : '#6cc6ff'; ctx.lineWidth = 2; ctx.strokeRect(x - 120, y - 28, 240, 44);
    ctx.fillStyle = on ? '#10131f' : '#cfe6ff'; ctx.font = 'bold 20px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(item, x, y);
  });
  ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.font = '14px system-ui, sans-serif';
  ctx.fillText('← → choose   ·   ENTER select', W / 2, LOGICAL.height - 96);
}

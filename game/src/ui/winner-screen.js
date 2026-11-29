// The result screen: the winner posed large near the centre in a victory pose under a warm spotlight,
// the loser knocked down at their feet, a WINNER headline with the round result as pips, and the
// match stats both fighters earned (damage dealt, longest combo, parries, blocks). Rematch and
// Character Select are always shown; Enter takes the highlighted one.
import { LOGICAL } from '../config.js';
import { drawFighterAt } from '../render/fighter-renderer.js';
import { drawRoundPips } from '../hud/round-pips.js';

export const RESULT_MENU = ['REMATCH', 'CHARACTER SELECT', 'TITLE'];

function confetti(ctx, clock) {
  const cols = ['#ffe14d', '#ff8ab0', '#38e8c6', '#8fd0ff', '#ff7a1a'];
  for (let i = 0; i < 70; i += 1) {
    const sx = (i * 197.3) % LOGICAL.width, sp = 60 + (i % 7) * 18;
    const y = ((clock * sp + i * 89) % (LOGICAL.height + 40)) - 20;
    const x = sx + Math.sin(clock * 2 + i) * 18;
    ctx.save(); ctx.translate(x, y); ctx.rotate(clock * 3 + i);
    ctx.fillStyle = cols[i % cols.length]; ctx.fillRect(-5, -3, 10, 6);
    ctx.restore();
  }
}

export function drawWinner(ctx, result, winnerFighter, selected, clock, loserFighter) {
  const W = LOGICAL.width, H = LOGICAL.height;
  ctx.fillStyle = 'rgba(14,10,34,0.38)'; ctx.fillRect(0, 0, W, H);
  // Warm spotlight from above onto the winner.
  const wx = 480;
  ctx.save();
  const beam = ctx.createLinearGradient(0, 0, 0, H);
  beam.addColorStop(0, 'rgba(255,214,130,0.42)'); beam.addColorStop(1, 'rgba(255,214,130,0.12)');
  ctx.fillStyle = beam;
  ctx.beginPath(); ctx.moveTo(wx - 70, 0); ctx.lineTo(wx + 70, 0); ctx.lineTo(wx + 290, 720); ctx.lineTo(wx - 290, 720); ctx.closePath(); ctx.fill();
  const pool = ctx.createRadialGradient(wx, 705, 10, wx, 705, 300);
  pool.addColorStop(0, 'rgba(255,220,150,0.55)'); pool.addColorStop(1, 'rgba(255,220,150,0)');
  ctx.fillStyle = pool; ctx.beginPath(); ctx.ellipse(wx, 705, 320, 60, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  confetti(ctx, clock);

  if (loserFighter) { loserFighter.poseClock = 0; drawFighterAt(ctx, loserFighter, 205, 716, 1.55, 'ko', -1); }
  if (winnerFighter) { winnerFighter.poseClock = clock * 1.5; drawFighterAt(ctx, winnerFighter, wx, 708, 1.65, 'victory', 1); }

  // Headline.
  const hx = 930;
  ctx.textAlign = 'center';
  ctx.save(); ctx.translate(hx, 128); ctx.scale(1 + Math.sin(clock * 3) * 0.02, 1 + Math.sin(clock * 3) * 0.02);
  ctx.font = '900 108px system-ui, sans-serif'; ctx.lineWidth = 14; ctx.lineJoin = 'round'; ctx.strokeStyle = '#0a0c16';
  ctx.strokeText('WINNER', 0, 0);
  const g = ctx.createLinearGradient(0, -70, 0, 20); g.addColorStop(0, '#ffe14d'); g.addColorStop(1, '#ff8ab0');
  ctx.fillStyle = g; ctx.fillText('WINNER', 0, 0);
  ctx.restore();
  ctx.font = '900 60px system-ui, sans-serif'; ctx.lineWidth = 10; ctx.strokeStyle = '#0a0c16';
  ctx.strokeText(result.names[result.winner], hx, 202);
  ctx.fillStyle = '#fff'; ctx.fillText(result.names[result.winner], hx, 202);

  // Round result pips.
  drawRoundPips(ctx, hx - 150, 240, result.wins[result.winner], '#ffe14d', false);
  ctx.fillStyle = '#cfe6ff'; ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText(`ROUNDS ${result.wins[0]} - ${result.wins[1]}`, hx + 50, 248);

  // Match stats table.
  const bx = 680, by = 282, bw = 520, bh = 250;
  ctx.fillStyle = 'rgba(10,12,22,0.88)'; ctx.fillRect(bx, by, bw, bh);
  ctx.strokeStyle = '#6cc6ff'; ctx.lineWidth = 3; ctx.strokeRect(bx, by, bw, bh);
  ctx.textAlign = 'left'; ctx.fillStyle = '#8fd0ff'; ctx.font = '900 22px system-ui, sans-serif';
  ctx.fillText('MATCH STATS', bx + 22, by + 40);
  ctx.textAlign = 'center'; ctx.font = '900 22px system-ui, sans-serif';
  ctx.fillStyle = result.winner === 0 ? '#ffe14d' : '#fff'; ctx.fillText(result.names[0], bx + 330, by + 40);
  ctx.fillStyle = result.winner === 1 ? '#ffe14d' : '#fff'; ctx.fillText(result.names[1], bx + 450, by + 40);
  const rows = [['Damage dealt', result.stats.damage], ['Longest combo', result.stats.longestCombo], ['Parries', result.stats.parries], ['Blocks', result.stats.blocks]];
  rows.forEach(([label, pair], i) => {
    const ry = by + 90 + i * 42;
    ctx.textAlign = 'left'; ctx.fillStyle = '#b8c6e0'; ctx.font = 'bold 20px system-ui, sans-serif'; ctx.fillText(label, bx + 22, ry);
    ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff'; ctx.font = '900 22px system-ui, sans-serif';
    ctx.fillText(String(pair[0]), bx + 330, ry); ctx.fillText(String(pair[1]), bx + 450, ry);
  });
  ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.font = 'bold 17px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('LEFT / RIGHT choose   -   ENTER select', bx + bw / 2, by + bh + 34);

  // Menu buttons.
  RESULT_MENU.forEach((item, i) => {
    const x = 330 + i * 310, y = H - 44, on = i === selected;
    ctx.fillStyle = on ? '#ffe14d' : 'rgba(10,12,22,0.9)';
    ctx.fillRect(x - 135, y - 30, 270, 50);
    ctx.strokeStyle = on ? '#fff' : '#6cc6ff'; ctx.lineWidth = 3; ctx.strokeRect(x - 135, y - 30, 270, 50);
    ctx.fillStyle = on ? '#10131f' : '#cfe6ff'; ctx.font = '900 22px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(item, x, y + 3);
  });
}

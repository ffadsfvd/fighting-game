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
  if (winnerFighter) { winnerFighter.poseClock = clock * 1.5; drawFighterAt(ctx, winnerFighter, wx, 708, 1.85, 'victory', 1); }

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

  // The winner's title and victory line.
  const wdef = winnerFighter ? winnerFighter.def : null;
  if (wdef) {
    ctx.fillStyle = wdef.palette.accent; ctx.font = 'italic bold 24px system-ui, sans-serif';
    ctx.fillText(wdef.title, hx, 236);
    quoteBubble(ctx, wdef.winQuote, 250, 150, wx - 30);
  }
  roundChips(ctx, result, hx, 262);

  // Match stats table.
  const bx = 680, by = 312, bw = 520, bh = 246;
  ctx.fillStyle = 'rgba(10,12,22,0.88)'; ctx.fillRect(bx, by, bw, bh);
  ctx.strokeStyle = '#6cc6ff'; ctx.lineWidth = 3; ctx.strokeRect(bx, by, bw, bh);
  ctx.textAlign = 'left'; ctx.fillStyle = '#8fd0ff'; ctx.font = '900 22px system-ui, sans-serif';
  ctx.fillText('MATCH STATS', bx + 22, by + 38);
  ctx.textAlign = 'center';
  ctx.fillStyle = result.winner === 0 ? '#ffe14d' : '#fff'; ctx.fillText(result.names[0], bx + 330, by + 38);
  ctx.fillStyle = result.winner === 1 ? '#ffe14d' : '#fff'; ctx.fillText(result.names[1], bx + 450, by + 38);
  const st = result.stats;
  const rows = [['Damage dealt', st.damage], ['Longest combo', st.longestCombo], ['Whiff punishes', st.punishes || [0, 0]], ['Parries', st.parries], ['Blocks', st.blocks]];
  rows.forEach(([label, pair], i) => {
    const ry = by + 80 + i * 38;
    ctx.textAlign = 'left'; ctx.fillStyle = '#b8c6e0'; ctx.font = 'bold 20px system-ui, sans-serif'; ctx.fillText(label, bx + 22, ry);
    ctx.textAlign = 'center'; ctx.font = '900 22px system-ui, sans-serif';
    for (const k of [0, 1]) {
      ctx.fillStyle = pair[k] > pair[1 - k] ? '#ffe14d' : '#ffffff';
      ctx.fillText(String(pair[k]), bx + 330 + k * 120, ry);
    }
  });
  ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.font = 'bold 17px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('LEFT / RIGHT choose   -   ENTER select', bx + bw / 2, by + bh + 32);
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

// One chip per round played: who took it and how (K.O. or TIME) with the clock it ended on.
function roundChips(ctx, result, cx, y) {
  const rounds = (result.stats && result.stats.rounds) || [];
  const w = 162, gap = 10, x0 = cx - (rounds.length * w + (rounds.length - 1) * gap) / 2;
  rounds.forEach((r, i) => {
    const x = x0 + i * (w + gap), won = r.winner === result.winner;
    ctx.fillStyle = won ? 'rgba(255,225,77,0.95)' : 'rgba(30,36,60,0.95)';
    ctx.fillRect(x, y, w, 34);
    ctx.fillStyle = won ? '#10131f' : '#cfe6ff'; ctx.font = '900 16px system-ui, sans-serif'; ctx.textAlign = 'center';
    const who = r.winner >= 0 ? result.names[r.winner] : 'DRAW';
    ctx.fillText(`R${i + 1} ${who} ${r.reason} ${r.secs}s`, x + w / 2, y + 23);
  });
}

// The winner's victory line in a speech bubble pointing down at the winner.
function quoteBubble(ctx, text, cx, cy, tipX) {
  if (!text) return;
  ctx.font = 'italic 900 26px system-ui, sans-serif';
  const w = ctx.measureText(text).width + 48, h = 60;
  const x = Math.max(24, cx - w / 2);
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#0a0c16'; ctx.lineWidth = 5; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 14, cy); ctx.lineTo(x + w - 14, cy); ctx.quadraticCurveTo(x + w, cy, x + w, cy + 14);
  ctx.lineTo(x + w, cy + h - 14); ctx.quadraticCurveTo(x + w, cy + h, x + w - 14, cy + h);
  ctx.lineTo(Math.min(x + w - 30, tipX + 20), cy + h); ctx.lineTo(tipX, cy + h + 34); ctx.lineTo(Math.min(x + w - 60, tipX - 14), cy + h);
  ctx.lineTo(x + 14, cy + h); ctx.quadraticCurveTo(x, cy + h, x, cy + h - 14); ctx.lineTo(x, cy + 14); ctx.quadraticCurveTo(x, cy, x + 14, cy);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#10131f'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, cy + h / 2 + 1);
  ctx.textBaseline = 'alphabetic';
}
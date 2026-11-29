// Character select: all four fighters side by side as large cards, each with its name and title,
// reach / speed / power bars and a move list showing every key move's REACH in metres and RECOVERY
// frames, read from the same move data the fight uses. P1 and P2 cursors frame the cards; a locked
// pick strikes its victory pose.
import { LOGICAL } from '../config.js';
import { ROSTER } from '../fighters/roster.js';
import { Fighter } from '../fighters/fighter.js';
import { buildMovelist } from '../moves/movelist.js';
import { reachMetres, signed } from '../moves/move.js';
import { drawFighterAt } from '../render/fighter-renderer.js';
import { roundRect } from '../hud/portrait.js';

const CARD_W = 300, CARD_H = 668, CARD_Y = 76, GAP = 13;
const LIST = [['light', 'L'], ['heavy', 'H'], ['special', 'S'], ['crouch', 'Low'], ['throw', 'T']];
const cardFighters = ROSTER.map((def) => new Fighter(def, 0));

// The longest normal reach in the cast sets the full bar, so the bars compare fighters directly.
function longestReach(def) { const l = buildMovelist(def); return Math.max(l.light.reach, l.heavy.reach, l.crouch.reach); }
const MAX_REACH = Math.max(...ROSTER.map(longestReach));
const MAX_SPEED = Math.max(...ROSTER.map((d) => d.stats.walkSpeed));

function bar(ctx, x, y, w, label, ratio, value, color) {
  ctx.textAlign = 'left'; ctx.fillStyle = '#cfe6ff'; ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText(label, x, y + 12);
  ctx.fillStyle = '#1a2038'; roundRect(ctx, x + 70, y, w - 140, 14, 7); ctx.fill();
  ctx.fillStyle = color; roundRect(ctx, x + 70, y, Math.max(14, (w - 140) * ratio), 14, 7); ctx.fill();
  ctx.textAlign = 'right'; ctx.fillStyle = color; ctx.font = '900 17px system-ui, sans-serif';
  ctx.fillText(value, x + w, y + 13);
}

function card(ctx, def, f, x, state, i, clock) {
  const pal = def.palette, list = buildMovelist(def);
  const p1 = state.cursor[0] === i, p2 = state.cursor[1] === i;
  ctx.fillStyle = 'rgba(10,12,24,0.86)'; roundRect(ctx, x, CARD_Y, CARD_W, CARD_H, 14); ctx.fill();
  const spot = ctx.createRadialGradient(x + CARD_W / 2, CARD_Y + 330, 10, x + CARD_W / 2, CARD_Y + 330, 220);
  spot.addColorStop(0, pal.suit + '66'); spot.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = spot; ctx.fillRect(x, CARD_Y, CARD_W, 380);
  ctx.strokeStyle = p1 ? '#f6324f' : p2 ? '#38a0ff' : pal.trim; ctx.lineWidth = p1 || p2 ? 6 : 2.5;
  roundRect(ctx, x, CARD_Y, CARD_W, CARD_H, 14); ctx.stroke();
  // The fighter, large.
  f.poseClock = clock * 1.4 + i;
  const locked = (p1 && state.locked[0]) || (p2 && state.locked[1]);
  ctx.save(); ctx.beginPath(); roundRect(ctx, x + 3, CARD_Y + 3, CARD_W - 6, 392, 12); ctx.clip();
  drawFighterAt(ctx, f, x + CARD_W / 2 - 20, CARD_Y + 382, 1.3, locked ? 'victory' : 'idle');
  ctx.restore();
  // Name and title.
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff'; ctx.font = '900 40px system-ui, sans-serif';
  ctx.fillText(def.name, x + CARD_W / 2, CARD_Y + 432);
  ctx.fillStyle = pal.accent; ctx.font = 'italic bold 19px system-ui, sans-serif';
  ctx.fillText(def.title, x + CARD_W / 2, CARD_Y + 458);
  ctx.fillStyle = '#9fb0d0'; ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillText(def.weapon + '  \u00b7  ' + def.reachLabel, x + CARD_W / 2, CARD_Y + 479);
  // Stat bars.
  const r = longestReach(def);
  bar(ctx, x + 16, CARD_Y + 490, CARD_W - 32, 'REACH', r / MAX_REACH, (r / 100).toFixed(1) + ' m', '#ffe14d');
  bar(ctx, x + 16, CARD_Y + 510, CARD_W - 32, 'SPEED', def.stats.walkSpeed / MAX_SPEED, String(def.stats.walkSpeed), '#38e8c6');
  bar(ctx, x + 16, CARD_Y + 530, CARD_W - 32, 'POWER', list.super.damage / 42, String(list.super.damage), '#ff8ab0');
  // Move list: reach and recovery for each key move.
  const ty = CARD_Y + 566;
  ctx.font = 'bold 13px system-ui, sans-serif'; ctx.fillStyle = '#8fd0ff'; ctx.textAlign = 'left';
  ctx.fillText('MOVE', x + 16, ty); ctx.textAlign = 'right';
  ctx.fillText('REACH', x + 190, ty); ctx.fillText('REC', x + 232, ty); ctx.fillText('BLOCK', x + CARD_W - 14, ty);
  LIST.forEach(([key], k) => {
    const m = list[key], y = ty + 19 + k * 18;
    ctx.textAlign = 'left'; ctx.fillStyle = '#e6eeff'; ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText(m.name, x + 16, y);
    ctx.textAlign = 'right'; ctx.fillStyle = '#ffe14d'; ctx.fillText(reachMetres(m), x + 190, y);
    ctx.fillStyle = '#cfe6ff'; ctx.fillText(m.recovery + 'f', x + 232, y);
    ctx.fillStyle = m.onBlock == null ? '#cfe6ff' : m.onBlock >= -5 ? '#8affc0' : '#ff6a6a';
    ctx.fillText(m.onBlock == null ? '--' : signed(m.onBlock), x + CARD_W - 14, y);
  });
  if (p1) tag(ctx, x + 10, CARD_Y - 4, '#f6324f', state.locked[0] ? 'P1 \u2713' : 'P1');
  if (p2) tag(ctx, x + CARD_W - 74, CARD_Y - 4, '#38a0ff', (state.mode === 'cpu' ? 'CPU' : 'P2') + (state.locked[1] ? ' \u2713' : ''));
}

function tag(ctx, x, y, color, text) {
  ctx.fillStyle = color; roundRect(ctx, x, y - 16, 64, 28, 8); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = '900 16px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(text, x + 32, y + 4);
}

export function drawSelect(ctx, state, clock) {
  const W = LOGICAL.width;
  ctx.fillStyle = 'rgba(8,8,18,0.6)'; ctx.fillRect(0, 0, W, LOGICAL.height);
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffe14d'; ctx.font = '900 40px system-ui, sans-serif';
  ctx.lineJoin = 'round'; ctx.lineWidth = 8; ctx.strokeStyle = '#0a0c16';
  ctx.strokeText('CHOOSE YOUR STORM', W / 2, 48); ctx.fillText('CHOOSE YOUR STORM', W / 2, 48);
  const x0 = (W - (ROSTER.length * CARD_W + (ROSTER.length - 1) * GAP)) / 2;
  ROSTER.forEach((def, i) => card(ctx, def, cardFighters[i], x0 + i * (CARD_W + GAP), state, i, clock));
  matchupLine(ctx, ROSTER[state.cursor[0]], ROSTER[state.cursor[1]], W / 2, LOGICAL.height - 30);
  ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('P1: A/D move \u00b7 F confirm   \u00b7   P2: \u2190 \u2192 move \u00b7 J confirm   \u00b7   ESC back', W / 2, LOGICAL.height - 9);
}

// The match-up the two cursors make, worked out from the move data: who out-reaches whom, who is
// faster on foot, and whose jab recovers sooner.
function matchupLine(ctx, a, b, cx, y) {
  if (a === b) return;
  const ra = longestReach(a), rb = longestReach(b);
  const la = buildMovelist(a).light, lb = buildMovelist(b).light;
  const longer = ra >= rb ? a : b, faster = a.stats.walkSpeed >= b.stats.walkSpeed ? a : b;
  const quicker = la.recovery <= lb.recovery ? a : b;
  const text = `MATCH-UP ${a.name} vs ${b.name}:  ${longer.name} out-reaches by ${(Math.abs(ra - rb) / 100).toFixed(1)} m  \u00b7  ` +
    `${faster.name} walks ${Math.abs(a.stats.walkSpeed - b.stats.walkSpeed)} faster  \u00b7  ${quicker.name}'s jab recovers ${Math.abs(la.recovery - lb.recovery)}f sooner`;
  ctx.textAlign = 'center'; ctx.font = 'bold 17px system-ui, sans-serif'; ctx.fillStyle = '#ffe14d';
  ctx.fillText(text, cx, y);
}
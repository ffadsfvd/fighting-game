// The move panel: for each player, the move just thrown and how it ended, read from the real move
// data: its name, its kind (poke, anti-air, launcher, lunge, sweep, throw...), REACH in metres with a
// bar, DAMAGE, STARTUP and RECOVERY frames and ON BLOCK advantage, plus a result tag (HIT, BLOCKED,
// WHIFF, PUNISH...). It is the frame-data sheet of the character select, live in the fight.
import { reachMetres, signed } from '../moves/move.js';
import { roundRect } from './portrait.js';

export const PANEL_W = 380, PANEL_H = 144;
const RESULT_COLOR = { HIT: '#8affc0', COUNTER: '#ffe14d', PUNISH: '#ff7a1a', BLOCKED: '#8fd0ff', PARRIED: '#38e8c6',
  THROWN: '#ff8ab0', WHIFF: '#ff5a6a', 'GUARD CRUSH': '#ff7a1a', TECHED: '#cfe6ff' };

function text(ctx, s, x, y, font, color, align = 'left') {
  ctx.font = font; ctx.textAlign = align; ctx.fillStyle = color; ctx.fillText(s, x, y);
}

function cell(ctx, x, y, label, value, color) {
  text(ctx, label, x, y, 'bold 15px system-ui, sans-serif', '#9fb4d8');
  text(ctx, value, x, y + 28, '900 29px system-ui, sans-serif', color);
}

export function drawMovePanel(ctx, x, y, panel, fighter) {
  if (!panel) return;
  const m = panel.move, acc = fighter.palette.accent;
  ctx.save();
  ctx.globalAlpha = Math.min(1, panel.timer / 20);
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = 'rgba(8,10,20,0.84)'; roundRect(ctx, x, y, PANEL_W, PANEL_H, 10); ctx.fill();
  ctx.strokeStyle = acc; ctx.lineWidth = 3; roundRect(ctx, x, y, PANEL_W, PANEL_H, 10); ctx.stroke();
  // Name and kind.
  let name = m.name; ctx.font = '900 27px system-ui, sans-serif';
  while (ctx.measureText(name).width > 220 && name.length > 4) name = name.slice(0, -2) + '.';
  text(ctx, name, x + 14, y + 34, '900 27px system-ui, sans-serif', '#ffffff');
  const kind = m.kind.toUpperCase();
  ctx.font = '900 15px system-ui, sans-serif';
  const kw = ctx.measureText(kind).width + 16;
  ctx.fillStyle = acc; roundRect(ctx, x + PANEL_W - kw - 12, y + 14, kw, 24, 12); ctx.fill();
  text(ctx, kind, x + PANEL_W - kw / 2 - 12, y + 32, '900 15px system-ui, sans-serif', '#0a0c16', 'center');
  // Reach bar in metres.
  text(ctx, 'REACH', x + 14, y + 62, 'bold 14px system-ui, sans-serif', '#8ea4c8');
  const bw = 196, ratio = Math.min(1, m.reach / 240);
  ctx.fillStyle = '#1a2038'; ctx.fillRect(x + 72, y + 51, bw, 12);
  ctx.fillStyle = acc; ctx.fillRect(x + 72, y + 51, bw * ratio, 12);
  if (m.reach > 240) { ctx.fillStyle = '#ffffff'; ctx.fillRect(x + 72 + bw - 4, y + 49, 4, 16); }
  text(ctx, reachMetres(m), x + PANEL_W - 14, y + 66, '900 24px system-ui, sans-serif', acc, 'right');
  // Frame data.
  const ob = m.onBlock;
  const obColor = ob == null ? '#cfe6ff' : ob >= 0 ? '#8affc0' : ob >= -5 ? '#ffe14d' : '#ff6a6a';
  cell(ctx, x + 14, y + 96, 'DAMAGE', String(m.damage), '#ffffff');
  cell(ctx, x + 100, y + 96, 'STARTUP', m.startup + 'f', '#ffffff');
  cell(ctx, x + 188, y + 96, 'RECOVERY', m.recovery + 'f', '#ffffff');
  cell(ctx, x + 288, y + 96, 'ON BLOCK', ob == null ? 'throw' : signed(ob), obColor);
  // Result tag on the top edge.
  if (panel.result) {
    ctx.font = 'italic 900 22px system-ui, sans-serif';
    const tw = ctx.measureText(panel.result).width + 22, tx = x + 14, ty = y - 16;
    ctx.fillStyle = '#0a0c16'; roundRect(ctx, tx - 2, ty - 2, tw + 4, 32, 8); ctx.fill();
    ctx.fillStyle = RESULT_COLOR[panel.result] || '#ffffff'; roundRect(ctx, tx, ty, tw, 28, 7); ctx.fill();
    text(ctx, panel.result, tx + tw / 2, ty + 22, 'italic 900 22px system-ui, sans-serif', '#0a0c16', 'center');
  }
  ctx.restore();
}

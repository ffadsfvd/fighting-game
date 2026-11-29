// Character select: the cast as a portrait strip with a cursor for each side, and a detail panel for
// the fighter P1 is hovering showing its archetype, stat bars (speed, reach, weight) and the full
// move list with frame data (startup/active/recovery), damage and range, so depth is on screen.
import { LOGICAL } from '../config.js';
import { ROSTER } from '../fighters/roster.js';
import { moveTable, buildMovelist } from '../moves/movelist.js';
import { drawPortrait } from '../hud/portrait.js';
import { drawFighterAt } from '../render/fighter-renderer.js';

const SLOT_LABELS = { light: 'Light', heavy: 'Heavy', special: 'Special', exSpecial: 'EX', super: 'Super', throw: 'Throw', crouch: 'Crouch', air: 'Air' };

function statBar(ctx, x, y, w, label, ratio, color) {
  ctx.fillStyle = '#cfe6ff'; ctx.font = 'bold 16px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(label, x, y - 6);
  ctx.fillStyle = '#1a2038'; ctx.fillRect(x, y, w, 14);
  ctx.fillStyle = color; ctx.fillRect(x, y, w * Math.min(1, ratio), 14);
}

export function drawSelect(ctx, state, clock) {
  const W = LOGICAL.width;
  ctx.fillStyle = 'rgba(8,8,18,0.55)'; ctx.fillRect(0, 0, W, LOGICAL.height);
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffe14d'; ctx.font = '900 44px system-ui, sans-serif';
  ctx.fillText('CHOOSE YOUR STORM', W / 2, 56);

  // Portrait strip.
  const size = 100, gap = 26, startX = (W - (ROSTER.length * size + (ROSTER.length - 1) * gap)) / 2, y = 90;
  ROSTER.forEach((def, i) => {
    const x = startX + i * (size + gap);
    drawPortrait(ctx, def, x, y, size, false);
    ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.fillText(def.name, x + size / 2, y + size + 22);
    // Cursors.
    if (state.cursor[0] === i) cursor(ctx, x, y, size, '#f6324f', 'P1', state.locked[0]);
    if (state.cursor[1] === i) cursor(ctx, x, y, size, '#38a0ff', state.mode === 'cpu' ? 'CPU' : 'P2', state.locked[1]);
  });

  // Detail panel for P1's hover.
  const def = ROSTER[state.cursor[0]];
  const panelY = 226, panelH = 506;
  ctx.fillStyle = 'rgba(10,12,22,0.8)'; ctx.fillRect(40, panelY, W - 80, panelH);
  ctx.strokeStyle = def.palette.trim; ctx.lineWidth = 3; ctx.strokeRect(40, panelY, W - 80, panelH);
  const spot = ctx.createRadialGradient(215, panelY + 420, 10, 215, panelY + 420, 260);
  spot.addColorStop(0, def.palette.accent + '55'); spot.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = spot; ctx.fillRect(42, panelY + 2, 380, panelH - 4);

  // Big fighter render.
  if (state.display) { state.display.poseClock = clock * 1.5; drawFighterAt(ctx, state.display, 205, panelY + panelH - 26, 1.7, 'idle'); }

  // Name, title, bio, stats.
  const tx = 410;
  ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 56px system-ui, sans-serif';
  ctx.fillText(def.name, tx, panelY + 66);
  ctx.fillStyle = def.palette.accent; ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText(def.title + '  Â·  ' + def.reachLabel, tx, panelY + 100);
  ctx.fillStyle = '#b8c6e0'; ctx.font = '17px system-ui, sans-serif';
  wrap(ctx, def.bio, tx, panelY + 136, 330, 23);
  statBar(ctx, tx, panelY + 270, 320, 'SPEED', def.stats.walkSpeed / 380, '#38e8c6');
  statBar(ctx, tx, panelY + 322, 320, 'REACH', buildMovelist(def).light.reach / 190, '#ffe14d');
  statBar(ctx, tx, panelY + 374, 320, 'POWER', def.moves.super.damage / 44, '#ff8ab0');
  statBar(ctx, tx, panelY + 426, 320, 'WEIGHT', def.stats.weight / 1.4, '#6cc6ff');

  // Move list with frame data.
  const mx = 790, table = moveTable(def);
  ctx.fillStyle = '#8fd0ff'; ctx.font = 'bold 18px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('MOVE', mx, panelY + 48); ctx.fillText('FRAMES', mx + 222, panelY + 48);
  ctx.fillText('DMG', mx + 318, panelY + 48); ctx.fillText('RANGE', mx + 372, panelY + 48);
  ctx.font = 'bold 18px system-ui, sans-serif';
  table.forEach((m, i) => {
    const ry = panelY + 96 + i * 50;
    ctx.fillStyle = '#cfe6ff'; ctx.fillText((SLOT_LABELS[m.slot] || m.slot) + ': ' + m.name, mx, ry);
    ctx.fillStyle = '#b8c6e0'; ctx.fillText(m.frames, mx + 222, ry);
    ctx.fillText(String(m.damage), mx + 318, ry); ctx.fillStyle = '#ffe14d'; ctx.fillText(String(m.reach), mx + 372, ry);
  });

  ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText('P1: A/D move Â· F confirm   Â·   P2: â† â†’ move Â· J confirm   Â·   ESC back', W / 2, LOGICAL.height - 20);
}

function cursor(ctx, x, y, size, color, tag, locked) {
  ctx.strokeStyle = color; ctx.lineWidth = locked ? 6 : 3;
  ctx.strokeRect(x - 4, y - 4, size + 8, size + 8);
  ctx.fillStyle = color; ctx.fillRect(x - 4, y - 26, 44, 22);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 14px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(tag + (locked ? 'âś“' : ''), x, y - 10);
}

function wrap(ctx, text, x, y, maxW, lh) {
  const words = text.split(' '); let line = '', yy = y;
  for (const w of words) {
    if (ctx.measureText(line + w).width > maxW) { ctx.fillText(line, x, yy); line = w + ' '; yy += lh; }
    else line += w + ' ';
  }
  ctx.fillText(line, x, yy);
}

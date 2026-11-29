// Character select: the cast as a portrait strip with a cursor for each side, and a detail panel for
// the fighter P1 is hovering showing its archetype, stat bars (speed, reach, weight) and the full
// move list with frame data (startup/active/recovery), damage and range, so depth is on screen.
import { LOGICAL } from '../config.js';
import { ROSTER } from '../fighters/roster.js';
import { moveTable } from '../moves/movelist.js';
import { drawPortrait } from '../hud/portrait.js';
import { drawFighter } from '../render/fighter-renderer.js';

const SLOT_LABELS = { light: 'Light', heavy: 'Heavy', special: 'Special', exSpecial: 'EX', super: 'Super', throw: 'Throw', crouch: 'Crouch', air: 'Air' };

function statBar(ctx, x, y, w, label, ratio, color) {
  ctx.fillStyle = '#9fb0d0'; ctx.font = '13px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(label, x, y - 4);
  ctx.fillStyle = '#1a2038'; ctx.fillRect(x, y, w, 10);
  ctx.fillStyle = color; ctx.fillRect(x, y, w * ratio, 10);
}

export function drawSelect(ctx, state, clock) {
  const W = LOGICAL.width;
  ctx.fillStyle = 'rgba(8,8,18,0.55)'; ctx.fillRect(0, 0, W, LOGICAL.height);
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffe14d'; ctx.font = '900 44px system-ui, sans-serif';
  ctx.fillText('CHOOSE YOUR STORM', W / 2, 72);

  // Portrait strip.
  const size = 128, gap = 28, startX = (W - (ROSTER.length * size + (ROSTER.length - 1) * gap)) / 2, y = 100;
  ROSTER.forEach((def, i) => {
    const x = startX + i * (size + gap);
    drawPortrait(ctx, def.palette, x, y, size, false);
    ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.fillText(def.name, x + size / 2, y + size + 22);
    // Cursors.
    if (state.cursor[0] === i) cursor(ctx, x, y, size, '#f6324f', 'P1', state.locked[0]);
    if (state.cursor[1] === i) cursor(ctx, x, y, size, '#38a0ff', state.mode === 'cpu' ? 'CPU' : 'P2', state.locked[1]);
  });

  // Detail panel for P1's hover.
  const def = ROSTER[state.cursor[0]];
  const panelY = 280;
  ctx.fillStyle = 'rgba(10,12,22,0.8)'; ctx.fillRect(60, panelY, W - 120, 300);
  ctx.strokeStyle = def.palette.trim; ctx.lineWidth = 3; ctx.strokeRect(60, panelY, W - 120, 300);

  // Big fighter render.
  if (state.display) { state.display.poseClock = clock * 1.5; state.display.x = 190; state.display.y = panelY + 268; state.display.facing = 1; drawFighter(ctx, state.display); }

  // Name, title, bio, stats.
  const tx = 320;
  ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 40px system-ui, sans-serif';
  ctx.fillText(def.name, tx, panelY + 46);
  ctx.fillStyle = def.palette.accent; ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText(def.title + '  ·  ' + def.reachLabel, tx, panelY + 70);
  ctx.fillStyle = '#9fb0d0'; ctx.font = '14px system-ui, sans-serif';
  wrap(ctx, def.bio, tx, panelY + 94, 420, 18);
  statBar(ctx, tx, panelY + 150, 230, 'SPEED', def.stats.walkSpeed / 380, '#38e8c6');
  statBar(ctx, tx, panelY + 182, 230, 'REACH', def.moves.heavy.reach / 140, '#ffe14d');
  statBar(ctx, tx, panelY + 214, 230, 'POWER', def.moves.super.damage / 44, '#ff8ab0');
  statBar(ctx, tx, panelY + 246, 230, 'WEIGHT', def.stats.weight / 1.4, '#6cc6ff');

  // Move list with frame data.
  const mx = 780, table = moveTable(def);
  ctx.fillStyle = '#8fd0ff'; ctx.font = 'bold 15px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('MOVE', mx, panelY + 36); ctx.fillText('FRAMES', mx + 190, panelY + 36);
  ctx.fillText('DMG', mx + 290, panelY + 36); ctx.fillText('RANGE', mx + 350, panelY + 36);
  ctx.font = '14px system-ui, sans-serif';
  table.forEach((m, i) => {
    const ry = panelY + 62 + i * 29;
    ctx.fillStyle = '#cfe6ff'; ctx.fillText((SLOT_LABELS[m.slot] || m.slot) + ': ' + m.name, mx, ry);
    ctx.fillStyle = '#9fb0d0'; ctx.fillText(m.frames, mx + 190, ry);
    ctx.fillText(String(m.damage), mx + 290, ry); ctx.fillText(String(m.reach), mx + 350, ry);
  });

  ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText('P1: A/D move · F confirm   ·   P2: ← → move · J confirm   ·   ESC back', W / 2, LOGICAL.height - 20);
}

function cursor(ctx, x, y, size, color, tag, locked) {
  ctx.strokeStyle = color; ctx.lineWidth = locked ? 6 : 3;
  ctx.strokeRect(x - 4, y - 4, size + 8, size + 8);
  ctx.fillStyle = color; ctx.fillRect(x - 4, y - 26, 44, 22);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 14px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(tag + (locked ? '✓' : ''), x, y - 10);
}

function wrap(ctx, text, x, y, maxW, lh) {
  const words = text.split(' '); let line = '', yy = y;
  for (const w of words) {
    if (ctx.measureText(line + w).width > maxW) { ctx.fillText(line, x, yy); line = w + ' '; yy += lh; }
    else line += w + ' ';
  }
  ctx.fillText(line, x, yy);
}

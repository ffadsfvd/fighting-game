// Draws the frame meter along the bottom of the fight HUD: a row per player, a cell per frame,
// coloured by phase, with the frame count written into each long segment (the 14f startup, the 24f
// recovery of a whiff) and flags where a punish, counter-hit or parry landed. A legend names the
// colours.
import { FM } from '../combat/frame-meter.js';

export const FM_COLORS = {
  [FM.NEUTRAL]: '#262c44', [FM.MOVING]: '#4a5372', [FM.STARTUP]: '#36d27c', [FM.ACTIVE]: '#ff3b5c',
  [FM.RECOVERY]: '#3d8bff', [FM.HITSTUN]: '#ffd23f', [FM.BLOCKSTUN]: '#b98bff',
};
const LEGEND = [[FM.STARTUP, 'startup'], [FM.ACTIVE, 'active'], [FM.RECOVERY, 'recovery'],
  [FM.HITSTUN, 'hit-stun'], [FM.BLOCKSTUN, 'block-stun']];

export const METER_H = 50;

export function drawFrameMeter(ctx, meter, fighters, W, y) {
  const x0 = 16, labelW = 82, legendW = 214, rowH = 17, gap = 4;
  const cellsX = x0 + labelW, cellsW = W - x0 * 2 - labelW - legendW;
  ctx.save();
  ctx.fillStyle = 'rgba(8,10,20,0.86)'; ctx.fillRect(0, y, W, METER_H);
  ctx.textBaseline = 'middle';
  const len = Math.max(60, meter.rows[0].length);
  const cw = Math.min(8, cellsW / len);
  for (let i = 0; i < 2; i += 1) {
    const ry = y + 6 + i * (rowH + gap);
    ctx.font = '900 14px system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = fighters[i].palette.accent;
    ctx.fillText(fighters[i].name, x0, ry + rowH / 2 + 1);
    ctx.fillStyle = '#141a2e'; ctx.fillRect(cellsX, ry, cellsW, rowH);
    for (const run of meter.runs(i)) {
      const rx = cellsX + run.start * cw, rw = run.len * cw;
      ctx.fillStyle = FM_COLORS[run.kind]; ctx.fillRect(rx, ry, rw, rowH);
      // Per-frame ticks keep single frames countable.
      if (cw >= 3) { ctx.fillStyle = 'rgba(8,10,20,0.45)'; for (let k = 1; k < run.len; k += 1) ctx.fillRect(rx + k * cw - 0.5, ry, 1, rowH); }
      ctx.fillStyle = 'rgba(8,10,20,0.9)'; ctx.fillRect(rx + rw - 1, ry, 1.5, rowH);
      if (run.kind > FM.MOVING && rw >= 22) {
        ctx.font = '900 12px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#0a0c16';
        ctx.fillText(run.len + 'f', rx + rw / 2, ry + rowH / 2 + 1);
      }
    }
  }
  // Flags: a white tick across both rows and a tag where a read paid off.
  for (const m of meter.marks) {
    const mx = cellsX + m.at * cw;
    ctx.fillStyle = '#ffffff'; ctx.fillRect(mx - 1, y + 3, 3, rowH * 2 + gap + 6);
    ctx.font = 'italic 900 12px system-ui, sans-serif'; ctx.textAlign = 'left';
    const tw = ctx.measureText(m.label).width + 10;
    const ty = m.row === 0 ? y + 6 : y + 6 + rowH + gap;
    ctx.fillStyle = m.color; ctx.fillRect(mx + 3, ty + 1, tw, rowH - 2);
    ctx.fillStyle = '#0a0c16'; ctx.fillText(m.label, mx + 8, ty + rowH / 2 + 1);
  }
  // Legend.
  const lx = W - x0 - legendW + 12;
  ctx.font = 'bold 12px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillStyle = '#9fb4d8'; ctx.fillText('FRAME METER', lx, y + 14);
  LEGEND.forEach(([kind, label], k) => {
    // Row one: the title, startup, active. Row two: recovery, hit-stun, block-stun.
    const lxk = k < 2 ? lx + 90 + k * 58 : lx + (k - 2) * 66;
    const ly = k < 2 ? y + 14 : y + 36;
    ctx.fillStyle = FM_COLORS[kind]; ctx.fillRect(lxk, ly - 5, 10, 10);
    ctx.fillStyle = '#dfe8ff'; ctx.fillText(label, lxk + 13, ly + 1);
  });
  ctx.restore();
}

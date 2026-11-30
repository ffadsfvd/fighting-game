// Composes the live HUD from real match state: portraits, names, both health and guard bars, super
// meters, round pips and the round clock across the top; the per-player combo readout; the current
// move's name and range when it lands; the control legend; and one big centred callout.
import { LOGICAL, MAX_HEALTH } from '../config.js';
import { drawPortrait } from './portrait.js';
import { drawHealthBar, drawHpNumber } from './health-bars.js';
import { drawSuperMeter } from './super-meter.js';
import { drawRoundPips } from './round-pips.js';
import { drawComboDisplay } from './combo-display.js';
import { drawInputLegend } from './input-legend.js';
import { drawMovePanel, PANEL_W } from './move-panel.js';
import { drawFrameMeter, METER_H } from './frame-meter-bar.js';
import { drawReadsCounter, drawReadCaption } from './reads-display.js';

export class FightHud {
  constructor() { this.trail = [1, 1]; }

  draw(ctx, match, showLegend) {
    const W = LOGICAL.width;
    const f = match.f;
    for (let i = 0; i < 2; i += 1) {
      const target = f[i].health / MAX_HEALTH;
      this.trail[i] += (target - this.trail[i]) * 0.12;
      if (this.trail[i] < target) this.trail[i] = target;
    }
    const barW = 440, barH = 26, top = 58, pad = 34;
    // Portraits.
    drawPortrait(ctx, f[0].def, pad, top - 8, 64, false, faceOf(f[0]));
    drawPortrait(ctx, f[1].def, W - pad - 64, top - 8, 64, true, faceOf(f[1]));
    // Health bars.
    drawHealthBar(ctx, pad + 70, top, barW, barH, f[0], this.trail[0], false, f[0].guard);
    drawHealthBar(ctx, W - pad - 70 - barW, top, barW, barH, f[1], this.trail[1], true, f[1].guard);
    drawHpNumber(ctx, pad + 70, top, barW, barH, f[0], false);
    drawHpNumber(ctx, W - pad - 70 - barW, top, barW, barH, f[1], true);
    // Names.
    ctx.fillStyle = '#fff'; ctx.font = '900 26px system-ui, sans-serif'; ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left'; ctx.fillText(f[0].name, pad + 72, top - 12);
    ctx.textAlign = 'right'; ctx.fillText(f[1].name, W - pad - 72, top - 12);
    this._titles(ctx, f, pad, top, W);
    // Super meters.
    drawSuperMeter(ctx, pad + 70, top + barH + 14, 300, 18, f[0], false);
    drawSuperMeter(ctx, W - pad - 70 - 300, top + barH + 14, 300, 18, f[1], true);
    // Reads landed this match, under each health bar.
    drawReadsCounter(ctx, pad + 70 + barW, top + barH + 12, match.reads.count[0], f[0].palette.accent, true);
    drawReadsCounter(ctx, W - pad - 70 - barW, top + barH + 12, match.reads.count[1], f[1].palette.accent, false);
    // Round pips.
    drawRoundPips(ctx, pad + barW + 44, top + 13, match.wins[0], f[0].palette.accent, false);
    drawRoundPips(ctx, W - pad - barW - 44, top + 13, match.wins[1], f[1].palette.accent, true);
    // Timer.
    this._timer(ctx, W / 2, top + 4, match.timer.seconds);
    // Combo readouts.
    // The side readout steps aside while the big callout is already telling the combo.
    const told = match.callout.active && !!match.callout.sub;
    if (!told) drawComboDisplay(ctx, pad + 40, 372, match.combo[0], 'left');
    if (!told) drawComboDisplay(ctx, W - pad - 40, 372, match.combo[1], 'right');
    // Move panels: the move each player just threw, with reach and frame data.
    drawMovePanel(ctx, pad, 136, match.moves.panels[0], f[0]);
    drawMovePanel(ctx, W - pad - PANEL_W, 136, match.moves.panels[1], f[1]);
    // Big callout.
    // With the move panels up, the callout sits in the gap between them and the caption beneath.
    const panels = !!(match.moves.panels[0] || match.moves.panels[1]);
    if (match.callout.active) this._callout(ctx, match.callout, W, panels ? 222 : 300, panels ? 440 : 760);
    drawReadCaption(ctx, match.reads, W, panels ? 308 : 376);
    if (showLegend) { drawFrameMeter(ctx, match.frames, f, W, LOGICAL.height - 62 - METER_H); drawInputLegend(ctx, W, LOGICAL.height); }
  }

  _timer(ctx, cx, y, seconds) {
    ctx.fillStyle = '#0a0c16'; ctx.beginPath();
    ctx.moveTo(cx - 54, y); ctx.lineTo(cx + 54, y); ctx.lineTo(cx + 44, y + 58); ctx.lineTo(cx - 44, y + 58); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#6cc6ff'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = seconds <= 10 ? '#ff6a6a' : '#fff';
    ctx.font = 'bold 42px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(seconds).padStart(2, '0'), cx, y + 30);
  }

  // Each fighter's title beside its name, in the fighter's accent colour.
  _titles(ctx, f, pad, top, W) {
    ctx.font = '900 26px system-ui, sans-serif';
    const w0 = ctx.measureText(f[0].name).width, w1 = ctx.measureText(f[1].name).width;
    ctx.font = 'italic bold 19px system-ui, sans-serif';
    ctx.fillStyle = f[0].palette.accent; ctx.textAlign = 'left'; ctx.fillText(f[0].def.title, pad + 84 + w0, top - 13);
    ctx.fillStyle = f[1].palette.accent; ctx.textAlign = 'right'; ctx.fillText(f[1].def.title, W - pad - 84 - w1, top - 13);
  }

  _callout(ctx, c, W, y, maxW) {
    const a = c.age;
    const scale = 0.7 + Math.min(1, a * 3) * 0.4 + (a > 0.8 ? (a - 0.8) * 0.5 : 0);
    ctx.save();
    ctx.translate(W / 2, y);
    ctx.scale(scale, scale);
    ctx.globalAlpha = a > 0.85 ? (1 - a) / 0.15 : 1;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 12; ctx.lineJoin = 'round'; ctx.strokeStyle = '#0a0c16'; ctx.fillStyle = c.color;
    ctx.font = '900 96px system-ui, sans-serif';
    const tw = ctx.measureText(c.text).width;
    // Fit the width; a squeezed callout keeps more of its height so it still reads big.
    const sx = Math.min(1, maxW / (tw * scale)), sy = Math.min(1, sx * 1.3);
    ctx.scale(sx, sy);
    ctx.strokeText(c.text, 0, 0); ctx.fillText(c.text, 0, 0);
    ctx.restore();
    if (!c.sub) return;
    ctx.save();
    ctx.globalAlpha = a > 0.85 ? (1 - a) / 0.15 : 1;
    ctx.font = 'italic 900 26px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.strokeStyle = '#0a0c16'; ctx.fillStyle = '#ffe14d';
    ctx.strokeText(c.sub, W / 2, y + 50); ctx.fillText(c.sub, W / 2, y + 50);
    ctx.restore();
  }
}

// The HUD portrait reacts like the fighter's face: pain on a hit, X eyes on a K.O.
function faceOf(f) { return f.state === 'ko' ? 'ko' : f.state === 'hurt' && !f.blockLock ? 'hurt' : f.state === 'attack' ? 'yell' : 'neutral'; }

// Composes the live HUD from real match state: portraits, names, both health and guard bars, super
// meters, round pips and the round clock across the top; the per-player combo readout; the current
// move's name and range when it lands; the control legend; and one big centred callout.
import { LOGICAL, MAX_HEALTH } from '../config.js';
import { drawPortrait } from './portrait.js';
import { drawHealthBar } from './health-bars.js';
import { drawSuperMeter } from './super-meter.js';
import { drawRoundPips } from './round-pips.js';
import { drawComboDisplay } from './combo-display.js';
import { drawInputLegend } from './input-legend.js';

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
    // Names.
    ctx.fillStyle = '#fff'; ctx.font = '900 26px system-ui, sans-serif'; ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left'; ctx.fillText(f[0].name, pad + 72, top - 12);
    ctx.textAlign = 'right'; ctx.fillText(f[1].name, W - pad - 72, top - 12);
    // Super meters.
    drawSuperMeter(ctx, pad + 70, top + barH + 14, 300, 18, f[0], false);
    drawSuperMeter(ctx, W - pad - 70 - 300, top + barH + 14, 300, 18, f[1], true);
    // Round pips.
    drawRoundPips(ctx, pad + barW + 44, top + 13, match.wins[0], f[0].palette.accent, false);
    drawRoundPips(ctx, W - pad - barW - 44, top + 13, match.wins[1], f[1].palette.accent, true);
    // Timer.
    this._timer(ctx, W / 2, top + 4, match.timer.seconds);
    // Combo readouts.
    drawComboDisplay(ctx, pad + 40, 190, match.combo[0], 'left');
    drawComboDisplay(ctx, W - pad - 40, 190, match.combo[1], 'right');
    // Move name + range.
    if (match.moveLabel.timer > 0) this._moveLabel(ctx, match.moveLabel, W);
    // Big callout.
    if (match.callout.active) this._callout(ctx, match.callout, W);
    if (showLegend) drawInputLegend(ctx, W, LOGICAL.height);
  }

  _timer(ctx, cx, y, seconds) {
    ctx.fillStyle = '#0a0c16'; ctx.beginPath();
    ctx.moveTo(cx - 54, y); ctx.lineTo(cx + 54, y); ctx.lineTo(cx + 44, y + 58); ctx.lineTo(cx - 44, y + 58); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#6cc6ff'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = seconds <= 10 ? '#ff6a6a' : '#fff';
    ctx.font = 'bold 42px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(seconds).padStart(2, '0'), cx, y + 30);
  }

  _moveLabel(ctx, label, W) {
    const left = label.side === 0;
    const x = left ? 74 : W - 74;
    ctx.save();
    ctx.globalAlpha = Math.min(1, label.timer / 20);
    ctx.textAlign = left ? 'left' : 'right';
    ctx.lineWidth = 6; ctx.strokeStyle = '#0a0c16'; ctx.lineJoin = 'round';
    ctx.fillStyle = '#ffe14d'; ctx.font = '900 30px system-ui, sans-serif';
    ctx.strokeText(label.text, x, 262); ctx.fillText(label.text, x, 262);
    ctx.fillStyle = '#cfe6ff'; ctx.font = 'bold 19px system-ui, sans-serif';
    ctx.strokeText(`range ${label.reach}`, x, 288); ctx.fillText(`range ${label.reach}`, x, 288);
    ctx.restore();
  }

  _callout(ctx, c, W) {
    const a = c.age;
    const scale = 0.7 + Math.min(1, a * 3) * 0.4 + (a > 0.8 ? (a - 0.8) * 0.5 : 0);
    ctx.save();
    ctx.translate(W / 2, 300);
    ctx.scale(scale, scale);
    ctx.globalAlpha = a > 0.85 ? (1 - a) / 0.15 : 1;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 12; ctx.lineJoin = 'round'; ctx.strokeStyle = '#0a0c16'; ctx.fillStyle = c.color;
    ctx.font = '900 96px system-ui, sans-serif';
    const tw = ctx.measureText(c.text).width;
    if (tw > 760) ctx.scale(760 / tw, 760 / tw);
    ctx.strokeText(c.text, 0, 0); ctx.fillText(c.text, 0, 0);
    ctx.restore();
  }
}

// The HUD portrait reacts like the fighter's face: pain on a hit, X eyes on a K.O.
function faceOf(f) { return f.state === 'ko' ? 'ko' : f.state === 'hurt' && !f.blockLock ? 'hurt' : f.state === 'attack' ? 'yell' : 'neutral'; }

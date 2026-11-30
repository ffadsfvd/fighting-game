// Hit-stop (freeze frames) and screen shake. On a clean hit the whole simulation holds for a few
// frames so the blow reads; a heavier or super hit holds longer and shakes the camera more. The
// match loop asks frozen() before stepping fighters and reads shake() for the camera.
import { HITSTOP_LIGHT, HITSTOP_HEAVY, HITSTOP_SPECIAL } from '../config.js';

export class HitStop {
  constructor() { this.freeze = 0; this.shakeAmt = 0; this.flash = 0; }

  fromEvent(ev) {
    if (!ev || (ev.result !== 'hit' && ev.result !== 'counter' && ev.result !== 'throw' &&
      ev.result !== 'parry' && !ev.guardCrush)) {
      if (ev && ev.result === 'block') { this.freeze = Math.max(this.freeze, 2); this.shake(3); }
      return;
    }
    let f = HITSTOP_LIGHT;
    if (ev.move && ev.move.super) f = HITSTOP_SPECIAL + 4;
    else if (ev.move && (ev.move.damage >= 11 || ev.move.ex)) f = HITSTOP_HEAVY;
    if (ev.counter) f += 3;
    if (ev.result === 'parry') f = HITSTOP_HEAVY;
    this.freeze = Math.max(this.freeze, f);
    this.at = { x: ev.x, y: ev.y }; // the contact point, for the freeze-frame speed lines
    this.power = ev.move && ev.move.super ? 3 : ev.counter || f >= HITSTOP_HEAVY ? 2 : 1;
    this.flash = Math.max(this.flash, ev.move && ev.move.super ? 10 : 4);
    this.shake(ev.move && ev.move.super ? 16 : ev.counter ? 11 : 7);
  }

  shake(a) { this.shakeAmt = Math.max(this.shakeAmt, a); }
  frozen() { return this.freeze > 0; }

  tick() {
    if (this.freeze > 0) this.freeze -= 1;
    if (this.shakeAmt > 0) this.shakeAmt *= 0.84;
    if (this.shakeAmt < 0.4) this.shakeAmt = 0;
    if (this.flash > 0) this.flash -= 1;
  }

  offset(rng) {
    if (this.shakeAmt <= 0) return { x: 0, y: 0 };
    return { x: (rng() * 2 - 1) * this.shakeAmt, y: (rng() * 2 - 1) * this.shakeAmt };
  }
}

// The numbers of a clean hit, written where it landed: the damage dealt (-38) floating up behind the
// defender, and on a heavy hit a HIT-STOP tag under the contact naming how many frames the action
// holds for.
export function impactReadout(fx, ev, att, def, freeze) {
  if (!fx.label || !ev.damage || (ev.result === 'block' && !ev.guardCrush)) return;
  if (fx.clearImpactLabels) fx.clearImpactLabels();
  fx.label(def.x + att.facing * (def.halfW + 70), ev.y - 30, `-${ev.damage}`, ev.counter ? '#ffe14d' : '#ff5a6a', 46, true);
  if (freeze >= HITSTOP_HEAVY) fx.label(ev.x, ev.y + 92, `HIT-STOP ${freeze}f`, '#ffffff', 22, true);
}
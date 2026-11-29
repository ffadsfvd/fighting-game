// Tracks the combo on each side: how many hits in a row landed before the opponent recovered, the
// damage they added up to, and a name for the streak that the HUD shows (3+ hits). A combo drops
// when the defender returns to a free state or a short grace timer runs out.
const NAMES = [
  { at: 3, label: 'COMBO' },
  { at: 4, label: 'NICE COMBO' },
  { at: 6, label: 'FIERCE COMBO' },
  { at: 8, label: 'BRUTAL COMBO' },
  { at: 11, label: 'STORMBREAKER' },
];

export class ComboCounter {
  constructor() { this.hits = 0; this.damage = 0; this.timer = 0; this.best = 0; }

  reset() { this.hits = 0; this.damage = 0; this.timer = 0; this.punish = false; }

  // punish: the opening hit caught the foe in a whiffed move's recovery.
  addHit(damage, punish = false) {
    if (this.hits === 0) this.punish = punish;
    this.hits += 1;
    this.damage += damage;
    this.timer = 48; // frames of grace to continue the combo
    if (this.hits > this.best) this.best = this.hits;
  }

  tick() { if (this.timer > 0) { this.timer -= 1; if (this.timer === 0) this.reset(); } }

  get active() { return this.hits >= 2 && this.timer > 0; }

  label() {
    let out = '';
    for (const n of NAMES) if (this.hits >= n.at) out = n.label;
    return out;
  }
}

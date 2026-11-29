// One big live callout at a time (COUNTER!, 5 HIT COMBO, PARRY!, K.O.). Higher-priority events
// replace a fading one; the HUD reads text, scale and age to pop and settle it.
export class Callout {
  constructor() { this.text = ''; this.timer = 0; this.max = 1; this.priority = 0; this.color = '#fff'; }
  show(text, frames, priority, color) {
    if (text === this.text && this.timer > 0 && priority <= this.priority) { this.timer = Math.max(this.timer, frames); return; }
    if (this.timer > 0 && priority < this.priority) return;
    this.text = text; this.timer = frames; this.max = frames; this.priority = priority; this.color = color || '#fff';
  }
  tick() { if (this.timer > 0) { this.timer -= 1; if (this.timer === 0) this.priority = 0; } }
  get active() { return this.timer > 0; }
  get age() { return this.max > 0 ? 1 - this.timer / this.max : 1; }
}

// Picks the callout an exchange earns: guard crush, parry, whiff punish, counter or throw, then a
// running combo of three or more hits.
export function calloutForExchange(callout, combo, ev, punish) {
  if (ev.ko) return;
  if (ev.guardCrush) callout.show('GUARD CRUSH!', 40, 3, '#ff7a1a');
  else if (ev.result === 'parry') callout.show('PARRY!', 40, 4, '#38e8c6');
  else if (punish) callout.show('WHIFF PUNISH!', 44, 4, '#ff7a1a');
  else if (ev.result === 'counter') callout.show('COUNTER!', 40, 3, '#ffe14d');
  else if (ev.result === 'throw') callout.show('THROW!', 32, 2, '#ff8ab0');
  else if (ev.result === 'block' && ev.move.onBlock <= -6) callout.show(`BLOCKED ${ev.move.onBlock}`, 36, 2, '#8fd0ff');
  if (combo.punish && combo.hits >= 2) callout.show(`PUNISH! ${combo.hits} HITS`, 40, 5, '#ff7a1a');
  else if (combo.active && combo.hits >= 3) callout.show(`${combo.hits} HIT ${combo.label()}`, 30, 2, '#8fd0ff');
}
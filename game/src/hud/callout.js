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

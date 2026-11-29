// The round clock. Counts down real seconds while the fight is live and reports a time-out so the
// match can award the round to whoever kept more health.
import { ROUND_SECONDS } from '../config.js';

export class RoundTimer {
  constructor() { this.remaining = ROUND_SECONDS; }
  reset() { this.remaining = ROUND_SECONDS; }
  tick(dt) { if (this.remaining > 0) this.remaining = Math.max(0, this.remaining - dt); }
  get seconds() { return Math.ceil(this.remaining); }
  get expired() { return this.remaining <= 0; }
}

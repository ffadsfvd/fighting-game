// The frame meter: one cell per simulation frame for each player, classified from the fighter's real
// state and its move's real frame data (startup, active, recovery) or the stun it is serving (hit-stun,
// block-stun). A sequence starts when either player leaves neutral and is kept on screen until the
// next one starts, so a whiffed move's recovery and the punish that lands inside it stay readable.
import { movePhase } from '../moves/move.js';

export const FM = { NEUTRAL: 0, MOVING: 1, STARTUP: 2, ACTIVE: 3, RECOVERY: 4, HITSTUN: 5, BLOCKSTUN: 6 };
const MAX_CELLS = 240;
const QUIET_FRAMES = 24; // neutral frames that end a sequence

export function classifyFrame(f) {
  if (f.state === 'attack' && f.move) {
    const ph = movePhase(f.move, f.moveFrame);
    return ph === 'startup' ? FM.STARTUP : ph === 'active' ? FM.ACTIVE : FM.RECOVERY;
  }
  if (f.state === 'hurt' || f.state === 'ko') return f.blockLock ? FM.BLOCKSTUN : FM.HITSTUN;
  if (f.state === 'dash' || f.state === 'jump' || f.state === 'walk') return FM.MOVING;
  return FM.NEUTRAL;
}

export class FrameMeter {
  constructor() { this.rows = [[], []]; this.marks = []; this.quiet = QUIET_FRAMES; }

  // Called once per simulated fight frame (never during hit-stop, which freezes the frame count).
  record(fighters) {
    const k = [classifyFrame(fighters[0]), classifyFrame(fighters[1])];
    const busy = k[0] > FM.MOVING || k[1] > FM.MOVING;
    if (!busy) {
      this.quiet += 1;
      if (this.quiet > QUIET_FRAMES) return;
    } else {
      if (this.quiet > QUIET_FRAMES) this.clear();
      this.quiet = 0;
    }
    for (let i = 0; i < 2; i += 1) this.rows[i].push(k[i]);
    if (this.rows[0].length > MAX_CELLS) {
      this.rows[0].shift(); this.rows[1].shift();
      for (const m of this.marks) m.at -= 1;
      this.marks = this.marks.filter((m) => m.at >= 0);
    }
  }

  // Flags the current frame of a row (a whiff punish, a counter-hit or a parry) for the HUD.
  mark(row, label, color) { this.marks.push({ row, at: this.rows[row].length, label, color }); }

  clear() { this.rows = [[], []]; this.marks = []; }

  // Runs of identical cells: [{ kind, start, len }], for drawing segments with their frame counts.
  runs(row) {
    const out = [];
    const r = this.rows[row];
    for (let i = 0; i < r.length; i += 1) {
      const last = out[out.length - 1];
      if (last && last.kind === r[i]) last.len += 1;
      else out.push({ kind: r[i], start: i, len: 1 });
    }
    return out;
  }
}

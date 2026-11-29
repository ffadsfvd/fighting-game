// Tracks each player's latest move for the HUD move panel: what was thrown, and how it ended (HIT,
// COUNTER, BLOCKED, PARRIED, THROWN or WHIFF). A melee move that reaches recovery without touching
// anything is a whiff; hitting a fighter inside that recovery is a whiff punish.
import { ST } from '../fighters/fighter.js';
import { movePhase } from '../moves/move.js';

const PANEL_FRAMES = 240;
const RESULT_LABEL = { hit: 'HIT', counter: 'COUNTER', block: 'BLOCKED', parry: 'PARRIED', throw: 'THROWN', tech: 'TECHED' };

export class MoveTracker {
  constructor() { this.panels = [null, null]; }

  started(i, move) { this.panels[i] = { move, result: '', timer: PANEL_FRAMES }; }

  landed(i, move, ev, punish) {
    const result = ev.guardCrush ? 'GUARD CRUSH' : punish ? 'PUNISH' : RESULT_LABEL[ev.result] || '';
    this.panels[i] = { move, result, timer: PANEL_FRAMES };
  }

  tick(fighters) {
    for (let i = 0; i < 2; i += 1) {
      const p = this.panels[i];
      if (p && p.timer > 0) { p.timer -= 1; if (p.timer === 0) this.panels[i] = null; }
      const f = fighters[i];
      if (f.state !== ST.ATTACK || !f.move || f.move.proj || f.moveHit || f.whiffed) continue;
      if (movePhase(f.move, f.moveFrame) !== 'recovery') continue;
      f.whiffed = true;
      if (p && p.move === f.move) { p.result = 'WHIFF'; p.timer = PANEL_FRAMES; }
    }
  }

  // The defender is stuck in the recovery of a move that missed.
  isWhiffPunish(defender) {
    return defender.state === ST.ATTACK && !!defender.move && defender.whiffed &&
      movePhase(defender.move, defender.moveFrame) === 'recovery';
  }
}

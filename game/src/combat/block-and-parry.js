// The read game. Given an attack that overlapped the defender, decide the outcome of the exchange.
// The triangle: a strike is stopped by a held block, a throw beats a held block, and a strike beats
// a throw (the throw's long startup is interrupted). A parry is a block pressed on the right frame
// and beats everything with a timed reward.
import { ST } from '../fighters/fighter.js';
import { THROW } from '../moves/move.js';
import { movePhase } from '../moves/move.js';

// result: 'parry' | 'block' | 'counter' | 'hit' | 'throw' | 'tech' | 'whiff'
export function resolveExchange(attacker, defender, move) {
  // The defender is untouchable mid-dash (a dodge) and during the parry flash window for strikes.
  if (defender.state === ST.DASH) return 'whiff';

  if (move.type === THROW) {
    if (defender.state === ST.KO) return 'whiff';
    // Airborne or dashing foes cannot be thrown.
    if (!defender.grounded) return 'whiff';
    // Strike beats throw: a defender whose own strike is active or starting interrupts the grab.
    if (defender.state === ST.ATTACK && defender.move && defender.move.type !== THROW) {
      const ph = movePhase(defender.move, defender.moveFrame);
      if (ph === 'startup' || ph === 'active') return 'whiff';
    }
    // Throw tech: the defender mashed throw within the tech window.
    if (defender.throwTech > 0) return 'tech';
    return 'throw'; // throw beats block and neutral alike
  }

  // Strikes and projectiles.
  const facingOpponent = (defender.facing > 0) === (defender.x <= attacker.x);
  const guarding = (defender.state === ST.BLOCK || defender.blocking) && facingOpponent;
  if (guarding && defender.parryTimer > 0) return 'parry';
  if (guarding) return 'block';
  // Counter-hit: caught while starting or recovering a move of their own.
  if (defender.state === ST.ATTACK && defender.move) {
    const ph = movePhase(defender.move, defender.moveFrame);
    if (ph === 'startup' || ph === 'recovery') return 'counter';
  }
  return 'hit';
}

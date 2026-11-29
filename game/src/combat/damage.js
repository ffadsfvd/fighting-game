// Applies the outcome of an exchange to both fighters: health, chip, guard meter, super meter, and
// the knockback/hitstun the fighter's body plays out. Returns an event the HUD, audio and effects
// read so the number shown is the number dealt.
import { MAX_GUARD } from '../config.js';
import { ST } from '../fighters/fighter.js';

export function applyOutcome(attacker, defender, move, result, counter) {
  attacker.moveHit = true;
  const ev = { result, move, damage: 0, counter: false, guardCrush: false, ko: false, ...contactPoint(attacker, defender, move) };

  if (result === 'parry') {
    defender.addMeter(22);
    defender.parryTimer = 0;
    // The parrying fighter recovers at once; the attacker is left in recovery to be punished.
    return ev;
  }
  if (result === 'tech') {
    attacker.vx = attacker.facing * 180;
    defender.vx = -attacker.facing * 180;
    return ev;
  }
  if (result === 'whiff') return ev;

  if (result === 'block') {
    const chip = move.chip || 0;
    defender.health = Math.max(0, defender.health - chip);
    defender.guard = Math.max(0, defender.guard - move.guard);
    defender.addMeter(4);
    attacker.addMeter(Math.round(move.meterGain * 0.5));
    ev.damage = chip;
    if (defender.guard <= 0) {
      // Guard crush: the block breaks and the blow lands clean.
      ev.guardCrush = true;
      defender.guard = MAX_GUARD;
      defender.getHit(move, attacker.facing, 'hit');
      defender.health = Math.max(0, defender.health - Math.round(move.damage * 0.7));
      ev.damage += Math.round(move.damage * 0.7);
    } else {
      defender.getHit(move, attacker.facing, 'block');
    }
    ev.ko = defender.health <= 0;
    return ev;
  }

  // hit / counter / throw
  let dmg = move.damage;
  if (result === 'counter') { dmg = Math.round(dmg * 1.3); ev.counter = true; }
  defender.health = Math.max(0, defender.health - dmg);
  defender.guard = Math.min(MAX_GUARD, defender.guard + 10);
  attacker.addMeter(move.meterOnHit != null ? move.meterOnHit : move.meterGain);
  defender.addMeter(Math.round((move.meterOnHit || 8) * 0.4));
  ev.damage = dmg;
  defender.getHit(move, attacker.facing, result === 'throw' ? 'hit' : 'hit');
  if (result === 'throw') { defender.vx = attacker.facing * move.knockback; defender.vy = -140; }
  ev.ko = defender.health <= 0;
  if (ev.ko) defender.state = ST.KO;
  return ev;
}

// Where the blow meets the body: the defender's near edge at the height of the hitbox, kept inside
// the defender's torso band so the spark lands on the body, not over either face.
function contactPoint(attacker, defender, move) {
  const H = defender.stats.height;
  const hitY = attacker.y + move.hit.oy + move.hit.h / 2;
  const y = Math.max(defender.y - H * 0.7, Math.min(defender.y - H * 0.2, hitY));
  return { x: defender.x - attacker.facing * defender.halfW * 0.7, y };
}
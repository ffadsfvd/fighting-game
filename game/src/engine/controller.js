// Turns a player's pad into an order for the match: a movement intent the fighter's body reads, plus
// at most one discrete action (an attack, throw, dash, EX, super or burst) taken only when the
// fighter is free to act. Meter spends live here so EX, super and burst stay real choices.
import { ST } from '../fighters/fighter.js';
import { SUPER_COST, EX_COST, BURST_COST } from '../config.js';

export function emptyOrder() {
  return { intent: { moveLeft: false, moveRight: false, jump: false, crouch: false, block: false }, action: null };
}

export function decideHuman(pad, f) {
  const o = emptyOrder();
  // Burst escape: throw + block while reeling, spends meter to knock the attacker off.
  if (f.state === ST.HURT && pad.held.throw && pad.held.block && f.meter >= BURST_COST) {
    o.action = { type: 'burst' };
    return o;
  }
  if (!f.canAct()) return o;

  o.intent.block = pad.held.block;
  o.intent.crouch = pad.held.down && !pad.held.block;
  o.intent.jump = pad.pressed.up;
  o.intent.moveLeft = pad.held.left && !pad.held.block;
  o.intent.moveRight = pad.held.right && !pad.held.block;

  // Dash / dodge on a double tap.
  if (pad.doubleTap.left) { o.action = { type: 'dash', dir: -1 }; return o; }
  if (pad.doubleTap.right) { o.action = { type: 'dash', dir: 1 }; return o; }

  if (pad.pressed.super && f.meter >= SUPER_COST) { o.action = { type: 'move', key: 'super' }; return o; }
  if (pad.pressed.throw) { o.action = { type: 'move', key: 'throw' }; return o; }
  if (pad.pressed.special) {
    if (pad.held.block && f.meter >= EX_COST && f.moves.exSpecial) o.action = { type: 'move', key: 'exSpecial' };
    else o.action = { type: 'move', key: 'special' };
    return o;
  }
  if (pad.pressed.heavy) { o.action = { type: 'move', key: f.grounded ? 'heavy' : 'air' }; return o; }
  if (pad.pressed.light) { o.action = { type: 'move', key: !f.grounded ? 'air' : (o.intent.crouch ? 'crouch' : 'light') }; return o; }
  return o;
}

// Set the throw-tech window whenever throw is pressed, so a defender can tech an incoming grab.
export function markThrowTech(pad, f) {
  if (pad.pressed && pad.pressed.throw) f.throwTech = 8;
  else if (f.throwTech > 0) f.throwTech -= 1;
}

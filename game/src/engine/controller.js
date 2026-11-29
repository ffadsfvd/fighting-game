// Turns a player's pad into an order for the match: a movement intent the fighter's body reads, plus
// at most one discrete action (an attack, throw, dash, EX, super or burst). A press made while the
// fighter is still busy (recovery, hitstun, blockstun) is held in a short input buffer and comes out
// on the first free frame, so a combo or a punish comes out when the player meant it.
import { ST } from '../fighters/fighter.js';
import { SUPER_COST, EX_COST, BURST_COST } from '../config.js';

export const BUFFER_FRAMES = 8;

export function emptyOrder() {
  return { intent: { moveLeft: false, moveRight: false, jump: false, crouch: false, block: false }, action: null };
}

// The action a set of presses asks for this frame, or null. Meter spends are checked here so EX,
// super and burst stay real choices.
function pressedAction(pad, f) {
  if (pad.doubleTap.left) return { type: 'dash', dir: -1 };
  if (pad.doubleTap.right) return { type: 'dash', dir: 1 };
  if (pad.pressed.super && f.meter >= SUPER_COST) return { type: 'move', key: 'super' };
  if (pad.pressed.throw) return { type: 'move', key: 'throw' };
  if (pad.pressed.special) {
    if (pad.held.block && f.meter >= EX_COST && f.moves.exSpecial) return { type: 'move', key: 'exSpecial' };
    return { type: 'move', key: 'special' };
  }
  const crouch = pad.held.down && !pad.held.block;
  if (pad.pressed.heavy) return { type: 'move', key: f.grounded ? 'heavy' : 'air' };
  if (pad.pressed.light) return { type: 'move', key: !f.grounded ? 'air' : (crouch ? 'crouch' : 'light') };
  return null;
}

export function decideHuman(pad, f) {
  const o = emptyOrder();
  // Burst escape: throw + block while reeling, spends meter to knock the attacker off.
  if (f.state === ST.HURT && pad.held.throw && pad.held.block && f.meter >= BURST_COST) {
    o.action = { type: 'burst' };
    return o;
  }
  const wanted = pressedAction(pad, f);
  if (wanted) f.inputBuffer = { action: wanted, frames: BUFFER_FRAMES };
  if (!f.canAct()) {
    if (f.inputBuffer && (f.inputBuffer.frames -= 1) <= 0) f.inputBuffer = null;
    return o;
  }

  o.intent.block = pad.held.block;
  o.intent.crouch = pad.held.down && !pad.held.block;
  o.intent.jump = pad.pressed.up;
  o.intent.moveLeft = pad.held.left && !pad.held.block;
  o.intent.moveRight = pad.held.right && !pad.held.block;

  if (f.inputBuffer) {
    const a = f.inputBuffer.action;
    f.inputBuffer = null;
    // A buffered air move becomes the grounded version if the fighter has landed meanwhile.
    if (a.type === 'move' && a.key === 'air' && f.grounded) a.key = 'light';
    o.action = a;
  }
  return o;
}

// Set the throw-tech window whenever throw is pressed, so a defender can tech an incoming grab.
export function markThrowTech(pad, f) {
  if (pad.pressed && pad.pressed.throw) f.throwTech = 8;
  else if (f.throwTech > 0) f.throwTech -= 1;
}

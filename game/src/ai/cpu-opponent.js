// A readable CPU: it approaches from far, zones with a projectile when it has one, blocks what it
// sees coming, and punishes a move it watched whiff. Decisions are held for a few frames and carry a
// short reaction delay, so a human can read and bait it rather than fight a twitch machine.
import { ST } from '../fighters/fighter.js';
import { emptyOrder } from '../engine/controller.js';
import { SUPER_COST, EX_COST } from '../config.js';
import { movePhase } from '../moves/move.js';

export class Cpu {
  constructor(rng, level = 1) { this.rng = rng; this.level = level; this.cool = 0; this.react = 0; this.plan = 'approach'; }

  decide(me, opp) {
    const o = emptyOrder();
    if (me.state === ST.HURT && me.meter >= 50 && this.rng() < 0.03 * this.level) return { ...o, action: { type: 'burst' } };
    if (!me.canAct()) return o;

    const gap = Math.abs(opp.x - me.x);
    const toward = opp.x < me.x ? 'moveLeft' : 'moveRight';
    const oppAtk = opp.state === ST.ATTACK && opp.move;
    const oppPhase = oppAtk ? movePhase(opp.move, opp.moveFrame) : null;

    // Block or parry an incoming strike that is close and active/startup.
    if (oppAtk && oppPhase !== 'recovery' && gap < 230 && opp.move.type !== 'throw') {
      if (this.rng() < 0.12 * this.level && me.parryReady !== false) { o.intent.block = true; return o; }
      if (this.rng() < 0.62 + 0.08 * this.level) { o.intent.block = true; return o; }
    }
    // Throw a blocking opponent up close.
    if (opp.state === ST.BLOCK && gap < 130 && this.rng() < 0.5) { o.action = { type: 'move', key: 'throw' }; return o; }
    // Punish a whiffed/recovering move: dash in if it missed from outside our reach, else hit it.
    const reachOf = (key) => me.halfW + me.moves[key].reach + opp.halfW;
    if (oppAtk && oppPhase === 'recovery' && opp.whiffed && gap > reachOf('heavy') && gap < reachOf('heavy') + 160) {
      o.action = { type: 'dash', dir: toward === 'moveLeft' ? -1 : 1 }; return o;
    }
    if (oppAtk && oppPhase === 'recovery' && gap < Math.max(220, reachOf('heavy'))) {
      o.action = { type: 'move', key: me.meter >= SUPER_COST ? 'super' : (me.meter >= EX_COST ? 'exSpecial' : 'heavy') };
      return o;
    }

    if (this.cool > 0) { this.cool -= 1; }

    if (gap > 430) {
      // Far: zone with a projectile if we have one, else close distance.
      if (me.moves.special.proj && this.cool === 0 && this.rng() < 0.5) {
        o.action = { type: 'move', key: me.meter >= EX_COST && this.rng() < 0.3 ? 'exSpecial' : 'special' };
        this.cool = 26; return o;
      }
      o.intent[toward] = true;
      if (this.rng() < 0.015) o.intent.jump = true;
      return o;
    }
    if (gap > 180) {
      // Mid: poke at the tip of our reach, dash in, or special.
      const r = this.rng();
      if (gap < reachOf('light') && r < 0.45) { o.action = { type: 'move', key: this.rng() < 0.3 ? 'crouch' : 'light' }; return o; }
      if (r < 0.2) { o.action = { type: 'dash', dir: toward === 'moveLeft' ? -1 : 1 }; return o; }
      if (r < 0.4 && this.cool === 0) { o.action = { type: 'move', key: 'special' }; this.cool = 22; return o; }
      if (r < 0.75) { o.intent[toward] = true; return o; }
      o.action = { type: 'move', key: 'light' }; return o;
    }
    // Close: mix of pokes, heavy, throw, super.
    const r = this.rng();
    if (me.meter >= SUPER_COST && r < 0.18 * this.level) { o.action = { type: 'move', key: 'super' }; return o; }
    if (r < 0.34) { o.action = { type: 'move', key: 'light' }; return o; }
    if (r < 0.54) { o.action = { type: 'move', key: 'heavy' }; return o; }
    if (r < 0.66) { o.action = { type: 'move', key: 'throw' }; return o; }
    if (r < 0.74) { o.intent.block = true; return o; }
    o.intent[opp.x < me.x ? 'moveRight' : 'moveLeft'] = true; // back off to reset spacing
    return o;
  }
}

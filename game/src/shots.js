// Deterministic screenshot scenes reached through the game's own systems. Each fight shot runs the
// real match forward with scripted or CPU inputs from a fixed seed, then the frame is frozen, so a
// screenshot is a true render of a real game state and ?seed=N always gives the same frame.
import { emptyOrder } from './engine/controller.js';
import { MAX_METER } from './config.js';

// A puppet that walks into range and plays a queue of moves, chaining them into a combo. qi only
// advances when a move is actually issued, so a knockback that pushes the target away never desyncs
// the string: the puppet re-approaches and resumes.
export function comboScript(queue, range = 165) {
  let qi = 0;
  return (me, opp) => {
    const o = emptyOrder();
    const gap = Math.abs(opp.x - me.x);
    if (gap > range) { o.intent[opp.x < me.x ? 'moveLeft' : 'moveRight'] = true; return o; }
    if (me.canAct() && qi < queue.length) { o.action = { type: 'move', key: queue[qi] }; qi += 1; }
    return o;
  };
}

// Waits for the opponent to whiff, dashes in on the recovery and runs the combo as a punish.
export function punishScript(queue) {
  const combo = comboScript(queue, 196);
  let dashed = false;
  return (me, opp, m) => {
    if (!dashed) {
      const o = emptyOrder();
      if (opp.whiffed && opp.state === 'attack' && me.canAct()) { o.action = { type: 'dash', dir: opp.x < me.x ? -1 : 1 }; dashed = true; }
      return o;
    }
    return combo(me, opp, m);
  };
}

// Holds guard the whole time.
export function blockScript() { return () => { const o = emptyOrder(); o.intent.block = true; return o; }; }

export function idleScript() { return () => emptyOrder(); }

// Walks to a spacing, then throws one move: used to show a long poke landing at its tip range.
export function spacingScript(key, range, delay = 0) {
  let done = false, wait = delay;
  return (me, opp) => {
    const o = emptyOrder();
    const gap = Math.abs(opp.x - me.x);
    if (wait > 0) { wait -= 1; return o; }
    if (!done && gap > range) { o.intent[opp.x < me.x ? 'moveLeft' : 'moveRight'] = true; return o; }
    if (!done && me.canAct()) { o.action = { type: 'move', key }; done = true; }
    return o;
  };
}

// The four named shots. Fight shots carry a match recipe; menu shots just name the screen.
export const SHOTS = {
  clash: {
    screen: 'fight', chars: ['jolt', 'anvil'],
    prep(m) { m.phase = 'fight'; m.wins = [1, 1]; m.round = 3; m.f[1].health = 92; m.f[0].meter = MAX_METER; m.f[0].x = 470; m.f[1].x = 812; },
    scripts: () => [punishScript(['light', 'light', 'heavy', 'special', 'super']), spacingScript('heavy', 338)],
    stop: (m) => m.hitstop.flash > 0 && m.combo[0].hits >= 5,
    max: 420,
  },
  reach: {
    screen: 'fight', chars: ['hex', 'anvil'],
    prep(m) { m.phase = 'fight'; m.f[0].x = 420; m.f[1].x = 760; },
    scripts: () => [spacingScript('light', 290), spacingScript('crouch', 300, 2)],
    stop: (m) => m.f[0].state === 'attack' && m.f[0].moveFrame === m.f[0].move.startup + 2,
    max: 300,
  },
  guard: {
    screen: 'fight', chars: ['jolt', 'anvil'],
    prep(m) { m.phase = 'fight'; m.wins = [1, 0]; m.round = 2; m.f[0].health = 64; m.f[1].health = 71; m.f[0].meter = 60; m.f[1].meter = 35; m.f[0].x = 520; m.f[1].x = 760; },
    scripts: () => [blockScript(), spacingScript('heavy', 250)],
    stop: (m) => m.f[0].state === 'hurt' && m.f[0].blockLock && m.f[0].hurtTimer === m.f[1].moves.heavy.blockstun - 3,
    max: 300,
  },
  select: { screen: 'select' },
  victory: { screen: 'result', chars: ['jolt', 'surge'] },
  title: { screen: 'title' },
};

// Deterministic screenshot scenes reached through the game's own systems. Each fight shot runs the
// real match forward with scripted or CPU inputs from a fixed seed, then the frame is frozen, so a
// screenshot is a true render of a real game state and ?seed=N always gives the same frame.
import { emptyOrder } from './engine/controller.js';
import { MAX_METER } from './config.js';

// A puppet that walks into range and plays a queue of moves, chaining them into a combo. qi only
// advances when a move is actually issued, so a knockback that pushes the target away never desyncs
// the string: the puppet re-approaches and resumes.
export function comboScript(queue) {
  let qi = 0;
  return (me, opp) => {
    const o = emptyOrder();
    const gap = Math.abs(opp.x - me.x);
    if (gap > 165) { o.intent[opp.x < me.x ? 'moveLeft' : 'moveRight'] = true; return o; }
    if (me.canAct() && qi < queue.length) { o.action = { type: 'move', key: queue[qi] }; qi += 1; }
    return o;
  };
}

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
    prep(m) { m.phase = 'fight'; m.wins = [1, 1]; m.round = 3; m.f[1].health = 92; m.f[0].meter = MAX_METER; m.f[0].x = 540; m.f[1].x = 720; },
    scripts: () => [comboScript(['light', 'light', 'heavy', 'special', 'super']), idleScript()],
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
  select: { screen: 'select' },
  victory: { screen: 'result', chars: ['jolt', 'surge'] },
  title: { screen: 'title' },
};

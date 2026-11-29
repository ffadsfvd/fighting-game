// The stage hazard: the dome's tesla pylons stand at both walls. A fighter knocked into a wall while
// reeling from a clean hit is shocked by the pylon: a little extra damage and a bounce back toward
// the attacker, once per combo. It makes the corner a place to fear and a place to push toward.
import { WALL_LEFT, WALL_RIGHT } from '../config.js';

export const WALL_SHOCK_DAMAGE = 4;
const BOUNCE = 260;

// Returns the shocked fighter's index, or -1. fx/sfx/callout are the match's own outputs.
export function checkWallShock(fighters, combos, fx, sfx, callout, stats) {
  for (let i = 0; i < 2; i += 1) {
    const f = fighters[i];
    if (f.wallShockCool > 0) { f.wallShockCool -= 1; continue; }
    if (f.state !== 'hurt' || f.blockLock || f.health <= 0) continue;
    const atLeft = f.x - f.halfW <= WALL_LEFT + 1, atRight = f.x + f.halfW >= WALL_RIGHT - 1;
    if (!atLeft && !atRight) continue;
    if (Math.abs(f.vx) < 120) continue;
    f.health = Math.max(1, f.health - WALL_SHOCK_DAMAGE);
    f.vx = atLeft ? BOUNCE : -BOUNCE;
    f.vy = Math.min(f.vy, -160);
    f.hurtTimer += 8;
    f.wallShockCool = 90;
    const attacker = 1 - i;
    combos[attacker].addHit(WALL_SHOCK_DAMAGE, combos[attacker].punish);
    stats.damage[attacker] += WALL_SHOCK_DAMAGE;
    const wx = atLeft ? WALL_LEFT : WALL_RIGHT, wy = f.y - f.stats.height * 0.55;
    fx.hitSpark(wx, wy, '#8fe8ff', 2);
    sfx.play('crush');
    callout.show('WALL SHOCK!', 36, 3, '#8fe8ff');
    return i;
  }
  return -1;
}

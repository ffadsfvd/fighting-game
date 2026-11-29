// A fighter's body and state machine. It owns position, velocity, health, super meter and guard,
// and the move it is committed to. The combat system reads its active hitbox and calls getHit on it;
// it does not decide who wins an exchange, it only lives out the move it was told to start.
import { FLOOR_Y, WALL_LEFT, WALL_RIGHT, GRAVITY, MAX_HEALTH, MAX_METER, MAX_GUARD, PARRY_WINDOW } from '../config.js';
import { clamp, approach } from '../util/math.js';
import { buildMovelist } from '../moves/movelist.js';

export const ST = { IDLE: 'idle', WALK: 'walk', CROUCH: 'crouch', JUMP: 'jump', ATTACK: 'attack',
  BLOCK: 'block', HURT: 'hurt', DASH: 'dash', KO: 'ko' };

const BUILD_W = { lean: 38, medium: 44, robed: 44, heavy: 56 };

export class Fighter {
  constructor(def, side) {
    this.def = def;
    this.name = def.name;
    this.stats = def.stats;
    this.palette = def.palette;
    this.moves = buildMovelist(def);
    this.side = side; // 0 = starts left, 1 = starts right
    this.halfW = BUILD_W[def.stats.build] || 44;
    this.reset(side === 0 ? 420 : 860);
  }

  reset(x) {
    this.x = x;
    this.y = FLOOR_Y;
    this.vx = 0;
    this.vy = 0;
    this.facing = this.side === 0 ? 1 : -1;
    this.health = MAX_HEALTH;
    this.meter = this.meter || 0;
    this.guard = MAX_GUARD;
    this.state = ST.IDLE;
    this.move = null;
    this.moveFrame = 0;
    this.moveHit = false; // the active move has already connected once
    this.hurtTimer = 0;
    this.blocking = false;
    this.parryTimer = 0;
    this.dashTimer = 0;
    this.hitFlash = 0;
    this.poseClock = 0;
    this.launched = false;
    this.lastMoveName = '';
    this.wallShockCool = 0; // combat/wall-shock.js
    this.inputBuffer = null; // a press waiting for the first free frame (engine/controller.js)
  }

  roundReset(x) { this.reset(x); this.meter = 0; }

  get grounded() { return this.y >= FLOOR_Y - 0.5; }
  get frontX() { return this.x + this.facing * this.halfW; }

  canAct() {
    if (this.state === ST.KO || this.state === ST.HURT) return false;
    if (this.state === ST.ATTACK) return false;
    if (this.state === ST.DASH) return false;
    return true;
  }

  faceToward(targetX) {
    if (this.state === ST.ATTACK || this.state === ST.HURT) return;
    this.facing = targetX >= this.x ? 1 : -1;
  }

  addMeter(v) { this.meter = clamp(this.meter + v, 0, MAX_METER); }

  startMove(key) {
    const move = this.moves[key];
    if (!move) return false;
    if (move.cost && this.meter < move.cost) return false;
    if (move.cost) this.meter -= move.cost;
    this.state = ST.ATTACK;
    this.move = move;
    this.moveFrame = 0;
    this.moveHit = false;
    this.whiffed = false;
    this.lastMoveName = move.name;
    if (move.pushSelf) this.vx = this.facing * move.pushSelf;
    return true;
  }

  startDash(dir) {
    this.state = ST.DASH;
    this.dashTimer = 11;
    this.vx = dir * this.stats.dashSpeed * 1.4;
  }

  // Receive a confirmed hit. blocked / parried already decided by combat.
  getHit(move, fromFacing, result) {
    if (result === 'parry') { this.parryTimer = 0; this.state = ST.IDLE; return; }
    const kb = move.knockback * (1.15 - this.stats.weight * 0.22);
    if (result === 'block') {
      this.state = ST.HURT; this.hurtTimer = move.blockstun; this.blockLock = true;
      this.vx = fromFacing * kb * 0.35; this.hitFlash = 3; return;
    }
    this.blockLock = false;
    this.state = ST.HURT;
    this.hurtTimer = move.hitstun;
    this.hitFlash = 6;
    this.vx = fromFacing * kb;
    if (move.launch) { this.vy = -move.launch; this.y -= 1; this.launched = true; }
    this.move = null;
  }

  update(dt, intent, opponentX) {
    this.poseClock += dt;
    if (this.hitFlash > 0) this.hitFlash -= 1;
    if (this.parryTimer > 0) this.parryTimer -= 1;

    if (this.state === ST.KO) { this._physics(dt); return; }

    if (this.state === ST.HURT) {
      this.hurtTimer -= 1;
      this.vx = approach(this.vx, 0, 900 * dt);
      this._physics(dt);
      if (this.hurtTimer <= 0 && this.grounded) { this.state = ST.IDLE; this.launched = false; }
      return;
    }

    if (this.state === ST.DASH) {
      this.dashTimer -= 1;
      this.vx = approach(this.vx, 0, 2600 * dt);
      this._physics(dt);
      if (this.dashTimer <= 0) this.state = this.grounded ? ST.IDLE : ST.JUMP;
      return;
    }

    if (this.state === ST.ATTACK) {
      this.moveFrame += 1;
      this.vx = approach(this.vx, 0, 1500 * dt);
      this._physics(dt);
      if (this.moveFrame >= this.move.total) { this.state = this.grounded ? ST.IDLE : ST.JUMP; this.move = null; }
      return;
    }

    // Free states: apply the decoded intent.
    this.blocking = false;
    if (intent.block && this.grounded) {
      if (!this._wasBlocking) this.parryTimer = PARRY_WINDOW;
      this.blocking = true;
      this.state = ST.BLOCK;
      this.vx = approach(this.vx, 0, 2000 * dt);
    } else if (intent.crouch && this.grounded) {
      this.state = ST.CROUCH;
      this.vx = approach(this.vx, 0, 2000 * dt);
    } else {
      const sp = this.stats.walkSpeed;
      if (intent.moveLeft) { this.vx = -sp; this.state = this.grounded ? ST.WALK : ST.JUMP; }
      else if (intent.moveRight) { this.vx = sp; this.state = this.grounded ? ST.WALK : ST.JUMP; }
      else { this.vx = approach(this.vx, 0, 2600 * dt); if (this.grounded) this.state = ST.IDLE; }
      if (intent.jump && this.grounded) { this.vy = -this.stats.jumpVel; this.state = ST.JUMP; }
    }
    this._wasBlocking = this.blocking;
    this._physics(dt);
  }

  _physics(dt) {
    if (!this.grounded || this.vy < 0) this.vy += GRAVITY * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    if (this.y >= FLOOR_Y) {
      this.y = FLOOR_Y; this.vy = 0;
      if (this.state === ST.JUMP) this.state = ST.IDLE;
    }
    this.x = clamp(this.x, WALL_LEFT + this.halfW, WALL_RIGHT - this.halfW);
  }
}

// The match: two fighters, the round clock, pips, combos, projectiles, hit-stop and the live callout
// bound into one step function. It drives the intro announce, the live fight, the round-end freeze
// and the final result. main.js feeds it input each frame and reads its state to draw and to sound.
import { Fighter, ST } from '../fighters/fighter.js';
import { RoundTimer } from './round-timer.js';
import { ComboCounter } from '../combat/combo-counter.js';
import { HitStop, impactReadout } from '../combat/hitstop.js';
import { Callout, calloutForExchange } from '../hud/callout.js';
import { MoveTracker } from '../combat/move-tracker.js';
import { FrameMeter } from '../combat/frame-meter.js';
import { ReadTracker } from '../combat/reads.js';
import { checkWallShock } from '../combat/wall-shock.js';
import { signed } from '../moves/move.js';
import { activeHitbox, hurtbox, spawnsProjectileThisFrame, separateBodies } from '../combat/hitboxes.js';
import { resolveExchange } from '../combat/block-and-parry.js';
import { applyOutcome } from '../combat/damage.js';
import { makeProjectile, stepProjectile, projectileBox, projectileDead } from '../combat/projectiles.js';
import { decideHuman, markThrowTech } from '../engine/controller.js';
import { Cpu } from '../ai/cpu-opponent.js';
import { boxesOverlap } from '../util/math.js';
import { ROUNDS_TO_WIN, MAX_HEALTH, BURST_COST, FLOOR_Y, WALL_LEFT, WALL_RIGHT, STEP } from '../config.js';

const INTRO_FRAMES = 96;
const ROUND_END_FRAMES = 150;

export class Match {
  constructor(defs, kinds, rng, sfx, fx) {
    this.f = [new Fighter(defs[0], 0), new Fighter(defs[1], 1)];
    this.kinds = kinds; // ['human','human'] or ['human','cpu']
    this.rng = rng;
    this.sfx = sfx || { play() {} };
    this.fx = fx || { hitSpark() {}, blockSpark() {}, parryFlash() {}, superFlare() {}, dust() {} };
    this.cpu = [null, null];
    for (let i = 0; i < 2; i += 1) if (kinds[i] === 'cpu') this.cpu[i] = new Cpu(rng, 1);
    this.scripts = [null, null]; // puppet functions for screenshot scenes
    this.simFrame = 0;
    this.combo = [new ComboCounter(), new ComboCounter()];
    this.timer = new RoundTimer();
    this.hitstop = new HitStop();
    this.callout = new Callout();
    this.projectiles = [];
    this.wins = [0, 0];
    this.round = 1;
    this.stats = { damage: [0, 0], longestCombo: [0, 0], parries: [0, 0], blocks: [0, 0], punishes: [0, 0], rounds: [] };
    this.phase = 'intro';
    this.phaseTimer = INTRO_FRAMES;
    this.moves = new MoveTracker(); // the HUD move panels read this
    this.frames = new FrameMeter(); // the HUD frame meter reads this
    this.reads = new ReadTracker(); // whiff punishes, counter-hits and parries landed
    this.result = null;
    this.roundWinner = -1;
    this.endReason = '';
    this._placeFighters();
  }

  _placeFighters() { this.f[0].roundReset(430); this.f[1].roundReset(850); this.f[0].facing = 1; this.f[1].facing = -1; }

  get intro() { return this.phase === 'intro'; }

  step(dt, pads) {
    this.callout.tick(); this.reads.tick();
    this.combo[0].tick(); this.combo[1].tick();
    this.moves.tick(this.f);

    if (this.phase === 'intro') {
      this.phaseTimer -= 1;
      const name = this.wins[0] === ROUNDS_TO_WIN - 1 && this.wins[1] === ROUNDS_TO_WIN - 1 ? 'FINAL ROUND' : `ROUND ${this.round}`;
      this.callout.show(this.phaseTimer > 40 ? name : 'FIGHT!', 20, 5, '#ffe14d');
      if (this.phaseTimer <= 0) this.phase = 'fight';
      return;
    }
    if (this.phase === 'roundEnd') {
      this.phaseTimer -= 1;
      // The K.O. plays out in slow motion for its first second: the world steps at a third of the rate.
      const slow = this.phaseTimer > ROUND_END_FRAMES - 60 && this.phaseTimer % 3 !== 0;
      if (!this.hitstop.frozen() && !slow) { this._stepFighters(dt, pads, true); this._stepProjectiles(dt); }
      this.hitstop.tick();
      if (this.phaseTimer <= 0) this._nextRound();
      return;
    }
    if (this.phase === 'matchEnd') return;

    // Live fight.
    this.simFrame += 1;
    if (this.hitstop.frozen()) { this.hitstop.tick(); return; }
    this._stepFighters(dt, pads, false);
    this._spawnProjectiles();
    this._stepProjectiles(dt);
    this._resolveMelee();
    this._resolveProjectiles();
    checkWallShock(this.f, this.combo, this.fx, this.sfx, this.callout, this.stats);
    this.frames.record(this.f);
    this.timer.tick(dt);
    this.hitstop.tick();
    this._checkEnd();
  }

  _stepFighters(dt, pads, frozenTurn) {
    const orders = [this._order(0, pads), this._order(1, pads)];
    for (let i = 0; i < 2; i += 1) {
      const f = this.f[i], opp = this.f[1 - i], order = orders[i];
      if (this.phase === 'fight') this._applyAction(i, order.action);
      f.faceToward(opp.x);
      f.update(dt, order.intent, opp.x);
    }
    separateBodies(this.f[0], this.f[1]);
  }

  _order(i, pads) {
    const f = this.f[i], opp = this.f[1 - i];
    if (this.phase !== 'fight') return { intent: { moveLeft: false, moveRight: false, jump: false, crouch: false, block: false }, action: null };
    if (this.kinds[i] === 'script' && this.scripts[i]) return this.scripts[i](f, opp, this);
    if (this.kinds[i] === 'cpu') { if (f.throwTech > 0) f.throwTech -= 1; return this.cpu[i].decide(f, opp); }
    const pad = pads[i];
    markThrowTech(pad, f);
    return decideHuman(pad, f);
  }

  _applyAction(i, action) {
    if (!action) return;
    const f = this.f[i], opp = this.f[1 - i];
    if (action.type === 'burst') {
      if (f.state === ST.HURT && f.meter >= BURST_COST) {
        f.meter -= BURST_COST; f.state = ST.IDLE; f.hurtTimer = 0; f.vy = -120;
        opp.vx = f.facing * 360; opp.state = ST.HURT; opp.hurtTimer = 16;
        this.hitstop.shake(10); this.callout.show('BURST!', 36, 3, '#8fd0ff'); this.sfx.play('burst');
      }
      return;
    }
    if (action.type === 'dash') { f.startDash(action.dir); this.sfx.play('dash'); return; }
    if (action.type === 'move') {
      if (f.startMove(action.key)) {
        const m = f.moves[action.key];
        this.moves.started(i, m);
        this.sfx.play(m.super ? 'super' : m.type === 'throw' ? 'whiff' : 'swing');
        if (m.super) this.callout.show(m.name.toUpperCase(), 40, 4, '#ff8ab0');
      }
    }
  }

  _spawnProjectiles() {
    for (let i = 0; i < 2; i += 1) {
      const f = this.f[i];
      if (spawnsProjectileThisFrame(f)) { this.projectiles.push(...makeProjectile(f, f.move)); f.moveHit = true; this.sfx.play('shoot'); }
    }
  }

  _stepProjectiles(dt) {
    for (const pr of this.projectiles) stepProjectile(pr, dt);
    this.projectiles = this.projectiles.filter((pr) => !projectileDead(pr, FLOOR_Y, WALL_LEFT, WALL_RIGHT));
  }

  _resolveMelee() {
    for (let i = 0; i < 2; i += 1) {
      const att = this.f[i], def = this.f[1 - i];
      const hb = activeHitbox(att);
      if (!hb) continue;
      if (!boxesOverlap(hb, hurtbox(def))) continue;
      const result = resolveExchange(att, def, att.move);
      if (result === 'whiff') { att.moveHit = true; continue; }
      this._land(i, att, def, att.move, result);
    }
  }

  _resolveProjectiles() {
    for (const pr of this.projectiles) {
      if (pr.hit) continue;
      const def = pr.owner === this.f[0] ? this.f[1] : this.f[0];
      const i = pr.owner === this.f[0] ? 0 : 1;
      if (!boxesOverlap(projectileBox(pr), hurtbox(def))) continue;
      const result = resolveExchange(pr.owner, def, pr.move);
      pr.hit = true;
      if (result === 'whiff' || result === 'tech') continue;
      this._land(i, pr.owner, def, pr.move, result);
    }
  }

  _land(i, att, def, move, result) {
    const punish = result !== 'block' && result !== 'parry' && this.moves.isWhiffPunish(def);
    this.reads.note(i, att, def, move, result, punish, this.frames);
    const ev = applyOutcome(att, def, move, result, false);
    this.moves.landed(i, move, ev, punish || (this.combo[i].punish && this.combo[i].hits > 0));
    this.hitstop.fromEvent(ev); impactReadout(this.fx, ev, att, def, this.hitstop.freeze);
    const col = move.proj ? move.proj.color : move.super ? '#ff8ab0' : move.ex ? '#b98bff' : '#ffe14d';
    if (ev.result === 'block' && !ev.guardCrush && move.onBlock > -6 && this.fx.label) this.fx.label(def.x, def.y - def.stats.height - 30, `BLOCK ${signed(move.onBlock)}`, '#8fd0ff');
    if (ev.result === 'parry') this.fx.parryFlash(ev.x, ev.y);
    else if (ev.result === 'block') this.fx.blockSpark(ev.x, ev.y);
    else if (ev.result === 'hit' || ev.result === 'counter' || ev.result === 'throw' || ev.guardCrush) {
      const power = move.super ? 3 : (move.damage >= 11 || move.ex || ev.counter) ? 2 : 1;
      this.fx.hitSpark(ev.x, ev.y, col, power);
      if (move.super) this.fx.superFlare(ev.x, ev.y, col);
    }
    this.sfx.play(ev.result === 'parry' ? 'parry' : ev.result === 'block' ? 'block' : ev.guardCrush ? 'crush' : move.super ? 'superhit' : 'hit');
    if (punish) this.sfx.play('punish');
    if (ev.result === 'hit' || ev.result === 'counter' || ev.result === 'throw' || ev.guardCrush) {
      this.combo[i].addHit(ev.damage, punish);
      if (punish) this.stats.punishes[i] += 1;
      this.stats.damage[i] += ev.damage;
      this.stats.longestCombo[i] = Math.max(this.stats.longestCombo[i], this.combo[i].best);
    } else if (ev.result === 'block') { this.stats.blocks[1 - i] += 1; }
    else if (ev.result === 'parry') { this.stats.parries[1 - i] += 1; }
    calloutForExchange(this.callout, this.combo[i], ev, punish);
    if (ev.ko) this._roundOver(i, 'K.O.');
  }

  _checkEnd() {
    if (this.timer.expired && this.phase === 'fight') {
      const w = this.f[0].health === this.f[1].health ? -1 : this.f[0].health > this.f[1].health ? 0 : 1;
      this._roundOver(w, 'TIME');
    }
  }

  _roundOver(winner, reason) {
    if (this.phase !== 'fight') return;
    this.phase = 'roundEnd';
    this.phaseTimer = ROUND_END_FRAMES;
    this.roundWinner = winner;
    this.endReason = reason;
    this.stats.rounds.push({ winner, reason, secs: this.timer.seconds });
    if (winner >= 0) {
      this.wins[winner] += 1;
      if (this.f[1 - winner].state !== ST.KO) this.f[1 - winner].state = ST.KO;
    }
    const perfect = winner >= 0 && this.f[winner].health === MAX_HEALTH;
    this.callout.show(perfect ? 'PERFECT ' + reason : reason, ROUND_END_FRAMES, 5, '#ff324f');
    this.sfx.play(reason === 'K.O.' ? 'ko' : 'timeup');
  }

  _nextRound() {
    let champ = this.wins[0] >= ROUNDS_TO_WIN ? 0 : this.wins[1] >= ROUNDS_TO_WIN ? 1 : -1;
    // Safety net against endless draws (e.g. both players idle): after round 5 decide the match on
    // rounds won, then total damage. Real matches end by K.O. or health long before this.
    if (champ < 0 && this.round >= 5) {
      champ = this.wins[0] !== this.wins[1]
        ? (this.wins[0] > this.wins[1] ? 0 : 1)
        : (this.stats.damage[0] >= this.stats.damage[1] ? 0 : 1);
    }
    if (champ >= 0) {
      this.phase = 'matchEnd';
      this.result = { winner: champ, wins: [...this.wins], stats: this.stats, names: [this.f[0].name, this.f[1].name] };
      this.sfx.play('victory');
      return;
    }
    this.round += 1;
    this.projectiles = [];
    this.combo[0].reset(); this.combo[1].reset(); this.frames.clear();
    this.timer.reset();
    this._placeFighters();
    this.phase = 'intro';
    this.phaseTimer = INTRO_FRAMES;
  }
}

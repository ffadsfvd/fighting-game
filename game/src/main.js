// VOLTHALLA — entry point. Wires the systems together: the screen/camera, two-player input, the
// sound board and music, the match, and the title/select/how-to/settings/result screens. Runs a
// fixed 60 Hz simulation under a render loop, and serves the deterministic ?shot= screenshot scenes.
import { ROSTER, fighterById } from './fighters/roster.js';
import { Fighter } from './fighters/fighter.js';
import { Match } from './rounds/match-flow.js';
import { castFacts } from './moves/movelist.js';
import { FightHud } from './hud/fight-hud.js';
import { drawFightScene } from './render/fight-scene.js';
import { Effects } from './render/effects.js';
import { drawStage } from './stages/stage.js';
import { SoundBoard } from './audio/sound.js';
import { Music } from './audio/music.js';
import { drawTitle, TITLE_MENU } from './ui/title-screen.js';
import { drawSelect } from './ui/character-select.js';
import { drawHowTo } from './ui/how-to-play.js';
import { drawSettings } from './ui/settings.js';
import { drawWinner, RESULT_MENU } from './ui/winner-screen.js';
import { describeState, updateStatus } from './ui/status-line.js';
import { drawPause } from './ui/pause-overlay.js';
import { SHOTS } from './shots.js';
import { Screen } from './engine/canvas.js';
import { Input } from './engine/input.js';
import { SCREEN, STEP, LOGICAL } from './config.js';
import { makeRng } from './util/rng.js';

class Game {
  constructor(canvas) {
    const q = new URLSearchParams(location.search);
    this.seed = Number(q.get('seed') || 1) >>> 0;
    this.shot = q.get('shot');
    this.rngSeed = this.seed;
    this.screen = new Screen(canvas);
    this.input = new Input();
    this.input.attach(window);
    this.sound = new SoundBoard();
    this.music = new Music(this.sound);
    this.effects = new Effects(makeRng(this.seed ^ 0x9e3779b9));
    this.hud = new FightHud();
    this.clock = 0;
    this.accum = 0;
    this.paused = false;
    this.cast = ROSTER.map((def) => { const f = new Fighter(def, 0); return f; });
    this.screenId = SCREEN.TITLE;
    this.titleIdx = 0;
    this.resultIdx = 0;
    this.select = { cursor: [0, 1], locked: [false, false], mode: 'vs' };
    this.mode = 'vs';
    this.curIds = ['jolt', 'anvil'];
    this.match = null;
    this.result = null;
    this.winnerFighter = null;
    const facts = castFacts(ROSTER);
    this.featureLine = `${facts.fighters} fighters \u00b7 ${facts.moves} moves \u00b7 reach ${(facts.minReach / 100).toFixed(1)}\u2013${(facts.maxReach / 100).toFixed(1)} m \u00b7 best of 3 \u00b7 versus & CPU`;
    window.addEventListener('resize', () => this.screen.resize());
    this.statusEl = document.getElementById('status');
    window.__volthalla = this;
    if (this.shot && SHOTS[this.shot]) this._setupShot(SHOTS[this.shot]);
  }

  // ---- screenshot scenes ----
  _setupShot(cfg) {
    this.paused = true;
    this.clock = 0.0;
    if (cfg.screen === 'fight') {
      const defs = cfg.chars.map(fighterById);
      const m = new Match(defs, ['script', 'script'], makeRng(this.seed), { play() {} }, this.effects);
      cfg.prep(m); m.scripts = cfg.scripts();
      for (let i = 0; i < cfg.max; i += 1) { m.step(STEP, []); this.effects.update(STEP); if (cfg.stop(m)) break; }
      this.match = m; this.screenId = SCREEN.FIGHT;
    } else if (cfg.screen === 'result') {
      const defs = cfg.chars.map(fighterById);
      const m = new Match(defs, ['cpu', 'cpu'], makeRng(this.seed + 7), { play() {} }, { hitSpark() {}, blockSpark() {}, parryFlash() {}, superFlare() {}, dust() {} });
      let guard = 0;
      while (m.phase !== 'matchEnd' && guard < 30000) { m.step(STEP, []); guard += 1; }
      if (!m.result) m.result = { winner: 0, wins: [...m.wins], stats: m.stats, names: [m.f[0].name, m.f[1].name] };
      this.result = m.result;
      this.winnerFighter = new Fighter(fighterById(cfg.chars[m.result.winner]), 0);
      this.loserFighter = new Fighter(fighterById(cfg.chars[1 - m.result.winner]), 1);
      this.screenId = SCREEN.RESULT;
    } else if (cfg.screen === 'select') {
      this.select = { cursor: [0, 3], locked: [true, false], mode: 'vs' };
      this.screenId = SCREEN.SELECT;
    } else {
      this.screenId = SCREEN.TITLE;
    }
  }

  // ---- loop ----
  frame(ms) {
    const now = ms / 1000;
    const dt = this.last == null ? 0 : Math.min(0.05, now - this.last);
    this.last = now;
    if (!this.paused) {
      this.clock += dt;
      this.input.sample();
      this._handleMenus();
      if (this.screenId === SCREEN.FIGHT && this.match && !this.fightPaused) {
        this.accum += dt;
        while (this.accum >= STEP) { this._stepFight(); this.accum -= STEP; }
      }
    }
    this._draw();
    updateStatus(this.statusEl, describeState(this.screenId, this.match, this.result));
    requestAnimationFrame((t) => this.frame(t));
  }

  _stepFight() {
    this.match.step(STEP, [this.input.pad(0), this.input.pad(1)]);
    this.effects.update(STEP);
    if (this.match.phase === 'matchEnd' && this.screenId === SCREEN.FIGHT) {
      this.result = this.match.result;
      this.winnerFighter = new Fighter(fighterById(this.curIds[this.result.winner]), 0);
      this.loserFighter = new Fighter(fighterById(this.curIds[1 - this.result.winner]), 1);
      this.screenId = SCREEN.RESULT; this.resultIdx = 0; this.music.stop();
    }
  }

  // ---- input per screen ----
  _handleMenus() {
    const inp = this.input;
    const up = inp.pressedCode('ArrowUp') || inp.pressedCode('KeyW');
    const down = inp.pressedCode('ArrowDown') || inp.pressedCode('KeyS');
    const left = inp.pressedCode('ArrowLeft');
    const right = inp.pressedCode('ArrowRight');
    const enter = inp.pressedCode('Enter') || inp.pressedCode('Space');
    const esc = inp.pressedCode('Escape');

    if (this.screenId === SCREEN.TITLE) {
      if (up) this.titleIdx = (this.titleIdx + TITLE_MENU.length - 1) % TITLE_MENU.length;
      if (down) this.titleIdx = (this.titleIdx + 1) % TITLE_MENU.length;
      if (enter || inp.pressedCode('KeyF') || inp.pressedCode('KeyJ')) {
        this.sound.ensure();
        if (this.titleIdx === 0) this._toSelect('vs');
        else if (this.titleIdx === 1) this._toSelect('cpu');
        else if (this.titleIdx === 2) this.screenId = SCREEN.HOWTO;
        else this.screenId = SCREEN.SETTINGS;
      }
    } else if (this.screenId === SCREEN.SELECT) {
      this._selectInput(inp, left, right, esc);
    } else if (this.screenId === SCREEN.HOWTO) {
      if (enter || esc) this.screenId = SCREEN.TITLE;
    } else if (this.screenId === SCREEN.SETTINGS) {
      if (left) this.sound.setVolume(Math.max(0, this.sound.volume - 0.1));
      if (right) this.sound.setVolume(Math.min(1, this.sound.volume + 0.1));
      if (inp.pressedCode('KeyM')) this.sound.toggleMute();
      if (enter || esc) this.screenId = SCREEN.TITLE;
    } else if (this.screenId === SCREEN.FIGHT) {
      // Esc pauses; Esc again quits to the title, Enter resumes.
      if (esc && this.fightPaused) { this.fightPaused = false; this.music.stop(); this.screenId = SCREEN.TITLE; this.match = null; }
      else if (esc) { this.fightPaused = true; this.accum = 0; }
      else if (enter && this.fightPaused) this.fightPaused = false;
    } else if (this.screenId === SCREEN.RESULT) {
      if (left) this.resultIdx = (this.resultIdx + RESULT_MENU.length - 1) % RESULT_MENU.length;
      if (right) this.resultIdx = (this.resultIdx + 1) % RESULT_MENU.length;
      if (enter) {
        if (this.resultIdx === 0) this._startMatch(this.curIds, this.mode);
        else if (this.resultIdx === 1) this._toSelect(this.mode);
        else this.screenId = SCREEN.TITLE;
      }
    }
  }

  _selectInput(inp, left, right, esc) {
    const s = this.select;
    if (esc) { this.screenId = SCREEN.TITLE; return; }
    if (!s.locked[0]) {
      if (inp.pressedCode('KeyA')) s.cursor[0] = (s.cursor[0] + ROSTER.length - 1) % ROSTER.length;
      if (inp.pressedCode('KeyD')) s.cursor[0] = (s.cursor[0] + 1) % ROSTER.length;
      if (inp.pressedCode('KeyF')) s.locked[0] = true;
    }
    if (!s.locked[1] && s.mode === 'vs') {
      if (left) s.cursor[1] = (s.cursor[1] + ROSTER.length - 1) % ROSTER.length;
      if (right) s.cursor[1] = (s.cursor[1] + 1) % ROSTER.length;
      if (inp.pressedCode('KeyJ')) s.locked[1] = true;
    }
    if (s.mode === 'cpu' && !s.locked[1]) {
      if (left) s.cursor[1] = (s.cursor[1] + ROSTER.length - 1) % ROSTER.length;
      if (right) s.cursor[1] = (s.cursor[1] + 1) % ROSTER.length;
    }
    const ready = s.mode === 'cpu' ? s.locked[0] : s.locked[0] && s.locked[1];
    if (ready) this._startMatch([ROSTER[s.cursor[0]].id, ROSTER[s.cursor[1]].id], s.mode);
  }

  _toSelect(mode) {
    this.mode = mode;
    this.select = { cursor: [0, 3], locked: [false, false], mode };
    this.screenId = SCREEN.SELECT;
  }

  _startMatch(ids, mode) {
    this.curIds = ids; this.mode = mode;
    const defs = ids.map(fighterById);
    const kinds = mode === 'cpu' ? ['human', 'cpu'] : ['human', 'human'];
    this.effects = new Effects(makeRng(this.seed ^ 0x9e3779b9));
    this.match = new Match(defs, kinds, makeRng(this.seed), this.sound, this.effects);
    this.accum = 0; this.fightPaused = false;
    this.screenId = SCREEN.FIGHT;
    this.sound.ensure(); this.music.start();
  }

  // ---- draw ----
  _draw() {
    const ctx = this.screen.ctx;
    // Screenshot scenes hold the camera still so ?shot= renders are repeatable frame for frame.
    const shake = this.match ? this.match.hitstop.offset(this.shot ? () => 0.5 : Math.random) : { x: 0, y: 0 };
    this.screen.begin(this.screenId === SCREEN.FIGHT ? shake : { x: 0, y: 0 });
    if (this.screenId === SCREEN.FIGHT && this.match) {
      drawFightScene(ctx, this.match, this.effects, this.hud, this.clock, true);
      if (this.fightPaused) drawPause(ctx);
    } else if (this.screenId === SCREEN.TITLE) {
      this._stageBehind(ctx);
      drawTitle(ctx, this.cast, this.titleIdx, this.clock, this.featureLine);
    } else if (this.screenId === SCREEN.SELECT) {
      this._stageBehind(ctx);
      drawSelect(ctx, this.select, this.clock);
    } else if (this.screenId === SCREEN.HOWTO) {
      this._stageBehind(ctx); drawHowTo(ctx);
    } else if (this.screenId === SCREEN.SETTINGS) {
      this._stageBehind(ctx); drawSettings(ctx, this.sound.volume, this.sound.muted);
    } else if (this.screenId === SCREEN.RESULT && this.result) {
      if (this.match) drawFightScene(ctx, this.match, this.effects, this.hud, this.clock, false);
      else this._stageBehind(ctx);
      drawWinner(ctx, this.result, this.winnerFighter, this.resultIdx, this.clock, this.loserFighter);
    }
    this.screen.end();
  }

  _stageBehind(ctx) {
    drawMenuStage(ctx, this.clock);
  }

  start() { requestAnimationFrame((t) => this.frame(t)); }
}

// A still version of the stage for menu backdrops, kept here so menus do not import the fight scene.
function drawMenuStage(ctx, clock) { drawStage(ctx, clock, null, 0); }

const canvas = document.getElementById('game');
const game = new Game(canvas);
game.start();

// Keyboard for two players on one board, plus a title/menu layer. Every action is read as a held
// state and an edge (just-pressed) flag so moves come out on the frame the key goes down. Keys are
// read by KeyboardEvent.code so the left/right Shift split works and layout never matters.
//
// P1: A/D move, W jump, S crouch, F light, G heavy, H special, R block (tap = parry), T throw, V super.
// P2: arrows move/jump/crouch, J light, K heavy, L special, right-Shift block, U throw, M super.
// EX move = special while block is held (costs meter). Burst = throw+block while reeling.

const P1_MAP = {
  left: 'KeyA', right: 'KeyD', up: 'KeyW', down: 'KeyS',
  light: 'KeyF', heavy: 'KeyG', special: 'KeyH', block: 'KeyR', throw: 'KeyT', super: 'KeyV',
};
const P2_MAP = {
  left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown',
  light: 'KeyJ', heavy: 'KeyK', special: 'KeyL', block: 'ShiftRight', throw: 'KeyU', super: 'KeyM',
};
export const ACTIONS = ['left', 'right', 'up', 'down', 'light', 'heavy', 'special', 'block', 'throw', 'super'];
const MENU_KEYS = ['Enter', 'Escape', 'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];

function freshPad() {
  const held = {}, pressed = {}, tapTime = {};
  for (const a of ACTIONS) { held[a] = false; pressed[a] = false; tapTime[a] = -99; }
  return { held, pressed, tapTime, doubleTap: { left: false, right: false } };
}

export class Input {
  constructor() {
    this.down = new Set();
    this.justDown = new Set();
    this.edges = new Set();
    this.menu = [];
    this.pads = [freshPad(), freshPad()];
    this.maps = [P1_MAP, P2_MAP];
    this.frame = 0;
    this._lastTap = [{}, {}];
  }

  attach(target) {
    this._onDown = (e) => {
      if (!this.down.has(e.code)) this.justDown.add(e.code);
      this.down.add(e.code);
      if (MENU_KEYS.includes(e.code) || e.code === 'KeyR') { /* allow */ }
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    };
    this._onUp = (e) => { this.down.delete(e.code); };
    target.addEventListener('keydown', this._onDown);
    target.addEventListener('keyup', this._onUp);
    this._blur = () => this.down.clear();
    window.addEventListener('blur', this._blur);
  }

  // Inject a code for scripted/screenshot playback without a real key event.
  setCode(code, isDown) {
    if (isDown) { if (!this.down.has(code)) this.justDown.add(code); this.down.add(code); }
    else this.down.delete(code);
  }

  pressedCode(code) { return this.edges.has(code); }

  // Build this frame's per-player and menu edges from the raw key set.
  sample() {
    this.frame += 1;
    this.edges = new Set(this.justDown);
    this.menu = [...this.justDown].filter((c) => MENU_KEYS.includes(c));
    for (let p = 0; p < 2; p += 1) {
      const map = this.maps[p];
      const pad = this.pads[p];
      pad.doubleTap.left = false;
      pad.doubleTap.right = false;
      for (const a of ACTIONS) {
        const code = map[a];
        const held = this.down.has(code);
        const edge = this.justDown.has(code);
        pad.pressed[a] = edge;
        pad.held[a] = held;
        if (edge) {
          if (a === 'left' || a === 'right') {
            if (this.frame - pad.tapTime[a] <= 14) pad.doubleTap[a] = true;
            pad.tapTime[a] = this.frame;
          }
        }
      }
    }
    this.justDown.clear();
  }

  pad(index) { return this.pads[index]; }

  detach() {
    if (!this._onDown) return;
    window.removeEventListener('blur', this._blur);
  }
}

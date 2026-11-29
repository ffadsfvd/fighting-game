// All sound is synthesised in code with Web Audio: no audio files ship. One board plays the short
// one-shots the fight needs (hits, blocks, parry, throws, KO, super stings, the announcer-like
// victory chord). The context is created on the first user gesture, as browsers require.
export class SoundBoard {
  constructor() { this.ctx = null; this.master = null; this.volume = 0.7; this.muted = false; }

  ensure() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : this.volume;
    this.master.connect(this.ctx.destination);
  }

  setVolume(v) { this.volume = v; if (this.master) this.master.gain.value = this.muted ? 0 : v; }
  toggleMute() { this.muted = !this.muted; if (this.master) this.master.gain.value = this.muted ? 0 : this.volume; }

  _env(node, t, a, d, peak) {
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
    node.connect(g); g.connect(this.master);
    return g;
  }

  _tone(type, f0, f1, t, a, d, peak) {
    const o = this.ctx.createOscillator();
    o.type = type; o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + a + d);
    this._env(o, t, a, d, peak);
    o.start(t); o.stop(t + a + d + 0.02);
  }

  _noise(t, d, peak, hp) {
    const n = Math.floor(this.ctx.sampleRate * d);
    const buf = this.ctx.createBuffer(1, n, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < n; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = this.ctx.createBufferSource(); src.buffer = buf;
    const f = this.ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp || 400;
    src.connect(f);
    const g = this._env(f, t, 0.005, d, peak);
    src.start(t);
  }

  play(name) {
    this.ensure();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    switch (name) {
      case 'hit': this._tone('square', 180, 80, t, 0.005, 0.1, 0.5); this._noise(t, 0.08, 0.35, 900); break;
      case 'superhit': this._tone('sawtooth', 160, 60, t, 0.01, 0.3, 0.6); this._noise(t, 0.2, 0.4, 600); break;
      case 'block': this._tone('square', 320, 240, t, 0.004, 0.06, 0.3); this._noise(t, 0.04, 0.2, 2000); break;
      case 'crush': this._tone('sawtooth', 220, 90, t, 0.005, 0.18, 0.5); this._noise(t, 0.12, 0.3, 500); break;
      case 'parry': this._tone('triangle', 900, 1600, t, 0.004, 0.18, 0.4); this._tone('sine', 1800, 2400, t, 0.004, 0.12, 0.2); break;
      case 'swing': this._noise(t, 0.09, 0.14, 1400); break;
      case 'whiff': this._noise(t, 0.12, 0.16, 700); break;
      case 'shoot': this._tone('sawtooth', 600, 1400, t, 0.005, 0.14, 0.3); break;
      case 'dash': this._noise(t, 0.1, 0.18, 1200); break;
      case 'burst': this._tone('sawtooth', 300, 900, t, 0.01, 0.25, 0.5); this._noise(t, 0.18, 0.3, 800); break;
      case 'super': this._tone('sawtooth', 110, 220, t, 0.02, 0.35, 0.5); this._tone('square', 220, 440, t + 0.05, 0.02, 0.3, 0.3); break;
      case 'ko': [0, 0.12, 0.24].forEach((o, i) => this._tone('sawtooth', 300 - i * 90, 90 - i * 20, t + o, 0.01, 0.25, 0.5)); break;
      case 'punish': [0, 0.07].forEach((o, i) => this._tone('square', 520 + i * 260, 780 + i * 260, t + o, 0.004, 0.12, 0.35)); break;
      case 'timeup': this._tone('square', 440, 440, t, 0.01, 0.4, 0.4); break;
      case 'victory': [523, 659, 784, 1047].forEach((f, i) => this._tone('triangle', f, f, t + i * 0.1, 0.02, 0.5, 0.35)); break;
      default: break;
    }
  }
}

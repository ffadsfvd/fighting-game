// A short looping battle theme, scheduled note by note with Web Audio. A driving bass line under a
// synth arpeggio; it loops until stopped and shares the sound board's master gain for volume.
const BASS = [55, 55, 82.4, 73.4]; // A1 A1 E2 D2, one per bar
const ARP = [220, 277, 330, 440, 330, 277]; // A minor-ish run

export class Music {
  constructor(board) { this.board = board; this.timer = null; this.bar = 0; this.gain = null; }

  start() {
    this.board.ensure();
    if (!this.board.ctx || this.timer) return;
    const ctx = this.board.ctx;
    this.gain = ctx.createGain();
    this.gain.gain.value = 0.22;
    this.gain.connect(this.board.master);
    this.bar = 0;
    const barLen = 0.5; // seconds per bar
    const schedule = () => {
      const t = ctx.currentTime + 0.05;
      const root = BASS[this.bar % BASS.length];
      this._note('sawtooth', root, t, barLen * 0.95, 0.18);
      this._note('square', root * 2, t, barLen * 0.4, 0.05);
      for (let i = 0; i < 4; i += 1) {
        const n = ARP[(this.bar * 4 + i) % ARP.length];
        this._note('triangle', n, t + i * (barLen / 4), barLen / 4 * 0.8, 0.07);
      }
      this.bar += 1;
    };
    schedule();
    this.timer = setInterval(schedule, barLen * 1000);
  }

  _note(type, f, t, d, peak) {
    const ctx = this.board.ctx;
    const o = ctx.createOscillator(); o.type = type; o.frequency.value = f;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(this.gain);
    o.start(t); o.stop(t + d + 0.02);
  }

  stop() { if (this.timer) { clearInterval(this.timer); this.timer = null; } if (this.gain) this.gain.gain.value = 0; }
}

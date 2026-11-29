// Owns the canvas and the camera. The game is authored in a fixed 1280x720 logical space; this
// fits that space into whatever size the canvas is, letterboxing to keep the aspect, and applies a
// small shake offset. Everything else draws in logical coordinates and never thinks about pixels.
import { LOGICAL } from '../config.js';

export class Screen {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.scale = 1; this.ox = 0; this.oy = 0;
    this.resize();
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.cssW = w; this.cssH = h; this.dpr = dpr;
    this.scale = Math.min(w / LOGICAL.width, h / LOGICAL.height);
    this.ox = (w - LOGICAL.width * this.scale) / 2;
    this.oy = (h - LOGICAL.height * this.scale) / 2;
  }

  begin(shake) {
    const ctx = this.ctx;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.cssW, this.cssH);
    ctx.fillStyle = '#05060a';
    ctx.fillRect(0, 0, this.cssW, this.cssH);
    ctx.save();
    ctx.translate(this.ox + (shake ? shake.x : 0), this.oy + (shake ? shake.y : 0));
    ctx.scale(this.scale, this.scale);
    // Clip to the logical frame (plus a margin the shake can reveal) so letterbox bars stay clean.
    ctx.beginPath();
    ctx.rect(-24, -24, LOGICAL.width + 48, LOGICAL.height + 48);
    ctx.clip();
  }

  end() { this.ctx.restore(); }
}

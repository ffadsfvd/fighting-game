// Particle effects: the hit sparks, block flashes, dust puffs and super flares that sell a blow.
// The match calls the spawn methods when an exchange lands; the fight scene updates and draws them.
export class Effects {
  constructor() { this.parts = []; this.rings = []; }

  _spark(x, y, color, n, speed, life) {
    for (let i = 0; i < n; i += 1) {
      const a = Math.random() * Math.PI * 2;
      const s = speed * (0.4 + Math.random() * 0.6);
      this.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, life, max: life, color, size: 3 + Math.random() * 4 });
    }
  }

  hitSpark(x, y, color, power) {
    this._spark(x, y, color || '#ffe14d', 10 + power * 6, 260 + power * 120, 0.32 + power * 0.04);
    this.rings.push({ x, y, r: 10, vr: 420 + power * 160, life: 0.26, max: 0.26, color: color || '#fff', w: 5 });
  }

  blockSpark(x, y) {
    this._spark(x, y, '#8fd0ff', 8, 220, 0.22);
    this.rings.push({ x, y, r: 8, vr: 320, life: 0.2, max: 0.2, color: '#8fd0ff', w: 4 });
  }

  parryFlash(x, y) {
    this._spark(x, y, '#38e8c6', 18, 320, 0.4);
    this.rings.push({ x, y, r: 6, vr: 560, life: 0.34, max: 0.34, color: '#38e8c6', w: 7 });
  }

  superFlare(x, y, color) {
    this._spark(x, y, color || '#ff8ab0', 36, 460, 0.6);
    for (let i = 0; i < 3; i += 1) this.rings.push({ x, y, r: 10 + i * 20, vr: 520, life: 0.5, max: 0.5, color: color || '#ff8ab0', w: 6 });
  }

  dust(x, y) { this._spark(x, y + 4, 'rgba(180,180,210,0.7)', 6, 120, 0.3); }

  update(dt) {
    for (const p of this.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 900 * dt; p.life -= dt; }
    for (const r of this.rings) { r.r += r.vr * dt; r.life -= dt; }
    this.parts = this.parts.filter((p) => p.life > 0);
    this.rings = this.rings.filter((r) => r.life > 0);
  }

  draw(ctx) {
    for (const r of this.rings) {
      ctx.globalAlpha = Math.max(0, r.life / r.max);
      ctx.strokeStyle = r.color; ctx.lineWidth = r.w;
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2); ctx.stroke();
    }
    for (const p of this.parts) {
      ctx.globalAlpha = Math.max(0, p.life / p.max);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

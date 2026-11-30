// Particle effects: the hit sparks, block flashes, dust puffs and super flares that sell a blow.
// The match calls the spawn methods when an exchange lands; the fight scene updates and draws them.
export class Effects {
  // rng keeps the spark pattern repeatable, so a seeded screenshot renders the same every time.
  constructor(rng) { this.parts = []; this.rings = []; this.bursts = []; this.labels = []; this.rng = rng || Math.random; }

  // A jagged star with impact lines radiating out: the frame-freeze look of a clean hit.
  _burst(x, y, size, color, life) { this.bursts.push({ x, y, size, color, life, max: life, rot: this.rng() * Math.PI }); }

  _spark(x, y, color, n, speed, life) {
    for (let i = 0; i < n; i += 1) {
      const a = this.rng() * Math.PI * 2;
      const s = speed * (0.4 + this.rng() * 0.6);
      this.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, life, max: life, color, size: 3 + this.rng() * 4 });
    }
  }

  hitSpark(x, y, color, power) {
    this._spark(x, y, color || '#ffe14d', 10 + power * 6, 260 + power * 120, 0.32 + power * 0.04);
    this.rings.push({ x, y, r: 8, vr: 300 + power * 90, life: 0.22, max: 0.22, color: color || '#fff', w: 4 });
    this._burst(x, y, 20 + power * 8, color || '#ffe14d', 0.2 + power * 0.03);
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
    for (let i = 0; i < 2; i += 1) this.rings.push({ x, y, r: 10 + i * 20, vr: 620, life: 0.4, max: 0.4, color: color || '#ff8ab0', w: 5 });
    this._burst(x, y, 40, '#ff8ab0', 0.45);
  }

  // Floating text over a fighter, such as BLOCK -6 with the move's real on-block frames.
  label(x, y, text, color, size = 42, impact = false) { this.labels.push({ x, y, text, color, size, impact, life: 0.9, max: 0.9 }); }

  // A new hit's numbers replace the previous hit's, so only the blow on screen is labelled.
  clearImpactLabels() { this.labels = this.labels.filter((l) => !l.impact); }

  dust(x, y) { this._spark(x, y + 4, 'rgba(180,180,210,0.7)', 6, 120, 0.3); }

  update(dt) {
    for (const p of this.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 900 * dt; p.life -= dt; }
    for (const r of this.rings) { r.r += r.vr * dt; r.life -= dt; }
    this.parts = this.parts.filter((p) => p.life > 0);
    this.rings = this.rings.filter((r) => r.life > 0);
    for (const b of this.bursts) b.life -= dt;
    this.bursts = this.bursts.filter((b) => b.life > 0);
    for (const l of this.labels) { l.life -= dt; l.y -= 30 * dt; }
    this.labels = this.labels.filter((l) => l.life > 0);
  }

  draw(ctx) {
    for (const b of this.bursts) drawBurst(ctx, b);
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
    for (const l of this.labels) drawLabel(ctx, l);
  }
}

function drawBurst(ctx, b) {
  const k = Math.max(0, b.life / b.max), s = b.size * (1.15 - k * 0.15);
  ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.rot);
  ctx.globalAlpha = Math.min(1, k * 1.6);
  // Impact lines.
  ctx.strokeStyle = '#ffffff'; ctx.lineCap = 'round';
  for (let i = 0; i < 14; i += 1) {
    const a = (i / 14) * Math.PI * 2 + (i % 2) * 0.12;
    ctx.lineWidth = i % 3 === 0 ? 6 : 3;
    ctx.beginPath(); ctx.moveTo(Math.cos(a) * s * 1.05, Math.sin(a) * s * 1.05);
    ctx.lineTo(Math.cos(a) * s * (i % 2 ? 1.45 : 1.8), Math.sin(a) * s * (i % 2 ? 1.45 : 1.8)); ctx.stroke();
  }
  // Star: coloured rim, white core.
  for (const [scale, col] of [[1, '#0b0a14'], [0.9, b.color], [0.55, '#ffffff']]) {
    ctx.beginPath();
    for (let i = 0; i < 20; i += 1) {
      const a = (i / 20) * Math.PI * 2, r = s * scale * (i % 2 ? 0.48 : 1) * (i % 4 === 0 ? 1.15 : 1);
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  }
  ctx.restore();
}
function drawLabel(ctx, l) {
  ctx.save();
  ctx.globalAlpha = Math.min(1, l.life / l.max * 3);
  ctx.font = `italic 900 ${l.size}px system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(5, l.size * 0.21); ctx.strokeStyle = '#0a0c16';
  ctx.strokeText(l.text, l.x, l.y); ctx.fillStyle = l.color; ctx.fillText(l.text, l.x, l.y);
  ctx.restore();
}
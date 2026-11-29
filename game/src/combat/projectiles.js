// HEX's bolts and the Arc Rain super live here. A projectile carries the move that spawned it, so
// when it strikes it resolves through the same block/parry/damage path as a normal hit. Arc Rain
// spawns a staggered curtain of falling bolts instead of one straight shot.
export function makeProjectile(owner, move) {
  const p = move.proj;
  const front = owner.frontX;
  const list = [];
  if (p.rain) {
    for (let i = 0; i < 5; i += 1) {
      list.push({
        x: front + owner.facing * (120 + i * 150), y: owner.y - 520,
        vx: owner.facing * 60, vy: 520 + i * 30, w: p.w, h: p.h,
        owner, move, color: p.color, life: move.proj.life, hit: false, rain: true,
      });
    }
    return list;
  }
  list.push({
    x: front, y: owner.y + move.hit.oy, vx: owner.facing * p.speed, vy: 0,
    w: p.w, h: p.h, owner, move, color: p.color, life: p.life, hit: false, rain: false,
  });
  return list;
}

export function stepProjectile(pr, dt) {
  pr.x += pr.vx * dt;
  if (pr.rain) pr.y += pr.vy * dt;
  pr.life -= dt;
}

export function projectileBox(pr) {
  return { x: pr.x - pr.w / 2, y: pr.y - pr.h / 2, w: pr.w, h: pr.h };
}

export function projectileDead(pr, floorY, wallL, wallR) {
  return pr.hit || pr.life <= 0 || pr.x < wallL - 60 || pr.x > wallR + 60 || pr.y > floorY + 20;
}

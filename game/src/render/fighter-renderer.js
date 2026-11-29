// Draws a fighter as a full cartoon character, side-on, from its live state: the pose skeleton
// (render/poses.js) is dressed in the fighter's costume (render/costumes.js) with thick outlined
// limbs, a shaped torso, fists, boots and an expressive face. Fighters are always drawn fully
// opaque and lit; the face reacts to hits and K.O., and a guard shows a shield flash.
import { ST } from '../fighters/fighter.js';
import { movePhase } from '../moves/move.js';
import { FLOOR_Y } from '../config.js';
import { poseFor, attackEase } from './poses.js';
import { LOOKS } from './costumes.js';
import { drawFace } from './faces.js';
import { limb, torso, blob, hand, boot, shade, pen, INK } from './body-parts.js';

// The guard: a tall curved energy shield in front of the body. strength 1 on a fresh block or in
// the parry window (with impact rays), a faint outline while simply holding guard.
function shieldFlash(ctx, H, strength, color) {
  const x = 0.3 * H, top = -1.02 * H, bot = -0.18 * H, mid = (top + bot) / 2, bulge = 0.14 * H;
  ctx.save();
  ctx.globalAlpha = 0.18 + 0.45 * strength;
  ctx.beginPath();
  ctx.moveTo(x - 0.02 * H, top); ctx.quadraticCurveTo(x + bulge * 2, mid, x - 0.02 * H, bot);
  ctx.quadraticCurveTo(x + bulge * 0.9, mid, x - 0.02 * H, top); ctx.closePath();
  ctx.fillStyle = color; ctx.fill();
  ctx.globalAlpha = 0.5 + 0.5 * strength; ctx.lineWidth = 3 + 4 * strength; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  // Hex cells across the shield face.
  ctx.globalAlpha = 0.35 * strength; ctx.lineWidth = 2;
  for (let k = 0; k < 5; k += 1) {
    const yy = top + (k + 0.5) * (bot - top) / 5, xx = x + bulge * 0.75;
    ctx.beginPath(); for (let a = 0; a < 6; a += 1) ctx.lineTo(xx + Math.cos(a * 1.047) * 0.04 * H, yy + Math.sin(a * 1.047) * 0.04 * H); ctx.closePath(); ctx.stroke();
  }
  if (strength > 0.5) {
    ctx.globalAlpha = strength; ctx.strokeStyle = color; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (let k = -2; k <= 2; k += 1) {
      const a = k * 0.32, r0 = 0.3 * H, r1 = 0.42 * H;
      ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r0 - 0.15 * H, mid + Math.sin(a) * r0); ctx.lineTo(x + Math.cos(a) * r1 - 0.15 * H, mid + Math.sin(a) * r1); ctx.stroke();
    }
  }
  ctx.restore();
}

// Where a melee move's hitbox tip sits (fighter-local, facing right) and how far into the swing it is,
// so a staff or chain weapon extends exactly as far as the move reaches.
function strikeOf(f) {
  if (f.state !== ST.ATTACK || !f.move || f.move.proj || f.move.type === 'throw') return null;
  const m = f.move.hit;
  return { tip: [f.halfW + m.ox + m.w - 10, m.oy + m.h / 2], k: attackEase(f), active: movePhase(f.move, f.moveFrame) === 'active' };
}

function scaled(joints, H) {
  const o = {};
  for (const k in joints) o[k] = [joints[k][0] * H, joints[k][1] * H];
  return o;
}

// glowColor tints the special-move glow; override forces a named pose such as 'victory' or 'ko'.
export function drawFighter(ctx, f, glowColor, override) {
  const H = f.stats.height;
  const L = LOOKS[f.def.id] || LOOKS.jolt;
  const c = L.c;
  const { joints, expr } = poseFor(f, override);
  const J = scaled(joints, H);
  const t = f.poseClock || 0;
  J.fs = [J.chest[0] + 0.03 * H, J.chest[1] + 0.02 * H];
  J.bs = [J.chest[0] - 0.04 * H, J.chest[1] + 0.02 * H];

  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.scale(f.facing, 1);

  // Ground shadow stays on the floor while airborne.
  const gy = override ? 0 : FLOOR_Y - f.y;
  const air = Math.min(1, Math.max(0, -gy / 300));
  ctx.fillStyle = `rgba(0,0,0,${0.4 - air * 0.2})`;
  ctx.beginPath(); ctx.ellipse(expr === 'ko' ? -0.15 * H : 0, gy + 2, (0.24 + L.shoulderW * 0.4) * H * (1 - air * 0.4), 0.05 * H, 0, 0, Math.PI * 2); ctx.fill();

  pen.ink = INK;

  if (L.back) L.back(ctx, J, H, t);

  // Back arm and leg, a shade darker for depth.
  limb(ctx, J.bs, J.be, J.bh, L.arm[0] * H, L.arm[1] * H, shade(c.upperArm, -0.16));
  hand(ctx, J.bh[0], J.bh[1], L.fist * H, shade(c.fist, -0.16));
  const bHip = [J.hip[0] - 0.03 * H, J.hip[1]], fHip = [J.hip[0] + 0.03 * H, J.hip[1]];
  limb(ctx, bHip, J.bk, J.bf, L.leg[0] * H, L.leg[1] * H, shade(c.thigh, -0.12));
  boot(ctx, J.bf, L.foot[0] * H, L.foot[1] * H, shade(c.boot, -0.16));

  // Front leg.
  limb(ctx, fHip, J.fk, J.ff, L.leg[0] * H, L.leg[1] * H, c.thigh);
  if (c.shin !== c.thigh) limb(ctx, J.fk, J.fk, J.ff, L.leg[1] * H, L.leg[1] * H, c.shin);
  boot(ctx, J.ff, L.foot[0] * H, L.foot[1] * H, c.boot);
  if (L.skirt) L.skirt(ctx, J, H);

  // Torso and its details.
  const T = torso(ctx, J.hip, J.chest, L.shoulderW * H, L.waistW * H, c.torso);
  if (L.chest) L.chest(ctx, T, J, H);

  // Neck and head.
  const r = L.headR * H;
  limb(ctx, J.chest, J.chest, [J.head[0] - r * 0.2, J.head[1] + r * 0.6], r * 0.8, r * 0.8, f.palette.skin);
  blob(ctx, J.head[0], J.head[1], r, f.palette.skin);
  if (L.underFace) L.underFace(ctx, J.head[0], J.head[1], r);
  if (L.headgear) L.headgear(ctx, J.head[0], J.head[1], r, t);
  drawFace(ctx, J.head[0], J.head[1], r, expr, c.hair === '#eae6ff' ? '#b9b0dd' : c.hair);

  // Front arm: sleeve to the elbow, forearm, fist.
  if (L.weapon) L.weapon(ctx, J, H, t, override ? null : strikeOf(f));
  limb(ctx, J.fs, J.fe, J.fh, L.arm[0] * H, L.arm[1] * H, c.upperArm);
  limb(ctx, J.fe, J.fe, J.fh, L.arm[1] * H, L.arm[1] * H, c.foreArm);
  hand(ctx, J.fh[0], J.fh[1], L.fist * H, c.fist);
  if (L.fistGear) L.fistGear(ctx, J.fh, H);
  if (L.shoulder) L.shoulder(ctx, J, H);

  // Special moves glow from the lead hand on their active frames.
  if (!override && f.state === ST.ATTACK && f.move && movePhase(f.move, f.moveFrame) === 'active' && (f.move.special || f.move.super || f.move.ex || f.move.key === 'special')) {
    const gc = glowColor || f.palette.accent;
    const g = ctx.createRadialGradient(J.fh[0] + 14, J.fh[1], 2, J.fh[0] + 14, J.fh[1], 0.26 * H);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.3, gc); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(J.fh[0] + 14, J.fh[1], 0.26 * H, 0, Math.PI * 2); ctx.fill();
  }

  // Guard: a hex shield flashes in front, bright on a fresh block or inside the parry window.
  if (override === 'block') shieldFlash(ctx, H, 0.9, '#8fd0ff');
  else if (!override && (f.state === ST.BLOCK || (f.state === ST.HURT && f.blockLock))) {
    const fresh = f.parryTimer > 0 ? 1 : f.state === ST.HURT ? Math.min(1, 0.45 + f.hurtTimer / 10) : 0.15;
    shieldFlash(ctx, H, fresh, f.parryTimer > 0 ? '#38e8c6' : '#8fd0ff');
  }
  pen.ink = INK;
  ctx.restore();
}

// Draws a fighter standing on floorY at screen x, scaled (menus, select and the victory screen).
export function drawFighterAt(ctx, f, x, floorY, scale, override, facing = 1) {
  ctx.save();
  ctx.translate(x, floorY); ctx.scale(scale, scale); ctx.translate(0, -FLOOR_Y);
  f.x = 0; f.y = FLOOR_Y; f.facing = facing;
  drawFighter(ctx, f, null, override);
  ctx.restore();
}
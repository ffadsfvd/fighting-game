// Draws a fighter large and side-on, posed from its state so the action reads at a glance even when
// the frame is shrunk to thumbnail size. Bold dark outlines and each fighter's own palette keep the
// silhouettes distinct: ANVIL broad, SURGE lean, HEX robed with a staff, JOLT medium.
import { ST } from '../fighters/fighter.js';
import { movePhase } from '../moves/move.js';

const BUILD = { lean: 0.82, medium: 1.0, robed: 0.96, heavy: 1.3 };

function limb(ctx, ax, ay, bx, by, w, color) {
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#0a0a14'; ctx.lineWidth = w + 6;
  ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
  ctx.strokeStyle = color; ctx.lineWidth = w;
  ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
}

function joint(ctx, x, y, r, color) {
  ctx.fillStyle = '#0a0a14'; ctx.beginPath(); ctx.arc(x, y, r + 3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}

// Returns pose angles/offsets for the current state.
function pose(f) {
  const t = f.poseClock;
  const p = { hipY: -f.stats.height * 0.46, lean: 0, armExt: 0, kick: 0, back: 0, duck: 0, legSpread: f.stats.height * 0.12, armRaise: 0.5 };
  if (f.state === ST.IDLE) { p.hipY += Math.sin(t * 4) * 3; p.armRaise = 0.55; }
  else if (f.state === ST.WALK) { p.legSpread = f.stats.height * (0.14 + 0.06 * Math.sin(t * 12)); }
  else if (f.state === ST.CROUCH) { p.duck = f.stats.height * 0.22; p.legSpread = f.stats.height * 0.2; }
  else if (f.state === ST.JUMP) { p.legSpread = f.stats.height * 0.05; p.duck = -f.stats.height * 0.04; p.armRaise = 0.2; }
  else if (f.state === ST.BLOCK) { p.lean = -6; p.armRaise = 0.95; p.guard = true; }
  else if (f.state === ST.DASH) { p.lean = 10; p.legSpread = f.stats.height * 0.22; }
  else if (f.state === ST.HURT) { p.lean = -16; p.back = f.stats.height * 0.06; p.armRaise = 0.1; }
  if (f.state === ST.ATTACK && f.move) {
    const ph = movePhase(f.move, f.moveFrame);
    const k = ph === 'active' ? 1 : ph === 'startup' ? (f.moveFrame / f.move.startup) * 0.7 : 0.85 - 0.5 * ((f.moveFrame - f.move.startup - f.move.active) / Math.max(1, f.move.recovery));
    const kick = f.move.name.match(/Kick|Sweep|Knee|Breaker|Ankle/);
    if (kick) p.kick = k; else p.armExt = k;
    p.lean = 6 * k;
  }
  return p;
}

export function drawFighter(ctx, f, glowColor) {
  const H = f.stats.height;
  const wF = BUILD[f.stats.build] || 1;
  const pal = f.palette;
  const p = pose(f);
  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.scale(f.facing, 1);
  if (f.hitFlash > 0 && f.state === ST.HURT) ctx.globalAlpha = 0.6 + 0.4 * Math.sin(f.hitFlash);

  if (f.state === ST.KO) { drawKO(ctx, f, H, wF, pal); ctx.restore(); return; }

  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 2, 46 * wF, 12, 0, 0, Math.PI * 2); ctx.fill();

  const hipY = p.hipY + p.duck;
  const shX = p.lean, shY = -H * 0.84 + p.duck;
  const headX = shX + 4, headY = shY - H * 0.1, headR = H * 0.088 * wF;
  const lw = 20 * wF;

  // Back leg + front leg.
  limb(ctx, -6, hipY, -p.legSpread, 0 - p.duck * 0.2, lw, shade(pal.suit, -0.25));
  const frontLegX = p.kick ? 46 + 70 * p.kick : p.legSpread * 0.7;
  const frontLegY = p.kick ? hipY - 60 - 30 * p.kick + (f.move && /Sweep|Ankle|Breaker/.test(f.move.name) ? 60 : 0) : 0;
  limb(ctx, 2, hipY, frontLegX, p.kick ? frontLegY : 0, lw, pal.suit);

  // Torso.
  limb(ctx, 0, hipY, shX, shY, lw + 10 * wF, pal.suit);
  // Belt / trim.
  joint(ctx, 1, hipY, 9 * wF, pal.trim);

  // Robe skirt for HEX.
  if (f.stats.build === 'robed') {
    ctx.fillStyle = shade(pal.suit, -0.2);
    ctx.beginPath(); ctx.moveTo(-6, hipY); ctx.lineTo(-30 * wF, 0); ctx.lineTo(30 * wF, 0); ctx.lineTo(10, hipY); ctx.closePath(); ctx.fill();
  }

  // Back arm.
  limb(ctx, shX - 4, shY + 6, shX - 20, shY + 44 - p.armRaise * 36, lw - 4, shade(pal.suit, -0.2));

  // Head.
  ctx.fillStyle = '#0a0a14'; ctx.beginPath(); ctx.arc(headX, headY, headR + 3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = pal.skin; ctx.beginPath(); ctx.arc(headX, headY, headR, 0, Math.PI * 2); ctx.fill();
  // Hair / hood.
  ctx.fillStyle = pal.hair;
  ctx.beginPath(); ctx.arc(headX, headY - headR * 0.3, headR, Math.PI * 0.95, Math.PI * 2.1); ctx.fill();
  // Visor/eye band in accent.
  ctx.fillStyle = pal.accent; ctx.fillRect(headX, headY - 4, headR * 0.95, 5);

  // Front arm (the business end).
  const sx = shX + 6, sy = shY + 6;
  const reach = H * (0.34 + 0.5 * p.armExt);
  const ex = p.armExt;
  const elbowX = sx + reach * 0.5 * (0.4 + ex);
  const elbowY = sy + (ex > 0 ? -H * 0.02 : 36 - p.armRaise * 30);
  const handX = p.guard ? sx + 30 : sx + reach * (0.5 + 0.5 * ex);
  const handY = p.guard ? sy + 4 : sy + (ex > 0 ? -H * 0.05 : 40 - p.armRaise * 34);
  limb(ctx, sx, sy, elbowX, elbowY, lw - 3, pal.suit);
  limb(ctx, elbowX, elbowY, handX, handY, lw - 5, pal.skin);
  joint(ctx, handX, handY, 10 * wF, pal.trim);

  // Staff for HEX, drawn in the lead hand.
  if (f.def.id === 'hex') { limb(ctx, handX, handY - 60, handX + 6, handY + 50, 7, '#d8c8ff'); joint(ctx, handX + 6, handY - 60, 9, pal.accent); }

  // Attack glow on the active frame.
  if (f.state === ST.ATTACK && f.move && movePhase(f.move, f.moveFrame) === 'active' && (f.move.special || f.move.super || f.move.ex)) {
    const gc = glowColor || pal.accent;
    const gx = handX + 18, gy = handY;
    const g = ctx.createRadialGradient(gx, gy, 2, gx, gy, 44);
    g.addColorStop(0, gc); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(gx, gy, 44, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawKO(ctx, f, H, wF, pal) {
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(0, 2, 70 * wF, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.rotate(-Math.PI / 2 * 0.96);
  limb(ctx, 0, 0, -H * 0.5, 0, 22 * wF, pal.suit);
  limb(ctx, -H * 0.5, 0, -H * 0.78, -10, 18 * wF, pal.skin);
  ctx.fillStyle = pal.skin; ctx.beginPath(); ctx.arc(H * 0.1, -6, H * 0.09 * wF, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = pal.hair; ctx.beginPath(); ctx.arc(H * 0.12, -12, H * 0.09 * wF, Math.PI, Math.PI * 2.1); ctx.fill();
}

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  r = Math.max(0, Math.min(255, r + amt * 255));
  g = Math.max(0, Math.min(255, g + amt * 255));
  b = Math.max(0, Math.min(255, b + amt * 255));
  return `rgb(${r | 0},${g | 0},${b | 0})`;
}

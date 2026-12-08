// glow.js — light: the ball's trail, glow-shot aura, and goal star bursts.
import { BALL_RADIUS } from './config.js';
import { makeRng } from './config.js';

export function createBurst(x, y, colour) {
  const rng = makeRng((x * 31 + y * 17) | 0);
  const parts = [];
  for (let i = 0; i < 42; i++) {
    const a = rng() * Math.PI * 2;
    const sp = 90 + rng() * 420;
    parts.push({
      x, y,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
      life: 0.7 + rng() * 0.7, maxLife: 1.4,
      size: 2 + rng() * 5, star: rng() > 0.55,
    });
  }
  return { x, y, colour, parts, age: 0 };
}

export function updateBurst(burst, dt) {
  burst.age += dt;
  for (const p of burst.parts) {
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.vx *= 0.985; p.vy *= 0.985;
    p.life -= dt;
  }
  burst.parts = burst.parts.filter((p) => p.life > 0);
  return burst.parts.length > 0;
}

export function drawStar(ctx, x, y, r, colour, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = colour;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const ang = (i * Math.PI) / 5 - Math.PI / 2;
    const rad = i % 2 === 0 ? r : r * 0.45;
    const px = x + Math.cos(ang) * rad;
    const py = y + Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawBurst(ctx, burst) {
  for (const p of burst.parts) {
    const a = Math.max(0, p.life / p.maxLife);
    if (p.star) drawStar(ctx, p.x, p.y, p.size * 1.6, '#ffe95e', a);
    else {
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = burst.colour;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}

// The ball's light trail: a fading ribbon from tail to head.
export function drawBallTrail(ctx, trail) {
  if (trail.length < 2) return;
  for (let i = 1; i < trail.length; i++) {
    const t = i / trail.length;
    const p = trail[i];
    ctx.save();
    ctx.globalAlpha = 0.12 + t * 0.55 * p.glow;
    ctx.strokeStyle = t > 0.75 ? '#bffcff' : '#19e3ff';
    ctx.lineWidth = 2 + t * 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(trail[i - 1].x, trail[i - 1].y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    ctx.restore();
  }
}

// The ball itself: bright core, halo, and a glow-shot aura at full charge.
export function drawGlowingBall(ctx, x, y, glow, isGlowShot) {
  const halo = 26 + glow * 30 + (isGlowShot ? 22 : 0);
  const grad = ctx.createRadialGradient(x, y, 2, x, y, halo);
  grad.addColorStop(0, 'rgba(255,255,240,0.95)');
  grad.addColorStop(0.35, isGlowShot ? 'rgba(255,233,94,0.55)' : 'rgba(120,240,255,0.45)');
  grad.addColorStop(1, 'rgba(25,227,255,0)');
  ctx.save();
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, halo, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#0b2b33';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, BALL_RADIUS, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#12242b';
  ctx.beginPath();
  ctx.arc(x - 3, y - 3, 2.4, 0, Math.PI * 2);
  ctx.arc(x + 4, y + 2, 2.4, 0, Math.PI * 2);
  ctx.arc(x - 1, y + 5, 2.0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

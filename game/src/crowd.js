// crowd.js — the stands: two banks of fans who jump when a goal goes in.
import { VIEW_W, VIEW_H, makeRng } from './config.js';

export function createCrowd() {
  const rng = makeRng(20261207);
  const fans = [];
  const palette = ['#19e3ff', '#ff9a1f', '#ffe95e', '#ff5e7a', '#e8f4ff', '#7dffb0', '#c9a7ff'];
  // Top stand rows.
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 96; i++) {
      fans.push({
        x: 30 + i * 13 + (row % 2) * 6,
        y: 12 + row * 18,
        c: palette[Math.floor(rng() * palette.length)],
        ph: rng() * Math.PI * 2,
        sp: 2 + rng() * 3,
      });
    }
  }
  // Bottom stand rows.
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < 96; i++) {
      fans.push({
        x: 30 + i * 13 + (row % 2) * 6,
        y: VIEW_H - 34 + row * 18,
        c: palette[Math.floor(rng() * palette.length)],
        ph: rng() * Math.PI * 2,
        sp: 2 + rng() * 3,
      });
    }
  }
  return { fans, excitement: 0, time: 0 };
}

export function exciteCrowd(crowd, amount) {
  crowd.excitement = Math.min(1, crowd.excitement + amount);
}

export function updateCrowd(crowd, dt) {
  crowd.time += dt;
  crowd.excitement = Math.max(0, crowd.excitement - dt * 0.35);
}

export function drawCrowd(ctx, crowd) {
  for (const f of crowd.fans) {
    const jump = crowd.excitement > 0.05
      ? Math.abs(Math.sin(crowd.time * f.sp * 3 + f.ph)) * 12 * crowd.excitement
      : Math.sin(crowd.time * f.sp + f.ph) * 0.8;
    ctx.save();
    ctx.fillStyle = f.c;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.arc(f.x, f.y - jump, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

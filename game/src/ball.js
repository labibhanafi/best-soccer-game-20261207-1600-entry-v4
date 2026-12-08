// ball.js — the glowing ball: position, velocity, trail, kicks and bounces.
import {
  BALL_RADIUS, BALL_FRICTION, TRAIL_LENGTH, PASS_SPEED, PITCH,
  SHOT_SPEED_MIN, SHOT_SPEED_MAX, GLOW_SHOT_SPEED, GLOW_THRESHOLD,
} from './config.js';
import { goalMouthTop, goalMouthBottom, crossedLeftGoal, crossedRightGoal } from './pitch.js';

export function createBall(x, y) {
  return {
    x, y, vx: 0, vy: 0,
    trail: [], // {x, y, glow} points, newest last
    glow: 0, // 0..1 — how bright the ball burns right now
    lastTouch: null, // 'home' | 'away' | null
    spin: 0,
  };
}

export function resetBall(ball, x, y) {
  ball.x = x; ball.y = y; ball.vx = 0; ball.vy = 0;
  ball.trail.length = 0; ball.glow = 0; ball.lastTouch = null;
}

export function kickBall(ball, tx, ty, speed, team) {
  const d = Math.hypot(tx - ball.x, ty - ball.y) || 1;
  ball.vx = ((tx - ball.x) / d) * speed;
  ball.vy = ((ty - ball.y) / d) * speed;
  ball.lastTouch = team;
  ball.glow = Math.min(1, speed / 900);
}

export function passBall(ball, tx, ty, team) {
  kickBall(ball, tx, ty, PASS_SPEED, team);
}

// Charge 0..1 becomes a shot toward the target. Full charge = Glow Shot.
export function shootBall(ball, tx, ty, charge, team) {
  const isGlow = charge >= GLOW_THRESHOLD;
  const speed = isGlow
    ? GLOW_SHOT_SPEED
    : SHOT_SPEED_MIN + (SHOT_SPEED_MAX - SHOT_SPEED_MIN) * charge;
  kickBall(ball, tx, ty, speed, team);
  if (isGlow) ball.glow = 1;
  return isGlow;
}

export function ballSpeed(ball) {
  return Math.hypot(ball.vx, ball.vy);
}

// One physics step. Returns 'home' | 'away' when a goal is scored, else null.
export function updateBall(ball, dt) {
  const damp = Math.pow(BALL_FRICTION, dt * 60);
  ball.vx *= damp; ball.vy *= damp;
  if (Math.abs(ball.vx) < 4) ball.vx = 0;
  if (Math.abs(ball.vy) < 4) ball.vy = 0;
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  ball.spin += ballSpeed(ball) * dt * 0.02;
  ball.glow = Math.max(0, ball.glow - dt * 0.7);

  // Trail: record the ball's path, brightest at the head.
  ball.trail.push({ x: ball.x, y: ball.y, glow: Math.max(0.35, ball.glow) });
  if (ball.trail.length > TRAIL_LENGTH) ball.trail.shift();

  const inMouth = ball.y > goalMouthTop() && ball.y < goalMouthBottom();
  if (crossedLeftGoal(ball.x, ball.y)) return 'away';
  if (crossedRightGoal(ball.x, ball.y)) return 'home';
  // Walls: bounce everywhere except through the open goal mouths.
  if (ball.x < PITCH.x + BALL_RADIUS && !inMouth) {
    ball.x = PITCH.x + BALL_RADIUS; ball.vx = Math.abs(ball.vx) * 0.82;
  }
  if (ball.x > PITCH.x + PITCH.w - BALL_RADIUS && !inMouth) {
    ball.x = PITCH.x + PITCH.w - BALL_RADIUS; ball.vx = -Math.abs(ball.vx) * 0.82;
  }
  if (ball.y < PITCH.y + BALL_RADIUS) {
    ball.y = PITCH.y + BALL_RADIUS; ball.vy = Math.abs(ball.vy) * 0.82;
  }
  if (ball.y > PITCH.y + PITCH.h - BALL_RADIUS) {
    ball.y = PITCH.y + PITCH.h - BALL_RADIUS; ball.vy = -Math.abs(ball.vy) * 0.82;
  }
  return null;
}

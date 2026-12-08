// ai.js — the other nine players: pressing, support runs, and goalkeepers.
import {
  PLAYER_RADIUS, AI_SPEED, GK_SPEED, FORMATION_HOME, FORMATION_AWAY, PITCH,
  WALK_SPEED, SPRINT_SPEED, SPRINT_DRAIN, SPRINT_REGEN, clamp, dist,
} from './config.js';
import { formationPoint, pitchCentreY } from './pitch.js';

export function createPlayer(team, index, x, y) {
  return {
    team, index, x, y, vx: 0, vy: 0,
    stamina: 100, sprinting: false,
    homeX: x, homeY: y,
    isKeeper: index === 0,
  };
}

export function createTeams() {
  const home = FORMATION_HOME.map((s, i) => {
    const p = formationPoint(s, 1);
    return createPlayer('home', i, p.x, p.y);
  });
  const away = FORMATION_AWAY.map((s, i) => {
    const p = formationPoint(s, -1);
    return createPlayer('away', i, p.x, p.y);
  });
  return { home, away };
}

export function resetTeams(teams, attackingRight) {
  const place = (list, formation, side) => {
    list.forEach((pl, i) => {
      const p = formationPoint(formation[i], side);
      pl.x = p.x; pl.y = p.y; pl.vx = 0; pl.vy = 0; pl.stamina = 100;
      pl.homeX = p.x; pl.homeY = p.y;
    });
  };
  place(teams.home, FORMATION_HOME, attackingRight ? 1 : -1);
  place(teams.away, FORMATION_AWAY, attackingRight ? -1 : 1);
}

function moveToward(pl, tx, ty, speed, dt) {
  const d = dist(pl.x, pl.y, tx, ty);
  if (d < 2) { pl.vx = 0; pl.vy = 0; return; }
  const s = Math.min(speed, d / Math.max(dt, 0.001));
  pl.vx = ((tx - pl.x) / d) * s;
  pl.vy = ((ty - pl.y) / d) * s;
  pl.x += pl.vx * dt;
  pl.y += pl.vy * dt;
}

function clampToPitch(pl) {
  pl.x = clamp(pl.x, PITCH.x + PLAYER_RADIUS, PITCH.x + PITCH.w - PLAYER_RADIUS);
  pl.y = clamp(pl.y, PITCH.y + PLAYER_RADIUS, PITCH.y + PITCH.h - PLAYER_RADIUS);
}

// The player on `team` closest to the ball.
export function nearestToBall(list, ball) {
  let best = list[0];
  let bestD = Infinity;
  for (const pl of list) {
    const d = dist(pl.x, pl.y, ball.x, ball.y);
    if (d < bestD) { bestD = d; best = pl; }
  }
  return best;
}

// Opponent brain: nearest two press the carrier, the rest hold shape,
// and the keeper shadows the ball along the goal line.
export function updateAwayAI(teams, ball, dt) {
  const away = teams.away;
  const pressers = [...away].sort((a, b) =>
    dist(a.x, a.y, ball.x, ball.y) - dist(b.x, b.y, ball.x, ball.y));
  const pressSet = new Set([pressers[0], pressers[1]]);
  for (const pl of away) {
    if (pl.isKeeper) {
      const cy = pitchCentreY();
      const targetY = clamp(ball.y, cy - 78, cy + 78);
      const targetX = pl.homeX + (ball.x > pl.homeX + 500 ? 26 : 0);
      moveToward(pl, targetX, targetY, GK_SPEED, dt);
      continue;
    }
    if (pressSet.has(pl)) {
      moveToward(pl, ball.x, ball.y, AI_SPEED, dt);
    } else {
      // Hold a shifted home spot, drifting toward the ball's half.
      const shift = (ball.x - pl.homeX) * 0.22;
      moveToward(pl, pl.homeX + shift, pl.homeY, AI_SPEED * 0.72, dt);
    }
    clampToPitch(pl);
  }
}

// Teammate brain: everyone but the controlled player drifts to a support
// spot ahead of the ball, ready for a pass.
export function updateHomeSupport(teams, ball, controlled, dt) {
  for (const pl of teams.home) {
    if (pl === controlled) continue;
    if (pl.isKeeper) {
      const cy = pitchCentreY();
      const targetY = clamp(ball.y, cy - 78, cy + 78);
      moveToward(pl, pl.homeX, targetY, GK_SPEED, dt);
      continue;
    }
    const ahead = ball.x + 150;
    const tx = clamp(pl.homeX * 0.55 + ahead * 0.45, pl.homeX - 60, pl.homeX + 320);
    const ty = pl.homeY + (ball.y - pl.homeY) * 0.25;
    moveToward(pl, tx, ty, AI_SPEED * 0.8, dt);
    clampToPitch(pl);
  }
}

// The controlled player runs from input; returns true when they touch the ball.
export function updateControlled(pl, mx, my, sprint, dt) {
  const speed = sprint && pl.stamina > 1 ? SPRINT_SPEED : WALK_SPEED;
  pl.sprinting = sprint && pl.stamina > 1 && (mx !== 0 || my !== 0);
  if (pl.sprinting) pl.stamina = Math.max(0, pl.stamina - SPRINT_DRAIN * dt);
  else pl.stamina = Math.min(100, pl.stamina + SPRINT_REGEN * dt);
  const len = Math.hypot(mx, my);
  if (len > 0) {
    pl.vx = (mx / len) * speed;
    pl.vy = (my / len) * speed;
    pl.x += pl.vx * dt;
    pl.y += pl.vy * dt;
  } else {
    pl.vx = 0; pl.vy = 0;
  }
  clampToPitch(pl);
}

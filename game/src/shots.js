// shots.js — deterministic setups for the four screenshots (?shot=...).
// Each one freezes a different, readable game state: cover, open play,
// a fully charged Glow Shot, and the full-time result.
import { PITCH } from './config.js';
import { pitchCentreY } from './pitch.js';
import { resetBall } from './ball.js';
import { resetTeams } from './ai.js';
import { resetMatch } from './score.js';
import { createBurst } from './glow.js';

function setPlayer(pl, fx, fy) {
  pl.x = PITCH.x + fx * PITCH.w;
  pl.y = PITCH.y + fy * PITCH.h;
  pl.vx = 0; pl.vy = 0;
}

function fakeTrail(ball, fromX, fromY, steps) {
  ball.trail.length = 0;
  for (let i = 0; i < steps; i++) {
    const t = i / steps;
    ball.trail.push({
      x: fromX + (ball.x - fromX) * t,
      y: fromY + (ball.y - fromY) * t + Math.sin(t * 5) * 12,
      glow: 0.5 + t * 0.5,
    });
  }
}

// Cover: mid-play, 1–0, clock 01:23, ball travelling up the middle with a
// long glow trail, charge meter at ~65%, both goals and both teams visible.
export function setupCover(game) {
  const { match, ball, teams, charge } = game;
  resetMatch(match);
  match.home = 1; match.away = 0; match.clock = 83;
  match.phase = 'play'; match.phaseTime = 5;
  resetTeams(teams, true);
  setPlayer(teams.home[1], 0.30, 0.22);
  setPlayer(teams.home[2], 0.32, 0.78);
  setPlayer(teams.home[3], 0.52, 0.36);
  setPlayer(teams.home[4], 0.55, 0.66);
  setPlayer(teams.away[1], 0.62, 0.24);
  setPlayer(teams.away[2], 0.64, 0.76);
  setPlayer(teams.away[3], 0.72, 0.44);
  setPlayer(teams.away[4], 0.74, 0.60);
  resetBall(ball, PITCH.x + 0.58 * PITCH.w, pitchCentreY() - 30);
  ball.vx = 260; ball.vy = -40; ball.glow = 0.9;
  fakeTrail(ball, PITCH.x + 0.38 * PITCH.w, pitchCentreY() + 60, 26);
  game.controlled = teams.home[3];
  setPlayer(game.controlled, 0.52, 0.36);
  charge.active = true; charge.value = 0.65; charge.glowReady = false;
  game.frozen = true;
}

// Open play: 0–0, clock 00:41, Ember pressing our goal, ball near the
// left box with the keeper set and a pass lane open.
export function setupPlay(game) {
  const { match, ball, teams, charge } = game;
  resetMatch(match);
  match.home = 0; match.away = 0; match.clock = 41;
  match.phase = 'play'; match.phaseTime = 40;
  resetTeams(teams, true);
  setPlayer(teams.home[1], 0.22, 0.30);
  setPlayer(teams.home[2], 0.24, 0.72);
  setPlayer(teams.home[3], 0.42, 0.55);
  setPlayer(teams.home[4], 0.38, 0.82);
  setPlayer(teams.away[1], 0.30, 0.42);
  setPlayer(teams.away[2], 0.34, 0.60);
  setPlayer(teams.away[3], 0.48, 0.30);
  setPlayer(teams.away[4], 0.50, 0.74);
  resetBall(ball, PITCH.x + 0.30 * PITCH.w, pitchCentreY() + 90);
  ball.vx = -140; ball.vy = 60; ball.glow = 0.6;
  fakeTrail(ball, PITCH.x + 0.44 * PITCH.w, pitchCentreY() - 40, 20);
  game.controlled = teams.home[1];
  charge.active = false; charge.value = 0;
  game.frozen = true;
}

// Charged: 2–1, clock 00:18, our striker on the edge of the box with the
// POWER meter full — GLOW SHOT READY — ball at his feet, keeper set.
export function setupCharged(game) {
  const { match, ball, teams, charge } = game;
  resetMatch(match);
  match.home = 2; match.away = 1; match.clock = 18;
  match.phase = 'play'; match.phaseTime = 60;
  resetTeams(teams, true);
  setPlayer(teams.home[1], 0.55, 0.20);
  setPlayer(teams.home[2], 0.58, 0.80);
  setPlayer(teams.home[3], 0.80, 0.42);
  setPlayer(teams.home[4], 0.74, 0.68);
  setPlayer(teams.away[1], 0.86, 0.30);
  setPlayer(teams.away[2], 0.88, 0.70);
  setPlayer(teams.away[3], 0.82, 0.55);
  setPlayer(teams.away[4], 0.90, 0.50);
  teams.away[0].x = PITCH.x + PITCH.w - 30;
  teams.away[0].y = pitchCentreY() + 10;
  resetBall(ball, PITCH.x + 0.80 * PITCH.w, pitchCentreY() - 46);
  ball.glow = 1;
  fakeTrail(ball, PITCH.x + 0.66 * PITCH.w, pitchCentreY() + 80, 24);
  game.controlled = teams.home[3];
  charge.active = true; charge.value = 1; charge.glowReady = true;
  game.frozen = true;
}

// Full time: 3–1, result panel up, stars and a fresh star burst behind it.
export function setupFulltime(game) {
  const { match, ball, teams, charge } = game;
  resetMatch(match);
  match.home = 3; match.away = 1; match.clock = 0;
  match.phase = 'fulltime'; match.phaseTime = 2;
  match.winner = 'home';
  resetTeams(teams, true);
  resetBall(ball, PITCH.x + PITCH.w / 2, pitchCentreY());
  ball.glow = 0.7;
  game.bursts.push(createBurst(PITCH.x + 0.2 * PITCH.w, pitchCentreY() - 120, '#ffe95e'));
  game.bursts.push(createBurst(PITCH.x + 0.8 * PITCH.w, pitchCentreY() + 120, '#19e3ff'));
  game.controlled = teams.home[3];
  charge.active = false; charge.value = 0;
  game.frozen = true;
}

export const SHOT_SETUPS = {
  cover: setupCover,
  play: setupPlay,
  charged: setupCharged,
  fulltime: setupFulltime,
};

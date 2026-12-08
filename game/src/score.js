// score.js — score, match clock, phases, and the full-time result.
import { MATCH_SECONDS } from './config.js';

export function createMatch() {
  return {
    home: 0,
    away: 0,
    clock: MATCH_SECONDS, // counts down
    phase: 'kickoff', // kickoff | play | goal | fulltime
    phaseTime: 0,
    lastGoal: null, // 'home' | 'away'
    lastGoalGlow: false,
    winner: null, // 'home' | 'away' | 'draw'
  };
}

export function resetMatch(match) {
  match.home = 0;
  match.away = 0;
  match.clock = MATCH_SECONDS;
  match.phase = 'kickoff';
  match.phaseTime = 0;
  match.lastGoal = null;
  match.lastGoalGlow = false;
  match.winner = null;
}

export function clockText(match) {
  const s = Math.max(0, Math.ceil(match.clock));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

export function scoreText(match) {
  return `${match.home} — ${match.away}`;
}

export function awardGoal(match, team, isGlow) {
  if (team === 'home') match.home += 1;
  else match.away += 1;
  match.lastGoal = team;
  match.lastGoalGlow = isGlow;
  match.phase = 'goal';
  match.phaseTime = 0;
}

export function resultText(match) {
  if (match.home > match.away) return { title: 'NEON WIN!', sub: 'The night belongs to Neon.', winner: 'home' };
  if (match.away > match.home) return { title: 'EMBER WIN', sub: 'Ember steal it under the lights.', winner: 'away' };
  return { title: 'DRAW', sub: 'Nothing between them after two minutes.', winner: 'draw' };
}

// Advance the clock. Returns 'fulltime' once, when the clock hits zero.
export function updateMatch(match, dt) {
  match.phaseTime += dt;
  if (match.phase === 'play') {
    match.clock -= dt;
    if (match.clock <= 0) {
      match.clock = 0;
      match.phase = 'fulltime';
      match.phaseTime = 0;
      match.winner = match.home === match.away ? 'draw' : match.home > match.away ? 'home' : 'away';
      return 'fulltime';
    }
  }
  return null;
}

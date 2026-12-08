// config.js — every tunable number for Neon Night League, in one place.
export const VIEW_W = 1280;
export const VIEW_H = 800;

// The pitch lives between the two crowd stands.
export const PITCH = { x: 44, y: 78, w: 1192, h: 636 };
export const GOAL_MOUTH = 190; // height of the goal mouth, centred on the pitch
export const GOAL_DEPTH = 26; // how deep the net box reads on screen

export const MATCH_SECONDS = 120; // two-minute match
export const TEAM_HOME = { name: 'NEON', short: 'NEO', colour: '#19e3ff', dark: '#0a7ea6', kit: '#19e3ff' };
export const TEAM_AWAY = { name: 'EMBER', short: 'EMB', colour: '#ff9a1f', dark: '#a34d00', kit: '#ff9a1f' };

export const PLAYER_RADIUS = 17;
export const BALL_RADIUS = 10;
export const WALK_SPEED = 235;
export const SPRINT_SPEED = 330;
export const SPRINT_DRAIN = 34; // stamina per second while sprinting
export const SPRINT_REGEN = 20; // stamina per second while not sprinting
export const AI_SPEED = 218;
export const GK_SPEED = 250;

export const BALL_FRICTION = 0.92; // per second, exponential damping
export const PASS_SPEED = 520;
export const SHOT_SPEED_MIN = 430;
export const SHOT_SPEED_MAX = 980;
export const GLOW_SHOT_SPEED = 1150;
export const CHARGE_SECONDS = 1.15; // hold this long for a full Glow Shot
export const GLOW_THRESHOLD = 0.92; // charge fraction that makes a shot glow
export const TRAIL_LENGTH = 26; // glowing trail points behind the ball

export const KICKOFF_PAUSE = 1.6; // seconds the GOAL banner holds the game
export const GOAL_CELEBRATION = 2.2;

export const FORMATION_HOME = [
  { x: 0.06, y: 0.50 }, // goalkeeper
  { x: 0.26, y: 0.20 },
  { x: 0.26, y: 0.80 },
  { x: 0.44, y: 0.38 },
  { x: 0.44, y: 0.62 },
];
export const FORMATION_AWAY = [
  { x: 0.94, y: 0.50 },
  { x: 0.74, y: 0.20 },
  { x: 0.74, y: 0.80 },
  { x: 0.56, y: 0.38 },
  { x: 0.56, y: 0.62 },
];

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}
export function lerp(a, b, t) {
  return a + (b - a) * t;
}
export function dist(ax, ay, bx, by) {
  return Math.hypot(bx - ax, by - ay);
}
// Tiny deterministic RNG (mulberry32) so screenshot setups are repeatable.
export function makeRng(seed) {
  let s = seed >>> 0;
  return function rng() {
    s |= 0; s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

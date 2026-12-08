// main.js — the game loop: wiring input, physics, AI, scoring and rendering.
import { VIEW_W, VIEW_H, PITCH, GOAL_DEPTH, GOAL_CELEBRATION, KICKOFF_PAUSE, dist, clamp } from './config.js';
import { pitchCentreY } from './pitch.js';
import { createBall, resetBall, updateBall, passBall, shootBall, ballSpeed } from './ball.js';
import { createCharge, startCharge, updateCharge, releaseCharge, cancelCharge } from './charge.js';
import { createTeams, resetTeams, nearestToBall, updateAwayAI, updateHomeSupport, updateControlled } from './ai.js';
import { createMatch, resetMatch, updateMatch, awardGoal } from './score.js';
import { createInput } from './input.js';
import { createCrowd, exciteCrowd, updateCrowd } from './crowd.js';
import { createBurst, updateBurst } from './glow.js';
import { renderGame } from './render.js';
import { SHOT_SETUPS } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const ctx = canvas.getContext('2d');

const game = {
  match: createMatch(),
  teams: createTeams(),
  ball: createBall(PITCH.x + PITCH.w / 2, pitchCentreY()),
  charge: createCharge(),
  crowd: createCrowd(),
  bursts: [],
  controlled: null,
  time: 0,
  frozen: false, // screenshot setups freeze play but keep the crowd alive
  glowShotArmed: false,
};
game.controlled = game.teams.home[3];

const input = createInput(canvas);
const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
if (shotName && SHOT_SETUPS[shotName]) {
  SHOT_SETUPS[shotName](game);
}

function startMatch() {
  resetMatch(game.match);
  resetTeams(game.teams, true);
  resetBall(game.ball, PITCH.x + PITCH.w / 2, pitchCentreY());
  game.charge = createCharge();
  game.bursts.length = 0;
  game.controlled = game.teams.home[3];
  game.match.phase = 'kickoff';
  game.match.phaseTime = 0;
}

function kickoffReset(scoringTeam) {
  // After a goal, teams reset and the conceding side kicks off.
  resetTeams(game.teams, scoringTeam === 'home');
  resetBall(game.ball, PITCH.x + PITCH.w / 2, pitchCentreY());
  game.controlled = nearestToBall(game.teams.home, game.ball);
  game.match.phase = 'kickoff';
  game.match.phaseTime = 0;
}

// The ball rides at the feet of the nearest player when it is slow enough
// to control; a fast ball just deflects off bodies.
function handleTouches(dt) {
  const ball = game.ball;
  const all = [...game.teams.home, ...game.teams.away];
  let carrier = null;
  let bestD = 44;
  for (const pl of all) {
    const d = dist(pl.x, pl.y, ball.x, ball.y);
    if (d < bestD) { bestD = d; carrier = pl; }
  }
  if (!carrier) return;
  if (ballSpeed(ball) < 520) {
    ball.vx = carrier.vx * 1.05;
    ball.vy = carrier.vy * 1.05;
    ball.lastTouch = carrier.team;
    // Keep the ball just ahead of the carrier's run.
    const d = dist(carrier.x, carrier.y, ball.x, ball.y);
    if (d > 30) {
      const k = 30 / d;
      ball.x = carrier.x + (ball.x - carrier.x) * k;
      ball.y = carrier.y + (ball.y - carrier.y) * k;
    }
    // Keepers clear danger upfield instead of dribbling.
    if (carrier.isKeeper) {
      const dir = carrier.team === 'home' ? 1 : -1;
      ball.vx = dir * 520;
      ball.vy = (pitchCentreY() - ball.y) * 0.8;
      ball.lastTouch = carrier.team;
    }
  } else {
    // Fast ball: a body blocks it, losing half its pace.
    ball.vx *= 0.55;
    ball.vy *= 0.55;
    ball.lastTouch = carrier.team;
  }
}

function bestPassTarget() {
  const from = game.controlled;
  const mates = game.teams.home.filter((p) => p !== from);
  // Click: pass to the teammate nearest the click. Key: nearest ahead.
  if (input.mouseClicked) {
    let best = mates[0];
    let bestD = Infinity;
    for (const m of mates) {
      const d = dist(m.x, m.y, input.mouseX, input.mouseY);
      if (d < bestD) { bestD = d; best = m; }
    }
    return best;
  }
  let best = mates[0];
  let bestScore = -Infinity;
  for (const m of mates) {
    const ahead = (m.x - from.x) / PITCH.w;
    const near = 1 - dist(m.x, m.y, from.x, from.y) / PITCH.w;
    const score = ahead * 2 + near;
    if (score > bestScore) { bestScore = score; best = m; }
  }
  return best;
}

function controlledHasBall() {
  return dist(game.controlled.x, game.controlled.y, game.ball.x, game.ball.y) < 64;
}

function tryPass() {
  if (!controlledHasBall()) return;
  const target = bestPassTarget();
  if (!target) return;
  passBall(game.ball, target.x, target.y, 'home');
}

function tryShoot() {
  const power = releaseCharge(game.charge);
  if (power < 0.08) return; // a tap is not a shot
  if (!controlledHasBall()) return;
  const aimY = pitchCentreY() + input.moveY * 70;
  const isGlow = shootBall(game.ball, PITCH.x + PITCH.w + GOAL_DEPTH + 10, aimY, power, 'home');
  game.glowShotArmed = isGlow;
  if (isGlow) game.ball.glow = 1;
}

function onGoal(team) {
  const isGlow = team === 'home' && game.glowShotArmed;
  game.glowShotArmed = false;
  awardGoal(game.match, team, isGlow);
  const gx = team === 'home' ? PITCH.x + PITCH.w : PITCH.x;
  game.bursts.push(createBurst(gx, pitchCentreY(), team === 'home' ? '#19e3ff' : '#ff9a1f'));
  exciteCrowd(game.crowd, 1);
}

function step(dt) {
  game.time += dt;
  updateCrowd(game.crowd, dt);
  game.bursts = game.bursts.filter((b) => updateBurst(b, dt));
  if (game.frozen) return;

  const match = game.match;
  const finished = updateMatch(match, dt);
  if (finished === 'fulltime') {
    exciteCrowd(game.crowd, match.winner === 'home' ? 0.8 : 0.3);
    cancelCharge(game.charge);
  }

  if (match.phase === 'goal' && match.phaseTime > GOAL_CELEBRATION) {
    kickoffReset(match.lastGoal);
  } else if (match.phase === 'kickoff' && match.phaseTime > KICKOFF_PAUSE) {
    match.phase = 'play';
    match.phaseTime = 0;
  }

  if (match.phase === 'play') {
    // Auto-switch control to the home player nearest the ball, unless the
    // player is mid-charge (a shot must not change feet).
    if (!game.charge.active) {
      game.controlled = nearestToBall(game.teams.home, game.ball);
    }
    updateControlled(game.controlled, input.moveX, input.moveY, input.sprint, dt);
    updateHomeSupport(game.teams, game.ball, game.controlled, dt);
    updateAwayAI(game.teams, game.ball, dt);
    handleTouches(dt);

    // Pass: X key or a mouse click on the pitch.
    if (input.passPressed || input.mouseClicked) {
      input.passPressed = false;
      input.mouseClicked = false;
      tryPass();
    }
    // Shoot: hold Space to charge, release to fire.
    if (input.shootPressed) {
      input.shootPressed = false;
      startCharge(game.charge);
    }
    if (game.charge.active) {
      updateCharge(game.charge, dt, input.shootHeld);
      if (!input.shootHeld) tryShoot();
    }

    const scorer = updateBall(game.ball, dt);
    if (scorer) onGoal(scorer);
  } else {
    // Outside play, presses go stale: drop them so they cannot fire later.
    input.passPressed = false;
    input.mouseClicked = false;
    input.shootPressed = false;
  }

  // Restart any time with R.
  if (input.keys.has('KeyR')) {
    input.keys.delete('KeyR');
    startMatch();
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  step(dt);
  game.match.controlledStamina = game.controlled ? game.controlled.stamina : 100;
  renderGame(ctx, game);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// ---- Headless play-test hooks (also handy while tuning) ----
window.NeonLeague = {
  game,
  state() {
    const m = game.match;
    return {
      phase: m.phase,
      home: m.home,
      away: m.away,
      clock: Math.round(m.clock * 10) / 10,
      winner: m.winner,
      ballX: Math.round(game.ball.x),
      ballY: Math.round(game.ball.y),
      ballSpeed: Math.round(ballSpeed(game.ball)),
      controlled: game.controlled ? game.controlled.index : -1,
      charge: Math.round(game.charge.value * 100) / 100,
      glowReady: game.charge.glowReady,
      bursts: game.bursts.length,
    };
  },
  forceGoal(team, glow) {
    game.glowShotArmed = !!glow;
    onGoal(team);
    return this.state();
  },
  setClock(seconds) {
    game.match.clock = seconds;
    return this.state();
  },
  startMatch,
  version: 'v4b-neon-night-league',
};
window.__gameReady = true;

// render.js — everything drawn: stadium, pitch, players, HUD, banners.
import {
  VIEW_W, VIEW_H, PITCH, GOAL_MOUTH, GOAL_DEPTH, PLAYER_RADIUS,
  TEAM_HOME, TEAM_AWAY,
} from './config.js';
import { goalMouthTop, goalMouthBottom, leftGoalBox, rightGoalBox, pitchCentreY } from './pitch.js';
import { drawBallTrail, drawGlowingBall, drawBurst, drawStar } from './glow.js';
import { drawCrowd } from './crowd.js';
import { clockText, scoreText, resultText } from './score.js';
import { chargeLabel } from './charge.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawStadium(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#070b1e');
  g.addColorStop(0.35, '#0b1230');
  g.addColorStop(1, '#05070f');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Floodlight beams from the four corners.
  ctx.save();
  ctx.globalAlpha = 0.10;
  ctx.fillStyle = '#cfe9ff';
  for (const [x, y, flip] of [[70, 6, 1], [VIEW_W - 70, 6, -1], [70, VIEW_H - 6, 1], [VIEW_W - 70, VIEW_H - 6, -1]]) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + flip * 190, VIEW_H / 2);
    ctx.lineTo(x + flip * 60, VIEW_H / 2);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  // Light towers.
  ctx.save();
  ctx.fillStyle = '#ffe95e';
  for (const [x, y] of [[70, 10], [VIEW_W - 70, 10]]) {
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,233,94,0.35)';
    ctx.beginPath();
    ctx.arc(x, y, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe95e';
  }
  ctx.restore();
}

function drawPitch(ctx, time) {
  // Mowing stripes.
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#0f7a37' : '#0d6b30';
    ctx.fillRect(PITCH.x + (i * PITCH.w) / 12, PITCH.y, PITCH.w / 12 + 1, PITCH.h);
  }
  // Neon boundary.
  ctx.save();
  ctx.strokeStyle = '#bffcff';
  ctx.lineWidth = 3;
  ctx.shadowColor = '#19e3ff';
  ctx.shadowBlur = 12;
  ctx.strokeRect(PITCH.x, PITCH.y, PITCH.w, PITCH.h);
  ctx.restore();
  // Centre line, circle, spot.
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(PITCH.x + PITCH.w / 2, PITCH.y);
  ctx.lineTo(PITCH.x + PITCH.w / 2, PITCH.y + PITCH.h);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(PITCH.x + PITCH.w / 2, pitchCentreY(), 78, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(PITCH.x + PITCH.w / 2, pitchCentreY(), 4, 0, Math.PI * 2);
  ctx.fill();
  // Penalty boxes.
  ctx.strokeRect(PITCH.x, pitchCentreY() - 150, 150, 300);
  ctx.strokeRect(PITCH.x + PITCH.w - 150, pitchCentreY() - 150, 150, 300);
  ctx.strokeRect(PITCH.x, pitchCentreY() - 84, 62, 168);
  ctx.strokeRect(PITCH.x + PITCH.w - 62, pitchCentreY() - 84, 62, 168);
  ctx.restore();
}

function drawGoal(ctx, box, colour) {
  ctx.save();
  ctx.fillStyle = 'rgba(10,16,32,0.9)';
  ctx.fillRect(box.x, box.y, box.w, box.h);
  ctx.strokeStyle = colour;
  ctx.lineWidth = 4;
  ctx.shadowColor = colour;
  ctx.shadowBlur = 10;
  ctx.strokeRect(box.x, box.y, box.w, box.h);
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 1;
  for (let yy = box.y + 14; yy < box.y + box.h; yy += 14) {
    ctx.beginPath(); ctx.moveTo(box.x, yy); ctx.lineTo(box.x + box.w, yy); ctx.stroke();
  }
  for (let xx = box.x + 8; xx < box.x + box.w; xx += 9) {
    ctx.beginPath(); ctx.moveTo(xx, box.y); ctx.lineTo(xx, box.y + box.h); ctx.stroke();
  }
  ctx.restore();
}

function drawPlayer(ctx, pl, controlled, time) {
  const team = pl.team === 'home' ? TEAM_HOME : TEAM_AWAY;
  const bob = Math.sin(time * 6 + pl.index * 2) * 1.2;
  ctx.save();
  if (controlled) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.shadowColor = '#ffffff';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(pl.x, pl.y + bob, PLAYER_RADIUS + 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
    // Direction arrow above the controlled player.
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(pl.x, pl.y - PLAYER_RADIUS - 22);
    ctx.lineTo(pl.x - 7, pl.y - PLAYER_RADIUS - 10);
    ctx.lineTo(pl.x + 7, pl.y - PLAYER_RADIUS - 10);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(pl.x, pl.y + PLAYER_RADIUS + 3, PLAYER_RADIUS * 0.9, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = team.colour;
  ctx.strokeStyle = '#06121a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(pl.x, pl.y + bob, PLAYER_RADIUS, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Shirt stripe + number.
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.fillRect(pl.x - PLAYER_RADIUS + 4, pl.y + bob - 3, PLAYER_RADIUS * 2 - 8, 4);
  ctx.fillStyle = '#06121a';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(pl.index + 1), pl.x, pl.y + bob - 8);
  // Stamina ring when low or sprinting.
  if (pl.sprinting || pl.stamina < 45) {
    ctx.strokeStyle = pl.stamina < 30 ? '#ff5e7a' : '#ffe95e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(pl.x, pl.y + bob, PLAYER_RADIUS + 3, -Math.PI / 2, -Math.PI / 2 + (pl.stamina / 100) * Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawScoreboard(ctx, match) {
  const w = 420;
  const x = (VIEW_W - w) / 2;
  const y = 6;
  ctx.save();
  ctx.fillStyle = 'rgba(4,8,20,0.88)';
  roundRect(ctx, x, y, w, 58, 12);
  ctx.fill();
  ctx.strokeStyle = '#19e3ff';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = TEAM_HOME.colour;
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText('NEON', x + 66, y + 24);
  ctx.fillStyle = TEAM_AWAY.colour;
  ctx.fillText('EMBER', x + w - 66, y + 24);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 32px system-ui, sans-serif';
  ctx.fillText(scoreText(match), x + w / 2, y + 24);
  ctx.fillStyle = '#ffe95e';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText(`⏱ ${clockText(match)}   •   NEON NIGHT LEAGUE`, x + w / 2, y + 48);
  ctx.restore();
}

function drawPowerMeter(ctx, charge, time) {
  const w = 460;
  const h = 30;
  const x = (VIEW_W - w) / 2;
  const y = PITCH.y + PITCH.h - 44;
  ctx.save();
  ctx.fillStyle = 'rgba(4,8,20,0.85)';
  roundRect(ctx, x - 8, y - 24, w + 16, h + 34, 10);
  ctx.fill();
  ctx.strokeStyle = charge.glowReady ? '#ffe95e' : 'rgba(25,227,255,0.6)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Fill.
  const fillW = w * charge.value;
  if (fillW > 2) {
    const grad = ctx.createLinearGradient(x, 0, x + w, 0);
    grad.addColorStop(0, '#19e3ff');
    grad.addColorStop(0.7, '#7dffb0');
    grad.addColorStop(1, '#ffe95e');
    ctx.fillStyle = grad;
    if (charge.glowReady) {
      ctx.shadowColor = '#ffe95e';
      ctx.shadowBlur = 16 + Math.sin(time * 10) * 6;
    }
    roundRect(ctx, x, y, fillW, h, 6);
    ctx.fill();
    ctx.shadowBlur = 0;
  }
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('⚡ POWER', x, y - 13);
  ctx.textAlign = 'right';
  ctx.fillStyle = charge.glowReady ? '#ffe95e' : '#cfe9ff';
  ctx.font = `bold ${charge.glowReady ? 17 : 14}px system-ui, sans-serif`;
  ctx.fillText(chargeLabel(charge), x + w, y - 13);
  ctx.restore();
}

function drawHints(ctx, match) {
  ctx.save();
  ctx.fillStyle = 'rgba(207,233,255,0.9)';
  ctx.font = '15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const stamina = match.controlledStamina ?? 100;
  ctx.fillText(
    'WASD / arrows move   •   SHIFT sprint   •   X or click pass   •   HOLD SPACE charge shot, release to shoot   •   R restart',
    VIEW_W / 2, VIEW_H - 62,
  );
  // Stamina bar, bottom-left, above the crowd rows.
  ctx.textAlign = 'left';
  ctx.fillStyle = '#cfe9ff';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('STAMINA', 24, VIEW_H - 68);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  roundRect(ctx, 24, VIEW_H - 60, 130, 10, 5);
  ctx.fill();
  ctx.fillStyle = stamina < 30 ? '#ff5e7a' : '#7dffb0';
  roundRect(ctx, 24, VIEW_H - 60, 130 * (stamina / 100), 10, 5);
  ctx.fill();
  ctx.restore();
}

function drawBanner(ctx, title, sub, colour) {
  const w = 640;
  const x = (VIEW_W - w) / 2;
  const y = 250;
  ctx.save();
  ctx.fillStyle = 'rgba(4,8,20,0.9)';
  roundRect(ctx, x, y, w, 120, 16);
  ctx.fill();
  ctx.strokeStyle = colour;
  ctx.lineWidth = 3;
  ctx.shadowColor = colour;
  ctx.shadowBlur = 18;
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = colour;
  ctx.font = 'bold 52px system-ui, sans-serif';
  ctx.fillText(title, VIEW_W / 2, y + 48);
  ctx.fillStyle = '#ffffff';
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText(sub, VIEW_W / 2, y + 90);
  ctx.restore();
}

function drawFulltime(ctx, match) {
  const r = resultText(match);
  const w = 680;
  const h = 300;
  const x = (VIEW_W - w) / 2;
  const y = 200;
  ctx.save();
  ctx.fillStyle = 'rgba(4,8,20,0.94)';
  roundRect(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = r.winner === 'home' ? '#19e3ff' : r.winner === 'away' ? '#ff9a1f' : '#ffe95e';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe95e';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText('⏱ FULL TIME — NEON NIGHT LEAGUE', VIEW_W / 2, y + 38);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.fillText(r.title, VIEW_W / 2, y + 108);
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.fillStyle = TEAM_HOME.colour;
  ctx.fillText(`NEON ${match.home}`, VIEW_W / 2 - 150, y + 178);
  ctx.fillStyle = '#ffffff';
  ctx.fillText('—', VIEW_W / 2, y + 178);
  ctx.fillStyle = TEAM_AWAY.colour;
  ctx.fillText(`${match.away} EMBER`, VIEW_W / 2 + 150, y + 178);
  ctx.fillStyle = '#cfe9ff';
  ctx.font = '19px system-ui, sans-serif';
  ctx.fillText(r.sub, VIEW_W / 2, y + 228);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText('Press R to play again', VIEW_W / 2, y + 264);
  // Stars for a home win.
  if (r.winner === 'home') {
    drawStar(ctx, x + 60, y + 60, 16, '#ffe95e', 0.95);
    drawStar(ctx, x + w - 60, y + 60, 16, '#ffe95e', 0.95);
    drawStar(ctx, x + 40, y + h - 50, 12, '#ffe95e', 0.9);
    drawStar(ctx, x + w - 40, y + h - 50, 12, '#ffe95e', 0.9);
  }
  ctx.restore();
}

export function renderGame(ctx, game) {
  const { match, ball, teams, charge, crowd, bursts, time, controlled } = game;
  drawStadium(ctx);
  drawCrowd(ctx, crowd);
  drawPitch(ctx, time);
  drawGoal(ctx, leftGoalBox(), TEAM_AWAY.colour);
  drawGoal(ctx, rightGoalBox(), TEAM_HOME.colour);
  // Goal labels, readable at small size, tucked just inside the pitch.
  ctx.save();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('EMBER GOAL', PITCH.x + 64, goalMouthTop() - 10);
  ctx.fillText('NEON GOAL', PITCH.x + PITCH.w - 64, goalMouthTop() - 10);
  ctx.restore();

  drawBallTrail(ctx, ball.trail);
  for (const pl of [...teams.away, ...teams.home]) {
    drawPlayer(ctx, pl, pl === controlled, time);
  }
  drawGlowingBall(ctx, ball.x, ball.y, Math.max(0.4, ball.glow), charge.glowReady);
  for (const b of bursts) drawBurst(ctx, b);

  drawScoreboard(ctx, match);
  if (match.phase !== 'fulltime') drawPowerMeter(ctx, charge, time);
  drawHints(ctx, match);

  if (match.phase === 'goal') {
    const team = match.lastGoal === 'home' ? TEAM_HOME : TEAM_AWAY;
    const title = match.lastGoalGlow ? '★ GLOW GOAL! ★' : 'GOAL!';
    drawBanner(ctx, title, `${team.name} score — ${scoreText(match)}`, team.colour);
  } else if (match.phase === 'kickoff' && match.clock > 118) {
    drawBanner(ctx, 'KICK OFF!', 'Neon attacks the right goal — win the ball, charge the shot', '#19e3ff');
  } else if (match.phase === 'fulltime') {
    drawFulltime(ctx, match);
  }
}

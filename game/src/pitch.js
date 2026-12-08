// pitch.js — pitch geometry: lines, boxes, goals, and where a point sits.
import { PITCH, GOAL_MOUTH, GOAL_DEPTH } from './config.js';

export function pitchCentreY() {
  return PITCH.y + PITCH.h / 2;
}

export function goalMouthTop() {
  return pitchCentreY() - GOAL_MOUTH / 2;
}

export function goalMouthBottom() {
  return pitchCentreY() + GOAL_MOUTH / 2;
}

// True when the point is inside the left goal mouth's scoring strip.
export function crossedLeftGoal(x, y) {
  return x < PITCH.x - 2 && y > goalMouthTop() && y < goalMouthBottom();
}

// True when the point is inside the right goal mouth's scoring strip.
export function crossedRightGoal(x, y) {
  return x > PITCH.x + PITCH.w + 2 && y > goalMouthTop() && y < goalMouthBottom();
}

// Keep a point inside the pitch (the ball bounces off the walls, goals excepted).
export function insidePitch(x, y, r) {
  return {
    x: Math.max(PITCH.x + r, Math.min(PITCH.x + PITCH.w - r, x)),
    y: Math.max(PITCH.y + r, Math.min(PITCH.y + PITCH.h - r, y)),
  };
}

export function leftGoalBox() {
  return { x: PITCH.x - GOAL_DEPTH, y: goalMouthTop(), w: GOAL_DEPTH, h: GOAL_MOUTH };
}

export function rightGoalBox() {
  return { x: PITCH.x + PITCH.w, y: goalMouthTop(), w: GOAL_DEPTH, h: GOAL_MOUTH };
}

// Convert a formation slot (0..1 fractions) to pitch coordinates for a side.
// side: +1 attacks right (home), -1 attacks left (away).
export function formationPoint(slot, side) {
  const fx = side === 1 ? slot.x : 1 - slot.x;
  return { x: PITCH.x + fx * PITCH.w, y: PITCH.y + slot.y * PITCH.h };
}

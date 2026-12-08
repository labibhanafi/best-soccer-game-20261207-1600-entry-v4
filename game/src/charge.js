// charge.js — the shot-charge meter: hold to charge, release to shoot.
import { CHARGE_SECONDS, GLOW_THRESHOLD } from './config.js';

export function createCharge() {
  return { active: false, value: 0, glowReady: false, justReleased: false, releaseValue: 0 };
}

// Begin charging. Called once when the shot button goes down.
export function startCharge(charge) {
  charge.active = true;
  charge.value = 0;
  charge.glowReady = false;
  charge.justReleased = false;
}

// Hold the charge up while the button stays down. dt in seconds.
export function updateCharge(charge, dt, holding) {
  if (!charge.active) return;
  if (holding) {
    charge.value = Math.min(1, charge.value + dt / CHARGE_SECONDS);
    charge.glowReady = charge.value >= GLOW_THRESHOLD;
  }
}

// Release the shot. Returns the charge 0..1 the shot fires with.
export function releaseCharge(charge) {
  if (!charge.active) return 0;
  charge.active = false;
  charge.justReleased = true;
  charge.releaseValue = charge.value;
  const fired = charge.value;
  charge.value = 0;
  charge.glowReady = false;
  return fired;
}

export function cancelCharge(charge) {
  charge.active = false;
  charge.value = 0;
  charge.glowReady = false;
}

export function chargeLabel(charge) {
  if (!charge.active && !charge.glowReady) return 'HOLD SPACE — CHARGE SHOT';
  if (charge.glowReady) return '★ GLOW SHOT READY ★';
  if (charge.value > 0.55) return 'POWER RISING…';
  if (charge.value > 0.2) return 'CHARGING…';
  return 'HOLD SPACE — CHARGE SHOT';
}

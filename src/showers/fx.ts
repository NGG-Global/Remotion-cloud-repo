import { clamp, hash, noise } from "../gacy/engine/time";

/**
 * Light behaviour, as pure functions of time. Every flicker in the film
 * comes from here, so the same bulb flickers the same way on every render.
 *
 * Photosensitivity: no light goes fully dark-to-bright more than about
 * three times a second, and the deepest dips stop short of black.
 */

/** Candle: a slow breathing waver with a quick shiver on top, ~0.9–1.08. */
export const candle = (t: number, seed = 0): number =>
  1 + noise(t * 5.3, seed) * 0.045 + noise(t * 13.7, seed + 4) * 0.025 + noise(t * 0.7, seed + 9) * 0.03;

/**
 * A bad bulb: mostly steady, with dropouts. `rate` is roughly how many
 * dropouts per second (keep ≤ 3). Returns brightness 0.25–1.
 */
export const badBulb = (t: number, seed = 0, rate = 0.8): number => {
  const slot = Math.floor(t * rate * 2);
  const local = t * rate * 2 - slot;
  const on = hash(slot * 13.1 + seed * 7.7) > 0.5;
  if (!on) {
    return 0.96 + noise(t * 30, seed) * 0.04;
  }
  // a dropout lasts part of the slot, with a soft edge so it is not a hard strobe
  const len = 0.25 + hash(slot + seed) * 0.35;
  const start = hash(slot * 3.3 + seed) * (1 - len);
  const inside = local > start && local < start + len;
  if (!inside) {
    return 0.96 + noise(t * 30, seed) * 0.04;
  }
  const depth = 0.25 + hash(slot * 5.1 + seed) * 0.4;
  const edge = Math.min(local - start, start + len - local) / 0.05;
  return 1 - (1 - depth) * clamp(edge);
};

/** Fluorescent tube hum: barely there. */
export const tube = (t: number, seed = 0): number => 0.97 + noise(t * 40, seed) * 0.03;

/** 0→1→0 spike at `at`, `rise` and `fall` in seconds. For flashes. */
export const spike = (t: number, at: number, rise = 0.04, fall = 0.5): number => {
  if (t < at - rise || t > at + fall) {
    return 0;
  }
  if (t < at) {
    return (t - (at - rise)) / rise;
  }
  return 1 - (t - at) / fall;
};

/** Camera shake offset (world units) after an impact at `at`. */
export const shake = (t: number, at: number, amp = 30, dur = 0.6, seed = 0): { x: number; y: number } => {
  const u = (t - at) / dur;
  if (u < 0 || u > 1) {
    return { x: 0, y: 0 };
  }
  const k = (1 - u) * (1 - u) * amp;
  return { x: noise(t * 38, seed) * k, y: noise(t * 41, seed + 5) * k };
};

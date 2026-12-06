/**
 * Frame-derived motion helpers. Every scene is driven by `t`, the time in
 * seconds since the start of the track, so a cue is written as the second it
 * is sung on and nothing depends on wall-clock time.
 */

export const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

/** 0 before `a`, 1 after `b`, linear between. */
export const ramp = (t: number, a: number, b: number): number =>
  clamp01((t - a) / (b - a));

export const lerp = (a: number, b: number, p: number): number =>
  a + (b - a) * p;

export const outCubic = (p: number): number => 1 - Math.pow(1 - p, 3);
export const inCubic = (p: number): number => p * p * p;
export const inOut = (p: number): number =>
  p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;

/** Overshoots past 1 and settles: the "pop". */
export const outBack = (p: number, s = 1.9): number => {
  const q = p - 1;
  return 1 + (s + 1) * q * q * q + s * q * q;
};

/** 0 -> 1 with overshoot, starting at `at`. */
export const pop = (t: number, at: number, dur = 0.22, s = 1.9): number =>
  t < at ? 0 : outBack(ramp(t, at, at + dur), s);

/** 0 -> 1 eased, starting at `at`. */
export const rise = (t: number, at: number, dur = 0.2): number =>
  outCubic(ramp(t, at, at + dur));

/**
 * Scale for a letterpress hit: arrives oversized, lands hard, rings a little.
 * Returns 0 before the cue so the element can be hidden with it.
 */
export const slam = (t: number, at: number, from = 1.7, dur = 0.12): number => {
  if (t < at) return 0;
  const p = ramp(t, at, at + dur);
  const land = lerp(from, 1, inCubic(p));
  const ring =
    p >= 1
      ? 0.045 * Math.exp(-(t - at - dur) * 14) * Math.cos((t - at - dur) * 42)
      : 0;
  return land - ring;
};

/** Decaying kick after `at`, for shakes and pulses. 1 at the cue, ~0 after `dur`. */
export const kick = (t: number, at: number, dur = 0.3): number =>
  t < at ? 0 : Math.exp((-(t - at) / dur) * 4);

/** Deterministic pseudo-random in [0, 1) from an integer seed. */
export const rand = (seed: number): number => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Smooth wobble in [-1, 1], different per seed. */
export const wobble = (t: number, speed: number, seed = 0): number =>
  Math.sin(t * speed + seed * 1.7) * 0.6 +
  Math.sin(t * speed * 1.93 + seed * 4.1) * 0.4;

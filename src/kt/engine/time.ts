import { Easing, interpolate } from "remotion";

/**
 * Timing helpers. Scenes work in absolute narration seconds (`now`), so a
 * cue copied from the transcript (`ramp(now, 596.2, 597.0)`) lines up with
 * the word without any arithmetic.
 */

export const EASE = {
  inOut: Easing.bezier(0.45, 0, 0.55, 1),
  out: Easing.bezier(0.16, 1, 0.3, 1),
  in: Easing.bezier(0.55, 0, 0.8, 0.2),
  linear: Easing.linear,
} as const;

export const clamp = (v: number, a = 0, b = 1): number => Math.min(b, Math.max(a, v));

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

/** 0 → 1 across [t0, t1], eased and clamped. */
export const ramp = (
  t: number,
  t0: number,
  t1: number,
  easing: (x: number) => number = EASE.inOut,
): number => {
  if (t1 <= t0) {
    return t >= t1 ? 1 : 0;
  }
  return interpolate(t, [t0, t1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });
};

/** Arrival with a small overshoot, like a spring, without the cost of one. */
export const pop = (t: number, at: number, dur = 0.55): number => {
  const x = clamp((t - at) / dur);
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  // Damped cosine: overshoots ~8% then settles.
  return 1 - Math.exp(-6 * x) * Math.cos(9 * x) * (1 - x * 0.15);
};

/** Rises over [a, a+inD], holds, falls over [b-outD, b]. */
export const win = (t: number, a: number, b: number, inD = 0.4, outD = 0.4): number =>
  Math.min(ramp(t, a, a + inD, EASE.out), 1 - ramp(t, b - outD, b, EASE.in));

export type Track = readonly (readonly [number, number])[];

/** Eased keyframes [[time, value], ...]. */
export const keys = (t: number, track: Track): number => {
  if (track.length === 0) return 0;
  if (t <= track[0][0]) return track[0][1];
  for (let i = 0; i < track.length - 1; i++) {
    const [t0, v0] = track[i];
    const [t1, v1] = track[i + 1];
    if (t <= t1) {
      return lerp(v0, v1, ramp(t, t0, t1));
    }
  }
  return track[track.length - 1][1];
};

/** Deterministic pseudo-random in [0, 1). */
export const hash = (n: number): number => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
};

/** Smooth deterministic wobble in [-1, 1]. */
export const noise = (t: number, seed = 0): number => {
  const i = Math.floor(t);
  const f = t - i;
  const a = hash(i + seed * 101) * 2 - 1;
  const b = hash(i + 1 + seed * 101) * 2 - 1;
  const u = f * f * (3 - 2 * f);
  return a + (b - a) * u;
};

/** Gentle idle float for objects at rest. */
export const bob = (t: number, seed = 0, amp = 3): number =>
  Math.sin(t * 1.3 + seed * 1.7) * amp;

export const mixHex = (a: string, b: string, t: number): string => {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (p: number, s: number) => (p >> s) & 255;
  const m = (s: number) => Math.round(lerp(ch(pa, s), ch(pb, s), clamp(t)));
  return `#${((1 << 24) + (m(16) << 16) + (m(8) << 8) + m(0)).toString(16).slice(1)}`;
};

export const alpha = (hex: string, a: number): string => {
  const p = parseInt(hex.slice(1), 16);
  return `rgba(${(p >> 16) & 255},${(p >> 8) & 255},${p & 255},${clamp(a)})`;
};

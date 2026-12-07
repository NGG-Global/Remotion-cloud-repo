/** Small numeric helpers shared by the lyric film. */

export const lerp = (a: number, b: number, f: number) => a + (b - a) * f;

export const clamp = (x: number, lo = 0, hi = 1) =>
  Math.min(Math.max(x, lo), hi);

/** 0 before `a`, 1 after `b`, linear between. */
export const ramp = (x: number, a: number, b: number) =>
  clamp((x - a) / (b - a));

export const smooth = (x: number) => {
  const c = clamp(x);
  return c * c * (3 - 2 * c);
};

export const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);

export const easeIn = (x: number) => Math.pow(clamp(x), 3);

/** Overshoots past 1 before settling: the snap of a sticker landing. */
export const backOut = (x: number, amount = 1.9) => {
  const c = clamp(x) - 1;
  return 1 + c * c * ((amount + 1) * c + amount);
};

/** A spring released at 0: 1 at rest, ringing around it on the way. */
export const spring = (age: number, frequency = 5, damping = 6) =>
  age <= 0
    ? 0
    : 1 - Math.exp(-damping * age) * Math.cos(frequency * 2 * Math.PI * age);

/** A struck thing ringing down: 0 at rest, starts at 0 and swings. */
export const ring = (age: number, frequency = 6, damping = 7) =>
  age <= 0
    ? 0
    : Math.exp(-damping * age) * Math.sin(frequency * 2 * Math.PI * age);

/** A hit decaying: 1 at the hit, 0 well after it and before it. */
export const decay = (age: number, rate = 8) =>
  age < 0 ? 0 : Math.exp(-rate * age);

/** Repeatable noise in 0..1 from up to two numbers. */
export const hash = (a: number, b = 0) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export const TAU = Math.PI * 2;

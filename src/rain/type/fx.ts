/**
 * How a letter moves: its entrance on the word's first syllable, what it does
 * while the word is being sung, and how it idles afterwards.
 *
 * Every function is a pure function of time, so a frame never depends on the
 * one before it.
 */
import {
  backOut,
  clamp,
  decay,
  easeIn,
  easeOut,
  hash,
  ramp,
  ring,
  smooth,
} from "../math";

export type Enter =
  | "pop"
  | "drop"
  | "slam"
  | "rise"
  | "flip"
  | "swing"
  | "spell"
  | "slide"
  | "arc";

export type Idle =
  | "bob"
  | "still"
  | "drip"
  | "sink"
  | "shake"
  | "pendulum"
  | "float"
  | "ghost"
  | "beat"
  | "chew"
  | "wobble"
  | "ooh";

export type Pose = {
  /** Offset in px. */
  x: number;
  y: number;
  /** Rotation in degrees. */
  r: number;
  sx: number;
  sy: number;
  /** Opacity. */
  o: number;
  /** 0..1: how far the fill has drained to an outline. */
  hollow: number;
};

export type LetterContext = {
  /** Song time. */
  t: number;
  /** Seconds since the word started. Negative just before it. */
  u: number;
  /** How long the word is sung. */
  dur: number;
  /** Letter index and count. */
  i: number;
  n: number;
  /** Font size in px. */
  size: number;
  /** Vocal level now, 0..1. */
  voice: number;
  /** Seconds since the last kick drum. */
  kick: number;
  /** Seconds since the last hi-hat. */
  hat: number;
  /** A number of the word's own, for variety between words. */
  seed: number;
};

/** How long before its word an entrance may already be on screen. */
export const LEAD: Record<Enter, number> = {
  pop: 0.05,
  drop: 0.24,
  slam: 0.14,
  rise: 0.06,
  flip: 0.04,
  swing: 0.04,
  spell: 0.05,
  slide: 0.1,
  arc: 0.3,
};

const REST: Pose = { x: 0, y: 0, r: 0, sx: 1, sy: 1, o: 1, hollow: 0 };
const HIDDEN: Pose = { ...REST, o: 0 };

const entrance = (kind: Enter, c: LetterContext): Pose => {
  const { size, i, n } = c;
  switch (kind) {
    case "pop": {
      const a = c.u - i * 0.028 + 0.05;
      if (a < 0) return HIDDEN;
      const k = backOut(a / 0.22, 2.4);
      return {
        ...REST,
        sx: k,
        sy: k,
        r: (1 - easeOut(a / 0.3)) * (i % 2 ? 9 : -9),
      };
    }
    case "drop": {
      // Lands on the syllable, then squashes and rings.
      const a = c.u - i * 0.045;
      if (a < -0.22) return HIDDEN;
      if (a < 0) {
        const k = 1 - Math.pow(1 + a / 0.22, 2);
        return { ...REST, y: -size * 3.2 * k, sy: 1.18, sx: 0.9 };
      }
      const q = Math.exp(-a * 11) * Math.cos(a * 34);
      return { ...REST, sy: 1 - 0.36 * q, sx: 1 + 0.3 * q };
    }
    case "slam": {
      const a = c.u;
      if (a < -0.14) return HIDDEN;
      if (a < 0) {
        const k = 1 + 2.4 * (1 - easeIn(1 + a / 0.14));
        return { ...REST, sx: k, sy: k, o: ramp(a, -0.14, -0.06) };
      }
      const q = ring(a, 9, 9);
      return {
        ...REST,
        sx: 1 + 0.1 * q,
        sy: 1 - 0.1 * q,
        x: Math.sin(a * 70 + i) * size * 0.03 * decay(a, 9),
      };
    }
    case "rise": {
      const a = c.u - i * 0.03 + 0.06;
      if (a < 0) return HIDDEN;
      return {
        ...REST,
        y: (1 - backOut(a / 0.3, 2.2)) * size * 0.9,
        o: ramp(a, 0, 0.06),
      };
    }
    case "flip": {
      const a = c.u - i * 0.035 + 0.04;
      if (a < 0) return HIDDEN;
      return { ...REST, sy: backOut(a / 0.24, 3) };
    }
    case "swing": {
      const a = c.u - i * 0.03 + 0.04;
      if (a < 0) return HIDDEN;
      return {
        ...REST,
        r: 70 * Math.exp(-a * 5) * Math.cos(a * 11 + i * 0.3),
        o: ramp(a, 0, 0.05),
      };
    }
    case "spell": {
      // One letter after the other, spread over the time the word is held.
      const a = c.u - (Math.min(c.dur, 2.2) * 0.8 * i) / Math.max(n, 1) + 0.05;
      if (a < 0) return HIDDEN;
      const k = backOut(a / 0.2, 2.6);
      return { ...REST, sx: k, sy: k };
    }
    case "slide": {
      const a = c.u - i * 0.02 + 0.1;
      if (a < 0) return HIDDEN;
      const k = 1 - easeOut(a / 0.32);
      return {
        ...REST,
        x: -size * 2.4 * k,
        sx: 1 + 0.5 * k,
        o: ramp(a, 0, 0.05),
      };
    }
    case "arc": {
      // Jumps in over the top and lands on the syllable.
      const a = c.u - i * 0.03;
      if (a < -0.3) return HIDDEN;
      if (a < 0) {
        const k = -a / 0.3;
        return {
          ...REST,
          x: -size * 1.6 * k,
          y: -size * 1.5 * Math.sin(k * Math.PI),
          r: -200 * k,
        };
      }
      const q = Math.exp(-a * 11) * Math.cos(a * 34);
      return { ...REST, sy: 1 - 0.3 * q, sx: 1 + 0.25 * q };
    }
  }
};

const idle = (kind: Idle, c: LetterContext): Partial<Pose> => {
  const { t, u, size, i, seed } = c;
  const after = u - c.dur;
  switch (kind) {
    case "still":
      return {};
    case "bob":
      return { y: Math.sin(t * 2.1 + i * 0.7 + seed) * size * 0.012 };
    case "drip": {
      // Water: every letter sags and springs back in turn.
      const k = Math.pow(Math.max(0, Math.sin(t * 3.1 - i * 0.9 + seed)), 6);
      return { sy: 1 + 0.16 * k, sx: 1 - 0.05 * k, y: size * 0.05 * k };
    }
    case "sink": {
      const k = smooth(u / 0.9);
      return {
        y: size * (0.1 * k + 0.012 * Math.sin(t * 2 + i)),
        r: (hash(seed, i) - 0.5) * 9 * k,
      };
    }
    case "shake": {
      const k = 0.35 + 0.65 * decay(u, 2.5);
      return {
        x: Math.sin(t * 46 + i * 2.1) * size * 0.022 * k,
        r: Math.sin(t * 39 + i) * 2.4 * k,
      };
    }
    case "pendulum":
      return {
        r: Math.sin(t * 2.6 + i * 0.45) * 7,
        y: size * 0.03 * Math.sin(t * 2.6 + i * 0.45 + 1),
      };
    case "float":
      return {
        y: -size * 0.05 * (1 + Math.sin(t * 1.7 + i * 0.8 + seed)),
        r: Math.sin(t * 1.3 + i) * 3,
      };
    case "ghost": {
      // Empties to an outline and drifts off once it has been sung.
      const k = smooth(after / 1.1);
      return {
        hollow: k,
        y: -size * 0.1 * k + Math.sin(t * 1.5 + i) * size * 0.015 * k,
        x: size * 0.035 * i * k,
      };
    }
    case "beat": {
      const k = decay(c.kick, 7);
      return { sx: 1 + 0.09 * k, sy: 1 + 0.09 * k };
    }
    case "chew": {
      const k = decay(c.hat, 9) * (i % 2 === Math.floor(t * 2) % 2 ? 1 : 0.3);
      return { sy: 1 - 0.22 * k, sx: 1 + 0.12 * k };
    }
    case "wobble":
      return { r: Math.sin(t * 5 + i * 1.3 + seed) * 5 };
    case "ooh": {
      // A wave running through the vowels for as long as the note is held.
      const held = clamp(1 - after / 0.4);
      const k = Math.pow(Math.max(0, Math.sin(u * 7 - i * 1.1)), 2) * held;
      return { sx: 1 + 0.2 * k, sy: 1 + 0.2 * k, y: -size * 0.05 * k };
    }
  }
};

/** Everything a letter does, combined. */
export const pose = (enter: Enter, rest: Idle, c: LetterContext): Pose => {
  const p = entrance(enter, c);
  if (p.o === 0) return p;
  // The idle fades in once the entrance has settled.
  const settled = smooth((c.u - c.i * 0.03 - 0.12) / 0.3);
  const q = idle(rest, c);
  // While the word is sung it swells with the voice.
  const sung = c.u > 0 && c.u < c.dur ? c.voice : 0;
  const swell = 1 + 0.07 * sung * (0.6 + 0.4 * Math.sin(c.t * 17 + c.i));
  const sx = p.sx * (1 + ((q.sx ?? 1) - 1) * settled) * swell;
  const sy = p.sy * (1 + ((q.sy ?? 1) - 1) * settled) * swell;
  return {
    x: p.x + (q.x ?? 0) * settled,
    y: p.y + (q.y ?? 0) * settled,
    r: p.r + (q.r ?? 0) * settled,
    sx,
    sy,
    o: p.o,
    hollow: q.hollow ?? 0,
  };
};

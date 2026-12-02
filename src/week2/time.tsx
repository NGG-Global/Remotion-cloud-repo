import React, { createContext, useContext } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";

/**
 * Every cue in this lesson is written in absolute seconds of the narration
 * track, so a number in the code can be checked against the audio directly.
 * A chapter is mounted in a <Sequence>; this context carries the second the
 * sequence starts at, and useT() adds the local frame to it.
 */
const StartCtx = createContext(0);

export const TimeOrigin: React.FC<{
  start: number;
  children: React.ReactNode;
}> = ({ start, children }) => (
  <StartCtx.Provider value={start}>{children}</StartCtx.Provider>
);

/** Absolute narration time, in seconds, of the frame being rendered. */
export const useT = (): number => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return useContext(StartCtx) + frame / fps;
};

export const clamp01 = (x: number): number => Math.min(1, Math.max(0, x));
export const lerp = (a: number, b: number, k: number): number =>
  a + (b - a) * k;

/** 0 before `a`, 1 after `b`, linear between. */
export const ramp = (t: number, a: number, b: number): number =>
  b <= a ? (t >= b ? 1 : 0) : clamp01((t - a) / (b - a));

export const easeOut = (x: number): number => 1 - Math.pow(1 - x, 3);
export const easeInOut = (x: number): number =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
export const easeBack = (x: number): number => {
  const c = 1.55;
  return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
};

/** Eased 0..1 starting at `at`. */
export const fade = (t: number, at: number, dur = 0.4): number =>
  easeOut(ramp(t, at, at + dur));

/** Eased 0..1 with a small overshoot, for things that pop in. */
export const pop = (t: number, at: number, dur = 0.45): number =>
  easeBack(ramp(t, at, at + dur));

/** Eased move between two values over [a, b]. */
export const glide = (
  t: number,
  a: number,
  b: number,
  from: number,
  to: number,
): number => lerp(from, to, easeInOut(ramp(t, a, b)));

export const within = (t: number, a: number, b: number): boolean =>
  t >= a && t < b;

/** 1 while inside [a, b], with soft edges. */
export const window01 = (t: number, a: number, b: number, edge = 0.3): number =>
  Math.min(fade(t, a, edge), 1 - fade(t, b - edge, edge));

/** A 0..1..0 pulse centred shortly after `at`, for clicks and flashes. */
export const pulse = (t: number, at: number, dur = 0.5): number => {
  const k = ramp(t, at, at + dur);
  return k <= 0 || k >= 1 ? 0 : Math.sin(k * Math.PI);
};

/**
 * Fades and slides its children in at `at` and, optionally, out at `out`.
 * Renders nothing outside its life, so hidden elements cost nothing.
 */
export const Appear: React.FC<{
  at: number;
  out?: number;
  dy?: number;
  dx?: number;
  scale?: boolean;
  dur?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ at, out, dy = 22, dx = 0, scale, dur = 0.45, style, children }) => {
  const t = useT();
  if (t < at) return null;
  if (out !== undefined && t > out + 0.35) return null;
  const k = fade(t, at, dur);
  const o = out === undefined ? 1 : 1 - fade(t, out, 0.3);
  const s = scale ? 0.86 + 0.14 * pop(t, at, dur) : 1;
  return (
    <div
      style={{
        opacity: k * o,
        transform: `translate(${(1 - k) * dx}px, ${(1 - k) * dy}px) scale(${s})`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/**
 * One visual beat of a chapter. Beats share the stage and cross-fade, so the
 * `to` of one is normally the `from` of the next.
 */
export const Beat: React.FC<{
  from: number;
  to: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ from, to, children, style }) => {
  const t = useT();
  if (t < from - 0.05 || t > to + 0.3) return null;
  const o = Math.min(fade(t, from, 0.4), 1 - fade(t, to, 0.3));
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o, ...style }}>
      {children}
    </div>
  );
};

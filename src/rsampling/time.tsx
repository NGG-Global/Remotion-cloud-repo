import React, { createContext, useContext } from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FORMAT, seconds } from "../theme";

/**
 * Every cue in this episode is written as a second of the narration, read
 * straight off the transcript. A shot is a `<Sequence>`, which restarts the
 * frame count, so each shot publishes its own start and `useT()` adds it back.
 */
const ShotStart = createContext(0);

/** Seconds into the narration at the current frame. */
export const useT = (): number => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return useContext(ShotStart) + frame / fps;
};

const CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

/** 0 to 1 between two seconds, linear. */
export const lin = (t: number, a: number, b: number): number =>
  interpolate(t, [a, b], [0, 1], CLAMP);

/** 0 to 1 between two seconds, eased both ends. For moves. */
export const ramp = (t: number, a: number, b: number): number =>
  interpolate(t, [a, b], [0, 1], {
    ...CLAMP,
    easing: Easing.inOut(Easing.cubic),
  });

/** 0 to 1 from a second, decelerating. For arrivals. */
export const rise = (t: number, at: number, dur = 0.5): number =>
  interpolate(t, [at, at + dur], [0, 1], {
    ...CLAMP,
    easing: Easing.out(Easing.cubic),
  });

/** 0 to 1 from a second, with a small overshoot. For things that land. */
export const pop = (t: number, at: number, dur = 0.5): number =>
  interpolate(t, [at, at + dur], [0, 1], {
    ...CLAMP,
    easing: Easing.out(Easing.back(1.7)),
  });

/** 1 inside a window of the narration, fading at both ends. */
export const win = (t: number, a: number, b: number, fade = 0.3): number =>
  lin(t, a, a + fade) * (1 - lin(t, b - fade, b));

export const mix = (a: number, b: number, k: number): number => a + (b - a) * k;

/** Seeded, so a render is identical every time. */
export const hash = (n: number): number => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
};

const DISSOLVE = 0.35;

const Dissolve: React.FC<{
  readonly from: number;
  readonly to: number;
  readonly children: React.ReactNode;
}> = ({ from, to, children }) => {
  const t = useT();
  const opacity =
    lin(t, from, from + DISSOLVE) * (1 - lin(t, to, to + DISSOLVE));
  return <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>;
};

/**
 * One shot, from one second of the narration to another.
 *
 * It outlives its end by the length of a dissolve and the next shot fades in
 * over it, so a cut is a dissolve between contents on a backdrop that never
 * changes, rather than a blink.
 */
export const Shot: React.FC<{
  readonly from: number;
  readonly to: number;
  readonly name: string;
  readonly children: React.ReactNode;
}> = ({ from, to, name, children }) => (
  <Sequence
    from={seconds(from)}
    durationInFrames={seconds(to - from + DISSOLVE) + 1}
    name={name}
  >
    <ShotStart.Provider value={seconds(from) / FORMAT.fps}>
      <Dissolve from={from} to={to}>
        {children}
      </Dissolve>
    </ShotStart.Provider>
  </Sequence>
);

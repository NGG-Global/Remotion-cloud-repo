import React, { createContext, useContext, useEffect, useState } from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  Sequence,
  cancelRender,
  continueRender,
  delayRender,
  staticFile,
  useCurrentFrame,
} from "remotion";

/**
 * Clock, camera and data for the behind-the-scenes film.
 *
 * Every time in this folder is seconds on the master narration
 * (public/bts/narration-master.wav). The master is part 1, then part 2 with one
 * 3.89 s demo clip inserted at 193.30 s of part 2 (see tools/bts-prepare.py), so
 * beats are written against the transcripts of the two parts through `A()` and
 * `B()` and never as raw master seconds.
 */

export const FPS = 24;
export const W = 1920;
export const H = 1080;

export const P2_START = 300.120816;
const INSERT_AT = 193.3;
const INSERT_LEN = 3.89;
export const DURATION_S = 754.858163;
export const DURATION_FRAMES = Math.ceil(DURATION_S * FPS);

/** The radio version of the narrator's line, inserted into the master. */
export const RADIO = { start: 493.821, end: 496.761 };

/** Part 1 seconds -> master seconds. */
export const A = (t: number): number => t;
/** Part 2 seconds -> master seconds. */
export const B = (t: number): number =>
  P2_START + t + (t >= INSERT_AT ? INSERT_LEN : 0);

/* ------------------------------------------------------------------ easing */

export const EASE = Easing.bezier(0.45, 0, 0.2, 1);
export const EASE_OUT = Easing.bezier(0.15, 0.6, 0.25, 1);
export const EASE_IN = Easing.bezier(0.5, 0, 0.9, 0.4);

export const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
export const lerp = (a: number, b: number, p: number): number => a + (b - a) * p;

/** 0 before `a`, 1 after `b`, eased in between. */
export const ramp = (
  T: number,
  a: number,
  b: number,
  ease: (p: number) => number = EASE,
): number => (b <= a ? (T >= a ? 1 : 0) : ease(clamp01((T - a) / (b - a))));

/** Up over [a, a+inLen], down over [b-outLen, b]. */
export const pulse = (T: number, a: number, b: number, inLen = 0.4, outLen = 0.4): number =>
  Math.min(ramp(T, a, a + inLen), 1 - ramp(T, b - outLen, b));

/** Deterministic pseudo-random in [0, 1). */
export const hash = (n: number): number => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** Smooth value noise in [0, 1). */
export const noise = (x: number, seed = 0): number => {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  return lerp(hash(i + seed * 101), hash(i + 1 + seed * 101), u);
};

/* ------------------------------------------------------------------ shots */

type ShotCtxValue = { from: number };
const ShotCtx = createContext<ShotCtxValue>({ from: 0 });

/** Master seconds at the current frame. */
export const useT = (): number => {
  const f = useCurrentFrame();
  const { from } = useContext(ShotCtx);
  return (from + f) / FPS;
};

export type ShotDef = {
  /** Master seconds the shot cuts in at. */
  readonly at: number;
  readonly C: React.FC;
  /** Dissolve in over this many seconds, ending at `at`. */
  readonly dissolve?: number;
  readonly id: string;
};

/**
 * Lays shots end to end. A shot runs from its `at` to the next shot's `at`;
 * a dissolve starts the incoming shot early and fades it in over the outgoing
 * one, so the cut point stays where the timeline says.
 */
export const Shots: React.FC<{ readonly shots: readonly ShotDef[]; readonly end: number }> = ({
  shots,
  end,
}) => (
  <>
    {shots.map((s, i) => {
      const next = i + 1 < shots.length ? shots[i + 1].at : end;
      const lead = s.dissolve ?? 0;
      const from = Math.round((s.at - lead) * FPS);
      const to = Math.round(next * FPS);
      return (
        <Sequence key={s.id} name={s.id} from={from} durationInFrames={Math.max(1, to - from)}>
          <ShotCtx.Provider value={{ from }}>
            <Fade at={s.at} lead={lead}>
              <s.C />
            </Fade>
          </ShotCtx.Provider>
        </Sequence>
      );
    })}
  </>
);

const Fade: React.FC<{ at: number; lead: number; children: React.ReactNode }> = ({
  at,
  lead,
  children,
}) => {
  const T = useT();
  const o = lead > 0 ? ramp(T, at - lead, at, Easing.linear) : 1;
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

/* ------------------------------------------------------------------ camera */

/** Camera on an image: centre in image pixels and the visible width in image pixels. */
export type View = { x: number; y: number; w: number };
export type Key = View & { t: number };

export const camAt = (T: number, keys: readonly Key[], ease = EASE): View => {
  if (T <= keys[0].t) return keys[0];
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (T <= b.t) {
      const p = ease(clamp01((T - a.t) / Math.max(1e-6, b.t - a.t)));
      return {
        x: lerp(a.x, b.x, p),
        y: lerp(a.y, b.y, p),
        w: Math.exp(lerp(Math.log(a.w), Math.log(b.w), p)),
      };
    }
  }
  return keys[keys.length - 1];
};

/**
 * Holds a picture (and anything drawn over it in the picture's own pixel
 * coordinates) under a camera. Overlays stay registered to the picture at any
 * zoom because they share its transform.
 */
export const Stage: React.FC<{
  readonly view: View;
  readonly w: number;
  readonly h: number;
  readonly src?: string;
  readonly imgStyle?: React.CSSProperties;
  readonly children?: React.ReactNode;
  readonly frameW?: number;
  readonly frameH?: number;
}> = ({ view, w, h, src, imgStyle, children, frameW = W, frameH = H }) => {
  const s = frameW / view.w;
  const left = frameW / 2 - view.x * s;
  const top = frameH / 2 - view.y * s;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: w,
        height: h,
        transform: `translate(${left}px, ${top}px) scale(${s})`,
        transformOrigin: "0 0",
      }}
    >
      {src ? (
        <Img
          src={staticFile(src)}
          style={{ maxWidth: "none", position: "absolute", left: 0, top: 0, width: w, height: h, ...imgStyle }}
        />
      ) : null}
      {children}
    </div>
  );
};

/** A camera over a 1920×1080 layout, for scenes built from several pieces. */
export const Cam: React.FC<{ readonly view: View; readonly children: React.ReactNode }> = ({ view, children }) => (
  <Stage view={view} w={W} h={H}>
    {children}
  </Stage>
);

export const FULL: View = { x: W / 2, y: H / 2, w: W };

/* ------------------------------------------------------------------ data */

export type Analysis = {
  duration: number;
  peaksHz: number;
  peaks: number[];
  pitchHz: number;
  pitch: number[];
  pauses: [number, number][];
  words: [number, number][];
};

const DataCtx = createContext<Analysis | null>(null);

export const AnalysisProvider: React.FC<{ readonly children: React.ReactNode }> = ({
  children,
}) => {
  const [data, setData] = useState<Analysis | null>(null);
  const [handle] = useState(() => delayRender("Loading narration analysis"));
  useEffect(() => {
    fetch(staticFile("bts/analysis.json"))
      .then((r) => r.json())
      .then((d: Analysis) => {
        setData(d);
        continueRender(handle);
      })
      .catch((e) => cancelRender(e));
  }, [handle]);
  if (!data) return null;
  return <DataCtx.Provider value={data}>{children}</DataCtx.Provider>;
};

export const useAnalysis = (): Analysis => {
  const d = useContext(DataCtx);
  if (!d) throw new Error("useAnalysis outside AnalysisProvider");
  return d;
};

/** Peak level of the narration in [t0, t1], 0..1. */
export const peakIn = (d: Analysis, t0: number, t1: number): number => {
  const a = Math.max(0, Math.floor(t0 * d.peaksHz));
  const b = Math.min(d.peaks.length - 1, Math.max(a, Math.ceil(t1 * d.peaksHz) - 1));
  let m = 0;
  for (let i = a; i <= b; i++) if (d.peaks[i] > m) m = d.peaks[i];
  return m / 100;
};

/** Pitch in Hz at t, 0 when unvoiced. */
export const pitchAt = (d: Analysis, t: number): number => {
  const i = Math.round(t * d.pitchHz);
  return i >= 0 && i < d.pitch.length ? d.pitch[i] : 0;
};

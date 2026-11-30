import React from "react";
import { Analysis, hash, noise, peakIn, pitchAt } from "../engine";

/** Level in [0, 1] for the time span [a, b]. */
export type Sampler = (a: number, b: number) => number;

export const audioSampler =
  (d: Analysis, gain = 1): Sampler =>
  (a, b) =>
    Math.min(1, peakIn(d, a, b) * gain);

/**
 * A synthetic voice-like envelope, for the takes that are illustrations rather
 * than recordings: syllable bursts grouped into words, with gaps between.
 */
export const speechLike =
  (seed: number, opts: { rate?: number; level?: number; gap?: number; jitter?: number } = {}): Sampler =>
  (a) => {
    const { rate = 4.2, level = 0.75, gap = 0.22, jitter = 0.25 } = opts;
    // words: bins of about 0.42 s, some of them pauses, tapered at both ends
    const wl = 0.42;
    const k = Math.floor(a / wl);
    const frac = a / wl - k;
    const on = hash(k * 1.7 + seed * 13.1) > gap ? 1 : 0;
    const taper = Math.pow(Math.max(0, Math.sin(Math.PI * frac)), 0.35);
    const stress = 0.7 + 0.3 * hash(k * 3.3 + seed);
    const syl = 0.55 + 0.45 * Math.abs(Math.sin(a * rate * Math.PI + noise(a, seed + 3) * 2));
    const grain = 1 - jitter + jitter * hash(Math.floor(a * 90) + seed * 7);
    return Math.min(1, level * on * taper * stress * syl * grain);
  };

/**
 * Mirrored waveform between t0 and t1, drawn up to `upTo` (recording) and
 * optionally with a played-through part in a second colour.
 */
export const Wave: React.FC<{
  readonly width: number;
  readonly height: number;
  readonly t0: number;
  readonly t1: number;
  readonly sample: Sampler;
  readonly color: string;
  readonly upTo?: number;
  readonly playedColor?: string;
  readonly playhead?: number;
  readonly cols?: number;
  readonly floor?: number;
  readonly shape?: (amp: number, t: number) => number;
  readonly style?: React.CSSProperties;
  readonly opacity?: number;
  /** Draw the outline only, in this colour. */
  readonly stroke?: string;
}> = ({
  width,
  height,
  t0,
  t1,
  sample,
  color,
  upTo,
  playedColor,
  playhead,
  cols,
  floor = 0.012,
  shape,
  style,
  opacity = 1,
  stroke,
}) => {
  const n = cols ?? Math.max(20, Math.round(width / 3));
  const mid = height / 2;
  const span = t1 - t0;
  const stop = upTo === undefined ? n : Math.floor(((upTo - t0) / span) * n);
  const amps: number[] = [];
  for (let i = 0; i < Math.min(n, Math.max(0, stop)); i++) {
    const a = t0 + (span * i) / n;
    const b = t0 + (span * (i + 1)) / n;
    let v = Math.max(floor, sample(a, b));
    if (shape) v = shape(v, a);
    amps.push(Math.min(1, v));
  }
  const path = (from: number, to: number): string => {
    if (to - from < 1) return "";
    const top: string[] = [];
    const bot: string[] = [];
    for (let i = from; i < to; i++) {
      const x = (i / n) * width;
      const x2 = ((i + 1) / n) * width;
      const yv = amps[i] * mid * 0.96;
      top.push(`L${x.toFixed(1)} ${(mid - yv).toFixed(1)} L${x2.toFixed(1)} ${(mid - yv).toFixed(1)}`);
      bot.push(`L${x2.toFixed(1)} ${(mid + yv).toFixed(1)} L${x.toFixed(1)} ${(mid + yv).toFixed(1)}`);
    }
    const x0 = ((from / n) * width).toFixed(1);
    return `M${x0} ${mid} ${top.join(" ")} ${bot.reverse().join(" ")} Z`;
  };
  const split =
    playhead === undefined ? 0 : Math.max(0, Math.min(amps.length, Math.floor(((playhead - t0) / span) * n)));
  return (
    <svg width={width} height={height} style={{ position: "absolute", overflow: "visible", opacity, ...style }}>
      {playedColor && split > 0 ? <path d={path(0, split)} fill={playedColor} /> : null}
      <path
        d={path(playedColor ? split : 0, amps.length)}
        fill={stroke ? "none" : color}
        stroke={stroke}
        strokeWidth={stroke ? 2.5 : undefined}
        strokeDasharray={stroke ? "6 5" : undefined}
      />
    </svg>
  );
};

/** Pitch contour of the narration over [t0, t1]; breaks where unvoiced. */
export const PitchLine: React.FC<{
  readonly d: Analysis;
  readonly width: number;
  readonly height: number;
  readonly t0: number;
  readonly t1: number;
  readonly upTo?: number;
  readonly color: string;
  readonly lo?: number;
  readonly hi?: number;
  readonly opacity?: number;
}> = ({ d, width, height, t0, t1, upTo, color, lo = 70, hi = 320, opacity = 1 }) => {
  const segs: string[] = [];
  let cur: string[] = [];
  const end = upTo === undefined ? t1 : Math.min(t1, upTo);
  const step = 1 / d.pitchHz;
  let prev = 0;
  for (let t = t0; t <= end; t += step) {
    const f = pitchAt(d, t);
    const ok = f > 0 && (prev === 0 || Math.abs(f - prev) / prev < 0.25);
    if (ok) {
      const x = ((t - t0) / (t1 - t0)) * width;
      const y = height - ((Math.log(f) - Math.log(lo)) / (Math.log(hi) - Math.log(lo))) * height;
      cur.push(`${x.toFixed(1)},${Math.max(0, Math.min(height, y)).toFixed(1)}`);
    } else if (cur.length) {
      if (cur.length > 2) segs.push(cur.join(" "));
      cur = [];
    }
    prev = f;
  }
  if (cur.length > 2) segs.push(cur.join(" "));
  return (
    <svg width={width} height={height} style={{ position: "absolute", overflow: "visible", opacity }}>
      {segs.map((p, i) => (
        <polyline
          key={i}
          points={p}
          fill="none"
          stroke={color}
          strokeWidth={3}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
};

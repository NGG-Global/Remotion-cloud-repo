/**
 * Small drawings that travel with a word and say what it means: drops under
 * "rain", hearts over "heart", a sign post behind "sign".
 */
import React from "react";
import { backOut, clamp, decay, easeOut, hash, ramp, ring, TAU } from "../math";
import { Palette } from "../palette";
import { hit } from "../song";
import { FACES } from "./faces";
import type { ShotWord } from "./Word";

export type DecorId =
  | "drops"
  | "sparkles"
  | "burst"
  | "rings"
  | "hearts"
  | "questions"
  | "bolts"
  | "underline"
  | "moon"
  | "sun"
  | "dots"
  | "eyes"
  | "check"
  | "hug"
  | "arrows"
  | "splash"
  | "clock"
  | "sign"
  | "smile"
  | "strings"
  | "bite"
  | "cross";

type Draw = (w: ShotWord, t: number, pal: Palette) => React.ReactNode;

const DROP = "M0,-13 C7,-2 9,4 0,10 C-9,4 -7,-2 0,-13Z";
const STAR = "M0,-12 Q2,-2 12,0 Q2,2 0,12 Q-2,2 -12,0 Q-2,-2 0,-12Z";
const HEART = "M0,9 C-14,-2 -9,-13 0,-6 C9,-13 14,-2 0,9Z";
const BOLT = "M4,-16 L-7,2 L0,2 L-4,16 L8,-3 L1,-3Z";

const outline = (pal: Palette, width = 4) => ({
  stroke: pal.ink,
  strokeWidth: width,
  strokeLinejoin: "round" as const,
  strokeLinecap: "round" as const,
});

/** Unit used to size a decoration: the letter height, kept in a sane range. */
const unit = (w: ShotWord) => clamp(w.h, 44, 150);

const drops: Draw = (w, t, pal) => {
  const n = Math.max(3, Math.round(w.w / 46));
  const out: React.ReactNode[] = [];
  for (let k = 0; k < n; k++) {
    const period = 0.85 + hash(w.seed, k) * 0.9;
    const offset = hash(w.seed + 3, k) * period;
    const local = t - w.t - offset;
    if (local < 0) continue;
    const age = local % period;
    const x =
      w.x +
      (0.06 + 0.88 * hash(w.seed + 7, k + Math.floor(local / period))) * w.w;
    const fall = 720 - w.y + 60;
    const swell = ramp(age, 0, 0.22);
    const drop = Math.max(0, age - 0.22);
    const y = w.y + 6 + 2300 * drop * drop;
    if (y > w.y + fall) continue;
    const s = (0.55 + 0.5 * hash(w.seed + 9, k)) * (unit(w) / 80) * swell;
    out.push(
      <path
        key={k}
        d={DROP}
        transform={`translate(${x},${y}) scale(${s},${s * (1 + drop * 1.2)})`}
        fill={pal.fills[2]}
        {...outline(pal, 4 / Math.max(s, 0.3))}
      />,
    );
  }
  return out;
};

const sparkles: Draw = (w, t, pal) => {
  const u = unit(w);
  const out: React.ReactNode[] = [];
  for (let k = 0; k < 7; k++) {
    const a = t - w.t - k * 0.05;
    if (a < 0) continue;
    const side = k % 2 ? 1 : -1;
    const x =
      w.x +
      w.w / 2 +
      side *
        (w.w / 2 + u * (0.1 + 0.3 * hash(w.seed, k))) *
        (0.5 + 0.5 * hash(k, w.seed));
    const y = w.y - w.h * (1.15 - 1.3 * hash(w.seed + 1, k));
    const twinkle = Math.pow(
      Math.abs(Math.sin(t * (2.2 + hash(k, 5)) + k * 1.7)),
      3,
    );
    const s =
      (u / 75) *
      (0.4 + 0.9 * hash(w.seed + 2, k)) *
      backOut(a / 0.25) *
      (0.35 + 0.65 * twinkle);
    out.push(
      <path
        key={k}
        d={STAR}
        transform={`translate(${x},${y}) rotate(${t * 40 * side}) scale(${s})`}
        fill={pal.fills[1]}
        {...outline(pal, 3 / Math.max(s, 0.3))}
      />,
    );
  }
  return out;
};

const burst: Draw = (w, t, pal) => {
  const a = t - w.t;
  if (a < 0 || a > 0.45) return null;
  const cx = w.x + w.w / 2;
  const cy = w.y - w.h / 2;
  const k = easeOut(a / 0.4);
  const out: React.ReactNode[] = [];
  const n = 14;
  for (let i = 0; i < n; i++) {
    const ang = (i / n) * TAU + w.seed;
    const rx = w.w / 2 + w.h * 0.25;
    const ry = w.h * 0.8;
    const r1 = 1 + 0.25 * k;
    const r2 = 1 + 0.25 * k + 0.35 * (1 - k) + 0.05;
    out.push(
      <line
        key={i}
        x1={cx + Math.cos(ang) * rx * r1}
        y1={cy + Math.sin(ang) * ry * r1}
        x2={cx + Math.cos(ang) * rx * r2}
        y2={cy + Math.sin(ang) * ry * r2}
        stroke={i % 2 ? pal.fills[1] : pal.fills[0]}
        strokeWidth={clamp(w.h * 0.08, 5, 12)}
        strokeLinecap="round"
        opacity={1 - ramp(a, 0.3, 0.45)}
      />,
    );
  }
  return out;
};

const rings: Draw = (w, t, pal) => {
  const cx = w.x + w.w / 2;
  const cy = w.y - w.h / 2;
  const out: React.ReactNode[] = [];
  for (let k = 0; k < 6; k++) {
    const born = w.t + k * 0.32;
    if (born > w.end + 0.1) break;
    const a = t - born;
    if (a < 0 || a > 1.1) continue;
    const grow = easeOut(a / 1.1);
    out.push(
      <ellipse
        key={k}
        cx={cx}
        cy={cy}
        rx={w.w * (0.55 + 0.7 * grow)}
        ry={w.h * (0.75 + 1.1 * grow)}
        fill="none"
        stroke={pal.fills[(k % 3) + 1]}
        strokeWidth={7 * (1 - grow) + 1}
        opacity={1 - grow}
      />,
    );
  }
  return out;
};

const floaters =
  (
    shape: (
      key: number,
      x: number,
      y: number,
      s: number,
      r: number,
      pal: Palette,
      o: number,
    ) => React.ReactNode,
  ): Draw =>
  (w, t, pal) => {
    const u = unit(w);
    const out: React.ReactNode[] = [];
    for (let k = 0; k < 5; k++) {
      const period = 1.7 + hash(w.seed, k) * 0.9;
      const local = t - w.t - k * 0.17;
      if (local < 0) continue;
      const age = (local % period) / period;
      const x =
        w.x +
        (0.1 + 0.8 * hash(w.seed + 4, k)) * w.w +
        Math.sin(age * 7 + k) * u * 0.14;
      const y = w.y - w.h * 1.1 - age * u * 1.4;
      const s =
        (u / 70) * (0.6 + 0.6 * hash(w.seed + 5, k)) * backOut(age / 0.2);
      out.push(
        shape(
          k,
          x,
          y,
          s,
          Math.sin(age * 6 + k) * 14,
          pal,
          1 - ramp(age, 0.7, 1),
        ),
      );
    }
    return out;
  };

const hearts = floaters((key, x, y, s, r, pal, o) => (
  <path
    key={key}
    d={HEART}
    transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}
    fill={pal.fills[3]}
    opacity={o}
    {...outline(pal, 3.5 / Math.max(s, 0.3))}
  />
));

const questions = floaters((key, x, y, s, r, pal, o) => (
  <text
    key={key}
    transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}
    fontFamily={FACES.bagel.family}
    fontSize={34}
    textAnchor="middle"
    fill={pal.fills[1]}
    opacity={o}
    paintOrder="stroke"
    {...outline(pal, 7)}
  >
    ?
  </text>
));

const bolts: Draw = (w, t, pal) => {
  const a = t - w.t;
  if (a < 0) return null;
  const u = unit(w);
  const flash = Math.max(decay(a, 5), decay(hit("snare", t).since, 9));
  const spots = [
    [-0.06, -1.05, -20],
    [1.05, -0.9, 18],
    [0.5, -1.45, 4],
  ];
  return spots.map(([fx, fy, r], k) => {
    const s = (u / 60) * backOut((a - k * 0.06) / 0.2) * (0.8 + 0.35 * flash);
    if (s <= 0) return null;
    return (
      <path
        key={k}
        d={BOLT}
        transform={`translate(${w.x + fx * w.w},${w.y + fy * w.h}) rotate(${r + Math.sin(t * 30 + k) * 6 * flash}) scale(${s})`}
        fill={pal.fills[1]}
        {...outline(pal, 3.5 / Math.max(s, 0.3))}
      />
    );
  });
};

const underline: Draw = (w, t, pal) => {
  const a = t - w.t - 0.1;
  if (a < 0) return null;
  const y = w.y + clamp(w.h * 0.22, 10, 30);
  const x0 = w.x - w.w * 0.04;
  const x1 = w.x + w.w * 1.04;
  const mid = (x0 + x1) / 2;
  const length = (x1 - x0) * 1.1;
  const sag = clamp(w.h * 0.12, 5, 16);
  const wave = Math.sin(t * 3 + w.seed) * 2;
  return (
    <path
      d={`M${x0},${y + wave} Q${mid},${y + sag} ${x1},${y - sag * 0.4 - wave}`}
      fill="none"
      stroke={pal.fills[1]}
      strokeWidth={clamp(w.h * 0.11, 6, 14)}
      strokeLinecap="round"
      strokeDasharray={length}
      strokeDashoffset={length * (1 - easeOut(a / 0.3))}
    />
  );
};

const corner = (w: ShotWord, side = 1) => ({
  x: side > 0 ? w.x + w.w + unit(w) * 0.05 : w.x - unit(w) * 0.05,
  y: w.y - w.h - unit(w) * 0.1,
});

const moon: Draw = (w, t, pal) => {
  const a = t - w.t;
  if (a < 0) return null;
  const { x, y } = corner(w);
  const s = (unit(w) / 60) * backOut(a / 0.3);
  return (
    <g
      transform={`translate(${x},${y}) rotate(${-20 + Math.sin(t * 1.4) * 6}) scale(${s})`}
    >
      <path
        d="M4,-17 A17,17 0 1,0 17,5 A13,13 0 1,1 4,-17Z"
        fill={pal.fills[1]}
        {...outline(pal, 3.5 / Math.max(s, 0.3))}
      />
    </g>
  );
};

const sun: Draw = (w, t, pal) => {
  const a = t - w.t;
  if (a < 0) return null;
  const { x, y } = corner(w);
  const s = (unit(w) / 60) * backOut(a / 0.3);
  const rays = [];
  for (let k = 0; k < 8; k++) {
    const ang = (k / 8) * TAU + t * 1.2;
    rays.push(
      <line
        key={k}
        x1={Math.cos(ang) * 17}
        y1={Math.sin(ang) * 17}
        x2={Math.cos(ang) * 25}
        y2={Math.sin(ang) * 25}
        stroke={pal.fills[1]}
        strokeWidth={5}
        strokeLinecap="round"
      />,
    );
  }
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      {rays}
      <circle
        r={12}
        fill={pal.fills[1]}
        {...outline(pal, 3.5 / Math.max(s, 0.3))}
      />
    </g>
  );
};

const dots: Draw = (w, t, pal) => {
  const u = unit(w);
  const r = u * 0.11;
  return [0, 1, 2].map((k) => {
    const a = t - w.t - 0.25 - k * 0.22;
    if (a < 0) return null;
    const hop = Math.pow(Math.max(0, Math.sin(t * 5 - k * 0.9)), 4);
    return (
      <circle
        key={k}
        cx={w.x + w.w + r * 1.8 + k * r * 2.9}
        cy={w.y - r - hop * u * 0.25}
        r={r * backOut(a / 0.2)}
        fill={pal.fills[1]}
        {...outline(pal, 4)}
      />
    );
  });
};

const eyes: Draw = (w, t, pal) => {
  const a = t - w.t;
  if (a < 0) return null;
  const u = unit(w);
  const r = u * 0.2;
  const cx = w.x + w.w / 2;
  const cy = w.y - w.h - r * 0.55;
  const look = Math.sin(t * 1.8 + w.seed);
  const blink = hash(Math.floor(t * 2.5), w.seed) > 0.82 ? 0.12 : 1;
  const s = backOut(a / 0.25);
  return (
    <g transform={`translate(${cx},${cy}) scale(${s})`}>
      {[-1, 1].map((side) => (
        <g
          key={side}
          transform={`translate(${side * r * 1.15},0) scale(1,${blink})`}
        >
          <circle r={r} fill="#FFFFFF" {...outline(pal, 4)} />
          <circle
            cx={look * r * 0.4}
            cy={r * 0.1}
            r={r * 0.45}
            fill={pal.ink}
          />
        </g>
      ))}
    </g>
  );
};

const check: Draw = (w, t, pal) => {
  const a = t - w.t - 0.05;
  if (a < 0) return null;
  const { x, y } = corner(w);
  const s = unit(w) / 60;
  const k = easeOut(a / 0.25);
  return (
    <path
      d="M-14,2 L-4,13 L16,-13"
      transform={`translate(${x + 6 * s},${y + 10 * s}) scale(${s * (1 + 0.15 * ring(a, 5, 7))})`}
      fill="none"
      stroke={pal.fills[3]}
      strokeWidth={9}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray={60}
      strokeDashoffset={60 * (1 - k)}
    />
  );
};

const hug: Draw = (w, t, pal) => {
  const a = t - w.t;
  if (a < -0.1) return null;
  const k = backOut((a + 0.1) / 0.3, 3);
  const squeeze = 1 + 0.5 * (1 - k) + 0.04 * Math.sin(t * 6);
  const cy = w.y - w.h / 2;
  const h = w.h * 0.85;
  return [-1, 1].map((side) => {
    const x = w.x + w.w / 2 + side * (w.w / 2 + w.h * 0.22) * squeeze;
    return (
      <path
        key={side}
        d={`M${x + side * h * 0.05},${cy - h} Q${x + side * h * 0.5},${cy} ${x + side * h * 0.05},${cy + h}`}
        fill="none"
        stroke={pal.fills[1]}
        strokeWidth={clamp(w.h * 0.14, 8, 18)}
        strokeLinecap="round"
        opacity={ramp(a, -0.1, 0)}
      />
    );
  });
};

const arrows: Draw = (w, t, pal) => {
  const u = unit(w);
  const out: React.ReactNode[] = [];
  for (let k = 0; k < 4; k++) {
    const local = t - w.t - k * 0.18;
    if (local < 0) continue;
    const age = (local % 0.9) / 0.9;
    const x = w.x + w.w + u * 0.3 + (k % 2) * u * 0.34;
    const y = w.y - w.h * 1.1 + age * (w.h * 1.7);
    const s = u / 80;
    out.push(
      <path
        key={k}
        d="M-11,-7 L0,6 L11,-7"
        transform={`translate(${x},${y}) scale(${s})`}
        fill="none"
        stroke={pal.fills[(k % 2) + 1]}
        strokeWidth={8}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={Math.sin(age * Math.PI)}
      />,
    );
  }
  return out;
};

const splash: Draw = (w, t, pal) => {
  const a = t - w.t;
  if (a < 0 || a > 0.6) return null;
  const u = unit(w);
  const out: React.ReactNode[] = [];
  for (let k = 0; k < 10; k++) {
    const dir = (k / 9 - 0.5) * 2;
    const vx = dir * (w.w * 0.5 + u) * 1.1;
    const vy = -(1.6 + hash(w.seed, k) * 1.6) * u;
    const x = w.x + w.w / 2 + dir * w.w * 0.4 + vx * a;
    const y = w.y + vy * a + 4.2 * u * a * a * 2;
    const s =
      (u / 110) * (0.5 + hash(w.seed + 1, k) * 0.7) * (1 - ramp(a, 0.35, 0.6));
    out.push(
      <circle
        key={k}
        cx={x}
        cy={y}
        r={9 * s}
        fill={pal.fills[2]}
        {...outline(pal, 3)}
      />,
    );
  }
  return out;
};

const clock: Draw = (w, t, pal) => {
  const a = t - w.t;
  if (a < 0) return null;
  const { x, y } = corner(w);
  const s = (unit(w) / 60) * backOut(a / 0.3);
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <circle
        r={17}
        fill={pal.fills[0]}
        {...outline(pal, 3.5 / Math.max(s, 0.3))}
      />
      <line
        x2={0}
        y2={-12}
        stroke={pal.ink}
        strokeWidth={3.5}
        strokeLinecap="round"
        transform={`rotate(${t * 360})`}
      />
      <line
        x2={0}
        y2={-8}
        stroke={pal.ink}
        strokeWidth={4.5}
        strokeLinecap="round"
        transform={`rotate(${t * 30})`}
      />
    </g>
  );
};

const sign: Draw = (w, t, pal) => {
  const a = t - w.t + 0.1;
  if (a < 0) return null;
  const pad = w.h * 0.3;
  const k = backOut(a / 0.3, 1.5);
  const sway = Math.sin(t * 2) * 1.2;
  const cx = w.x + w.w / 2;
  return (
    <g transform={`rotate(${sway},${cx},720)`}>
      <rect
        x={cx - 9}
        y={w.y + pad * 0.5}
        width={18}
        height={720 - w.y}
        fill={pal.fills[0]}
        {...outline(pal, 5)}
        transform={`translate(0,${(1 - k) * 300})`}
      />
      <rect
        x={w.x - pad}
        y={w.y - w.h - pad}
        width={w.w + pad * 2}
        height={w.h + pad * 2}
        rx={pad * 0.5}
        fill={pal.fills[1]}
        {...outline(pal, 6)}
        transform={`translate(${cx},${w.y}) scale(${k}) translate(${-cx},${-w.y})`}
      />
    </g>
  );
};

const smile: Draw = (w, t, pal) => {
  const a = t - w.t;
  if (a < 0) return null;
  const { x, y } = corner(w);
  const s = (unit(w) / 60) * backOut(a / 0.3);
  return (
    <g
      transform={`translate(${x},${y}) rotate(${Math.sin(t * 4) * 10}) scale(${s})`}
    >
      <circle
        r={17}
        fill={pal.fills[1]}
        {...outline(pal, 3.5 / Math.max(s, 0.3))}
      />
      <circle cx={-6} cy={-4} r={2.6} fill={pal.ink} />
      <circle cx={6} cy={-4} r={2.6} fill={pal.ink} />
      <path
        d="M-8,4 Q0,13 8,4"
        fill="none"
        stroke={pal.ink}
        strokeWidth={3}
        strokeLinecap="round"
      />
    </g>
  );
};

const strings: Draw = (w, t, pal) =>
  w.glyphs
    .filter((g) => g.ch !== " ")
    .map((g, i) => {
      const a = t - w.t - i * 0.03;
      if (a < 0) return null;
      const x = w.x + g.x + g.w / 2;
      const swing = Math.sin(t * 2.6 + i * 0.45) * w.h * 0.06;
      return (
        <line
          key={i}
          x1={x}
          y1={-10}
          x2={x + swing}
          y2={w.y - w.h * 0.92}
          stroke={pal.ink}
          strokeWidth={3}
        />
      );
    });

/** A round mouth that eats its way along the word and spits it back out. */
const bite: Draw = (w, t, pal) => {
  const a = t - w.t;
  if (a < 0 || a > w.end - w.t + 0.5) return null;
  const span = w.end - w.t + 0.3;
  const k = clamp(a / span);
  const r = w.h * 0.62;
  const x = w.x - r + (w.w + r * 2) * k;
  const open = 12 + 32 * Math.abs(Math.sin(t * 16));
  const rad = (open * Math.PI) / 180;
  return (
    <path
      d={`M${x},${w.y - w.h / 2} L${x + r * Math.cos(rad)},${w.y - w.h / 2 - r * Math.sin(rad)} A${r},${r} 0 1,0 ${x + r * Math.cos(rad)},${w.y - w.h / 2 + r * Math.sin(rad)}Z`}
      fill={pal.fills[1]}
      opacity={1 - ramp(k, 0.9, 1)}
      {...outline(pal, 5)}
    />
  );
};

const cross: Draw = (w, t, pal) => {
  const a = t - w.t - 0.05;
  if (a < 0) return null;
  const { x, y } = corner(w);
  const s = unit(w) / 60;
  const k1 = easeOut(a / 0.15);
  const k2 = easeOut((a - 0.12) / 0.15);
  const line = (d: string, k: number) => (
    <path
      d={d}
      fill="none"
      stroke={pal.fills[3]}
      strokeWidth={9}
      strokeLinecap="round"
      strokeDasharray={40}
      strokeDashoffset={40 * (1 - k)}
    />
  );
  return (
    <g
      transform={`translate(${x + 4 * s},${y + 8 * s}) scale(${s * (1 + 0.12 * ring(a, 5, 7))})`}
    >
      {line("M-12,-12 L12,12", k1)}
      {line("M12,-12 L-12,12", k2)}
    </g>
  );
};

export const DECOR: Record<DecorId, { draw: Draw; under?: boolean }> = {
  drops: { draw: drops, under: true },
  sparkles: { draw: sparkles },
  burst: { draw: burst, under: true },
  rings: { draw: rings, under: true },
  hearts: { draw: hearts },
  questions: { draw: questions },
  bolts: { draw: bolts },
  underline: { draw: underline, under: true },
  moon: { draw: moon },
  sun: { draw: sun },
  dots: { draw: dots },
  eyes: { draw: eyes },
  check: { draw: check },
  hug: { draw: hug },
  arrows: { draw: arrows },
  splash: { draw: splash },
  clock: { draw: clock },
  sign: { draw: sign, under: true },
  smile: { draw: smile },
  strings: { draw: strings, under: true },
  bite: { draw: bite },
  cross: { draw: cross },
};

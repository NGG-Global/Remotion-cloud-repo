import React from "react";
import { clamp } from "../engine/time";
import { C } from "../theme";
import { Glow, REGIONS, type RegionKey } from "./Brain";

/**
 * Drawings for part C (experimental logic, the sensorimotor studies, ERP).
 *
 * Activation maps follow one convention throughout part C:
 *   reading the word  → lavender  (READ)
 *   real experience   → the modality's colour (orange = movement, cyan = seeing)
 *   overlap           → white-hot core
 */

export const READ = "#D8D2FF";

/** Same transform as <Brain>, so overlays can use the brain's local units. */
export const BrainLayer: React.FC<{ x: number; y: number; s: number; children: React.ReactNode; opacity?: number }> = ({ x, y, s, children, opacity = 1 }) =>
  opacity <= 0.001 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s}) translate(-500 -330)`} opacity={opacity}>
      {children}
    </g>
  );

/** A blob at a region, optionally nudged in the brain's local units. */
export const Blob: React.FC<{ r: RegionKey; color: string; a: number; k?: number; dx?: number; dy?: number; kx?: number; ky?: number }> = ({
  r,
  color,
  a,
  k = 1,
  dx = 0,
  dy = 0,
  kx = 1,
  ky = 1,
}) => {
  const R = REGIONS[r];
  return <Glow x={R.x + dx} y={R.y + dy} rx={R.rx * k * kx} ry={R.ry * k * ky} rot={R.rot} color={color} a={a} />;
};

/**
 * The "reading the word" map: a dashed outline with a faint fill, so it can
 * never be mistaken for the white overlap core or a modality's solid colour.
 */
export const ReadBlob: React.FC<{ r: RegionKey; a: number; k?: number; dx?: number; dy?: number }> = ({ r, a, k = 1, dx = 0, dy = 0 }) => {
  if (a <= 0.001) return null;
  const R = REGIONS[r];
  return (
    <g transform={`translate(${R.x + dx} ${R.y + dy}) rotate(${R.rot ?? 0})`} opacity={clamp(a)}>
      <ellipse rx={R.rx * k} ry={R.ry * k} fill={READ} opacity={0.28} />
      <ellipse rx={R.rx * k} ry={R.ry * k} fill="none" stroke={READ} strokeWidth={5} strokeDasharray="9 6" />
    </g>
  );
};

/** White-hot overlap core with a slow pulse. */
export const OverlapCore: React.FC<{ x: number; y: number; rx: number; ry: number; rot?: number; a: number; now: number }> = ({ x, y, rx, ry, rot = 0, a, now }) => {
  if (a <= 0.001) return null;
  const pulse = 1 + Math.sin(now * 4) * 0.06;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${pulse})`} opacity={clamp(a)}>
      <ellipse rx={rx * 1.6} ry={ry * 1.6} fill="#fff" opacity={0.14} />
      <ellipse rx={rx * 1.25} ry={ry * 1.25} fill="#fff" opacity={0.3} />
      <ellipse rx={rx} ry={ry} fill="#fff" />
    </g>
  );
};

/** Someone lying on a scanner bed, seen from the side; head toward +x. */
export const LyingPerson: React.FC<{ x: number; y: number; s?: number; body?: string; skin?: string }> = ({ x, y, s = 1, body = "#5B6CD8", skin = C.skin[1] }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-120} y={-26} width={150} height={38} rx={19} fill={body} />
    <rect x={-170} y={-18} width={70} height={22} rx={11} fill="#3B47A0" />
    <circle cx={58} cy={-12} r={25} fill={skin} />
    <path d="M 40 -30 Q 58 -44 80 -26 Q 64 -32 48 -24 Z" fill="#2B2140" />
    <circle cx={70} cy={-18} r={3.5} fill={C.ink} />
  </g>
);

/** A hand squeezing a soft ball; `sq` 0..1 is the squeeze. */
export const SqueezeHand: React.FC<{ x: number; y: number; s?: number; sq: number; color?: string; skin?: string }> = ({ x, y, s = 1, sq, color = "#FF9B3D", skin = C.skin[0] }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={34 + sq * 8} ry={34 - sq * 12} fill={color} />
    <ellipse cx={-10} cy={-10} rx={10} ry={6} fill="#fff" opacity={0.3} />
    <rect x={-42} y={-6 - sq * 4} width={84} height={42} rx={20} fill={skin} />
    {[-30, -10, 10, 30].map((fx, i) => (
      <rect key={i} x={fx - 9} y={-30 + sq * 10} width={18} height={34} rx={9} fill={skin} stroke="#00000022" strokeWidth={2} />
    ))}
    <rect x={30} y={6} width={36} height={18} rx={9} fill={skin} transform={`rotate(${-30 + sq * 20} 30 15)`} />
    <rect x={-40} y={36} width={80} height={60} rx={14} fill="#3B47A0" />
  </g>
);

/** Two small populations of cells: same patch, maybe different cells. */
export const NeuronPatch: React.FC<{ x: number; y: number; s?: number; p: number; now: number }> = ({ x, y, s = 1, p, now }) => {
  if (p <= 0.001) return null;
  const pts: [number, number, number][] = [];
  for (let i = 0; i < 26; i++) {
    const a = i * 2.39996;
    const r = 18 * Math.sqrt(i + 0.5);
    pts.push([Math.cos(a) * r, Math.sin(a) * r * 0.8, i % 2]);
  }
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={clamp(p)}>
      <ellipse rx={118} ry={96} fill="#1A2045" stroke="#5A64A0" strokeWidth={3} />
      {pts.map(([px, py, g], i) => {
        const flick = Math.sin(now * 5 + i * 1.3) > 0.2 ? 1 : 0.55;
        return (
          <g key={i} transform={`translate(${px} ${py})`}>
            <line x1={0} y1={0} x2={10} y2={-8} stroke={g ? READ : "#FF9B3D"} strokeWidth={2} opacity={0.6} />
            <circle r={7} fill={g ? READ : "#FF9B3D"} opacity={flick} />
          </g>
        );
      })}
    </g>
  );
};

/** A hand showing `n` raised fingers (0..5). */
export const CountHand: React.FC<{ x: number; y: number; s?: number; n: number; skin?: string; glow?: string }> = ({ x, y, s = 1, n, skin = C.skin[0], glow }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {glow && <circle cx={0} cy={-20} r={80} fill={glow} opacity={0.12} />}
    <rect x={-34} y={-10} width={68} height={60} rx={22} fill={skin} />
    {[0, 1, 2, 3].map((i) => {
      const up = n > i + 1 || (n >= i + 2 && true);
      const raised = i + 2 <= n;
      const h = raised ? 56 : 20;
      const fx = -27 + i * 18;
      return <rect key={i} x={fx - 7} y={-10 - h + 6} width={14} height={h} rx={7} fill={skin} stroke="#00000018" strokeWidth={up ? 0 : 0} />;
    })}
    <rect x={-62} y={4} width={36} height={16} rx={8} fill={skin} transform={`rotate(${n >= 1 ? -55 : -10} -30 12)`} />
    <rect x={-26} y={46} width={52} height={40} rx={10} fill="#3B47A0" />
  </g>
);

/** Head in profile wearing an EEG cap; electrodes blink. Faces +x. */
export const EegHead: React.FC<{ x: number; y: number; s?: number; now: number; p?: number; skin?: string }> = ({ x, y, s = 1, now, p = 1, skin = C.skin[2] }) => {
  if (p <= 0.001) return null;
  const el: [number, number][] = [
    [-40, -96],
    [0, -104],
    [40, -92],
    [-70, -64],
    [-26, -70],
    [20, -72],
    [62, -60],
    [-84, -22],
    [-44, -34],
    [0, -40],
    [44, -30],
  ];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={clamp(p)}>
      <rect x={-40} y={60} width={80} height={70} rx={30} fill="#5B6CD8" />
      <ellipse cx={0} cy={-20} rx={96} ry={104} fill={skin} />
      <path d="M 92 -6 Q 112 6 94 22" fill={skin} />
      <circle cx={56} cy={-20} r={6} fill={C.ink} />
      <path d="M 62 34 Q 74 30 82 24" stroke={C.ink} strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d="M -96 -20 C -96 -110 -40 -130 0 -128 C 50 -128 96 -100 96 -30 C 60 -64 -40 -66 -96 -20 Z" fill="#2E3768" />
      {el.map(([ex, ey], i) => {
        const on = Math.sin(now * 6 + i * 1.9) > 0.3;
        return (
          <g key={i}>
            <circle cx={ex} cy={ey} r={9} fill={on ? "#FFD23F" : "#C9C4E0"} />
            <circle cx={ex} cy={ey} r={4} fill="#1A2045" />
          </g>
        );
      })}
      <path d="M -60 -40 C -140 -20 -150 60 -180 90" stroke="#9AA0BF" strokeWidth={4} fill="none" />
      <path d="M -40 -30 C -120 0 -130 70 -170 104" stroke="#9AA0BF" strokeWidth={4} fill="none" />
    </g>
  );
};

/** A raw EEG trace drawn left to right up to `p`. */
export const RawTrace: React.FC<{ x: number; y: number; w: number; p: number; now: number; color?: string; seed?: number }> = ({ x, y, w, p, now, color = "#C9C4E0", seed = 0 }) => {
  if (p <= 0.001) return null;
  const n = 90;
  const pts: string[] = [];
  for (let i = 0; i <= n * clamp(p); i++) {
    const t = i / n;
    const v = Math.sin(t * 40 + seed + now * 3) * 8 + Math.sin(t * 97 + seed * 3) * 5 + Math.sin(t * 13 + now) * 6;
    pts.push(`${i === 0 ? "M" : "L"} ${(x + t * w).toFixed(1)} ${(y + v).toFixed(1)}`);
  }
  return <path d={pts.join(" ")} stroke={color} strokeWidth={2.5} fill="none" opacity={0.9} />;
};

/**
 * Two illustrative ERP curves (motor vs visual concepts) on the ErpAxis
 * frame: identical until `onset`, an early difference window and an optional
 * later one after 300 ms. Shape is decorative; only the times are the paper's.
 */
export const DiffWaves: React.FC<{
  x0: number;
  x1: number;
  y: number;
  maxMs?: number;
  /** drawn up to this many ms */
  upTo: number;
  onset?: number;
  late?: number;
  cA: string;
  cB: string;
}> = ({ x0, x1, y, maxMs = 600, upTo, onset = 178, late = 0, cA, cB }) => {
  if (upTo <= 0) return null;
  const X = (ms: number) => x0 + (ms / maxMs) * (x1 - x0);
  const bump = (ms: number, a: number, b: number) => (ms <= a || ms >= b ? 0 : Math.sin(((ms - a) / (b - a)) * Math.PI));
  const base = (ms: number) =>
    Math.sin(ms / 38 + 1) * 7 + Math.sin(ms / 13 + 2) * 3 - 34 * Math.exp(-(((ms - 110) / 35) ** 2)) + 46 * Math.exp(-(((ms - 220) / 70) ** 2));
  const d = (ms: number) => 26 * bump(ms, onset, 340) + 32 * late * bump(ms, 300, 590);
  const a: string[] = [];
  const b: string[] = [];
  const n = 150;
  for (let k = 0; k <= n; k++) {
    const ms = (k / n) * maxMs;
    if (ms > upTo) break;
    const yb = y - 120 - base(ms);
    a.push(`${k === 0 ? "M" : "L"} ${X(ms).toFixed(1)} ${(yb - d(ms)).toFixed(1)}`);
    b.push(`${k === 0 ? "M" : "L"} ${X(ms).toFixed(1)} ${(yb + d(ms) * 0.8).toFixed(1)}`);
  }
  return (
    <g>
      <path d={b.join(" ")} stroke={cB} strokeWidth={4} fill="none" strokeLinejoin="round" />
      <path d={a.join(" ")} stroke={cA} strokeWidth={4} fill="none" strokeLinejoin="round" />
    </g>
  );
};

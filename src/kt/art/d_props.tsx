import React from "react";
import { clamp } from "../engine/time";
import { C } from "../theme";
import { Person, blinkAt } from "./Person";

/**
 * Props for part D: the false-belief room (a chest of drawers and a
 * cupboard), a table to lift together, and a few small helpers.
 * All flat SVG, drawn around (0,0) standing on the floor.
 */

/** Chest of drawers; `open` slides the top drawer out (0..1). */
export const Dresser: React.FC<{ x: number; y: number; s?: number; open?: number; glow?: string; glowA?: number; children?: React.ReactNode }> = ({
  x,
  y,
  s = 1,
  open = 0,
  glow,
  glowA = 0,
  children,
}) => {
  const o = clamp(open) * 46;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {glow && glowA > 0 && <rect x={-104} y={-186} width={208} height={190} rx={22} fill={glow} opacity={0.18 * glowA} />}
      <ellipse cx={0} cy={2} rx={96} ry={9} fill="rgba(0,0,0,0.25)" />
      <rect x={-90} y={-170} width={180} height={170} rx={10} fill="#7A5236" />
      <rect x={-90} y={-170} width={180} height={14} rx={6} fill="#8E6343" />
      {/* lower drawers */}
      {[1, 2].map((i) => (
        <g key={i}>
          <rect x={-78} y={-150 + i * 50} width={156} height={42} rx={6} fill="#946846" />
          <rect x={-16} y={-133 + i * 50} width={32} height={8} rx={4} fill="#5B3A22" />
        </g>
      ))}
      {/* top drawer: interior then the sliding front */}
      <rect x={-78} y={-150} width={156} height={42} rx={6} fill="#3B2617" />
      {children}
      <g transform={`translate(0 ${o * 0.7})`}>
        <rect x={-78 - o * 0.1} y={-150} width={156 + o * 0.2} height={42} rx={6} fill="#A3764F" />
        <rect x={-16} y={-133} width={32} height={8} rx={4} fill="#5B3A22" />
      </g>
    </g>
  );
};

/** Tall cupboard; `open` swings the right door (0..1); `xray` makes the doors see-through. */
export const Cupboard: React.FC<{ x: number; y: number; s?: number; open?: number; xray?: number; glow?: string; glowA?: number; children?: React.ReactNode }> = ({
  x,
  y,
  s = 1,
  open = 0,
  xray = 0,
  glow,
  glowA = 0,
  children,
}) => {
  const o = clamp(open);
  const doorA = 1 - clamp(xray) * 0.75;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {glow && glowA > 0 && <rect x={-104} y={-318} width={208} height={322} rx={22} fill={glow} opacity={0.18 * glowA} />}
      <ellipse cx={0} cy={2} rx={100} ry={9} fill="rgba(0,0,0,0.25)" />
      <rect x={-92} y={-300} width={184} height={300} rx={10} fill="#5E6FA8" />
      <rect x={-80} y={-286} width={160} height={274} rx={6} fill="#2B3468" />
      <rect x={-80} y={-170} width={160} height={8} fill="#46528F" />
      {children}
      {/* left door */}
      <rect x={-80} y={-286} width={80} height={274} rx={6} fill="#7385C4" opacity={doorA} />
      <circle cx={-10} cy={-150} r={5} fill="#E9E6F5" opacity={doorA} />
      {/* right door swings open (drawn as a narrowing panel) */}
      <g transform={`translate(80 0) scale(${1 - o * 0.85} 1) translate(-80 0)`}>
        <rect x={0} y={-286} width={80} height={274} rx={6} fill={o > 0.05 ? "#8C9BD6" : "#7385C4"} opacity={doorA} />
        <circle cx={10} cy={-150} r={5} fill="#E9E6F5" opacity={doorA} />
      </g>
    </g>
  );
};

/** A low table two people can lift. `lift` raises it (0..1). */
export const Table: React.FC<{ x: number; y: number; s?: number; lift?: number }> = ({ x, y, s = 1, lift = 0 }) => {
  const h = clamp(lift) * 60;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={2} rx={130 - h * 0.5} ry={10} fill="rgba(0,0,0,0.25)" />
      <g transform={`translate(0 ${-h})`}>
        <rect x={-130} y={-92} width={260} height={18} rx={6} fill="#C28A55" />
        <rect x={-112} y={-74} width={16} height={74} rx={4} fill="#9C6C40" />
        <rect x={96} y={-74} width={16} height={74} rx={4} fill="#9C6C40" />
      </g>
    </g>
  );
};

/** Little walking cycle: vertical bob and a tilt while x is changing. */
export const walkBob = (now: number, moving: boolean): { dy: number; lean: number } =>
  moving ? { dy: -Math.abs(Math.sin(now * 9)) * 6, lean: Math.sin(now * 9) * 3 } : { dy: 0, lean: 0 };

/** Curved arrow from (x1,y1) to (x2,y2), drawn up to fraction p. */
export const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; bend?: number; color?: string; p?: number; w?: number; dash?: string }> = ({
  x1,
  y1,
  x2,
  y2,
  bend = 0.25,
  color = C.text,
  p = 1,
  w = 4,
  dash,
}) => {
  if (p <= 0.001) return null;
  const mx = (x1 + x2) / 2 - (y2 - y1) * bend;
  const my = (y1 + y2) / 2 + (x2 - x1) * bend;
  const pp = clamp(p);
  // point along the quadratic at t = pp
  const qx = (t: number) => (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2;
  const qy = (t: number) => (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2;
  const steps = 24;
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * pp;
    pts.push(`${i === 0 ? "M" : "L"} ${qx(t).toFixed(1)} ${qy(t).toFixed(1)}`);
  }
  const ex = qx(pp);
  const ey = qy(pp);
  const dx = ex - qx(Math.max(0, pp - 0.04));
  const dy = ey - qy(Math.max(0, pp - 0.04));
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  return (
    <g>
      <path d={pts.join(" ")} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeDasharray={dash} />
      {pp > 0.9 && <polygon points="0,-8 16,0 0,8" fill={color} transform={`translate(${ex} ${ey}) rotate(${ang})`} />}
    </g>
  );
};

/** Mouth / lips glyph for the lip-movement localizer. */
export const Lips: React.FC<{ x?: number; y?: number; s?: number; c?: string; open?: number }> = ({ x = 0, y = 0, s = 1, c = "#FF9B3D", open = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d={`M -40 0 Q -20 ${-18 - open * 4} 0 -10 Q 20 ${-18 - open * 4} 40 0 Q 20 ${18 + open * 10} 0 ${16 + open * 10} Q -20 ${18 + open * 10} -40 0 Z`} fill={c} />
    <path d={`M -36 0 Q 0 ${4 + open * 8} 36 0`} stroke={C.ink} strokeWidth={3} fill="none" opacity={0.6} />
  </g>
);

/** Squeezable hand-training ball. */
export const Ball: React.FC<{ x?: number; y?: number; s?: number; c?: string; squeeze?: number }> = ({ x = 0, y = 0, s = 1, c = "#FF9B3D", squeeze = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse rx={30 + squeeze * 6} ry={30 - squeeze * 8} fill={c} />
    <ellipse cx={-9} cy={-10} rx={8} ry={5} fill="#fff" opacity={0.35} />
  </g>
);

/** Head in profile with an EEG cap: electrodes and a cable bundle. */
export const EegHead: React.FC<{ x: number; y: number; s?: number; now?: number; live?: number }> = ({ x, y, s = 1, now = 0, live = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -70 60 C -96 10 -86 -70 -10 -86 C 60 -98 96 -40 86 10 C 82 30 92 40 100 52 C 104 58 96 62 88 62 C 88 76 84 88 70 90 L 40 92 L 36 120 L -50 120 C -50 100 -58 80 -70 60 Z" fill={C.skin[1]} />
    <path d="M -80 0 C -84 -60 -40 -96 10 -94 C 60 -92 92 -56 90 -6 C 40 -26 -30 -30 -80 0 Z" fill="#E9E6F5" opacity={0.92} />
    {[
      [-60, -30],
      [-36, -62],
      [0, -78],
      [36, -70],
      [64, -44],
      [-20, -40],
      [20, -46],
      [52, -18],
      [-50, -6],
    ].map(([ex, ey], i) => (
      <g key={i}>
        <circle cx={ex} cy={ey} r={7} fill="#6D76A3" />
        <circle cx={ex} cy={ey} r={4} fill={live > 0 && Math.sin(now * 8 + i * 1.3) > 0.3 ? "#FFD23F" : "#2B3366"} />
      </g>
    ))}
    <path d="M -76 10 C -110 40 -120 90 -130 130" stroke="#6D76A3" strokeWidth={6} fill="none" />
  </g>
);

/** Wrapped present, used as "something the child expected". */
export const Gift: React.FC<{ x?: number; y?: number; s?: number; c?: string; o?: number }> = ({ x = 0, y = 0, s = 1, c = "#7FA7FF", o = 1 }) =>
  o <= 0.001 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      <rect x={-34} y={-18} width={68} height={50} rx={5} fill={c} />
      <rect x={-40} y={-32} width={80} height={18} rx={4} fill={c} />
      <rect x={-6} y={-32} width={12} height={64} fill="#F6F2EA" />
      <path d="M 0 -32 C -24 -58 -38 -34 0 -32 C 38 -34 24 -58 0 -32 Z" fill="none" stroke="#F6F2EA" strokeWidth={6} />
    </g>
  );

/**
 * Two people lifting a table together. `lift` 0..1 raises the table and the
 * arms follow it; `reach` 0..1 brings the arms from rest to the table edge.
 */
export const TableLift: React.FC<{
  x: number;
  y: number;
  s?: number;
  lift?: number;
  reach?: number;
  now: number;
  a?: { body: string; skin: string; hair: string };
  b?: { body: string; skin: string; hair: string };
  exprA?: "neutral" | "happy" | "think" | "focus";
  exprB?: "neutral" | "happy" | "think" | "focus";
}> = ({ x, y, s = 1, lift = 0, reach = 1, now, a, b, exprA = "focus", exprB = "focus" }) => {
  const L = clamp(lift);
  const R = clamp(reach);
  const arm = 8 + R * (45 + L * 55 - 8);
  const el = R * 20;
  const A = a ?? { body: "#4E7BD8", skin: C.skin[1], hair: "#2A1C14" };
  const B = b ?? { body: "#D65A5A", skin: C.skin[3], hair: "#1E1830" };
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Table x={0} y={0} s={0.8} lift={L} />
      <Person x={-164} y={0} s={0.8} body={A.body} skin={A.skin} hair={A.hair} hairStyle="short" face={1} expr={exprA} armR={arm} elbowR={el} blink={blinkAt(now, 2)} />
      <Person x={164} y={0} s={0.8} body={B.body} skin={B.skin} hair={B.hair} hairStyle="long" face={-1} expr={exprB} armL={arm} elbowL={el} blink={blinkAt(now, 7)} />
    </g>
  );
};

import React from "react";
import { clamp, hash } from "../engine/time";
import { C } from "../theme";

/**
 * Drawings used by the closing part (indirect grounding, RSA, causality,
 * lesions, DMN). Flat SVG, no filters.
 */

/** A small "representation": a cluster of coloured dots, like the model's boxes. */
export const DotCluster: React.FC<{
  x: number;
  y: number;
  colors: string[];
  s?: number;
  p?: number;
  dashed?: boolean;
  box?: boolean;
  now?: number;
}> = ({ x, y, colors, s = 1, p = 1, dashed = false, box = true, now = 0 }) => {
  if (p <= 0.001) return null;
  const pos = [
    [-24, -12],
    [6, -18],
    [-4, 8],
    [26, 4],
    [-26, 20],
    [14, 22],
  ];
  return (
    <g transform={`translate(${x} ${y}) scale(${s * (0.7 + 0.3 * clamp(p))})`} opacity={clamp(p * 1.4)}>
      {box && (
        <rect
          x={-50}
          y={-36}
          width={100}
          height={72}
          rx={16}
          fill={C.bgLift}
          stroke={dashed ? C.muted : "#D8D2FF"}
          strokeWidth={3}
          strokeDasharray={dashed ? "8 7" : undefined}
        />
      )}
      {colors.slice(0, 6).map((c, i) => (
        <circle
          key={i}
          cx={pos[i][0] + Math.sin(now * 1.4 + i) * 1.5}
          cy={pos[i][1] + Math.cos(now * 1.2 + i) * 1.5}
          r={9}
          fill={c}
          opacity={dashed ? 0.75 : 1}
        />
      ))}
    </g>
  );
};

/** The moon scene drawn inside a thought bubble. Local box 0..w × 0..h. */
export const MoonScene: React.FC<{
  w: number;
  h: number;
  now: number;
  /** 0..1 along the long jump arc. */
  jump: number;
  /** Strength of the gravity arrow, 1 = earth-like, 0.35 = moon. */
  grav: number;
  gravP: number;
  float: number;
}> = ({ w, h, now, jump, grav, gravP, float }) => {
  const groundY = h - 60;
  const x0 = 90;
  const x1 = w - 110;
  const fx = x0 + (x1 - x0) * jump;
  const arc = Math.sin(Math.PI * jump) * 120;
  const fy = groundY - arc - float * (10 + Math.sin(now * 2) * 6);
  return (
    <g>
      <rect x={0} y={0} width={w} height={h} fill="#0A0D24" />
      {Array.from({ length: 22 }).map((_, i) => (
        <circle key={i} cx={hash(i * 2.3) * w} cy={hash(i * 4.1) * (h - 90)} r={1 + hash(i) * 1.6} fill="#fff" opacity={0.35 + 0.3 * hash(i * 7)} />
      ))}
      {/* earth far away */}
      <circle cx={w - 80} cy={70} r={30} fill="#3B7DD8" />
      <path d={`M ${w - 98} 58 C ${w - 84} 50 ${w - 74} 66 ${w - 62} 60 C ${w - 60} 74 ${w - 80} 84 ${w - 92} 78 Z`} fill="#4FD88B" />
      {/* moon ground */}
      <path d={`M -10 ${groundY} C ${w * 0.3} ${groundY - 14} ${w * 0.7} ${groundY - 10} ${w + 10} ${groundY + 4} L ${w + 10} ${h + 10} L -10 ${h + 10} Z`} fill="#C9CCD8" />
      {[
        [0.18, 22, 7],
        [0.46, 34, 9],
        [0.74, 18, 6],
        [0.9, 26, 8],
      ].map(([cx, rx, ry], i) => (
        <ellipse key={i} cx={(cx as number) * w} cy={groundY + 24 + i * 3} rx={rx as number} ry={ry as number} fill="#A7ABBD" />
      ))}
      {/* jump trail */}
      {jump > 0.02 && (
        <path
          d={Array.from({ length: 30 })
            .map((_, i) => {
              const k = (i / 29) * jump;
              return `${i === 0 ? "M" : "L"} ${(x0 + (x1 - x0) * k).toFixed(1)} ${(groundY - Math.sin(Math.PI * k) * 120 - 30).toFixed(1)}`;
            })
            .join(" ")}
          stroke="#FF9B3D"
          strokeWidth={3}
          strokeDasharray="6 8"
          fill="none"
          opacity={0.7}
        />
      )}
      {/* little astronaut */}
      <g transform={`translate(${fx} ${fy})`}>
        <ellipse cx={0} cy={arc > 4 ? arc + 4 : 4} rx={20} ry={4} fill="#000" opacity={0.18} />
        <rect x={-14} y={-46} width={28} height={36} rx={12} fill="#F6F2EA" />
        <rect x={-12} y={-12} width={9} height={14} rx={4} fill="#DCD6E8" transform={`rotate(${Math.sin(jump * 9) * 20} -8 -12)`} />
        <rect x={3} y={-12} width={9} height={14} rx={4} fill="#DCD6E8" transform={`rotate(${-Math.sin(jump * 9) * 20} 8 -12)`} />
        <circle cx={0} cy={-60} r={17} fill="#F6F2EA" />
        <rect x={-10} y={-68} width={20} height={14} rx={6} fill="#5CC8F2" />
      </g>
      {/* gravity arrow */}
      {gravP > 0.01 && (
        <g opacity={gravP} transform={`translate(${fx + 46} ${fy - 50})`}>
          <line x1={0} y1={0} x2={0} y2={70 * grav} stroke="#5CC8F2" strokeWidth={6} strokeLinecap="round" />
          <path d={`M -10 ${70 * grav - 6} L 0 ${70 * grav + 8} L 10 ${70 * grav - 6} Z`} fill="#5CC8F2" />
        </g>
      )}
    </g>
  );
};

/**
 * A similarity matrix. `vals[i][j]` in 0..1; rendered as a grid of cells
 * whose fill strength is the value.
 */
export const SimMatrix: React.FC<{
  x: number;
  y: number;
  cell: number;
  vals: number[][];
  color: string;
  p?: number;
  highlight?: number;
  hiCells?: [number, number][];
  border?: string;
}> = ({ x, y, cell, vals, color, p = 1, highlight = 0, hiCells = [], border = C.line }) => {
  if (p <= 0.001) return null;
  const n = vals.length;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-4} y={-4} width={n * cell + 8} height={n * cell + 8} rx={8} fill={C.bgDeep} stroke={border} strokeWidth={2} opacity={clamp(p * 2)} />
      {vals.map((row, i) =>
        row.map((v, j) => {
          const order = (i + j) / (2 * n);
          const k = clamp((p - order * 0.6) / 0.4);
          if (k <= 0.001) return null;
          return <rect key={`${i}-${j}`} x={j * cell + 1.5} y={i * cell + 1.5} width={cell - 3} height={cell - 3} rx={3} fill={color} opacity={(0.08 + 0.92 * v) * k} />;
        }),
      )}
      {highlight > 0.01 &&
        hiCells.map(([i, j], k) => (
          <rect key={k} x={j * cell} y={i * cell} width={cell} height={cell} rx={4} fill="none" stroke="#fff" strokeWidth={3} opacity={highlight} />
        ))}
    </g>
  );
};

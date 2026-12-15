import React from "react";
import { clamp, hash } from "../engine/time";
import { C, MOD } from "../theme";
import { Notes } from "./icons";

/**
 * Drawings for the lesion scene: a five-bar "deficit profile" by concept
 * type, and the orchestra analogy (one instrument vs the coordination of all).
 */

export const TYPE_COLORS = [MOD.sensory, MOD.motor, MOD.emotion, MOD.mental, MOD.social];
export const TYPE_HE = ["חושי", "מוטורי", "רגשי", "מנטלי", "חברתי"];

/**
 * Performance per concept type. The dashed outline is the intact level, the
 * fill is what is left. Bars are laid out right-to-left in TYPE order.
 */
export const ConceptBars: React.FC<{ x: number; y: number; vals: number[]; p?: number; h?: number; gap?: number; warn?: number[] }> = ({
  x,
  y,
  vals,
  p = 1,
  h = 150,
  gap = 58,
  warn = [],
}) => {
  if (p <= 0.001) return null;
  const n = vals.length;
  return (
    <g transform={`translate(${x} ${y})`} opacity={clamp(p)}>
      <line x1={-(n * gap) / 2 - 6} y1={0} x2={(n * gap) / 2 + 6} y2={0} stroke={C.muted} strokeWidth={2} />
      {vals.map((v, i) => {
        const bx = ((n - 1) / 2 - i) * gap;
        const fh = h * clamp(v) * clamp(p * 1.4);
        const w = warn[i] ?? 0;
        return (
          <g key={i}>
            <rect x={bx - 18} y={-h} width={36} height={h} rx={7} fill="none" stroke={TYPE_COLORS[i]} strokeOpacity={0.45} strokeWidth={2} strokeDasharray="5 5" />
            <rect x={bx - 18} y={-fh} width={36} height={fh} rx={7} fill={TYPE_COLORS[i]} />
            {w > 0.01 && <circle cx={bx} cy={-h - 20} r={9 * clamp(w)} fill={C.warn} />}
            <circle cx={bx} cy={20} r={8} fill={TYPE_COLORS[i]} />
          </g>
        );
      })}
    </g>
  );
};

const PLAYERS = [
  { dx: 250, dy: -6 },
  { dx: 125, dy: -54 },
  { dx: 0, dy: -72 },
  { dx: -125, dy: -54 },
  { dx: -250, dy: -6 },
];

/**
 * Five players in the modal colours and a grey conductor (the hub).
 * `muteOne` silences player 1 (motor); `lost` takes the conductor out,
 * so every part keeps playing but out of step.
 */
export const Orchestra: React.FC<{ x: number; y: number; now: number; p?: number; muteOne?: number; lost?: number }> = ({
  x,
  y,
  now,
  p = 1,
  muteOne = 0,
  lost = 0,
}) => {
  if (p <= 0.001) return null;
  const sway = Math.sin(now * 3.2) * (1 - lost);
  return (
    <g transform={`translate(${x} ${y})`} opacity={clamp(p)}>
      {PLAYERS.map((pl, i) => {
        const muted = i === 1 ? muteOne : 0;
        const col = TYPE_COLORS[i];
        const bodyCol = muted > 0.5 ? "#4A5072" : col;
        // In step: all notes share one phase. Lost: each part drifts.
        const phase = (now * 0.7 + (lost > 0.5 ? hash(i + 3) * 0.9 : 0)) % 1;
        const jitter = lost * (hash(i * 7 + Math.floor(now * 2)) - 0.5) * 50;
        return (
          <g key={i} transform={`translate(${pl.dx} ${pl.dy})`}>
            <rect x={-26} y={-6} width={52} height={62} rx={20} fill={bodyCol} />
            <circle cx={0} cy={-26} r={20} fill={muted > 0.5 ? "#6A6F8E" : C.skin[i % C.skin.length]} />
            {/* a plain instrument shape */}
            <rect x={-34} y={18} width={68} height={12} rx={6} fill="#F6F2EA" opacity={muted > 0.5 ? 0.3 : 0.85} />
            {[0, 0.5].map((off) => {
              const f = (phase + off) % 1;
              const o = (1 - muted) * Math.sin(f * Math.PI);
              if (o <= 0.02) return null;
              return (
                <Notes
                  key={off}
                  c={col}
                  s={0.26}
                  x={10 + jitter * (off ? 1 : -0.6) + lost * Math.sin(now * (2 + i)) * 12}
                  y={-60 - f * 70}
                  r={lost * (hash(i + off * 10) - 0.5) * 70}
                  o={o}
                />
              );
            })}
            {muted > 0.01 && (
              <g opacity={muted}>
                <line x1={-18} y1={-80} x2={18} y2={-44} stroke={C.warn} strokeWidth={6} strokeLinecap="round" />
                <line x1={18} y1={-80} x2={-18} y2={-44} stroke={C.warn} strokeWidth={6} strokeLinecap="round" />
              </g>
            )}
          </g>
        );
      })}
      {/* conductor, seen from behind */}
      <g transform="translate(0 120)" opacity={1 - lost * 0.55}>
        <rect x={-30} y={-10} width={60} height={74} rx={22} fill={MOD.amodal} />
        <circle cx={0} cy={-32} r={22} fill="#3B3355" />
        <g transform={`translate(24 0) rotate(${-40 + sway * 26})`}>
          <line x1={0} y1={0} x2={0} y2={-46} stroke={MOD.amodal} strokeWidth={10} strokeLinecap="round" />
          <line x1={0} y1={-46} x2={0} y2={-86} stroke="#F6F2EA" strokeWidth={3} strokeLinecap="round" />
        </g>
        {lost > 0.01 && (
          <g opacity={lost}>
            <circle cx={0} cy={10} r={52} fill="none" stroke={C.warn} strokeWidth={5} strokeDasharray="10 8" />
          </g>
        )}
      </g>
    </g>
  );
};

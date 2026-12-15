import React from "react";
import { clamp } from "../engine/time";
import { C, MOD } from "../theme";

/**
 * The hierarchical multiple representation framework, after Fig. 2 of
 * Kiefer & Trumpp (2026). Topology is the paper's: one amodal hub at the
 * top; a language node linked to the hub and to the visual and motor nodes;
 * two multimodal nodes, one over visual + motor and one over emotions,
 * mental states and social cognition. Colours follow the film's code
 * instead of the paper's red/blue/green, and the multimodal boxes carry the
 * colours of the modal systems they integrate.
 *
 * Every element has a fixed position, so each return of the model looks the
 * same and is recognisable at a glance.
 */

export type NodeKey = "amodal" | "language" | "mmL" | "mmR" | "visual" | "motor" | "emotion" | "mental" | "social";

export const NODES: Record<NodeKey, { x: number; y: number; dots: string[]; he: string; en: string; level: 0 | 1 | 2 | 3 }> = {
  amodal: { x: 700, y: 118, dots: Array(5).fill(MOD.amodal), he: "מוקד אמודלי", en: "amodal hub", level: 3 },
  language: { x: 452, y: 232, dots: Array(5).fill(MOD.language), he: "שפה", en: "language", level: 2 },
  mmL: { x: 590, y: 362, dots: [MOD.sensory, MOD.motor, MOD.sensory, MOD.motor, MOD.sensory], he: "", en: "", level: 1 },
  mmR: { x: 850, y: 318, dots: [MOD.emotion, MOD.mental, MOD.social, MOD.mental, MOD.emotion], he: "", en: "", level: 1 },
  visual: { x: 330, y: 492, dots: Array(5).fill(MOD.sensory), he: "ראייה", en: "visual", level: 0 },
  motor: { x: 524, y: 572, dots: Array(5).fill(MOD.motor), he: "מוטורי", en: "motor", level: 0 },
  emotion: { x: 770, y: 604, dots: Array(5).fill(MOD.emotion), he: "רגשות", en: "emotions", level: 0 },
  mental: { x: 948, y: 524, dots: Array(5).fill(MOD.mental), he: "מצבים מנטליים", en: "mental states", level: 0 },
  social: { x: 1110, y: 446, dots: Array(5).fill(MOD.social), he: "קוגניציה חברתית", en: "social cognition", level: 0 },
};

export const EDGES: [NodeKey, NodeKey][] = [
  ["amodal", "language"],
  ["amodal", "mmL"],
  ["amodal", "mmR"],
  ["language", "visual"],
  ["language", "motor"],
  ["mmL", "visual"],
  ["mmL", "motor"],
  ["mmR", "emotion"],
  ["mmR", "mental"],
  ["mmR", "social"],
];

export const LEVELS = [
  { he: "ייצוגים מודליים", en: "modal representations", color: "#F6F2EA", y: 540 },
  { he: "ייצוגים מולטימודליים", en: "multimodal representations", color: "#D8D2FF", y: 340 },
  { he: "ייצוגים לשוניים", en: "language representations", color: MOD.language, y: 232 },
  { he: "ייצוגים אמודליים", en: "amodal representations", color: MOD.amodal, y: 118 },
];

const BW = 128;
const BH = 78;
const DOT = [
  [-26, -14],
  [4, -20],
  [-6, 6],
  [28, 2],
  [-28, 20],
];

const edgeColor = (a: NodeKey, b: NodeKey): string => {
  const low = NODES[a].level < NODES[b].level ? a : b;
  return NODES[low].dots[0];
};

export type ModelState = {
  /** Visibility of each node, 0..1. */
  show?: Partial<Record<NodeKey, number>>;
  /** Activation glow per node, 0..1. */
  act?: Partial<Record<NodeKey, number>>;
  /** Visibility of edges, keyed "a-b". Defaults to min(show a, show b). */
  edge?: Partial<Record<string, number>>;
  /** Activation flowing along edges, keyed "a-b". */
  flow?: Partial<Record<string, number>>;
  labels?: number;
  levelLabels?: [number, number, number, number];
  dimOthers?: number;
};

export const Model: React.FC<ModelState & { now: number; x?: number; y?: number; s?: number; opacity?: number }> = ({
  now,
  show = {},
  act = {},
  edge = {},
  flow = {},
  labels = 1,
  levelLabels = [0, 0, 0, 0],
  x = 0,
  y = 0,
  s = 1,
  opacity = 1,
  dimOthers = 0,
}) => {
  if (opacity <= 0.001) return null;
  const sv = (k: NodeKey) => clamp(show[k] ?? 0);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}>
      {/* level guides */}
      {LEVELS.map((L, i) =>
        levelLabels[i] > 0.001 ? (
          <line key={i} x1={40} y1={L.y} x2={1240} y2={L.y} stroke={L.color} strokeWidth={1.5} strokeDasharray="4 10" opacity={0.25 * levelLabels[i]} />
        ) : null,
      )}
      {EDGES.map(([a, b]) => {
        const key = `${a}-${b}`;
        const v = clamp(edge[key] ?? Math.min(sv(a), sv(b)));
        if (v <= 0.001) return null;
        const A = NODES[a];
        const B = NODES[b];
        const ax = A.x;
        const ay = A.y + BH / 2;
        const bx = B.x;
        const by = B.y - BH / 2;
        const len = Math.hypot(bx - ax, by - ay);
        const f = clamp(flow[key] ?? 0);
        const col = edgeColor(a, b);
        const dimmed = dimOthers > 0 && Math.max(act[a] ?? 0, act[b] ?? 0) < 0.3 ? 1 - dimOthers * 0.7 : 1;
        return (
          <g key={key} opacity={dimmed}>
            <line x1={ax} y1={ay} x2={ax + (bx - ax) * v} y2={ay + (by - ay) * v} stroke="#AEB5D8" strokeWidth={3} strokeLinecap="round" />
            {f > 0.01 && (
              <line
                x1={ax}
                y1={ay}
                x2={bx}
                y2={by}
                stroke={col}
                strokeWidth={6}
                strokeLinecap="round"
                strokeDasharray={`14 ${22}`}
                strokeDashoffset={-((now * 60) % 36)}
                opacity={f}
              />
            )}
            {len < 0 ? null : null}
          </g>
        );
      })}
      {(Object.keys(NODES) as NodeKey[]).map((k) => {
        const N = NODES[k];
        const v = sv(k);
        if (v <= 0.001) return null;
        const a = clamp(act[k] ?? 0);
        const border = k === "mmL" || k === "mmR" ? "#D8D2FF" : N.dots[0];
        const dimmed = dimOthers > 0 && a < 0.3 ? 1 - dimOthers * 0.65 : 1;
        const sc = 0.6 + 0.4 * v + a * 0.08;
        return (
          <g key={k} transform={`translate(${N.x} ${N.y}) scale(${sc})`} opacity={Math.min(1, v * 1.4) * dimmed}>
            {a > 0.01 && (
              <>
                <rect x={-BW / 2 - 18} y={-BH / 2 - 18} width={BW + 36} height={BH + 36} rx={30} fill={border} opacity={0.12 * a} />
                <rect x={-BW / 2 - 9} y={-BH / 2 - 9} width={BW + 18} height={BH + 18} rx={24} fill={border} opacity={0.22 * a} />
              </>
            )}
            <rect x={-BW / 2} y={-BH / 2} width={BW} height={BH} rx={16} fill={C.bgLift} stroke={border} strokeWidth={3.5} />
            {N.dots.map((col, i) => (
              <circle key={i} cx={DOT[i][0]} cy={DOT[i][1]} r={10.5} fill={col} opacity={0.55 + 0.45 * Math.max(a, 0.6)} />
            ))}
          </g>
        );
      })}
    </g>
  );
};

/** Labels for the model's nodes as HTML, positioned for a model drawn at (x, y, s). */
export const modelLabelPos = (k: NodeKey, x = 0, y = 0, s = 1): { x: number; y: number } => {
  const N = NODES[k];
  const below = N.level === 0;
  return { x: x + N.x * s, y: y + (N.y + (below ? BH / 2 + 22 : -BH / 2 - 20)) * s };
};

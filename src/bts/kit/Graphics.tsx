import React from "react";
import { clamp01, hash, ramp } from "../engine";
import { C, SANS, SERIF } from "../theme";
import { Icon, IconName } from "./Icons";

/* ------------------------------------------------------------------ pipeline */

export const PIPE: { icon: IconName; color: string }[] = [
  { icon: "doc", color: C.ink },
  { icon: "script", color: C.ink },
  { icon: "mic", color: C.voice },
  { icon: "voice", color: C.amber },
  { icon: "sound", color: C.sound },
  { icon: "edit", color: C.clipVideo },
];

export const pipeX = (i: number): number => 300 + i * 264;

/**
 * The production as six stations, left to right. `lit[i]` brings a station
 * up; `link[i]` draws the connection from station i to i+1.
 */
export const Pipeline: React.FC<{
  readonly lit: readonly number[];
  readonly link: readonly number[];
  readonly y?: number;
  readonly appear?: number;
  /** Phase of the tokens travelling the links, and their opacity. */
  readonly flow?: number;
  readonly flowO?: number;
}> = ({ lit, link, y = 540, appear = 1, flow = 0, flowO = 0 }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
    {PIPE.slice(0, -1).map((_, i) => {
      const x0 = pipeX(i) + 84;
      const x1 = pipeX(i + 1) - 84;
      const p = clamp01(link[i] ?? 0);
      return (
        <g key={`l${i}`} opacity={appear}>
          <line x1={x0} x2={x1} y1={y} y2={y} stroke={C.dim} strokeWidth={3} strokeDasharray="2 10" strokeLinecap="round" />
          <line x1={x0} x2={x0 + (x1 - x0) * p} y1={y} y2={y} stroke={C.ink} strokeWidth={3} strokeLinecap="round" />
          {p >= 1 && flowO > 0 ? (
            <circle cx={x0 + (x1 - x0) * ((((flow + i * 0.13) % 1) + 1) % 1)} cy={y} r={7} fill={C.ink} opacity={flowO} />
          ) : null}
        </g>
      );
    })}
    {PIPE.map((n, i) => {
      const l = clamp01(lit[i] ?? 0);
      const x = pipeX(i);
      return (
        <g key={i} opacity={appear * (0.35 + 0.65 * l)}>
          <circle cx={x} cy={y} r={84} fill={C.stage} stroke={l > 0 ? n.color : C.dim} strokeWidth={3} />
          {l > 0 ? <circle cx={x} cy={y} r={84 + 14 * l} fill="none" stroke={n.color} strokeWidth={1.5} opacity={0.35 * l} /> : null}
          <foreignObject x={x - 50} y={y - 50} width={100} height={100}>
            <Icon name={n.icon} size={100} color={l > 0 ? n.color : C.dim} draw={0.25 + 0.75 * l} stroke={4.5} />
          </foreignObject>
        </g>
      );
    })}
  </svg>
);

/* ------------------------------------------------------------------ SCP mark */

/** A plain drawing of the Foundation's emblem: ring, inner ring, three arrows. */
export const ScpMark: React.FC<{ readonly size: number; readonly color: string; readonly style?: React.CSSProperties }> = ({
  size,
  color,
  style,
}) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100" style={style}>
    <circle r={40} fill="none" stroke={color} strokeWidth={7} />
    <circle r={15} fill="none" stroke={color} strokeWidth={6} />
    {[0, 120, 240].map((a) => (
      <g key={a} transform={`rotate(${a})`}>
        <rect x={-4} y={-46} width={8} height={18} fill={color} />
        <path d="M-10 -30 L0 -19 L10 -30 Z" fill={color} />
      </g>
    ))}
  </svg>
);

/* ------------------------------------------------------------------ paper */

export type Run = { text: string; at?: number; mark?: "emph" | "pause" | "same" | "changed" };

/**
 * Hebrew lines on paper, revealed word by word against narration times. A
 * line is a list of runs; each run can carry an appearance time and a mark.
 */
export const Paper: React.FC<{
  readonly T: number;
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  readonly kind: "doc" | "script";
  readonly lines: readonly Run[][];
  readonly head?: React.ReactNode;
  readonly marks?: number;
  readonly sameGlow?: number;
  readonly changedGlow?: number;
  readonly fontSize?: number;
  readonly style?: React.CSSProperties;
}> = ({ T, x, y, w, h, kind, lines, head, marks = 0, sameGlow = 0, changedGlow = 0, fontSize = 40, style }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      height: h,
      background: C.paper,
      borderRadius: 6,
      boxShadow: "0 30px 80px rgba(0,0,0,0.5)",
      direction: "rtl",
      padding: "48px 64px",
      boxSizing: "border-box",
      fontFamily: kind === "doc" ? SERIF : SANS,
      color: C.paperInk,
      ...style,
    }}
  >
    {head}
    {lines.map((line, li) => (
      <div key={li} style={{ fontSize, lineHeight: 1.55, marginBottom: kind === "script" ? 18 : 6, display: "flex", flexWrap: "wrap", gap: "0 0.28em" }}>
        {line.map((r, ri) => {
          const o = r.at === undefined ? 1 : ramp(T, r.at - 0.05, r.at + 0.2);
          const isSame = r.mark === "same";
          const isChanged = r.mark === "changed" || r.mark === "emph";
          const bg = isSame
            ? `rgba(234,162,58,${0.42 * sameGlow})`
            : isChanged
              ? `rgba(93,124,255,${0.3 * changedGlow})`
              : "transparent";
          return (
            <span
              key={ri}
              style={{
                opacity: o,
                position: "relative",
                background: bg,
                borderRadius: 4,
                fontWeight: r.mark === "emph" ? 600 : undefined,
              }}
            >
              {r.text}
              {r.mark === "emph" ? (
                <span
                  style={{
                    position: "absolute",
                    right: 0,
                    left: 0,
                    bottom: 2,
                    height: 4,
                    background: C.red,
                    transformOrigin: "right",
                    transform: `scaleX(${marks})`,
                  }}
                />
              ) : null}
              {r.mark === "pause" ? (
                <span style={{ color: C.red, fontWeight: 700, opacity: marks, marginRight: "0.3em" }}>/</span>
              ) : null}
            </span>
          );
        })}
      </div>
    ))}
  </div>
);

/** Split a sentence into word runs timed from a list of word start times. */
export const timed = (text: string, times: readonly number[], marks: Record<number, Run["mark"]> = {}): Run[] =>
  text.split(" ").map((t, i) => ({ text: t, at: times[Math.min(i, times.length - 1)], mark: marks[i] }));

/* ------------------------------------------------------------------ busts */

export type BustKind = "researcher" | "guard" | "director" | "subject";

/** A head-and-shoulders figure, flat, recognisable by costume alone. */
export const Bust: React.FC<{ readonly kind: BustKind; readonly size: number; readonly tint?: string; readonly style?: React.CSSProperties }> = ({
  kind,
  size,
  tint,
  style,
}) => {
  const skin = "#c9a58a";
  const skinShade = "#b08a6e";
  return (
    <svg width={size} height={size * 1.2} viewBox="0 0 200 240" style={{ overflow: "visible", ...style }}>
      {kind === "researcher" ? (
        <>
          <path d="M20 240 C24 180 60 160 100 160 C140 160 176 180 180 240 Z" fill="#e9ecef" />
          <path d="M100 162 L80 240 H120 Z" fill="#8a9bb0" />
          <path d="M100 162 L92 200 L100 240 L108 200 Z" fill="#46566b" />
          <path d="M70 168 L100 230 L64 240 Z M130 168 L100 230 L136 240 Z" fill="#d5d9de" />
          <rect x={86} y={130} width={28} height={36} fill={skinShade} />
          <ellipse cx={100} cy={100} rx={40} ry={48} fill={skin} />
          <path d="M60 96 C58 58 80 46 100 46 C122 46 142 58 140 96 C134 76 120 66 100 66 C82 66 66 76 60 96 Z" fill="#b9bcbf" />
          <g fill="none" stroke="#2a2a2a" strokeWidth={4}>
            <circle cx={84} cy={102} r={11} />
            <circle cx={116} cy={102} r={11} />
            <line x1={95} y1={102} x2={105} y2={102} />
          </g>
        </>
      ) : null}
      {kind === "guard" ? (
        <>
          <path d="M16 240 C20 176 58 158 100 158 C142 158 180 176 184 240 Z" fill="#2c3238" />
          <path d="M52 186 H148 V240 H52 Z" fill="#1d2226" />
          <rect x={64} y={196} width={22} height={16} rx={2} fill="#3a4248" />
          <rect x={114} y={196} width={22} height={16} rx={2} fill="#3a4248" />
          <rect x={86} y={130} width={28} height={34} fill={skinShade} />
          <ellipse cx={100} cy={104} rx={38} ry={45} fill={skin} />
          <path d="M56 100 C54 56 78 40 100 40 C122 40 146 56 144 100 L144 92 C130 84 70 84 56 92 Z" fill="#3b4249" />
          <rect x={54} y={88} width={92} height={10} rx={4} fill="#4a525a" />
        </>
      ) : null}
      {kind === "director" ? (
        <>
          <path d="M18 240 C22 178 60 160 100 160 C140 160 178 178 182 240 Z" fill="#1f2a3a" />
          <path d="M100 162 L84 240 H116 Z" fill="#f1f1f1" />
          <path d="M100 168 L93 182 L98 236 H102 L107 182 Z" fill={C.red} />
          <path d="M74 166 L100 214 L70 240 Z M126 166 L100 214 L130 240 Z" fill="#17202d" />
          <rect x={86} y={130} width={28} height={36} fill={skinShade} />
          <ellipse cx={100} cy={100} rx={40} ry={48} fill={skin} />
          <path d="M60 92 C60 54 82 46 102 46 C126 46 142 58 140 92 C132 72 112 66 96 70 C80 72 66 80 60 92 Z" fill="#3a2e26" />
        </>
      ) : null}
      {kind === "subject" ? (
        <>
          <path d="M18 240 C22 178 60 160 100 160 C140 160 178 178 182 240 Z" fill="#e0712a" />
          <path d="M80 162 L100 196 L120 162 Z" fill="#c45f20" />
          <rect x={86} y={130} width={28} height={36} fill={skinShade} />
          <ellipse cx={100} cy={100} rx={39} ry={47} fill={skin} />
          <path d="M62 86 C66 60 82 52 100 52 C118 52 134 60 138 86 C126 72 74 72 62 86 Z" fill="#9c7a62" opacity={0.6} />
        </>
      ) : null}
      {tint ? <rect x={0} y={0} width={200} height={240} fill={tint} opacity={0} /> : null}
    </svg>
  );
};

/* ------------------------------------------------------------------ blueprint */

/** Walls of the site plan, in plan units (1600 × 900). */
export const WALLS: [number, number, number, number][] = [
  // outer shell
  [80, 80, 1520, 80],
  [1520, 80, 1520, 820],
  [1520, 820, 80, 820],
  [80, 820, 80, 80],
  // control room (top left)
  [80, 330, 300, 330],
  [380, 330, 520, 330],
  [520, 80, 520, 330],
  // main corridor (horizontal)
  [520, 400, 1100, 400],
  [80, 470, 1100, 470],
  [520, 330, 520, 400],
  // long corridor down the right
  [1100, 80, 1100, 400],
  [1100, 470, 1100, 820],
  [1180, 80, 1180, 330],
  [1180, 420, 1180, 820],
  // big hall (bottom)
  [80, 560, 420, 560],
  [500, 560, 1100, 560],
  // containment cell (top right)
  [1180, 330, 1520, 330],
  [1260, 160, 1440, 160],
  [1440, 160, 1440, 280],
  [1440, 280, 1260, 280],
  [1260, 280, 1260, 160],
  // offices
  [700, 80, 700, 400],
  [880, 80, 880, 400],
];

export const Blueprint: React.FC<{
  readonly view: { x: number; y: number; w: number };
  readonly base?: number;
  readonly rings?: readonly { x: number; y: number; r: number; strength: number; color?: string }[];
  readonly children?: React.ReactNode;
  readonly grid?: number;
}> = ({ view, base = 0.25, rings = [], children, grid = 1 }) => {
  const s = 1920 / view.w;
  const tx = 960 - view.x * s;
  const ty = 540 - view.y * s;
  const segs: React.ReactNode[] = [];
  WALLS.forEach(([x1, y1, x2, y2], wi) => {
    const len = Math.hypot(x2 - x1, y2 - y1);
    const n = Math.max(2, Math.round(len / 20));
    for (let k = 0; k < n; k++) {
      const ax = x1 + ((x2 - x1) * k) / n;
      const ay = y1 + ((y2 - y1) * k) / n;
      const bx = x1 + ((x2 - x1) * (k + 1)) / n;
      const by = y1 + ((y2 - y1) * (k + 1)) / n;
      let lit = 0;
      for (const ring of rings) {
        const dist = Math.hypot((ax + bx) / 2 - ring.x, (ay + by) / 2 - ring.y);
        const g = Math.exp(-(((ring.r - dist) / 34) ** 2));
        const behind = ring.r > dist ? Math.exp(-(ring.r - dist) / 260) : 0;
        lit = Math.max(lit, ring.strength * Math.max(g, behind * 0.55));
      }
      const o = Math.min(1, base + lit);
      if (o > 0.02)
        segs.push(
          <line
            key={`${wi}-${k}`}
            x1={ax}
            y1={ay}
            x2={bx}
            y2={by}
            stroke={lit > base ? "#e6f1ff" : C.plan}
            strokeWidth={5}
            strokeLinecap="round"
            opacity={o}
          />,
        );
    }
  });
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, background: C.planBg }}>
      <g transform={`translate(${tx} ${ty}) scale(${s})`}>
        {grid > 0
          ? Array.from({ length: 33 }, (_, i) => (
              <line key={`gx${i}`} x1={i * 50} x2={i * 50} y1={0} y2={900} stroke="#1a2430" strokeWidth={1.5} opacity={grid} />
            ))
          : null}
        {grid > 0
          ? Array.from({ length: 19 }, (_, i) => (
              <line key={`gy${i}`} x1={0} x2={1600} y1={i * 50} y2={i * 50} stroke="#1a2430" strokeWidth={1.5} opacity={grid} />
            ))
          : null}
        {segs}
        {rings.map((r, i) =>
          r.strength > 0.01 ? (
            <circle key={i} cx={r.x} cy={r.y} r={Math.max(1, r.r)} fill="none" stroke={r.color ?? C.sound} strokeWidth={3} opacity={0.5 * r.strength} />
          ) : null,
        )}
        {children}
      </g>
    </svg>
  );
};

/** Rings leaving a source at `start`, one every `every` seconds. */
export const ringsFrom = (
  T: number,
  x: number,
  y: number,
  start: number,
  end: number,
  every: number,
  speed = 420,
  life = 2.4,
  color?: string,
): { x: number; y: number; r: number; strength: number; color?: string }[] => {
  const out: { x: number; y: number; r: number; strength: number; color?: string }[] = [];
  if (T < start) return out;
  const first = Math.max(0, Math.floor((T - start - life) / every));
  for (let k = first; ; k++) {
    const t0 = start + k * every;
    if (t0 > T || t0 > end) break;
    const age = T - t0;
    if (age > life) continue;
    out.push({ x, y, r: age * speed, strength: 1 - age / life, color });
  }
  return out;
};

/** Seeded jitter helper for drawn activity. */
export const jitter = (i: number, seed: number): number => hash(i * 13.7 + seed * 3.1) * 2 - 1;

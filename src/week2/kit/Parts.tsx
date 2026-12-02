import React from "react";
import { AbsoluteFill } from "remotion";
import { HE, MONO } from "../fonts";
import { BOTTOM_BAR, SIZE, TOP_BAR, W2 } from "../theme";
import {
  Appear,
  easeInOut,
  fade,
  lerp,
  pop,
  pulse,
  ramp,
  useT,
} from "../time";
import { Icon, IconName } from "./Icon";

/** The dark stage every chapter is drawn on. */
export const Stage: React.FC<{ children: React.ReactNode; glow?: string }> = ({
  children,
  glow = W2.accent,
}) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(1200px 700px at 78% 8%, ${glow}1f, transparent 70%), radial-gradient(900px 600px at 8% 100%, #3b5bdb22, transparent 70%), ${W2.bg}`,
      fontFamily: HE,
      color: W2.text,
      direction: "rtl",
      // The code face joins "<-", "####" and "!=" into single glyphs. A learner
      // has to see the characters to type, so ligatures are off everywhere.
      fontVariantLigatures: "none",
    }}
  >
    <AbsoluteFill
      style={{
        backgroundImage:
          "radial-gradient(rgba(255,255,255,0.055) 1.5px, transparent 1.5px)",
        backgroundSize: "44px 44px",
      }}
    />
    {children}
  </AbsoluteFill>
);

/** Absolutely positioned box, in canvas pixels. Keeps chapter layouts terse. */
export const At: React.FC<{
  x?: number;
  y?: number;
  r?: number;
  b?: number;
  w?: number | string;
  h?: number | string;
  center?: boolean;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({ x, y, r, b, w, h, center, style, children }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      right: r,
      bottom: b,
      width: w,
      height: h,
      ...(center
        ? { display: "flex", alignItems: "center", justifyContent: "center" }
        : {}),
      ...style,
    }}
  >
    {children}
  </div>
);

/** The headline of a beat, top right, under the bar. */
export const Heading: React.FC<{
  at: number;
  out?: number;
  children: React.ReactNode;
  color?: string;
  y?: number;
  size?: number;
}> = ({ at, out, children, color = W2.accent, y = TOP_BAR + 34, size = SIZE.h2 }) => {
  const t = useT();
  const k = fade(t, at + 0.15, 0.6);
  return (
    <At r={80} x={80} y={y}>
      <Appear at={at} out={out} dy={-14}>
        <div
          style={{
            display: "inline-flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          <span style={{ fontSize: size, fontWeight: 700, lineHeight: 1.2 }}>
            {children}
          </span>
          <span
            style={{
              height: 6,
              borderRadius: 3,
              background: color,
              width: `${k * 100}%`,
              maxWidth: 220,
            }}
          />
        </div>
      </Appear>
    </At>
  );
};

/** A Hebrew term with its English name, the way the narrator introduces it. */
export const Term: React.FC<{
  he: string;
  en?: string;
  at: number;
  out?: number;
  color?: string;
  size?: number;
  style?: React.CSSProperties;
}> = ({ he, en, at, out, color = W2.accent, size = 36, style }) => (
  <Appear at={at} out={out} scale style={{ display: "inline-block", ...style }}>
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: size * 0.4,
        background: `${color}22`,
        border: `2px solid ${color}`,
        borderRadius: size * 0.7,
        padding: `${size * 0.22}px ${size * 0.6}px`,
        whiteSpace: "nowrap",
      }}
    >
      <span style={{ fontSize: size, fontWeight: 700 }}>{he}</span>
      {en ? (
        <span
          dir="ltr"
          style={{
            fontFamily: MONO,
            fontSize: size * 0.72,
            fontWeight: 600,
            color,
            unicodeBidi: "isolate",
          }}
        >
          {en}
        </span>
      ) : null}
    </div>
  </Appear>
);

const TONES = {
  tip: W2.accent,
  good: W2.good,
  warn: W2.bad,
  info: W2.r,
  py: W2.py,
  violet: W2.violet,
} as const;

/** A takeaway card: one sentence the learner should keep. */
export const Note: React.FC<{
  at: number;
  out?: number;
  tone?: keyof typeof TONES;
  icon?: IconName;
  size?: number;
  width?: number | string;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ at, out, tone = "tip", icon, size = 34, width, children, style }) => {
  const color = TONES[tone];
  return (
    <Appear at={at} out={out} style={{ width, ...style }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: size * 0.5,
          background: W2.surface,
          borderRadius: size * 0.5,
          border: `2px solid ${color}66`,
          padding: `${size * 0.45}px ${size * 0.7}px`,
          fontSize: size,
          lineHeight: 1.4,
          fontWeight: 500,
          boxShadow: "0 14px 40px rgba(0,0,0,0.3)",
        }}
      >
        {icon ? <Icon name={icon} size={size * 1.3} color={color} /> : null}
        <div style={{ flex: 1 }}>{children}</div>
      </div>
    </Appear>
  );
};

/** A plain card for grouping things in a diagram. */
export const Panel: React.FC<{
  at?: number;
  out?: number;
  title?: React.ReactNode;
  color?: string;
  icon?: IconName;
  width?: number | string;
  height?: number | string;
  pad?: number;
  dashed?: boolean;
  children?: React.ReactNode;
  style?: React.CSSProperties;
  titleSize?: number;
}> = ({
  at = -1,
  out,
  title,
  color = W2.accent,
  icon,
  width,
  height,
  pad = 26,
  dashed,
  children,
  style,
  titleSize = 32,
}) => (
  <Appear at={at} out={out} style={{ width, height }}>
    <div
      style={{
        width: "100%",
        height: "100%",
        boxSizing: "border-box",
        background: W2.surface,
        border: `2.5px ${dashed ? "dashed" : "solid"} ${color}`,
        borderRadius: 26,
        padding: pad,
        boxShadow: "0 18px 50px rgba(0,0,0,0.32)",
        ...style,
      }}
    >
      {title ? (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            fontSize: titleSize,
            fontWeight: 700,
            color,
            marginBottom: 14,
          }}
        >
          {icon ? <Icon name={icon} size={titleSize * 1.3} color={color} /> : null}
          <span>{title}</span>
        </div>
      ) : null}
      {children}
    </div>
  </Appear>
);

/** An icon in a round badge with a caption underneath. */
export const Badge: React.FC<{
  icon: IconName;
  label?: React.ReactNode;
  sub?: React.ReactNode;
  at: number;
  out?: number;
  color?: string;
  size?: number;
  style?: React.CSSProperties;
}> = ({ icon, label, sub, at, out, color = W2.accent, size = 120, style }) => {
  const t = useT();
  return (
    <Appear at={at} out={out} scale style={style}>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: size * 0.12,
          textAlign: "center",
        }}
      >
        <div
          style={{
            width: size,
            height: size,
            borderRadius: size * 0.28,
            background: `${color}22`,
            border: `2.5px solid ${color}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Icon
            name={icon}
            size={size * 0.58}
            color={color}
            draw={ramp(t, at + 0.1, at + 0.9)}
          />
        </div>
        {label ? (
          <div style={{ fontSize: size * 0.27, fontWeight: 700 }}>{label}</div>
        ) : null}
        {sub ? (
          <div style={{ fontSize: size * 0.21, color: W2.muted }}>{sub}</div>
        ) : null}
      </div>
    </Appear>
  );
};

/**
 * A variable drawn as the lesson describes it: a box with a name tag. Give
 * `values` to show the value being replaced over time.
 */
export const VarBox: React.FC<{
  name: string;
  values: { v: string; at: number }[];
  at: number;
  out?: number;
  color?: string;
  type?: string;
  typeAt?: number;
  size?: number;
  width?: number;
  style?: React.CSSProperties;
}> = ({
  name,
  values,
  at,
  out,
  color = W2.accent,
  type,
  typeAt,
  size = 64,
  width,
  style,
}) => {
  const t = useT();
  let idx = -1;
  values.forEach((v, i) => {
    if (t >= v.at) idx = i;
  });
  const cur = idx >= 0 ? values[idx] : null;
  const prev = idx > 0 ? values[idx - 1] : null;
  const k = cur ? pop(t, cur.at, 0.45) : 0;
  const flash = cur && idx > 0 ? pulse(t, cur.at, 0.7) : 0;
  const w = width ?? Math.max(size * 3.2, size * 0.66 * Math.max(...values.map((v) => v.v.length)) + size * 1.4);
  return (
    <Appear at={at} out={out} scale style={style}>
      <div style={{ position: "relative", width: w, direction: "ltr" }}>
        <div
          style={{
            position: "absolute",
            top: -size * 0.42,
            left: size * 0.35,
            zIndex: 2,
            background: color,
            color: W2.ink,
            fontFamily: MONO,
            fontWeight: 800,
            fontSize: size * 0.46,
            borderRadius: size * 0.16,
            padding: `${size * 0.06}px ${size * 0.3}px`,
            boxShadow: "0 6px 16px rgba(0,0,0,0.35)",
            whiteSpace: "nowrap",
          }}
        >
          {name}
        </div>
        <div
          style={{
            height: size * 1.9,
            borderRadius: size * 0.3,
            border: `3px solid ${color}`,
            borderTopStyle: "dashed",
            background: `linear-gradient(180deg, ${color}14, ${color}30)`,
            boxShadow: `0 0 ${flash * 50}px ${color}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
            overflow: "hidden",
          }}
        >
          {prev && k < 1 ? (
            <span
              style={{
                position: "absolute",
                fontFamily: MONO,
                fontSize: size,
                fontWeight: 700,
                opacity: 1 - ramp(t, cur!.at, cur!.at + 0.25),
                transform: `translateY(${-ramp(t, cur!.at, cur!.at + 0.25) * size}px)`,
                whiteSpace: "pre",
              }}
            >
              {prev.v}
            </span>
          ) : null}
          {cur ? (
            <span
              style={{
                fontFamily: MONO,
                fontSize: size,
                fontWeight: 700,
                opacity: ramp(t, cur.at, cur.at + 0.2),
                transform: `translateY(${(1 - k) * size * 0.6}px)`,
                whiteSpace: "pre",
              }}
            >
              {cur.v}
            </span>
          ) : null}
        </div>
        {type ? (
          <div
            style={{
              marginTop: size * 0.2,
              textAlign: "center",
              opacity: fade(t, typeAt ?? at + 0.4, 0.4),
              fontFamily: MONO,
              fontSize: size * 0.4,
              fontWeight: 600,
              color,
            }}
          >
            {type}
          </div>
        ) : null}
      </div>
    </Appear>
  );
};

export type Mark = { from: number; to: number; idx: number[]; color?: string };

/** A row of values: an R vector or a Python list. */
export const Cells: React.FC<{
  items: string[];
  at: number;
  out?: number;
  /** Per-item appear time. Overrides `at` + stagger for that item. */
  itemAt?: (number | undefined)[];
  stagger?: number;
  size?: number;
  color?: string;
  /** Show positions above the cells, starting from this number. */
  indexFrom?: number;
  indexAt?: number;
  marks?: Mark[];
  label?: string;
  style?: React.CSSProperties;
}> = ({
  items,
  at,
  out,
  itemAt,
  stagger = 0.12,
  size = 96,
  color = W2.accent,
  indexFrom,
  indexAt,
  marks = [],
  label,
  style,
}) => {
  const t = useT();
  if (t < at - 0.05 || (out !== undefined && t > out + 0.35)) return null;
  const leave = out === undefined ? 1 : 1 - fade(t, out, 0.3);
  const anyMark = marks.some((m) => t >= m.from && t < m.to);
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "flex-end",
        gap: size * 0.12,
        direction: "ltr",
        opacity: leave,
        ...style,
      }}
    >
      {label ? (
        <span
          style={{
            fontFamily: MONO,
            fontSize: size * 0.42,
            fontWeight: 700,
            color,
            alignSelf: "center",
            marginRight: size * 0.15,
            opacity: fade(t, at, 0.4),
            marginTop: indexFrom !== undefined ? size * 0.42 : 0,
          }}
        >
          {label}
        </span>
      ) : null}
      {items.map((v, i) => {
        const a = itemAt?.[i] ?? at + i * stagger;
        const k = pop(t, a, 0.4);
        const o = ramp(t, a, a + 0.2);
        let lit = 0;
        let litColor: string = color;
        marks.forEach((m) => {
          if (m.idx.includes(i)) {
            const w = Math.min(fade(t, m.from, 0.25), 1 - fade(t, m.to, 0.25));
            if (w > lit) {
              lit = w;
              litColor = m.color ?? W2.good;
            }
          }
        });
        const dim = anyMark && lit === 0 ? 0.4 : 1;
        const c = lit > 0 ? litColor : color;
        return (
          <div
            key={i}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: size * 0.08,
              opacity: o * dim,
              transform: `scale(${0.6 + 0.4 * k}) translateY(${-lit * size * 0.08}px)`,
            }}
          >
            {indexFrom !== undefined ? (
              <span
                style={{
                  fontFamily: MONO,
                  fontSize: size * 0.3,
                  fontWeight: 700,
                  color: lit > 0 ? litColor : W2.muted,
                  opacity: fade(t, indexAt ?? at, 0.4),
                  height: size * 0.34,
                }}
              >
                {indexFrom + i}
              </span>
            ) : null}
            <div
              style={{
                minWidth: size * 1.05,
                height: size,
                boxSizing: "border-box",
                padding: `0 ${size * 0.2}px`,
                borderRadius: size * 0.2,
                border: `3px solid ${c}`,
                background: `${c}${lit > 0 ? "44" : "1f"}`,
                boxShadow: lit > 0 ? `0 0 ${lit * 28}px ${c}88` : undefined,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: MONO,
                fontSize: size * 0.42,
                fontWeight: 700,
                whiteSpace: "pre",
              }}
            >
              {v}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export type Col = {
  name: string;
  values: string[];
  color?: string;
  /** Second the column slides in. */
  at?: number;
  /** Second the header appears, if later than the column. */
  headAt?: number;
};

/** A table built from columns, so columns can arrive one by one. */
export const DataTable: React.FC<{
  cols: Col[];
  at: number;
  out?: number;
  index?: string[];
  indexAt?: number;
  size?: number;
  rowHl?: { from: number; to: number; row: number }[];
  colHl?: { from: number; to: number; col: number }[];
  cellW?: number;
  style?: React.CSSProperties;
}> = ({ cols, at, out, index, indexAt, size = 40, rowHl = [], colHl = [], cellW, style }) => {
  const t = useT();
  if (t < at - 0.05 || (out !== undefined && t > out + 0.35)) return null;
  const leave = out === undefined ? 1 : 1 - fade(t, out, 0.3);
  const rows = Math.max(...cols.map((c) => c.values.length));
  const h = size * 1.7;
  const w = cellW ?? size * 4.2;
  const rowLit = (r: number) =>
    rowHl.reduce(
      (acc, m) =>
        m.row === r
          ? Math.max(acc, Math.min(fade(t, m.from, 0.25), 1 - fade(t, m.to, 0.25)))
          : acc,
      0,
    );
  const colLit = (c: number) =>
    colHl.reduce(
      (acc, m) =>
        m.col === c
          ? Math.max(acc, Math.min(fade(t, m.from, 0.25), 1 - fade(t, m.to, 0.25)))
          : acc,
      0,
    );
  const cellStyle = (lit: number, color: string): React.CSSProperties => ({
    height: h,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: MONO,
    fontSize: size,
    fontWeight: 600,
    borderBottom: `1.5px solid ${W2.line}`,
    background: lit > 0 ? `rgba(249,171,0,${0.3 * lit})` : `${color}14`,
    whiteSpace: "pre",
  });
  return (
    <div
      style={{
        display: "inline-flex",
        direction: "ltr",
        opacity: leave,
        borderRadius: size * 0.4,
        ...style,
      }}
    >
      {index ? (
        <div
          style={{
            opacity: fade(t, indexAt ?? at, 0.4),
            width: size * 1.8,
          }}
        >
          <div style={{ height: h }} />
          {Array.from({ length: rows }).map((_, r) => (
            <div
              key={r}
              style={{
                ...cellStyle(rowLit(r), "#ffffff"),
                color: W2.muted,
                background: rowLit(r) > 0 ? `rgba(249,171,0,${0.3 * rowLit(r)})` : "transparent",
                fontSize: size * 0.8,
              }}
            >
              {index[r]}
            </div>
          ))}
        </div>
      ) : null}
      {cols.map((col, c) => {
        const a = col.at ?? at + c * 0.15;
        const k = fade(t, a, 0.6);
        const color = col.color ?? W2.accent;
        const cl = colLit(c);
        return (
          <div
            key={c}
            style={{
              width: w,
              opacity: ramp(t, a, a + 0.3),
              transform: `translateY(${(1 - k) * 50}px)`,
              borderLeft: c > 0 ? `1.5px solid ${W2.line}` : undefined,
              outline: cl > 0 ? `4px solid rgba(249,171,0,${cl})` : undefined,
              outlineOffset: -2,
              borderRadius: cl > 0 ? size * 0.3 : 0,
            }}
          >
            <div
              style={{
                ...cellStyle(0, color),
                background: color,
                color: W2.ink,
                fontWeight: 800,
                borderRadius:
                  c === 0 && !index
                    ? `${size * 0.35}px 0 0 0`
                    : c === cols.length - 1
                      ? `0 ${size * 0.35}px 0 0`
                      : 0,
                opacity: fade(t, col.headAt ?? a, 0.4),
              }}
            >
              {col.name}
            </div>
            {Array.from({ length: rows }).map((_, r) => (
              <div key={r} style={cellStyle(rowLit(r), color)}>
                {col.values[r] ?? ""}
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
};

/**
 * A straight arrow in canvas pixels that draws itself in. Place it inside a
 * full-frame parent.
 */
export const Arrow: React.FC<{
  from: [number, number];
  to: [number, number];
  at: number;
  out?: number;
  dur?: number;
  color?: string;
  width?: number;
  dashed?: boolean;
  /** Bend, in pixels, perpendicular to the line. */
  bend?: number;
  head?: boolean;
}> = ({ from, to, at, out, dur = 0.5, color = W2.accent, width = 5, dashed, bend = 0, head = true }) => {
  const t = useT();
  if (t < at || (out !== undefined && t > out + 0.35)) return null;
  const k = easeInOut(ramp(t, at, at + dur));
  const o = out === undefined ? 1 : 1 - fade(t, out, 0.3);
  const [x1, y1] = from;
  const [x2, y2] = to;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  const nx = -(y2 - y1) / len;
  const ny = (x2 - x1) / len;
  const cx = mx + nx * bend;
  const cy = my + ny * bend;
  // Point and tangent on the quadratic at k.
  const q = (a: number, b: number, c: number, u: number) =>
    (1 - u) * (1 - u) * a + 2 * (1 - u) * u * b + u * u * c;
  const px = q(x1, cx, x2, k);
  const py = q(y1, cy, y2, k);
  const tx = 2 * (1 - k) * (cx - x1) + 2 * k * (x2 - cx);
  const ty = 2 * (1 - k) * (cy - y1) + 2 * k * (y2 - cy);
  const ang = (Math.atan2(ty, tx) * 180) / Math.PI;
  return (
    <svg
      width={1920}
      height={1080}
      style={{ position: "absolute", left: 0, top: 0, opacity: o, pointerEvents: "none" }}
    >
      <path
        d={`M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}`}
        fill="none"
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray={dashed ? "0.02 0.025" : 1}
        strokeDashoffset={dashed ? 0 : 1 - k}
        opacity={dashed ? k : 1}
      />
      {head ? (
        <path
          d={`M${-width * 3.2} ${-width * 2.2} L0 0 L${-width * 3.2} ${width * 2.2}`}
          fill="none"
          stroke={color}
          strokeWidth={width}
          strokeLinecap="round"
          strokeLinejoin="round"
          transform={`translate(${dashed ? x2 : px} ${dashed ? y2 : py}) rotate(${dashed ? (Math.atan2(y2 - cy, x2 - cx) * 180) / Math.PI : ang})`}
          opacity={ramp(t, at, at + 0.15)}
        />
      ) : null}
    </svg>
  );
};

/** Something travelling from one point to another: a request, a result. */
export const Travel: React.FC<{
  from: [number, number];
  to: [number, number];
  start: number;
  end: number;
  /** Keep showing at the destination until this second. */
  hold?: number;
  children: React.ReactNode;
}> = ({ from, to, start, end, hold, children }) => {
  const t = useT();
  const stay = hold ?? end;
  if (t < start || t > stay + 0.3) return null;
  const k = easeInOut(ramp(t, start, end));
  const o = Math.min(fade(t, start, 0.2), 1 - fade(t, stay, 0.3));
  return (
    <div
      style={{
        position: "absolute",
        left: lerp(from[0], to[0], k),
        top: lerp(from[1], to[1], k),
        transform: "translate(-50%, -50%)",
        opacity: o,
        zIndex: 5,
      }}
    >
      {children}
    </div>
  );
};

/** A small labelled chip, used for things in transit and for tags. */
export const Chip: React.FC<{
  children: React.ReactNode;
  color?: string;
  mono?: boolean;
  size?: number;
  solid?: boolean;
  style?: React.CSSProperties;
}> = ({ children, color = W2.accent, mono, size = 28, solid, style }) => (
  <span
    dir={mono ? "ltr" : undefined}
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: size * 0.3,
      fontFamily: mono ? MONO : HE,
      fontSize: size,
      fontWeight: 700,
      color: solid ? W2.ink : color,
      background: solid ? color : `${color}22`,
      border: `2px solid ${color}`,
      borderRadius: size * 0.5,
      padding: `${size * 0.16}px ${size * 0.5}px`,
      whiteSpace: "nowrap",
      unicodeBidi: "isolate",
      ...style,
    }}
  >
    {children}
  </span>
);

export const KeyCap: React.FC<{
  label: string;
  size?: number;
  pressAt?: number;
  wide?: boolean;
}> = ({ label, size = 64, pressAt, wide }) => {
  const t = useT();
  const p = pressAt === undefined ? 0 : pulse(t, pressAt, 0.45);
  return (
    <span
      dir="ltr"
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        minWidth: wide ? size * 2.6 : size * 1.2,
        height: size * 1.2,
        padding: `0 ${size * 0.35}px`,
        boxSizing: "border-box",
        borderRadius: size * 0.24,
        background: p > 0 ? W2.accent : "#f4f6fb",
        color: W2.ink,
        fontFamily: MONO,
        fontWeight: 700,
        fontSize: size * 0.48,
        boxShadow: `0 ${size * 0.12 * (1 - p)}px 0 #9aa3b8, 0 ${size * 0.2}px ${size * 0.4}px rgba(0,0,0,0.35)`,
        transform: `translateY(${p * size * 0.1}px)`,
      }}
    >
      {label}
    </span>
  );
};

/** A file drawn as a sheet with its name and a coloured extension tab. */
export const FileCard: React.FC<{
  name: string;
  at: number;
  out?: number;
  color?: string;
  size?: number;
  note?: React.ReactNode;
  ghostAt?: number;
  style?: React.CSSProperties;
}> = ({ name, at, out, color = W2.accent, size = 120, note, ghostAt, style }) => {
  const t = useT();
  const ext = name.includes(".") ? name.split(".").pop() : "";
  const ghost = ghostAt === undefined ? 0 : fade(t, ghostAt, 0.6);
  return (
    <Appear at={at} out={out} scale style={style}>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: size * 0.1,
          opacity: 1 - ghost * 0.82,
          filter: ghost > 0 ? `grayscale(${ghost})` : undefined,
        }}
      >
        <div style={{ position: "relative", width: size * 0.8, height: size }}>
          <svg width={size * 0.8} height={size} viewBox="0 0 80 100">
            <path
              d="M6 4h46l22 22v70H6z"
              fill="#f6f8fc"
              stroke={color}
              strokeWidth={4}
              strokeLinejoin="round"
              strokeDasharray={ghost > 0.5 ? "7 6" : undefined}
            />
            <path d="M52 4v22h22" fill="none" stroke={color} strokeWidth={4} strokeLinejoin="round" />
            <path d="M18 44h44M18 56h44M18 68h30" stroke="#c3cad9" strokeWidth={4} strokeLinecap="round" />
          </svg>
          {ext ? (
            <span
              dir="ltr"
              style={{
                position: "absolute",
                left: -size * 0.1,
                bottom: size * 0.1,
                background: color,
                color: W2.ink,
                fontFamily: MONO,
                fontWeight: 800,
                fontSize: size * 0.17,
                borderRadius: size * 0.06,
                padding: `${size * 0.02}px ${size * 0.09}px`,
              }}
            >
              .{ext}
            </span>
          ) : null}
        </div>
        <span dir="ltr" style={{ fontFamily: MONO, fontSize: size * 0.22, fontWeight: 700 }}>
          {name}
        </span>
        {note ? (
          <span style={{ fontSize: size * 0.2, color: W2.muted }}>{note}</span>
        ) : null}
      </div>
    </Appear>
  );
};

/** Hebrew bullet rows that arrive one by one. */
export const Rows: React.FC<{
  items: { at: number; icon?: IconName; text: React.ReactNode; color?: string }[];
  size?: number;
  gap?: number;
  width?: number | string;
  out?: number;
}> = ({ items, size = 36, gap = 20, width, out }) => {
  const t = useT();
  return (
    <div style={{ display: "flex", flexDirection: "column", gap, width }}>
      {items.map((it, i) => (
        <Appear key={i} at={it.at} out={out} dx={40} dy={0}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: size * 0.5,
              fontSize: size,
              lineHeight: 1.35,
              fontWeight: 500,
            }}
          >
            <span
              style={{
                width: size * 1.6,
                height: size * 1.6,
                borderRadius: size * 0.45,
                background: `${it.color ?? W2.accent}22`,
                border: `2px solid ${it.color ?? W2.accent}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <Icon
                name={it.icon ?? "check"}
                size={size * 0.95}
                color={it.color ?? W2.accent}
                draw={ramp(t, it.at + 0.1, it.at + 0.8)}
              />
            </span>
            <div style={{ flex: 1 }}>{it.text}</div>
          </div>
        </Appear>
      ))}
    </div>
  );
};

/** Top bar and progress strip. Drawn over every chapter. */
export const Chrome: React.FC<{
  number?: number;
  title: string;
  part: string;
  partColor: string;
  /** 0..1 progress through the whole lesson. */
  progress: number;
  ticks: number[];
}> = ({ number, title, part, partColor, progress, ticks }) => (
  <>
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: TOP_BAR,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 56px",
        background: "rgba(9,13,24,0.78)",
        borderBottom: `1.5px solid ${W2.line}`,
        direction: "rtl",
        fontFamily: HE,
        color: W2.text,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        {number !== undefined ? (
          <span
            style={{
              width: 50,
              height: 50,
              borderRadius: 14,
              background: partColor,
              color: W2.ink,
              fontWeight: 800,
              fontSize: 28,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {number}
          </span>
        ) : null}
        <span style={{ fontSize: 32, fontWeight: 600 }}>{title}</span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 25, color: W2.muted }}>
        <span>יסודות התכנות בפסיכולוגיה · שבוע 2</span>
        <span
          style={{
            color: partColor,
            border: `2px solid ${partColor}`,
            borderRadius: 12,
            padding: "3px 16px",
            fontWeight: 700,
          }}
        >
          {part}
        </span>
      </div>
    </div>
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        height: BOTTOM_BAR,
        background: "rgba(9,13,24,0.85)",
        direction: "ltr",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 56,
          right: 56,
          top: 11,
          height: 8,
          borderRadius: 4,
          background: "rgba(255,255,255,0.12)",
        }}
      >
        <div
          style={{
            width: `${progress * 100}%`,
            height: "100%",
            borderRadius: 4,
            background: partColor,
          }}
        />
        {ticks.map((x, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${x * 100}%`,
              top: -3,
              width: 3,
              height: 14,
              borderRadius: 2,
              background: x <= progress ? W2.bgDeep : "rgba(255,255,255,0.35)",
            }}
          />
        ))}
      </div>
    </div>
  </>
);

/** Full-frame chapter card, shown while the narrator reads the title. */
export const ChapterTitle: React.FC<{
  number: number;
  title: string;
  from: number;
  to: number;
  color: string;
  part: string;
}> = ({ number, title, from, to, color, part }) => {
  const t = useT();
  if (t < from - 0.05 || t > to + 0.4) return null;
  const o = Math.min(fade(t, from, 0.3), 1 - fade(t, to, 0.4));
  const k = fade(t, from + 0.1, 0.7);
  return (
    <AbsoluteFill
      style={{
        opacity: o,
        zIndex: 50,
        background: `radial-gradient(900px 600px at 50% 45%, ${color}33, transparent 70%), ${W2.bgDeep}`,
        alignItems: "center",
        justifyContent: "center",
        direction: "rtl",
        fontFamily: HE,
        color: W2.text,
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 30,
          transform: `scale(${1 + (1 - fade(t, to, 0.4)) * 0 + fade(t, to, 0.4) * 0.06})`,
        }}
      >
        <span style={{ fontSize: 30, color, fontWeight: 700, opacity: k, letterSpacing: 1 }}>
          {part}
        </span>
        <span
          style={{
            width: 150,
            height: 150,
            borderRadius: 44,
            background: color,
            color: W2.ink,
            fontSize: 92,
            fontWeight: 800,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${pop(t, from + 0.05, 0.55)})`,
            boxShadow: `0 24px 70px ${color}55`,
          }}
        >
          {number}
        </span>
        <span
          style={{
            fontSize: 86,
            fontWeight: 800,
            textAlign: "center",
            maxWidth: 1500,
            lineHeight: 1.2,
            opacity: k,
            transform: `translateY(${(1 - k) * 30}px)`,
          }}
        >
          {title}
        </span>
        <span
          style={{
            height: 8,
            borderRadius: 4,
            background: color,
            width: 320 * fade(t, from + 0.4, 0.8),
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

/** Full-frame divider between the lesson's three parts. */
export const PartCard: React.FC<{
  label: string;
  title: string;
  from: number;
  to: number;
  color: string;
}> = ({ label, title, from, to, color }) => {
  const t = useT();
  if (t < from - 0.05 || t > to + 0.4) return null;
  const o = Math.min(fade(t, from, 0.3), 1 - fade(t, to, 0.35));
  const k = fade(t, from + 0.1, 0.7);
  return (
    <AbsoluteFill
      style={{
        opacity: o,
        zIndex: 60,
        background: color,
        alignItems: "center",
        justifyContent: "center",
        direction: "rtl",
        fontFamily: HE,
        color: W2.ink,
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline", gap: 40, direction: "rtl" }}>
        <span style={{ fontSize: 80, fontWeight: 500, opacity: k }}>{label}</span>
        <span
          dir="ltr"
          style={{
            fontSize: 220,
            fontWeight: 800,
            transform: `scale(${pop(t, from + 0.2, 0.6)})`,
            display: "inline-block",
          }}
        >
          {title}
        </span>
      </div>
    </AbsoluteFill>
  );
};

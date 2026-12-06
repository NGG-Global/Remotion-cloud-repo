import React from "react";
import { FACE } from "../majesty/theme";
import { kick, lerp, pop, ramp } from "../majesty/motion";
import { HUE } from "./theme";

/**
 * The tear-off calendar tile that marks each day. `torn` (0-1) peels the
 * current leaf away to show `next` underneath.
 */
export const DayTile: React.FC<{
  label: string;
  size?: number;
  color?: string;
  next?: string;
  torn?: number;
  style?: React.CSSProperties;
}> = ({ label, size = 200, color = HUE.tomato, next, torn = 0, style }) => {
  const u = size / 200;
  const leaf = (text: string, extra: React.CSSProperties, key: string) => (
    <div
      key={key}
      style={{
        position: "absolute",
        left: 0,
        top: 46 * u,
        width: size,
        height: 150 * u,
        background: HUE.cream,
        border: `${7 * u}px solid ${HUE.ink}`,
        borderTop: "none",
        borderRadius: `0 0 ${16 * u}px ${16 * u}px`,
        boxSizing: "border-box",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: FACE.slab,
        fontSize: 70 * u,
        color: HUE.ink,
        ...extra,
      }}
    >
      {text}
    </div>
  );
  return (
    <div
      style={{ position: "relative", width: size, height: 196 * u, ...style }}
    >
      <div
        style={{
          position: "absolute",
          left: 8 * u,
          top: 10 * u,
          width: size,
          height: 190 * u,
          background: HUE.ink,
          borderRadius: 18 * u,
        }}
      />
      {leaf(next ?? label, {}, "under")}
      {next !== undefined &&
        torn < 1 &&
        leaf(
          label,
          {
            transformOrigin: "50% 0%",
            transform: `translateY(${220 * u * torn * torn}px) rotate(${-26 * torn}deg)`,
            opacity: 1 - ramp(torn, 0.65, 1),
          },
          "torn",
        )}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: size,
          height: 52 * u,
          background: color,
          border: `${7 * u}px solid ${HUE.ink}`,
          borderRadius: `${16 * u}px ${16 * u}px 0 0`,
          boxSizing: "border-box",
        }}
      />
      {[52, 148].map((x) => (
        <div
          key={x}
          style={{
            position: "absolute",
            left: (x - 8) * u,
            top: -14 * u,
            width: 16 * u,
            height: 42 * u,
            borderRadius: 8 * u,
            background: HUE.cream,
            border: `${5 * u}px solid ${HUE.ink}`,
            boxSizing: "border-box",
          }}
        />
      ))}
    </div>
  );
};

/** The tile in its usual corner, slammed in at `at`. */
export const CornerTile: React.FC<{
  t: number;
  at: number;
  label: string;
  color?: string;
}> = ({ t, at, label, color }) => (
  <div
    style={{
      position: "absolute",
      left: 110,
      top: 84,
      transformOrigin: "50% 100%",
      transform: `scale(${pop(t, at, 0.2, 2.6)}) rotate(${-6 + 10 * kick(t, at, 0.25)}deg)`,
    }}
  >
    <DayTile label={label} color={color} size={230} />
  </div>
);

/** Small italic lead-in words, each appearing on its own cue. */
export const Lead: React.FC<{
  t: number;
  words: readonly (readonly [string, number])[];
  x: number;
  y: number;
  color?: string;
  size?: number;
}> = ({ t, words, x, y, color = HUE.ink, size = 104 }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      display: "flex",
      gap: size * 0.27,
      fontFamily: FACE.serif,
      fontStyle: "italic",
      fontWeight: 400,
      fontSize: size,
      lineHeight: 1.1,
      color,
      whiteSpace: "nowrap",
    }}
  >
    {words.map(([word, at], i) => (
      <span
        key={i}
        style={{
          display: "inline-block",
          opacity: ramp(t, at, at + 0.07),
          transform: `translateY(${lerp(26, 0, pop(t, at, 0.18, 1.4))}px)`,
        }}
      >
        {word}
      </span>
    ))}
  </div>
);

/** Letters set around a circle, as an SVG group centred on the origin. */
export const RingText: React.FC<{
  text: string;
  radius: number;
  fontSize: number;
  fontFamily: string;
  fill: string;
  /** Scale per letter, for entrances. */
  scaleAt?: (index: number) => number;
}> = ({ text, radius, fontSize, fontFamily, fill, scaleAt }) => {
  const chars = text.split("");
  return (
    <>
      {chars.map((ch, i) => (
        <text
          key={i}
          transform={`rotate(${(i / chars.length) * 360}) translate(0 ${-radius}) scale(${scaleAt ? scaleAt(i) : 1})`}
          textAnchor="middle"
          dominantBaseline="central"
          fontFamily={fontFamily}
          fontSize={fontSize}
          fill={fill}
        >
          {ch}
        </text>
      ))}
    </>
  );
};

/** Sun with turning rays, as an SVG group centred on the origin. */
export const Sun: React.FC<{
  r: number;
  turn: number;
  color?: string;
  rays?: number;
  pulse?: number;
}> = ({ r, turn, color = HUE.sun, rays = 14, pulse = 0 }) => (
  <g>
    <g transform={`rotate(${turn})`}>
      {Array.from({ length: rays }, (_, i) => {
        const a = (i * 2 * Math.PI) / rays;
        const r0 = r * 1.22;
        const r1 = r * (i % 2 === 0 ? 1.62 : 1.45) * (1 + 0.08 * pulse);
        return (
          <line
            key={i}
            x1={Math.cos(a) * r0}
            y1={Math.sin(a) * r0}
            x2={Math.cos(a) * r1}
            y2={Math.sin(a) * r1}
            stroke={color}
            strokeWidth={r * 0.13}
            strokeLinecap="round"
          />
        );
      })}
    </g>
    <circle
      r={r * (1 + 0.04 * pulse)}
      fill={color}
      stroke={HUE.ink}
      strokeWidth={r * 0.07}
    />
  </g>
);

/** Twin-bell alarm clock, centred on the origin. `ring` (0-1) rattles it. */
export const AlarmClock: React.FC<{ r: number; ring: number; t: number }> = ({
  r,
  ring,
  t,
}) => (
  <g transform={`rotate(${9 * ring * Math.sin(t * 75)})`}>
    <line
      x1={-r * 0.6}
      y1={r * 0.75}
      x2={-r * 0.85}
      y2={r * 1.15}
      stroke={HUE.ink}
      strokeWidth={r * 0.14}
      strokeLinecap="round"
    />
    <line
      x1={r * 0.6}
      y1={r * 0.75}
      x2={r * 0.85}
      y2={r * 1.15}
      stroke={HUE.ink}
      strokeWidth={r * 0.14}
      strokeLinecap="round"
    />
    {[-1, 1].map((s) => (
      <g key={s} transform={`rotate(${s * 36}) translate(0 ${-r * 1.08})`}>
        <path
          d={`M${-r * 0.42} ${r * 0.1} A${r * 0.42} ${r * 0.42} 0 0 1 ${r * 0.42} ${r * 0.1} Z`}
          fill={HUE.tomato}
          stroke={HUE.ink}
          strokeWidth={r * 0.09}
          strokeLinejoin="round"
        />
      </g>
    ))}
    <line
      x1={0}
      y1={-r}
      x2={0}
      y2={-r * 1.32}
      stroke={HUE.ink}
      strokeWidth={r * 0.1}
      strokeLinecap="round"
    />
    <circle r={r} fill={HUE.cream} stroke={HUE.ink} strokeWidth={r * 0.13} />
    <line
      x1={0}
      y1={0}
      x2={0}
      y2={-r * 0.62}
      stroke={HUE.ink}
      strokeWidth={r * 0.1}
      strokeLinecap="round"
    />
    <line
      x1={0}
      y1={0}
      x2={-r * 0.38}
      y2={r * 0.26}
      stroke={HUE.ink}
      strokeWidth={r * 0.12}
      strokeLinecap="round"
    />
    <circle r={r * 0.1} fill={HUE.tomato} />
  </g>
);

/** Fixed star field: [x, y, size, phase]. */
export const STARS: readonly (readonly [number, number, number, number])[] = [
  [140, 130, 34, 0.2],
  [420, 60, 22, 1.4],
  [690, 190, 28, 2.2],
  [930, 70, 40, 0.9],
  [1180, 150, 24, 3.1],
  [1420, 60, 30, 1.9],
  [1690, 170, 44, 0.4],
  [1810, 420, 26, 2.7],
  [70, 470, 28, 3.6],
  [1560, 330, 20, 4.4],
  [300, 320, 20, 5.0],
  [1040, 330, 18, 5.7],
];

/** Linear blend of two `#rrggbb` colours. */
export const mix = (a: string, b: string, p: number): string => {
  const q = Math.min(1, Math.max(0, p));
  const ch = (hex: string, i: number) =>
    parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  const out = [0, 1, 2].map((i) =>
    Math.round(ch(a, i) + (ch(b, i) - ch(a, i)) * q),
  );
  return `rgb(${out[0]}, ${out[1]}, ${out[2]})`;
};

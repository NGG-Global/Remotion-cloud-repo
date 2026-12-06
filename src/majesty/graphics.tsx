import React from "react";
import { Img, staticFile } from "remotion";
import { INK } from "./theme";

/**
 * The crown that runs through the film. Flat gold, one outline weight, three
 * stones — drawn to sit beside heavy display type without competing with it.
 */
export const Crown: React.FC<{
  width: number;
  gold?: string;
  line?: string;
  style?: React.CSSProperties;
}> = ({ width, gold = INK.gold, line = INK.navy, style }) => (
  <svg
    viewBox="-10 10 420 290"
    width={width}
    height={(width * 290) / 420}
    style={{ overflow: "visible", display: "block", ...style }}
  >
    <path
      d="M40 232 L24 104 L84 168 L112 74 L160 160 L200 44 L240 160 L288 74 L316 168 L376 104 L360 232 Z"
      fill={gold}
      stroke={line}
      strokeWidth={11}
      strokeLinejoin="round"
    />
    <path
      d="M62 214 L52 140 L88 196 Z M186 150 L200 84 L214 150 Z"
      fill={INK.paper}
      opacity={0.45}
    />
    {[
      [24, 104],
      [112, 74],
      [200, 44],
      [288, 74],
      [376, 104],
    ].map(([x, y], i) => (
      <circle
        key={i}
        cx={x}
        cy={y}
        r={i === 2 ? 20 : 16}
        fill={i % 2 === 0 ? INK.red : gold}
        stroke={line}
        strokeWidth={9}
      />
    ))}
    <rect
      x={30}
      y={218}
      width={340}
      height={62}
      rx={16}
      fill={gold}
      stroke={line}
      strokeWidth={11}
    />
    <ellipse
      cx={200}
      cy={249}
      rx={24}
      ry={15}
      fill={INK.red}
      stroke={line}
      strokeWidth={7}
    />
    <circle
      cx={112}
      cy={249}
      r={11}
      fill={INK.paper}
      stroke={line}
      strokeWidth={7}
    />
    <circle
      cx={288}
      cy={249}
      r={11}
      fill={INK.paper}
      stroke={line}
      strokeWidth={7}
    />
  </svg>
);

/** Four-point glint, centred on its own origin. */
export const Sparkle: React.FC<{
  x: number;
  y: number;
  size: number;
  color?: string;
  scale?: number;
  rotate?: number;
}> = ({ x, y, size, color = INK.paper, scale = 1, rotate = 0 }) => (
  <svg
    width={size}
    height={size}
    viewBox="-50 -50 100 100"
    style={{
      position: "absolute",
      left: x - size / 2,
      top: y - size / 2,
      transform: `scale(${scale}) rotate(${rotate}deg)`,
      overflow: "visible",
    }}
  >
    <path
      d="M0 -50 C4 -14 14 -4 50 0 C14 4 4 14 0 50 C-4 14 -14 4 -50 0 C-14 -4 -4 -14 0 -50 Z"
      fill={color}
    />
  </svg>
);

/** Heart outline in a 100 x 92 box, shared by the calligram and the confetti. */
export const HEART_PATH =
  "M50 90 C20 64 3 46 3 28 C3 13 14 3 28 3 C38 3 46 8 50 18 C54 8 62 3 72 3 C86 3 97 13 97 28 C97 46 80 64 50 90 Z";

/** Spiky badge outline centred on the origin. */
export const starburst = (
  points: number,
  outer: number,
  inner: number,
): string => {
  const parts: string[] = [];
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (Math.PI * i) / points - Math.PI / 2;
    parts.push(
      `${i === 0 ? "M" : "L"}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`,
    );
  }
  return `${parts.join(" ")} Z`;
};

/**
 * Print grain over the whole frame. A baked texture rather than an SVG
 * turbulence filter: identical on every frame and costs nothing to composite.
 */
export const Grain: React.FC = () => (
  <>
    <Img
      src={staticFile("majesty/grain.jpg")}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        mixBlendMode: "overlay",
        opacity: 0.45,
        pointerEvents: "none",
      }}
    />
    <div
      style={{
        position: "absolute",
        inset: 0,
        background:
          "radial-gradient(ellipse at center, rgba(0,0,0,0) 58%, rgba(0,0,0,0.17) 100%)",
        pointerEvents: "none",
      }}
    />
  </>
);

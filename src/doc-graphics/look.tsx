import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

/**
 * Shared look for documentary explanatory graphics (networks, routing,
 * escrow, money trails, document reveals, map and photo overlays).
 *
 * The palette pairs two worlds: the real one at night (city lights in sodium
 * amber) and an invisible one (networks drawn as points of the same amber
 * light on black), with one cold colour reserved for the opposing side, such
 * as investigators. Nothing here carries text except the document reveals.
 */
export const FRAME = { W: 1280, H: 720, FPS: 24 } as const;

export const INK = {
  bg: "#050608",
  amber: "#f0a45c",
  amberHot: "#ffd59a",
  amberDim: "#6e4420",
  cold: "#c4dcff",
  coldDim: "#3d5675",
  grey: "#8a8f98",
} as const;

export const clamp = (v: number, lo = 0, hi = 1) =>
  Math.min(hi, Math.max(lo, v));

/** 0 before a, 1 after b, linear in between. */
export const ramp = (t: number, a: number, b: number) =>
  b <= a ? (t >= b ? 1 : 0) : clamp((t - a) / (b - a));

export const smooth = (k: number) => k * k * (3 - 2 * k);
export const easeInOut = (k: number) =>
  k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
export const easeOut = (k: number) => 1 - Math.pow(1 - k, 3);

export const mix = (a: number, b: number, k: number) => a + (b - a) * k;

const hexToRgb = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

export const mixColor = (a: string, b: string, k: number) => {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  const c = ca.map((v, i) => Math.round(mix(v, cb[i], clamp(k))));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
};

/** Deterministic pseudo-random in [0, 1) for an integer seed. */
export const rand = (seed: number) => {
  let t = (seed * 0x6d2b79f5 + 0x9e3779b9) >>> 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/**
 * A light vignette, so the graphics sit with the photographs. Film grain is
 * added later, by FFmpeg, to every shot of the film alike (graphics and
 * photographs), which keeps the texture consistent and renders far faster
 * than an SVG turbulence filter. Pass grain > 0 to preview it in the Studio.
 */
export const Finish: React.FC<{ grain?: number; vignette?: number }> = ({
  grain = 0,
  vignette = 0.55,
}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {grain > 0 ? (
        <svg width={FRAME.W} height={FRAME.H} style={{ position: "absolute" }}>
          <filter id={`grain-${frame}`}>
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.85"
              numOctaves="2"
              seed={frame % 997}
              stitchTiles="stitch"
            />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect
            width={FRAME.W}
            height={FRAME.H}
            filter={`url(#grain-${frame})`}
            opacity={grain}
          />
        </svg>
      ) : null}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, rgba(0,0,0,${vignette}) 100%)`,
        }}
      />
    </AbsoluteFill>
  );
};

/** A soft point of light: the basic mark of the darknet graphics. */
export const Glow: React.FC<{
  x: number;
  y: number;
  r: number;
  color: string;
  opacity?: number;
  halo?: number;
}> = ({ x, y, r, color, opacity = 1, halo = 4 }) => (
  <g opacity={opacity}>
    <circle cx={x} cy={y} r={r * halo} fill={color} opacity={0.08} />
    <circle cx={x} cy={y} r={r * halo * 0.45} fill={color} opacity={0.18} />
    <circle cx={x} cy={y} r={r} fill={color} />
  </g>
);

/**
 * Rain as the film draws it: fat slanted streaks, the same every time a frame
 * is asked for, getting denser as the song asks for more of it.
 */
import React from "react";
import { hash } from "./math";
import { H, W } from "./Ground";

const MAX = 150;

export const Rain: React.FC<{
  t: number;
  /** 0 = dry, 1 = pouring. */
  amount: number;
  color: string;
  /** Streaks nearer the camera are longer, faster and fewer. */
  near?: boolean;
}> = ({ t, amount, color, near = false }) => {
  const n = Math.round(MAX * Math.min(amount, 1) * (near ? 0.18 : 1));
  if (n <= 0) return null;
  const lines = [];
  for (let k = 0; k < n; k++) {
    const seed = near ? k + 500 : k;
    const depth = near ? 1.5 + hash(seed, 1) * 0.6 : 0.55 + hash(seed, 1) * 0.6;
    const speed = 900 * depth;
    const length = 46 * depth;
    const span = H + 200;
    const travelled = t * speed + hash(seed, 2) * span;
    const lap = Math.floor(travelled / span);
    const y = (travelled % span) - 100;
    const x = hash(seed, 3 + lap) * (W + 260) - 60 - y * 0.22;
    lines.push(
      <line
        key={k}
        x1={x}
        y1={y}
        x2={x - length * 0.22}
        y2={y + length}
        stroke={color}
        strokeWidth={near ? 9 : 3.5 * depth + 1.5}
        strokeLinecap="round"
        opacity={near ? 0.9 : 0.35 + 0.5 * hash(seed, 4)}
      />,
    );
  }
  return <g>{lines}</g>;
};

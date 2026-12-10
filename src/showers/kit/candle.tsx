import React from "react";
import { lit, type Light } from "../../gacy/engine/color";
import { noise } from "../../gacy/engine/time";
import { Glow } from "../../gacy/kit/light";
import { candle } from "../fx";

/**
 * A candle with a live flame. `out` blows it out (0 = lit, 1 = out): the
 * flame shrinks, the wick glows red and a thread of smoke rises.
 */
export const Candle: React.FC<{
  readonly x: number;
  readonly y?: number;
  readonly h?: number;
  readonly w?: number;
  readonly t: number;
  readonly seed?: number;
  readonly light: Light;
  readonly glow?: number;
  readonly out?: number;
  readonly outAt?: number;
}> = ({ x, y = 0, h = 46, w = 14, t, seed = 0, light, glow = 1, out = 0, outAt = 0 }) => {
  const k = candle(t, seed);
  const sway = noise(t * 2.1, seed + 3) * 2.2;
  const fl = Math.max(0, 1 - out);
  const fh = 26 * k * fl;
  const top = y - h;
  const smokeT = t - outAt;
  return (
    <g>
      <rect x={x - w / 2} y={top} width={w} height={h} rx={2} fill={lit("#efe2c4", light)} />
      <path d={`M${x - w / 2} ${top + 4} Q${x} ${top - 2} ${x + w / 2} ${top + 4}`} fill={lit("#f8efd8", light)} />
      <rect x={x - w / 2} y={top} width={w * 0.28} height={h} fill={lit("#d8c8a8", light)} opacity={0.6} />
      <line x1={x} y1={top} x2={x + sway * 0.2} y2={top - 7} stroke={out > 0.5 ? "#ff5a20" : "#2a1a10"} strokeWidth={2} />
      {fl > 0.02 ? (
        <g>
          <Glow x={x} y={top - 14} r={170 * k * glow * fl} color="#ffb060" opacity={0.42 * fl} />
          <path
            d={`M${x - 6 * fl} ${top - 6} C${x - 7 * fl} ${top - 14} ${x + sway - 2} ${top - fh * 0.7} ${x + sway} ${top - fh} C${x + sway + 2} ${top - fh * 0.7} ${x + 7 * fl} ${top - 14} ${x + 6 * fl} ${top - 6} Q${x} ${top + 1} ${x - 6 * fl} ${top - 6} Z`}
            fill="#ffb347"
          />
          <path
            d={`M${x - 3 * fl} ${top - 6} C${x - 3 * fl} ${top - 11} ${x + sway * 0.6 - 1} ${top - fh * 0.5} ${x + sway * 0.6} ${top - fh * 0.62} C${x + sway * 0.6 + 1} ${top - fh * 0.5} ${x + 3 * fl} ${top - 11} ${x + 3 * fl} ${top - 6} Z`}
            fill="#fff4c8"
          />
        </g>
      ) : null}
      {out > 0 && smokeT > 0 && smokeT < 5 ? (
        <path
          d={`M${x} ${top - 6} C${x + 8} ${top - 40 - smokeT * 20} ${x - 14} ${top - 70 - smokeT * 30} ${x + 6 + noise(smokeT, seed) * 20} ${top - 110 - smokeT * 50}`}
          stroke="#b8b0a8"
          strokeWidth={3}
          fill="none"
          opacity={0.35 * (1 - smokeT / 5)}
          strokeLinecap="round"
        />
      ) : null}
    </g>
  );
};

import React from "react";
import { lit, type Light } from "../../../gacy/engine/color";
import { noise } from "../../../gacy/engine/time";
import { Beam, Glow } from "../../../gacy/kit/light";
import { solve, type Look } from "../../../gacy/rig/Person";
import type { Pose } from "../../../gacy/rig/pose";

/**
 * Hand torches. Jack's is small and bright, the kind hikers clip to a
 * pack; Steve's is a long black one. The beam is drawn as a cone with a
 * screen blend; scenes add a matching lamp to their LightMap so the
 * beam also lights what it falls on.
 */

export const TORCH = "#fff1d0";

/** A torch body at (x, y), pointing along `angle` degrees (0 = right, 90 = down), with its beam. */
export const Torch: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly angle: number;
  readonly length?: number;
  readonly spread?: number;
  readonly k?: number;
  readonly big?: boolean;
  readonly light: Light;
  readonly t?: number;
  readonly body?: boolean;
}> = ({ x, y, angle, length = 1600, spread = 20, k = 1, big = false, light, t = 0, body = true }) => {
  const wob = noise(t * 2.2, x * 0.01) * 1.5;
  const len = big ? 70 : 40;
  const w = big ? 16 : 11;
  return (
    <g>
      {k > 0 ? <Beam x={x} y={y} angle={angle + wob} length={length} spread={spread} color={TORCH} opacity={0.55 * k} /> : null}
      {body ? (
        <g transform={`translate(${x} ${y}) rotate(${angle + wob})`}>
          <rect x={-len} y={-w / 2} width={len} height={w} rx={3} fill={lit(big ? "#1a1a1c" : "#8a2a24", light)} />
          <rect x={-4} y={-w / 2 - 3} width={8} height={w + 6} rx={2} fill={lit("#9a9a9a", light)} />
          {k > 0 ? <circle cx={2} cy={0} r={w * 0.5} fill={TORCH} /> : null}
        </g>
      ) : null}
      {k > 0 ? <Glow x={x} y={y} r={big ? 70 : 50} color={TORCH} opacity={0.5 * k} /> : null}
    </g>
  );
};

/** Where a beam of `length` along `angle` from (x, y) ends: for the matching LightMap lamp. */
export const beamEnd = (x: number, y: number, angle: number, length: number, frac = 0.7) => ({
  x: x + Math.cos((angle * Math.PI) / 180) * length * frac,
  y: y + Math.sin((angle * Math.PI) / 180) * length * frac,
});

/**
 * Where a person's near hand is, in world units, and which way the forearm
 * points (degrees, 0 = right, 90 = down): so a torch held in that hand
 * shines along the arm. Aim the beam by posing the arm.
 */
export const handAim = (x: number, y: number, p: Pose, look: Look, facing: 1 | -1 = 1, s = 1, side: "near" | "far" = "near") => {
  const j = solve(p, look, "3q", true);
  const a = side === "near" ? j.near : j.far;
  const rad = (a.foreAngle * Math.PI) / 180;
  const dx = facing * Math.sin(rad);
  const dy = Math.cos(rad);
  return { x: x + facing * s * a.hand.x, y: y + s * a.hand.y, angle: (Math.atan2(dy, dx) * 180) / Math.PI, dx, dy };
};

/** Where a person's head is, in world units. */
export const headAt = (x: number, y: number, p: Pose, look: Look, facing: 1 | -1 = 1, s = 1) => {
  const j = solve(p, look, "3q", true);
  return { x: x + facing * s * j.headC.x, y: y + s * j.headC.y, angle: j.headAngle };
};

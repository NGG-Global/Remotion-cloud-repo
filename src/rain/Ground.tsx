/**
 * The ground of a shot: a flat colour with a quiet moving pattern, one tone
 * away from it, so the frame is never dead between two words.
 */
import React from "react";
import { decay, TAU } from "./math";
import { Palette } from "./palette";
import { hit } from "./song";

export type GroundId = "plain" | "dots" | "stripes" | "rays" | "grid" | "bars";

export const W = 1280;
export const H = 720;

export const Ground: React.FC<{
  kind: GroundId;
  pal: Palette;
  t: number;
  /** Unique within the frame: SVG pattern ids are global. */
  id: string;
}> = ({ kind, pal, t, id }) => {
  const bump = decay(hit("snare", t).since, 7);
  const base = <rect width={W} height={H} fill={pal.ground} />;
  if (kind === "plain") return base;

  if (kind === "rays") {
    const n = 14;
    const wedges = [];
    const r = 1100;
    for (let k = 0; k < n; k++) {
      const a0 = ((k * 2) / (n * 2)) * TAU + t * 0.12;
      const a1 = ((k * 2 + 1) / (n * 2)) * TAU + t * 0.12;
      wedges.push(
        <path
          key={k}
          d={`M${W / 2},${H / 2} L${W / 2 + Math.cos(a0) * r},${H / 2 + Math.sin(a0) * r} L${W / 2 + Math.cos(a1) * r},${H / 2 + Math.sin(a1) * r}Z`}
          fill={pal.tone}
        />,
      );
    }
    return (
      <>
        {base}
        {wedges}
        <circle cx={W / 2} cy={H / 2} r={70 + bump * 30} fill={pal.ground} />
      </>
    );
  }

  if (kind === "bars") {
    // An equaliser skyline along the bottom, bouncing on the kick.
    const kick = decay(hit("kick", t).since, 5);
    const bars = [];
    for (let k = 0; k < 32; k++) {
      const h =
        60 +
        70 * (0.5 + 0.5 * Math.sin(k * 1.7 + t * 1.3)) +
        120 * kick * (0.5 + 0.5 * Math.sin(k * 2.9));
      bars.push(
        <rect
          key={k}
          x={k * 40 + 4}
          y={H - h}
          width={32}
          height={h}
          rx={8}
          fill={pal.tone}
        />,
      );
    }
    return (
      <>
        {base}
        {bars}
      </>
    );
  }

  const step = kind === "dots" ? 44 : kind === "stripes" ? 56 : 64;
  const shift = (t * 14) % step;
  const pattern =
    kind === "dots" ? (
      <pattern
        id={id}
        width={step}
        height={step}
        patternUnits="userSpaceOnUse"
        patternTransform={`translate(${shift},${shift * 0.6}) rotate(20)`}
      >
        <circle cx={step / 2} cy={step / 2} r={6 + bump * 3} fill={pal.tone} />
      </pattern>
    ) : kind === "stripes" ? (
      <pattern
        id={id}
        width={step}
        height={step}
        patternUnits="userSpaceOnUse"
        patternTransform={`rotate(-32) translate(${shift},0)`}
      >
        <rect width={step / 2} height={step} fill={pal.tone} />
      </pattern>
    ) : (
      <pattern
        id={id}
        width={step}
        height={step}
        patternUnits="userSpaceOnUse"
        patternTransform={`translate(0,${shift})`}
      >
        <path
          d={`M0,0 H${step} M0,0 V${step}`}
          stroke={pal.tone}
          strokeWidth={5}
        />
      </pattern>
    );
  return (
    <>
      <defs>{pattern}</defs>
      {base}
      <rect
        x={-100}
        y={-100}
        width={W + 200}
        height={H + 200}
        fill={`url(#${id})`}
      />
    </>
  );
};

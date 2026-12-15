import React from "react";
import { hash } from "../engine/time";
import { C } from "../theme";

/**
 * Night-blue backdrop with a slow field of specks. Flat shapes and one
 * radial gradient: no filters, so it adds almost nothing to a frame.
 */
export const Backdrop: React.FC<{ now: number; tint?: string; specks?: number; glowX?: number; glowY?: number }> = ({
  now,
  tint = "#2A3370",
  specks = 26,
  glowX = 640,
  glowY = 330,
}) => {
  const id = `bd${tint.slice(1)}`;
  return (
    <g>
      <defs>
        <radialGradient id={id} cx={glowX / 1280} cy={glowY / 720} r={0.75}>
          <stop offset="0" stopColor={tint} stopOpacity={0.55} />
          <stop offset="1" stopColor={C.bg} stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={0} y={0} width={1280} height={720} fill={C.bg} />
      <rect x={0} y={0} width={1280} height={720} fill={`url(#${id})`} />
      {Array.from({ length: specks }).map((_, i) => {
        const x = (hash(i * 3.1) * 1280 + now * (4 + hash(i) * 6)) % 1300;
        const y = hash(i * 7.7) * 720 + Math.sin(now * 0.3 + i) * 6;
        const r = 1 + hash(i * 1.3) * 2.2;
        return <circle key={i} cx={x} cy={y} r={r} fill="#C9D0FF" opacity={0.12 + hash(i * 5.1) * 0.18} />;
      })}
    </g>
  );
};

/** Pop-in transform helper: scale about a point. */
export const popT = (x: number, y: number, k: number): string => `translate(${x} ${y}) scale(${Math.max(0.0001, k)})`;

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import {
  FRAME,
  clamp,
  easeOut,
  Finish,
  Glow,
  INK,
  mix,
  rand,
  ramp,
} from "./look";

/**
 * A mixing service: payments from many paths enter, swirl and leave along
 * other paths in other amounts, so a trace from one side cannot follow a coin
 * to the other. traceAt starts the cold trace, which breaks at the vortex.
 */
export type MixerProps = { traceAt?: number };

const C = { x: FRAME.W * 0.5, y: FRAME.H * 0.5 };

export const Mixer: React.FC<MixerProps> = ({ traceAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const intro = clamp(t / 1.2);

  const ins = Array.from({ length: 7 }, (_, i) => ({
    x: FRAME.W * 0.04,
    y: FRAME.H * (0.12 + (0.76 * i) / 6),
  }));
  const outs = Array.from({ length: 9 }, (_, i) => ({
    x: FRAME.W * 0.96,
    y: FRAME.H * (0.08 + (0.84 * i) / 8),
  }));
  const tr = traceAt === undefined ? -1 : ramp(t, traceAt, traceAt + 4);

  return (
    <AbsoluteFill style={{ backgroundColor: INK.bg }}>
      <svg width={FRAME.W} height={FRAME.H}>
        <g opacity={intro}>
          {ins.map((p, i) => (
            <line
              key={`li${i}`}
              x1={p.x}
              y1={p.y}
              x2={C.x}
              y2={C.y}
              stroke={INK.amber}
              strokeWidth={0.6}
              opacity={0.18}
            />
          ))}
          {outs.map((p, i) => (
            <line
              key={`lo${i}`}
              x1={C.x}
              y1={C.y}
              x2={p.x}
              y2={p.y}
              stroke={INK.amber}
              strokeWidth={0.6}
              opacity={0.18}
            />
          ))}
          {/* the vortex */}
          {Array.from({ length: 9 }, (_, k) => (
            <ellipse
              key={`v${k}`}
              cx={C.x}
              cy={C.y}
              rx={18 + k * 9}
              ry={(18 + k * 9) * 0.62}
              fill="none"
              stroke={INK.amber}
              strokeWidth={0.8}
              strokeDasharray={`${4 + k} ${8 + k * 2}`}
              opacity={0.55 - k * 0.05}
              transform={`rotate(${t * (60 - k * 5) * (k % 2 ? -1 : 1)} ${C.x} ${C.y})`}
            />
          ))}
          {/* coins spiralling inside */}
          {Array.from({ length: 40 }, (_, i) => {
            const a = rand(i) * Math.PI * 2 + t * (1.2 + rand(i + 9) * 1.5);
            const r = 10 + rand(i + 40) * 80;
            return (
              <circle
                key={`s${i}`}
                cx={C.x + Math.cos(a) * r}
                cy={C.y + Math.sin(a) * r * 0.62}
                r={1.5}
                fill={INK.amberHot}
                opacity={0.7}
              />
            );
          })}
          {/* inbound coins */}
          {ins.map((p, i) => {
            const u = (t * 0.22 + rand(i * 3)) % 1;
            return (
              <Glow
                key={`ci${i}`}
                x={mix(p.x, C.x, u)}
                y={mix(p.y, C.y, u)}
                r={3}
                color={INK.amberHot}
                halo={3}
                opacity={1 - ramp(u, 0.85, 1)}
              />
            );
          })}
          {/* outbound coins, of other sizes and at other times */}
          {outs.map((p, i) => {
            const u = (t * (0.15 + rand(i * 5) * 0.2) + rand(i * 5 + 1)) % 1;
            return (
              <Glow
                key={`co${i}`}
                x={mix(C.x, p.x, u)}
                y={mix(C.y, p.y, u)}
                r={1.6 + rand(i * 5 + 2) * 2.6}
                color={INK.amberHot}
                halo={3}
                opacity={ramp(u, 0, 0.12)}
              />
            );
          })}
        </g>
        {/* the cold trace: follows one path in, then breaks apart at the vortex */}
        {tr >= 0 ? (
          <g>
            {(() => {
              const src = ins[2];
              const k = easeOut(ramp(tr, 0, 0.45));
              const end = {
                x: mix(src.x, C.x - 90, k),
                y: mix(src.y, C.y - 30, k),
              };
              return (
                <line
                  x1={src.x}
                  y1={src.y}
                  x2={end.x}
                  y2={end.y}
                  stroke={INK.cold}
                  strokeWidth={1.4}
                  opacity={0.85}
                />
              );
            })()}
            {Array.from({ length: 9 }, (_, k) => {
              const s = ramp(tr, 0.45, 0.8);
              if (s <= 0) return null;
              const a = -0.6 + (k / 8) * 1.2 + (rand(k) - 0.5) * 0.3;
              const len = 30 + rand(k + 20) * 60;
              const x0 = C.x - 90;
              const y0 = C.y - 30;
              return (
                <line
                  key={`tr${k}`}
                  x1={x0}
                  y1={y0}
                  x2={x0 + Math.cos(a) * len * s}
                  y2={y0 + Math.sin(a) * len * s}
                  stroke={INK.cold}
                  strokeWidth={0.8}
                  opacity={0.6 * (1 - ramp(tr, 0.75, 1))}
                />
              );
            })}
          </g>
        ) : null}
      </svg>
      <Finish />
    </AbsoluteFill>
  );
};

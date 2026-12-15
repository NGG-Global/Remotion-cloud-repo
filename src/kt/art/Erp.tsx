import React from "react";
import { clamp } from "../engine/time";
import { C } from "../theme";

/**
 * Time axis after word onset, for the ERP / source-estimate findings.
 * Times on it are the paper's (178, 212, 216, 292, 300, 400, 500 ms); the
 * wave drawn above the axis is decorative and the scene labels it so.
 *
 * Coordinates: axis from (x0, y) to (x1, y), 0..maxMs.
 */

export type ErpMark = { ms: number; color: string; p: number; label?: string; up?: boolean; row?: number };

export const msX = (ms: number, x0: number, x1: number, maxMs: number): number => x0 + (ms / maxMs) * (x1 - x0);

export const ErpAxis: React.FC<{
  x0?: number;
  x1?: number;
  y?: number;
  maxMs?: number;
  p?: number;
  cursor?: number;
  marks?: ErpMark[];
  early?: number;
  late?: number;
  earlyTo?: number;
  wave?: { color: string; p: number; amp?: number; onset: number; seed?: number }[];
}> = ({ x0 = 140, x1 = 1140, y = 470, maxMs = 600, p = 1, cursor = -1, marks = [], early = 0, late = 0, earlyTo = 300, wave = [] }) => {
  if (p <= 0.001) return null;
  const X = (ms: number) => msX(ms, x0, x1, maxMs);
  const ticks = [];
  for (let ms = 0; ms <= maxMs; ms += 100) ticks.push(ms);
  return (
    <g opacity={clamp(p)}>
      {early > 0 && <rect x={X(0)} y={y - 250} width={X(earlyTo) - X(0)} height={250} fill="#5CC8F2" opacity={0.08 * early} />}
      {late > 0 && <rect x={X(earlyTo)} y={y - 250} width={X(maxMs) - X(earlyTo)} height={250} fill="#A97CF2" opacity={0.08 * late} />}
      <line x1={x0} y1={y} x2={x0 + (x1 - x0) * clamp(p * 1.2)} y2={y} stroke={C.text} strokeWidth={3} />
      {ticks.map((ms) => (
        <g key={ms} opacity={clamp(p * 1.5)}>
          <line x1={X(ms)} y1={y} x2={X(ms)} y2={y + 10} stroke={C.muted} strokeWidth={2} />
        </g>
      ))}
      {wave.map((w, i) => {
        if (w.p <= 0.001) return null;
        const pts: string[] = [];
        const amp = w.amp ?? 60;
        const n = 120;
        for (let k = 0; k <= n; k++) {
          const ms = (k / n) * maxMs;
          if (ms > maxMs * clamp(w.p)) break;
          const base = Math.sin(ms / 38 + (w.seed ?? 0)) * 10 + Math.sin(ms / 13 + (w.seed ?? 0) * 2) * 4;
          const bump = ms > w.onset ? Math.sin(Math.min(1, (ms - w.onset) / 160) * Math.PI) * amp : 0;
          pts.push(`${k === 0 ? "M" : "L"} ${X(ms).toFixed(1)} ${(y - 120 - base - bump).toFixed(1)}`);
        }
        return <path key={i} d={pts.join(" ")} stroke={w.color} strokeWidth={3.5} fill="none" strokeLinejoin="round" />;
      })}
      {marks.map((m, i) => {
        if (m.p <= 0.001) return null;
        const mx = X(m.ms);
        const top = y - 230 + (m.row ?? 0) * 46;
        return (
          <g key={i} opacity={clamp(m.p)}>
            <line x1={mx} y1={y + 2} x2={mx} y2={top + (1 - clamp(m.p)) * 200} stroke={m.color} strokeWidth={3} strokeDasharray="6 5" />
            <circle cx={mx} cy={y} r={8} fill={m.color} />
          </g>
        );
      })}
      {cursor >= 0 && (
        <g>
          <line x1={X(cursor)} y1={y - 240} x2={X(cursor)} y2={y + 4} stroke="#fff" strokeWidth={2} opacity={0.5} />
          <polygon points={`${X(cursor) - 8},${y + 18} ${X(cursor) + 8},${y + 18} ${X(cursor)},${y + 6}`} fill="#fff" />
        </g>
      )}
    </g>
  );
};

/** HTML labels for the axis: tick numbers and mark captions. */
export const ErpLabels: React.FC<{
  x0?: number;
  x1?: number;
  y?: number;
  maxMs?: number;
  p?: number;
  marks?: ErpMark[];
}> = ({ x0 = 140, x1 = 1140, y = 470, maxMs = 600, p = 1, marks = [] }) => {
  if (p <= 0.001) return null;
  const X = (ms: number) => msX(ms, x0, x1, maxMs);
  const ticks = [];
  for (let ms = 0; ms <= maxMs; ms += 100) ticks.push(ms);
  return (
    <>
      {ticks.map((ms) => (
        <div key={ms} style={{ position: "absolute", left: X(ms), top: y + 16, transform: "translateX(-50%)", fontFamily: "Rubik", fontSize: 16, color: C.muted, opacity: p }}>
          {ms}
        </div>
      ))}
      <div dir="rtl" style={{ position: "absolute", left: x1, top: y + 40, transform: "translateX(-100%)", fontFamily: "Rubik", fontSize: 17, color: C.muted, opacity: p }}>
        מילישניות מהופעת המילה (ms)
      </div>
      {marks.map((m, i) =>
        m.p > 0.001 && m.label ? (
          <div
            key={i}
            dir={/[\u0590-\u05FF]/.test(m.label) ? "rtl" : "ltr"}
            style={{
              position: "absolute",
              left: X(m.ms),
              top: y - 252 + (m.row ?? 0) * 46,
              transform: "translate(-50%, -50%)",
              fontFamily: "Rubik",
              fontSize: 19,
              fontWeight: 600,
              color: m.color,
              opacity: clamp(m.p),
              whiteSpace: "nowrap",
              background: "rgba(12,15,38,0.8)",
              padding: "2px 8px",
              borderRadius: 8,
            }}
          >
            {m.label}
          </div>
        ) : null,
      )}
    </>
  );
};

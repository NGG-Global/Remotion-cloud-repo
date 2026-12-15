import React from "react";
import { C } from "../theme";

/**
 * A flat, rounded character in the spirit of science-explainer animation:
 * capsule body, round head, dot eyes, simple two-segment arms. Pure SVG with
 * no filters, so a crowd costs little to render.
 *
 * Local units: the figure stands on (0,0), about 200 units tall at scale 1.
 */

export type Expr = "neutral" | "happy" | "think" | "surprise" | "sad" | "talk" | "wait" | "focus";

export type PersonProps = {
  x: number;
  y: number;
  s?: number;
  body?: string;
  skin?: string;
  hair?: string;
  hairStyle?: "short" | "long" | "bun" | "curly" | "none" | "pony";
  /** Arm angles in degrees from straight down; positive swings forward (toward facing side). */
  armL?: number;
  armR?: number;
  elbowL?: number;
  elbowR?: number;
  expr?: Expr;
  /** 0..1 mouth openness for talking. */
  mouth?: number;
  blink?: boolean;
  /** -1 faces left, 1 faces right, 0 front. */
  face?: -1 | 0 | 1;
  lean?: number;
  opacity?: number;
  glasses?: boolean;
  children?: React.ReactNode;
  /** Drawn in the right hand's local frame. */
  holdR?: React.ReactNode;
  holdL?: React.ReactNode;
  sitting?: boolean;
  bodyTilt?: number;
};

const arm = (
  sx: number,
  sy: number,
  a: number,
  e: number,
  len: number,
  side: 1 | -1,
): { mx: number; my: number; hx: number; hy: number } => {
  const r = (a * Math.PI) / 180;
  const mx = sx + Math.sin(r) * len * side;
  const my = sy + Math.cos(r) * len;
  const r2 = ((a + e) * Math.PI) / 180;
  const hx = mx + Math.sin(r2) * len * side;
  const hy = my + Math.cos(r2) * len;
  return { mx, my, hx, hy };
};

export const Person: React.FC<PersonProps> = ({
  x,
  y,
  s = 1,
  body = "#5B6CD8",
  skin = C.skin[0],
  hair = "#2B2140",
  hairStyle = "short",
  armL = 8,
  armR = 8,
  elbowL = 10,
  elbowR = 10,
  expr = "neutral",
  mouth = 0,
  blink = false,
  face = 0,
  lean = 0,
  opacity = 1,
  glasses = false,
  children,
  holdR,
  holdL,
  sitting = false,
  bodyTilt = 0,
}) => {
  if (opacity <= 0.001) return null;
  const fx = face * 7;
  const bodyH = sitting ? 78 : 108;
  const legH = sitting ? 0 : 44;
  const top = -legH - bodyH;
  const headY = top - 40;
  const shY = top + 22;
  const L = arm(-30, shY, armL, elbowL, 34, -1);
  const R = arm(30, shY, armR, elbowR, 34, 1);
  const eyeY = headY - 2;
  const closed = blink;
  const darker = shade(body, -0.22);

  const mouthPath = (() => {
    const mx = fx;
    const my = headY + 16;
    switch (expr) {
      case "happy":
        return <path d={`M ${mx - 9} ${my - 2} Q ${mx} ${my + 9} ${mx + 9} ${my - 2}`} stroke={C.ink} strokeWidth={3} fill="none" strokeLinecap="round" />;
      case "sad":
        return <path d={`M ${mx - 8} ${my + 4} Q ${mx} ${my - 4} ${mx + 8} ${my + 4}`} stroke={C.ink} strokeWidth={3} fill="none" strokeLinecap="round" />;
      case "surprise":
        return <ellipse cx={mx} cy={my + 2} rx={5} ry={7} fill={C.ink} />;
      case "think":
      case "wait":
        return <path d={`M ${mx - 6} ${my + 1} L ${mx + 7} ${my - 1}`} stroke={C.ink} strokeWidth={3} strokeLinecap="round" />;
      default:
        if (mouth > 0.05) {
          return <ellipse cx={mx} cy={my + 1} rx={7} ry={1.5 + mouth * 6} fill={C.ink} />;
        }
        return <path d={`M ${mx - 7} ${my} Q ${mx} ${my + 4} ${mx + 7} ${my}`} stroke={C.ink} strokeWidth={3} fill="none" strokeLinecap="round" />;
    }
  })();

  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}>
      {/* shadow */}
      <ellipse cx={0} cy={2} rx={46} ry={8} fill="rgba(0,0,0,0.22)" />
      <g transform={`rotate(${lean} 0 0)`}>
        {/* legs */}
        {!sitting && (
          <g>
            <rect x={-22} y={-legH - 6} width={17} height={legH + 6} rx={8} fill={darker} />
            <rect x={5} y={-legH - 6} width={17} height={legH + 6} rx={8} fill={darker} />
            <ellipse cx={-14} cy={-2} rx={14} ry={6} fill={C.ink} />
            <ellipse cx={14} cy={-2} rx={14} ry={6} fill={C.ink} />
          </g>
        )}
        <g transform={`rotate(${bodyTilt} 0 ${-legH})`}>
          {/* back arm */}
          <path d={`M -30 ${shY} L ${L.mx} ${L.my} L ${L.hx} ${L.hy}`} stroke={darker} strokeWidth={15} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx={L.hx} cy={L.hy} r={8} fill={skin} />
          {holdL ? <g transform={`translate(${L.hx} ${L.hy})`}>{holdL}</g> : null}
          {/* body */}
          <rect x={-38} y={top} width={76} height={bodyH} rx={36} fill={body} />
          <rect x={-38} y={top + bodyH * 0.55} width={76} height={bodyH * 0.45} rx={30} fill={darker} opacity={0.35} />
          {/* head */}
          <g>
            {hairStyle === "long" && <rect x={-36} y={headY - 30} width={72} height={64} rx={30} fill={hair} />}
            {hairStyle === "pony" && <ellipse cx={-30 * (face || 1)} cy={headY + 4} rx={12} ry={22} fill={hair} />}
            <circle cx={0} cy={headY} r={33} fill={skin} />
            {hairStyle === "short" && <path d={`M -33 ${headY - 2} Q -30 ${headY - 40} 0 ${headY - 36} Q 32 ${headY - 40} 33 ${headY - 4} Q 20 ${headY - 22} 0 ${headY - 22} Q -20 ${headY - 22} -33 ${headY - 2} Z`} fill={hair} />}
            {(hairStyle === "long" || hairStyle === "pony") && <path d={`M -34 ${headY + 2} Q -34 ${headY - 38} 0 ${headY - 36} Q 34 ${headY - 38} 34 ${headY + 2} Q 18 ${headY - 20} 0 ${headY - 22} Q -18 ${headY - 20} -34 ${headY + 2} Z`} fill={hair} />}
            {hairStyle === "bun" && (
              <g>
                <circle cx={0} cy={headY - 40} r={14} fill={hair} />
                <path d={`M -33 ${headY - 2} Q -30 ${headY - 38} 0 ${headY - 36} Q 30 ${headY - 38} 33 ${headY - 2} Q 18 ${headY - 20} 0 ${headY - 21} Q -18 ${headY - 20} -33 ${headY - 2} Z`} fill={hair} />
              </g>
            )}
            {hairStyle === "curly" && (
              <g fill={hair}>
                {[-26, -13, 0, 13, 26].map((cx, i) => (
                  <circle key={i} cx={cx} cy={headY - 26 - (i % 2) * 5} r={13} />
                ))}
                <circle cx={-31} cy={headY - 10} r={10} />
                <circle cx={31} cy={headY - 10} r={10} />
              </g>
            )}
            {/* eyes */}
            {closed ? (
              <g stroke={C.ink} strokeWidth={3} strokeLinecap="round">
                <line x1={fx - 16} y1={eyeY} x2={fx - 8} y2={eyeY} />
                <line x1={fx + 8} y1={eyeY} x2={fx + 16} y2={eyeY} />
              </g>
            ) : expr === "happy" ? (
              <g stroke={C.ink} strokeWidth={3} fill="none" strokeLinecap="round">
                <path d={`M ${fx - 17} ${eyeY + 1} Q ${fx - 12} ${eyeY - 5} ${fx - 7} ${eyeY + 1}`} />
                <path d={`M ${fx + 7} ${eyeY + 1} Q ${fx + 12} ${eyeY - 5} ${fx + 17} ${eyeY + 1}`} />
              </g>
            ) : (
              <g fill={C.ink}>
                <ellipse cx={fx - 12} cy={eyeY} rx={4.2} ry={expr === "surprise" ? 6 : 5} />
                <ellipse cx={fx + 12} cy={eyeY} rx={4.2} ry={expr === "surprise" ? 6 : 5} />
              </g>
            )}
            {(expr === "think" || expr === "focus") && (
              <g stroke={C.ink} strokeWidth={2.5} strokeLinecap="round">
                <line x1={fx - 18} y1={eyeY - 11} x2={fx - 7} y2={eyeY - 13} />
                <line x1={fx + 7} y1={eyeY - 14} x2={fx + 18} y2={eyeY - 10} />
              </g>
            )}
            {expr === "sad" && (
              <g stroke={C.ink} strokeWidth={2.5} strokeLinecap="round">
                <line x1={fx - 18} y1={eyeY - 9} x2={fx - 7} y2={eyeY - 13} />
                <line x1={fx + 7} y1={eyeY - 13} x2={fx + 18} y2={eyeY - 9} />
              </g>
            )}
            {glasses && (
              <g stroke={C.ink} strokeWidth={2.2} fill="none">
                <circle cx={fx - 12} cy={eyeY} r={9} />
                <circle cx={fx + 12} cy={eyeY} r={9} />
                <line x1={fx - 3} y1={eyeY} x2={fx + 3} y2={eyeY} />
              </g>
            )}
            {mouthPath}
            <ellipse cx={fx - 20} cy={headY + 10} rx={6} ry={3.5} fill="#FF8FA0" opacity={0.35} />
            <ellipse cx={fx + 20} cy={headY + 10} rx={6} ry={3.5} fill="#FF8FA0" opacity={0.35} />
          </g>
          {/* front arm */}
          <path d={`M 30 ${shY} L ${R.mx} ${R.my} L ${R.hx} ${R.hy}`} stroke={body} strokeWidth={15} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d={`M 30 ${shY} L ${R.mx} ${R.my} L ${R.hx} ${R.hy}`} stroke={darker} strokeWidth={15} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.25} />
          <circle cx={R.hx} cy={R.hy} r={8} fill={skin} />
          {holdR ? <g transform={`translate(${R.hx} ${R.hy})`}>{holdR}</g> : null}
          {children}
        </g>
      </g>
    </g>
  );
};

/** Lighten (amt > 0) or darken (amt < 0) a hex colour. */
export const shade = (hex: string, amt: number): string => {
  const p = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt);
  const r = f((p >> 16) & 255);
  const g = f((p >> 8) & 255);
  const b = f(p & 255);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
};

/** Blink once every few seconds, deterministic per character. */
export const blinkAt = (now: number, seed = 0): boolean => {
  const period = 3.1 + (seed % 5) * 0.37;
  const ph = (now + seed * 0.71) % period;
  return ph < 0.12;
};

/** Mouth movement for a speaking character between t0 and t1. */
export const talk = (now: number, t0: number, t1: number, seed = 0): number => {
  if (now < t0 || now > t1) return 0;
  const v = Math.abs(Math.sin(now * 11 + seed) * Math.sin(now * 4.3 + seed * 2));
  return v;
};

/** Thought bubble anchored at a tail point. */
export const Bubble: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  tx: number;
  ty: number;
  p?: number;
  fill?: string;
  stroke?: string;
  thought?: boolean;
  children?: React.ReactNode;
}> = ({ x, y, w, h, tx, ty, p = 1, fill = "#F6F2EA", stroke = "none", thought = true, children }) => {
  if (p <= 0.001) return null;
  const cx = x + w / 2;
  const cy = y + h / 2;
  return (
    <g opacity={Math.min(1, p * 1.5)} transform={`translate(${cx} ${cy}) scale(${0.6 + 0.4 * p}) translate(${-cx} ${-cy})`}>
      {thought ? (
        <g fill={fill}>
          <circle cx={tx} cy={ty} r={5} />
          <circle cx={(tx * 2 + cx) / 3} cy={(ty * 2 + (y + h)) / 3} r={8} />
        </g>
      ) : (
        <path d={`M ${cx - 14} ${y + h - 4} L ${tx} ${ty} L ${cx + 14} ${y + h - 4} Z`} fill={fill} stroke={stroke} />
      )}
      <rect x={x} y={y} width={w} height={h} rx={Math.min(28, h / 2)} fill={fill} stroke={stroke} />
      {children}
    </g>
  );
};

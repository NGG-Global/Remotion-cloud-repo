import React from "react";
import { clamp } from "../engine/time";
import { C, FONT } from "../theme";
import { REGIONS, regionAt, type RegionKey } from "./Brain";

/**
 * A brain-region caption placed relative to a <Brain x y s>: Hebrew name with
 * the English name under it, offset from the region centre by (dx, dy), and
 * an optional leader line drawn in the SVG by <RegionLeader>.
 */
export const RegionTag: React.FC<{
  r: RegionKey;
  bx: number;
  by: number;
  bs: number;
  p: number;
  dx?: number;
  dy?: number;
  color?: string;
  he?: string;
  en?: string;
  size?: number;
}> = ({ r, bx, by, bs, p, dx = 0, dy = -60, color = C.text, he, en, size = 18 }) => {
  if (p <= 0.001) return null;
  const at = regionAt(r, bx, by, bs);
  return (
    <div
      style={{
        position: "absolute",
        left: at.x + dx,
        top: at.y + dy,
        transform: `translate(-50%, -50%) scale(${0.85 + 0.15 * clamp(p)})`,
        opacity: clamp(p),
        textAlign: "center",
        fontFamily: FONT,
        whiteSpace: "nowrap",
        background: "rgba(11,15,38,0.78)",
        borderRadius: 8,
        padding: "2px 8px 3px",
      }}
    >
      <div dir="rtl" style={{ fontSize: size, fontWeight: 600, color, lineHeight: 1.15 }}>
        {he ?? REGIONS[r].he}
      </div>
      {(en ?? REGIONS[r].en) ? (
        <div dir="ltr" style={{ fontSize: size * 0.62, color: C.muted, lineHeight: 1.2 }}>
          {en ?? REGIONS[r].en}
        </div>
      ) : null}
    </div>
  );
};

/** Thin line from a region centre toward its caption. */
export const RegionLeader: React.FC<{ r: RegionKey; bx: number; by: number; bs: number; p: number; dx?: number; dy?: number; color?: string }> = ({
  r,
  bx,
  by,
  bs,
  p,
  dx = 0,
  dy = -60,
  color = C.text,
}) => {
  if (p <= 0.001) return null;
  const at = regionAt(r, bx, by, bs);
  const k = clamp(p);
  const ex = at.x + dx * 0.72;
  const ey = at.y + dy * 0.72;
  return <line x1={at.x} y1={at.y} x2={at.x + (ex - at.x) * k} y2={at.y + (ey - at.y) * k} stroke={color} strokeWidth={2} opacity={0.7} />;
};

/** Same geometry as Person's arms, so a prop can sit in a hand exactly. */
export const handPos = (
  px: number,
  py: number,
  s: number,
  side: 1 | -1,
  a: number,
  e: number,
  sitting = false,
): { x: number; y: number } => {
  const bodyH = sitting ? 78 : 108;
  const legH = sitting ? 0 : 44;
  const shY = -legH - bodyH + 22;
  const r = (a * Math.PI) / 180;
  const mx = side * 30 + Math.sin(r) * 34 * side;
  const my = shY + Math.cos(r) * 34;
  const r2 = ((a + e) * Math.PI) / 180;
  const hx = mx + Math.sin(r2) * 34 * side;
  const hy = my + Math.cos(r2) * 34;
  return { x: px + hx * s, y: py + hy * s };
};

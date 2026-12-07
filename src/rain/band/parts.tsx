/**
 * Shared pieces of the band: the weather characters who play, and their
 * floating gloves.
 */
import React from "react";
import { hash, TAU } from "../math";
import { Palette } from "../palette";

export const WOOD = "#F2BE6E";
export const DARK_WOOD = "#4A2B1A";
export const METAL = "#D9DEE8";
export const GOLD = "#FFCF4A";

export const ink = (pal: Palette, width = 5) => ({
  stroke: pal.ink,
  strokeWidth: width,
  strokeLinejoin: "round" as const,
  strokeLinecap: "round" as const,
});

/** A white cartoon glove, centred on the palm. */
export const Glove: React.FC<{
  x: number;
  y: number;
  pal: Palette;
  /** Rotation in degrees. */
  r?: number;
  /** -1 mirrors it: the thumb changes side. */
  flip?: number;
  scale?: number;
}> = ({ x, y, pal, r = 0, flip = 1, scale = 1 }) => (
  <g
    transform={`translate(${x},${y}) rotate(${r}) scale(${flip * scale},${scale})`}
  >
    <rect
      x={-13}
      y={12}
      width={26}
      height={16}
      rx={6}
      fill="#FFFFFF"
      {...ink(pal, 4)}
    />
    <circle cx={-17} cy={2} r={8} fill="#FFFFFF" {...ink(pal, 4)} />
    <ellipse cx={0} cy={0} rx={19} ry={17} fill="#FFFFFF" {...ink(pal, 4)} />
    <path d="M-6,-9 V1 M2,-10 V1 M10,-8 V1" fill="none" {...ink(pal, 2.5)} />
  </g>
);

export type BuddyKind = "cloud" | "drop" | "sun";

/**
 * One of the players. `look` is where the eyes point (-1..1 each way) and
 * `open` how far the mouth is open: 0 is a closed smile.
 */
export const Buddy: React.FC<{
  kind: BuddyKind;
  x: number;
  y: number;
  t: number;
  pal: Palette;
  scale?: number;
  look?: [number, number];
  open?: number;
  /** Tilt in degrees. */
  r?: number;
  color?: string;
  seed?: number;
}> = ({
  kind,
  x,
  y,
  t,
  pal,
  scale = 1,
  look = [0, 0],
  open = 0,
  r = 0,
  color,
  seed = 0,
}) => {
  const blink = hash(Math.floor(t * 3 + seed * 7), seed) > 0.88 ? 0.1 : 1;
  const body =
    kind === "cloud" ? (
      <g>
        <path
          d="M-78,34 C-112,34 -116,-10 -80,-14 C-84,-52 -34,-66 -18,-36 C0,-76 62,-62 60,-22 C100,-26 110,30 76,34Z"
          fill={color ?? "#FFFFFF"}
          {...ink(pal, 6)}
        />
      </g>
    ) : kind === "drop" ? (
      <path
        d="M0,-84 C34,-30 62,-4 62,26 C62,60 34,82 0,82 C-34,82 -62,60 -62,26 C-62,-4 -34,-30 0,-84Z"
        fill={color ?? "#62D2FF"}
        {...ink(pal, 6)}
      />
    ) : (
      <g>
        {Array.from({ length: 12 }, (_, k) => {
          const a = (k / 12) * TAU + t * 0.8;
          const b = a + TAU / 24;
          return (
            <path
              key={k}
              d={`M${Math.cos(a - 0.13) * 62},${Math.sin(a - 0.13) * 62} L${Math.cos(b - 0.13) * 92},${Math.sin(b - 0.13) * 92} L${Math.cos(b + 0.13) * 62},${Math.sin(b + 0.13) * 62}Z`}
              fill={color ?? GOLD}
              {...ink(pal, 5)}
            />
          );
        })}
        <circle r={62} fill={color ?? GOLD} {...ink(pal, 6)} />
      </g>
    );
  const faceY = kind === "drop" ? 22 : kind === "cloud" ? -4 : 0;
  const mouth =
    open > 0.08 ? (
      <ellipse
        cx={0}
        cy={faceY + 22}
        rx={9 + open * 5}
        ry={3 + open * 13}
        fill={pal.ink}
      />
    ) : (
      <path
        d={`M-12,${faceY + 18} Q0,${faceY + 30} 12,${faceY + 18}`}
        fill="none"
        {...ink(pal, 4)}
      />
    );
  return (
    <g transform={`translate(${x},${y}) rotate(${r}) scale(${scale})`}>
      {body}
      {[-1, 1].map((side) => (
        <g
          key={side}
          transform={`translate(${side * 22},${faceY - 4}) scale(1,${blink})`}
        >
          <ellipse rx={11} ry={13} fill="#FFFFFF" {...ink(pal, 3.5)} />
          <circle cx={look[0] * 5} cy={look[1] * 6} r={5.5} fill={pal.ink} />
        </g>
      ))}
      <circle cx={-40} cy={faceY + 16} r={8} fill="#FF8FB1" opacity={0.8} />
      <circle cx={40} cy={faceY + 16} r={8} fill="#FF8FB1" opacity={0.8} />
      {mouth}
    </g>
  );
};

/** A quaver, centred on its head. */
export const Quaver: React.FC<{
  x: number;
  y: number;
  pal: Palette;
  color: string;
  scale?: number;
  r?: number;
  opacity?: number;
  double?: boolean;
}> = ({ x, y, pal, color, scale = 1, r = 0, opacity = 1, double = false }) => (
  <g
    transform={`translate(${x},${y}) rotate(${r}) scale(${scale})`}
    opacity={opacity}
  >
    {double ? (
      <>
        <path d="M9,-2 V-44 L45,-52 V-10" fill="none" {...ink(pal, 11)} />
        <path
          d="M9,-2 V-44 L45,-52 V-10"
          fill="none"
          stroke={color}
          strokeWidth={5}
          strokeLinejoin="round"
        />
        <path d="M9,-44 L45,-52" {...ink(pal, 15)} />
        <path
          d="M9,-44 L45,-52"
          stroke={color}
          strokeWidth={9}
          strokeLinecap="round"
        />
        <ellipse
          cx={36}
          cy={-8}
          rx={12}
          ry={9}
          transform="rotate(-20 36 -8)"
          fill={color}
          {...ink(pal, 4)}
        />
      </>
    ) : (
      <>
        <path
          d="M9,-2 V-46 C16,-34 30,-34 28,-18"
          fill="none"
          {...ink(pal, 11)}
        />
        <path
          d="M9,-2 V-46 C16,-34 30,-34 28,-18"
          fill="none"
          stroke={color}
          strokeWidth={5}
          strokeLinecap="round"
        />
      </>
    )}
    <ellipse
      cx={0}
      cy={0}
      rx={12}
      ry={9}
      transform="rotate(-20)"
      fill={color}
      {...ink(pal, 4)}
    />
  </g>
);

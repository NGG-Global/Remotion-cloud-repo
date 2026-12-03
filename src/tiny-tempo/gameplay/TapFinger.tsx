import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { shade, TT } from "../theme";
import { CARD, PORTRAIT } from "./layout";

export type FingerWindow = {
  readonly from: number;
  readonly to: number;
  /** Fingertip position as a fraction of the game card. */
  readonly x?: number;
  readonly y?: number;
};

type TapFingerProps = {
  readonly taps: readonly number[];
  readonly windows: readonly FingerWindow[];
};

const LIFT = 0.11;
const RETURN = 0.16;

/** 0 hovering, 1 fully pressed: drops onto each tap, lifts straight after. */
const pressAt = (t: number, taps: readonly number[]): number => {
  let press = 0;
  for (const tap of taps) {
    const d = t - tap;
    if (d >= -LIFT && d < 0) press = Math.max(press, (d + LIFT) / LIFT);
    else if (d >= 0 && d < RETURN) press = Math.max(press, 1 - d / RETURN);
  }
  return press * press * (3 - 2 * press);
};

/**
 * The player's thumb, drawn in the workshop's outline style, tapping where the
 * footage shows a tap. The taps are the capture's own log, so the finger lands
 * on the same frame the game judged.
 */
export const TapFinger: React.FC<TapFingerProps> = ({ taps, windows }) => {
  const frame = useCurrentFrame();
  const t = frame / PORTRAIT.fps;
  const win = windows.find((w) => t >= w.from - 0.2 && t <= w.to + 0.2);
  if (!win) return null;

  const fade = interpolate(
    t,
    [win.from - 0.2, win.from, win.to, win.to + 0.2],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const tipX = CARD.x + CARD.width * (win.x ?? 0.66);
  const tipY = CARD.y + CARD.height * (win.y ?? 0.9);
  const press = pressAt(t, taps);
  const slide = (1 - fade) * 120;

  const ripples = taps
    .map((tap) => t - tap)
    .filter((age) => age >= 0 && age < 0.42 && fade > 0.5);

  const glove = TT.creamSoft;
  const ink = TT.inkDeep;

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <svg
        width={PORTRAIT.width}
        height={PORTRAIT.height}
        style={{ position: "absolute", inset: 0 }}
        aria-hidden
      >
        {ripples.map((age, i) => {
          const p = age / 0.42;
          return (
            <g key={i} opacity={(1 - p) * fade}>
              <circle
                cx={tipX}
                cy={tipY}
                r={24 + p * 96}
                fill="none"
                stroke={TT.cream}
                strokeWidth={12 * (1 - p) + 2}
              />
              <circle
                cx={tipX}
                cy={tipY}
                r={18 + p * 60}
                fill="none"
                stroke={TT.coral}
                strokeWidth={6 * (1 - p) + 1}
              />
            </g>
          );
        })}
      </svg>
      <svg
        width={240}
        height={330}
        viewBox="0 0 240 330"
        style={{
          position: "absolute",
          left: tipX - 66,
          top: tipY - 8 + press * 16 + slide,
          opacity: fade,
          transform: `rotate(-16deg) scale(${1 - press * 0.05})`,
          transformOrigin: "66px 8px",
          filter: `drop-shadow(0 ${14 - press * 8}px 0 rgba(26,46,40,0.28))`,
        }}
        aria-hidden
      >
        <rect
          x="44"
          y="6"
          width="46"
          height="176"
          rx="23"
          fill={glove}
          stroke={ink}
          strokeWidth="8"
        />
        <rect
          x="88"
          y="120"
          width="40"
          height="84"
          rx="20"
          fill={glove}
          stroke={ink}
          strokeWidth="8"
        />
        <rect
          x="124"
          y="132"
          width="38"
          height="78"
          rx="19"
          fill={glove}
          stroke={ink}
          strokeWidth="8"
        />
        <rect
          x="158"
          y="146"
          width="34"
          height="70"
          rx="17"
          fill={glove}
          stroke={ink}
          strokeWidth="8"
        />
        <path
          d="M40 150 Q36 200 50 240 L60 282 L176 282 Q206 246 198 196 L192 170 L44 170 Z"
          fill={glove}
          stroke={ink}
          strokeWidth="8"
          strokeLinejoin="round"
        />
        <path
          d="M46 196 Q14 178 10 150 Q8 132 26 134 Q44 140 64 176"
          fill={glove}
          stroke={ink}
          strokeWidth="8"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <rect
          x="50"
          y="276"
          width="140"
          height="48"
          rx="12"
          fill={TT.coral}
          stroke={ink}
          strokeWidth="8"
        />
        <rect
          x="58"
          y="282"
          width="124"
          height="10"
          rx="5"
          fill={TT.coralLit}
        />
        <rect
          x="58"
          y="18"
          width="12"
          height="120"
          rx="6"
          fill={shade(glove, 0.4)}
          opacity="0.9"
        />
        <path
          d="M54 32 Q67 22 80 32"
          fill="none"
          stroke={shade(glove, -0.18)}
          strokeWidth="5"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};

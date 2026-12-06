import React from "react";
import { AbsoluteFill } from "remotion";
import { kick, pop, ramp, rise } from "../../majesty/motion";
import { DayTile, Sun } from "../graphics";
import { CUE } from "../lyrics";
import { DECO, HUE } from "../theme";

export const WEEK = [
  { label: "MON", color: HUE.steel },
  { label: "TUE", color: HUE.pink },
  { label: "WED", color: HUE.plum },
  { label: "THU", color: HUE.grass },
  { label: "FRI", color: HUE.teal },
  { label: "SAT", color: HUE.night },
  { label: "SUN", color: HUE.sun },
] as const;

const Title: React.FC<{
  t: number;
  text: string;
  from: number;
  to: number;
  y: number;
}> = ({ t, text, from, to, y }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      width: 1920,
      top: y,
      textAlign: "center",
      fontFamily: DECO,
      fontSize: 132,
      lineHeight: 1,
      color: HUE.ink,
      whiteSpace: "pre",
    }}
  >
    {text.split("").map((ch, i) => {
      const at = from + ((to - from) * i) / text.length;
      return (
        <span
          key={i}
          style={{
            display: "inline-block",
            opacity: rise(t, at, 0.12),
            transform: `translateY(${18 * (1 - rise(t, at, 0.25))}px)`,
          }}
        >
          {ch}
        </span>
      );
    })}
  </div>
);

/**
 * The piano introduction lays the week out on the table: one calendar tile
 * per chord, Monday to Sunday, and the title beneath them.
 */
export const Intro: React.FC<{ t: number }> = ({ t }) => {
  const hop =
    kick(t, CUE.piano[7], 0.12) +
    kick(t, CUE.piano[8], 0.12) +
    kick(t, CUE.piano[9], 0.2);
  return (
    <AbsoluteFill style={{ background: HUE.cream }}>
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0 }}
      >
        <g
          transform={`translate(1662 350) scale(${pop(t, CUE.piano[6] + 0.05, 0.3)})`}
          opacity={0.9}
        >
          <Sun r={120} turn={t * 22} pulse={hop} />
        </g>
      </svg>
      {WEEK.map((day, i) => (
        <div
          key={day.label}
          style={{
            position: "absolute",
            left: 158 + i * 234,
            top: 250 - (i % 2 === 0 ? 26 : 18) * hop,
            transformOrigin: "50% 100%",
            transform: `scale(${pop(t, CUE.piano[i], 0.22, 2.6)}) rotate(${(i % 2 === 0 ? -3 : 3) + 8 * kick(t, CUE.piano[i], 0.25)}deg)`,
          }}
        >
          <DayTile label={day.label} color={day.color} size={200} />
        </div>
      ))}
      <Title
        t={t}
        text="LAZING ON A"
        from={CUE.piano[4]}
        to={CUE.piano[5] - 0.1}
        y={580}
      />
      <Title
        t={t}
        text="SUNDAY AFTERNOON"
        from={CUE.piano[5]}
        to={CUE.piano[7]}
        y={740}
      />
      <AbsoluteFill
        style={{
          background: HUE.cream,
          opacity: 1 - ramp(t, CUE.piano[0] - 0.5, CUE.piano[0] - 0.15),
        }}
      />
    </AbsoluteFill>
  );
};

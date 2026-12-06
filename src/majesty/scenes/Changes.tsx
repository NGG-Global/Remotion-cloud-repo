import React from "react";
import { AbsoluteFill } from "remotion";
import { BEAT, CUE } from "../lyrics";
import { kick, lerp, outCubic, pop, ramp, rise } from "../motion";
import { FACE, INK } from "../theme";

const cue = CUE.l4;

type Variant = {
  face: string;
  text: string;
  size: number;
  color: string;
  weight?: number;
  italic?: boolean;
  shadow?: string;
};

/** One setting per change. Sizes are tuned so each fills the same measure. */
const VARIANTS: Variant[] = [
  {
    face: FACE.fat,
    text: "CHANGES",
    size: 290,
    color: INK.navy,
    shadow: INK.red,
  },
  { face: FACE.script, text: "Changes", size: 430, color: INK.red },
  { face: FACE.tall, text: "CHANGES", size: 400, color: INK.navy },
  {
    face: FACE.gothic,
    text: "Changes",
    size: 420,
    color: INK.red,
    weight: 700,
  },
  { face: FACE.shade, text: "CHANGES", size: 245, color: INK.navy },
  {
    face: FACE.swash,
    text: "changes",
    size: 310,
    color: INK.red,
    shadow: INK.navy,
  },
  { face: FACE.neon, text: "CHANGES", size: 232, color: INK.navy },
  { face: FACE.wood, text: "CHANGES", size: 270, color: INK.red },
  {
    face: FACE.round,
    text: "changes",
    size: 360,
    color: INK.navy,
    weight: 700,
  },
  { face: FACE.marker, text: "changes!", size: 320, color: INK.red },
  {
    face: FACE.slab,
    text: "CHANGES",
    size: 250,
    color: INK.navy,
    shadow: INK.red,
  },
  {
    face: FACE.serif,
    text: "changes",
    size: 360,
    color: INK.red,
    weight: 900,
    italic: true,
  },
  { face: FACE.fat, text: "changes", size: 330, color: INK.navy },
];

/** The beats after the line ends: one calendar page, one new face, one new paper. */
const DAYS = [1, 2, 3, 4, 5].map((n) => cue.day2 + 0.06 + n * BEAT);

/** Every moment the word is reset: a flurry while it is sung, then once a day. */
const SWITCHES = [
  cue.changes,
  cue.changes + 0.1,
  cue.changes + 0.2,
  cue.from,
  cue.from + 0.11,
  cue.day1,
  cue.to,
  cue.day2,
  ...DAYS,
];

const PAPERS = [INK.gold, INK.paper, INK.pink];
const WEEK = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

/** A tear-off calendar block. `page` is how many leaves have been torn. */
const Calendar: React.FC<{
  t: number;
  shown: number;
  first: string;
  offset: number;
}> = ({ t, shown, first, offset }) => {
  const torn = DAYS.filter((d) => t >= d).length;
  const label = (n: number) => (n === 0 ? first : WEEK[(n - 1 + offset) % 7]);
  const last = torn > 0 ? DAYS[torn - 1] : -10;
  const fall = ramp(t, last, last + 0.34);

  const leaf = (text: string, style: React.CSSProperties, key: string) => (
    <div
      key={key}
      style={{
        position: "absolute",
        left: 0,
        top: 62,
        width: 300,
        height: 220,
        background: INK.paper,
        border: `9px solid ${INK.navy}`,
        borderTop: "none",
        borderRadius: "0 0 22px 22px",
        boxSizing: "border-box",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily:
          text.length === 3 && text !== "day" ? FACE.slab : FACE.swash,
        fontSize: text === "day" ? 130 : 96,
        color: text === "day" ? INK.red : INK.navy,
        ...style,
      }}
    >
      {text}
    </div>
  );

  return (
    <div
      style={{
        position: "relative",
        width: 300,
        height: 290,
        transformOrigin: "50% 100%",
        transform: `scale(${pop(t, shown, 0.2, 2.4)}) rotate(${offset === 0 ? -4 : 5}deg)`,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 10,
          top: 14,
          width: 300,
          height: 276,
          background: INK.navy,
          borderRadius: 24,
        }}
      />
      {leaf(label(torn), {}, "under")}
      {torn > 0 &&
        fall < 1 &&
        leaf(
          label(torn - 1),
          {
            transformOrigin: "50% 0%",
            transform: `translateY(${260 * fall * fall}px) rotate(${(offset === 0 ? -1 : 1) * 24 * fall}deg) scaleY(${lerp(1, 0.8, fall)})`,
            opacity: 1 - ramp(fall, 0.6, 1),
          },
          "torn",
        )}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 300,
          height: 70,
          background: INK.red,
          border: `9px solid ${INK.navy}`,
          borderRadius: "22px 22px 0 0",
          boxSizing: "border-box",
        }}
      />
      {[78, 222].map((x) => (
        <div
          key={x}
          style={{
            position: "absolute",
            left: x - 11,
            top: -20,
            width: 22,
            height: 58,
            borderRadius: 11,
            background: INK.paper,
            border: `7px solid ${INK.navy}`,
            boxSizing: "border-box",
          }}
        />
      ))}
    </div>
  );
};

/**
 * "Changes" never holds still: a new typeface on every reset while the word
 * is sung, then one more for each day that passes — and a calendar tearing
 * off its pages in step, from one day to the next.
 */
export const Changes: React.FC<{ t: number }> = ({ t }) => {
  const count = SWITCHES.filter((s) => t >= s).length;
  const v = VARIANTS[Math.max(0, count - 1) % VARIANTS.length];
  const last = count > 0 ? SWITCHES[count - 1] : -10;
  const days = DAYS.filter((d) => t >= d).length;
  const serifSmall: React.CSSProperties = {
    fontFamily: FACE.serif,
    fontStyle: "italic",
    fontWeight: 400,
    fontSize: 104,
    color: INK.navy,
  };

  return (
    <AbsoluteFill style={{ background: PAPERS[days % PAPERS.length] }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          width: 1920,
          top: 50,
          display: "flex",
          justifyContent: "center",
          gap: 30,
          ...serifSmall,
        }}
      >
        <span style={{ opacity: rise(t, cue.but, 0.08) }}>but</span>
        <span style={{ opacity: rise(t, cue.she, 0.08) }}>she</span>
      </div>

      {count > 0 && (
        <div
          style={{
            position: "absolute",
            left: 0,
            width: 1920,
            top: 190,
            height: 440,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${1 + 0.1 * kick(t, last, 0.12)}) rotate(${(count % 2 === 0 ? 1 : -1) * 2.2 * kick(t, last, 0.2)}deg)`,
          }}
        >
          <span
            style={{
              fontFamily: v.face,
              fontSize: v.size,
              fontWeight: v.weight ?? 400,
              fontStyle: v.italic ? "italic" : "normal",
              lineHeight: 1,
              color: v.color,
              whiteSpace: "nowrap",
              textShadow: v.shadow ? `9px 9px 0 ${v.shadow}` : "none",
            }}
          >
            {v.text}
          </span>
        </div>
      )}

      <div
        style={{
          position: "absolute",
          left: 0,
          width: 1920,
          top: 690,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 56,
        }}
      >
        <span
          style={{
            ...serifSmall,
            opacity: rise(t, cue.from, 0.08),
            transform: `translateX(${lerp(-30, 0, rise(t, cue.from, 0.14))}px)`,
          }}
        >
          from
        </span>
        <Calendar t={t} shown={cue.day1} first="day" offset={0} />
        <span
          style={{
            ...serifSmall,
            position: "relative",
            opacity: rise(t, cue.to, 0.08),
          }}
        >
          to
          <svg
            width={150}
            height={50}
            viewBox="0 0 150 50"
            style={{
              position: "absolute",
              left: -32,
              bottom: -44,
              overflow: "visible",
            }}
          >
            <path
              d="M6 25 H136 M110 6 L138 25 L110 44"
              fill="none"
              stroke={INK.navy}
              strokeWidth={9}
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1 - outCubic(ramp(t, cue.to, cue.day2))}
            />
          </svg>
        </span>
        <Calendar t={t} shown={cue.day2} first="day" offset={1} />
      </div>
    </AbsoluteFill>
  );
};

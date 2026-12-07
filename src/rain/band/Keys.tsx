/**
 * A five-octave keyboard, played from the transcription of the keyboard stems.
 *
 * A key is down for as long as its note is held and a bar rises from it for
 * the same length. Two hands play from the near side: each one stays where it
 * is while the notes are under its fingers and only travels when they are not,
 * and the finger that plays a note is on its way down just before it.
 */
import React from "react";
import { decay, lerp, ramp, smooth } from "../math";
import { glide, KEY_LOW, KEYS, N_KEYS, Pressed, sounding } from "../notes";
import { Palette } from "../palette";
import { hit } from "../song";
import { Buddy, ink, METAL } from "./parts";

const WHITE_W = 30;
const WHITE_H = 172;
const BLACK_W = 18;
const BLACK_H = 106;
/** Position of each pitch class among the white keys, or the white key a black one follows. */
const WHITE_INDEX = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6];
const IS_BLACK = [
  false,
  true,
  false,
  true,
  false,
  false,
  true,
  false,
  true,
  false,
  true,
  false,
];

const WHITES = Array.from({ length: N_KEYS }, (_, k) => k).filter(
  (k) => !IS_BLACK[(KEY_LOW + k) % 12],
).length;
const LEFT = (-WHITES * WHITE_W) / 2;

const keyX = (midi: number) => {
  const octave = Math.floor(midi / 12) - Math.floor(KEY_LOW / 12);
  const white = octave * 7 + WHITE_INDEX[midi % 12] - WHITE_INDEX[KEY_LOW % 12];
  return IS_BLACK[midi % 12]
    ? LEFT + (white + 1) * WHITE_W
    : LEFT + (white + 0.5) * WHITE_W;
};

/** Pixels a bar climbs in a second, and the seconds it is kept. */
const RISE = 150;
const KEPT = 1.4;
/** The longest a hand takes to travel to a new place. */
const TRAVEL = 0.3;
/** A finger is on its way this long before its note, and off this long after. */
const REACH = 0.08;
const LET_GO = 0.08;

/** Where a finger touches its key, from the top of the keyboard. */
const TOUCH_WHITE = 150;
const TOUCH_BLACK = 96;
/** Where the fingertips wait, and where the fingers leave the palm. */
const WAIT_Y = 186;
const KNUCKLE_Y = 208;
const PALM_Y = 232;
/** How far a hand moves in over the keys to play a black one. */
const MOVE_IN = 20;

const down = (n: Pressed, t: number) =>
  smooth(ramp(t, n.t - REACH, n.t)) *
  (1 - smooth(ramp(t, n.end, n.end + LET_GO)));

const Finger: React.FC<{
  from: [number, number];
  to: [number, number];
  pal: Palette;
  width: number;
}> = ({ from, to, pal, width }) => (
  <g>
    <line
      x1={from[0]}
      y1={from[1]}
      x2={to[0]}
      y2={to[1]}
      {...ink(pal, width + 8)}
    />
    <line
      x1={from[0]}
      y1={from[1]}
      x2={to[0]}
      y2={to[1]}
      stroke="#FFFFFF"
      strokeWidth={width}
      strokeLinecap="round"
    />
  </g>
);

const Hand: React.FC<{
  hand: number;
  t: number;
  pal: Palette;
  near: Pressed[];
}> = ({ hand, t, pal, near }) => {
  const place = glide(KEYS.hands[hand], t, TRAVEL);
  const x = LEFT + (place + 0.5) * WHITE_W;
  // The thumbs point at each other: the highest finger of the left hand, the
  // lowest of the right.
  const thumb = hand === 0 ? 4 : 0;
  let pressing = 0;
  let onBlack = 0;
  const fingers = [];
  for (let f = 0; f < 5; f++) {
    const isThumb = f === thumb;
    const waitX = x + (f - 2) * 30;
    const waitY = WAIT_Y + (isThumb ? 14 : 0);
    let tip: [number, number] = [waitX, waitY];
    let firm = 0;
    for (const note of near) {
      if (note.hand !== hand || note.finger !== f) continue;
      // A hand on its way elsewhere lets go of what it leaves behind.
      const within = 1 - smooth(ramp(Math.abs(keyX(note.midi) - x), 125, 170));
      const d = down(note, t) * within;
      if (d <= firm) continue;
      firm = d;
      const black = IS_BLACK[note.midi % 12];
      if (black) onBlack = Math.max(onBlack, d);
      tip = [
        lerp(waitX, keyX(note.midi), d),
        lerp(waitY, black ? TOUCH_BLACK + MOVE_IN : TOUCH_WHITE, d),
      ];
    }
    pressing = Math.max(pressing, firm);
    fingers.push(
      <Finger
        key={f}
        from={[x + (f - 2) * 24, KNUCKLE_Y + (isThumb ? 12 : 0)]}
        to={tip}
        pal={pal}
        width={isThumb ? 18 : 16}
      />,
    );
  }
  return (
    <g transform={`translate(0,${-3 * pressing - MOVE_IN * onBlack})`}>
      <rect
        x={x - 31}
        y={PALM_Y + 10}
        width={62}
        height={90}
        rx={12}
        fill="#FFFFFF"
        {...ink(pal, 5)}
      />
      {fingers}
      <ellipse
        cx={x}
        cy={PALM_Y}
        rx={62}
        ry={31}
        fill="#FFFFFF"
        {...ink(pal, 5)}
      />
      <path
        d={`M${x - 26},${PALM_Y - 12} v9 M${x},${PALM_Y - 14} v9 M${x + 26},${PALM_Y - 12} v9`}
        fill="none"
        {...ink(pal, 3)}
      />
    </g>
  );
};

export const Keys: React.FC<{ t: number; pal: Palette; buddy?: boolean }> = ({
  t,
  pal,
  buddy = true,
}) => {
  const held = sounding(KEYS, t);
  const isDown = new Set(held.map((n) => n.midi));
  // Not the first fill: it is the light one, and would not show on a white key.
  const tint = (midi: number) => pal.fills[1 + ((midi % 12) % 3)];

  const whites: React.ReactNode[] = [];
  const blacks: React.ReactNode[] = [];
  for (let k = 0; k < N_KEYS; k++) {
    const midi = KEY_LOW + k;
    const x = keyX(midi);
    const pressed = isDown.has(midi);
    if (IS_BLACK[midi % 12]) {
      blacks.push(
        <rect
          key={k}
          x={x - BLACK_W / 2}
          y={pressed ? 5 : 0}
          width={BLACK_W}
          height={BLACK_H}
          rx={4}
          fill={pressed ? tint(midi) : pal.ink}
          {...ink(pal, 3.5)}
        />,
      );
    } else {
      whites.push(
        <rect
          key={k}
          x={x - WHITE_W / 2}
          y={pressed ? 7 : 0}
          width={WHITE_W}
          height={WHITE_H}
          rx={5}
          fill={pressed ? tint(midi) : "#FFF8E7"}
          {...ink(pal, 3.5)}
        />,
      );
    }
  }

  // One bar for each note: as long as the note, rising away from its key.
  const top = -14 - KEPT * RISE;
  const bars = sounding(KEYS, t, 0, KEPT).map((n) => {
    const w = IS_BLACK[n.midi % 12] ? 13 : 19;
    const y0 = Math.max(-14 - (t - n.t) * RISE, top);
    const y1 = -14 - Math.max(t - n.end, 0) * RISE;
    return (
      <rect
        key={`${n.midi}-${n.t}`}
        x={keyX(n.midi) - w / 2}
        y={Math.min(y0, y1 - w)}
        width={w}
        height={Math.max(y1 - y0, w)}
        rx={w / 2}
        fill={tint(n.midi)}
        opacity={1 - ramp(t - n.end, KEPT * 0.45, KEPT)}
        {...ink(pal, 3)}
      />
    );
  });

  const near = sounding(KEYS, t, REACH, LET_GO);
  const latest = held.length ? held[held.length - 1] : undefined;
  const bounce = decay(hit("kick", t).since, 9);
  const width = WHITES * WHITE_W;
  return (
    <g>
      {buddy ? (
        <Buddy
          kind="sun"
          x={0}
          y={-286 - bounce * 5}
          t={t}
          pal={pal}
          scale={0.7}
          look={[latest ? (latest.hand ? 0.6 : -0.6) : 0, 0.8]}
          open={latest ? 0.25 + 0.35 * decay(t - latest.t, 3) : 0}
        />
      ) : null}
      {bars}
      <rect
        x={LEFT - 46}
        y={-34}
        width={width + 92}
        height={WHITE_H + 78}
        rx={22}
        fill={pal.fills[3]}
        {...ink(pal, 7)}
      />
      <rect
        x={LEFT - 8}
        y={-8}
        width={width + 16}
        height={WHITE_H + 22}
        rx={8}
        fill={pal.ink}
      />
      {whites}
      {blacks}
      {[-1, 1].map((side) => (
        <g key={side}>
          <circle
            cx={side * (width / 2 + 22)}
            cy={30}
            r={9}
            fill={METAL}
            {...ink(pal, 3.5)}
          />
          <circle
            cx={side * (width / 2 + 22)}
            cy={64}
            r={9}
            fill={pal.fills[1]}
            {...ink(pal, 3.5)}
          />
        </g>
      ))}
      <Hand hand={0} t={t} pal={pal} near={near} />
      <Hand hand={1} t={t} pal={pal} near={near} />
    </g>
  );
};

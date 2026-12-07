/**
 * A five-octave keyboard that plays what the guitar-and-keyboards stem plays:
 * a key goes down while its semitone sounds, and a bar rises from it for as
 * long as it is held.
 */
import React from "react";
import { clamp, decay, lerp, ramp } from "../math";
import { Palette } from "../palette";
import { hit, keyAt, KEY_LOW, N_KEYS } from "../song";
import { Buddy, Glove, ink, METAL } from "./parts";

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

const keyX = (k: number) => {
  const midi = KEY_LOW + k;
  const octave = Math.floor(midi / 12) - Math.floor(KEY_LOW / 12);
  const white = octave * 7 + WHITE_INDEX[midi % 12] - WHITE_INDEX[KEY_LOW % 12];
  return IS_BLACK[midi % 12]
    ? LEFT + (white + 1) * WHITE_W
    : LEFT + (white + 0.5) * WHITE_W;
};

const DOWN = 0.2;
const pressed = (k: number, t: number) =>
  Math.max(keyAt(k, t), keyAt(k, t - 0.04)) > DOWN;

const RISE = 190;
const REACH = 1.9;
const STEP = 1 / 30;

export const Keys: React.FC<{ t: number; pal: Palette; buddy?: boolean }> = ({
  t,
  pal,
  buddy = true,
}) => {
  const whites: React.ReactNode[] = [];
  const blacks: React.ReactNode[] = [];
  const bars: React.ReactNode[] = [];
  let lowSum = 0;
  let lowN = 0;
  let highSum = 0;
  let highN = 0;

  for (let k = 0; k < N_KEYS; k++) {
    const midi = KEY_LOW + k;
    const black = IS_BLACK[midi % 12];
    const x = keyX(k);
    const down = pressed(k, t);
    const color = pal.fills[(midi % 12) % pal.fills.length];
    if (down) {
      if (k < N_KEYS / 2) {
        lowSum += x;
        lowN++;
      } else {
        highSum += x;
        highN++;
      }
    }
    if (black) {
      blacks.push(
        <rect
          key={k}
          x={x - BLACK_W / 2}
          y={down ? 5 : 0}
          width={BLACK_W}
          height={BLACK_H}
          rx={4}
          fill={down ? color : pal.ink}
          {...ink(pal, 3.5)}
        />,
      );
    } else {
      whites.push(
        <rect
          key={k}
          x={x - WHITE_W / 2}
          y={down ? 7 : 0}
          width={WHITE_W}
          height={WHITE_H}
          rx={5}
          fill={down ? color : "#FFF8E7"}
          {...ink(pal, 3.5)}
        />,
      );
    }

    // The bars: every stretch the key was held in the last moments.
    let start = -1;
    for (let s = 0; s <= REACH / STEP + 1; s++) {
      const age = s * STEP;
      const on = age <= REACH && keyAt(k, t - age) > DOWN;
      if (on && start < 0) start = age;
      if (!on && start >= 0) {
        const y1 = -14 - start * RISE;
        const y0 = -14 - age * RISE;
        const w = black ? 13 : 19;
        bars.push(
          <rect
            key={`${k}-${s}`}
            x={x - w / 2}
            y={y0}
            width={w}
            height={Math.max(y1 - y0, w)}
            rx={w / 2}
            fill={color}
            opacity={1 - ramp(age, REACH * 0.55, REACH)}
            {...ink(pal, 3)}
          />,
        );
        start = -1;
      }
    }
  }

  const bounce = decay(hit("kick", t).since, 9);
  const handY = -58 + Math.sin(t * 4.2) * 5;
  const leftX = lowN ? lowSum / lowN : -230;
  const rightX = highN ? highSum / highN : 230;
  const width = WHITES * WHITE_W;
  return (
    <g>
      {buddy ? (
        <Buddy
          kind="sun"
          x={0}
          y={-330 - bounce * 8}
          t={t}
          pal={pal}
          scale={0.95}
          look={[clamp((rightX - leftX - 460) / 300, -1, 1), 0.8]}
          open={lowN + highN > 3 ? 0.5 : 0}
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
      <Glove
        x={lerp(leftX, -230, 0.25)}
        y={handY + (lowN ? 40 : 0)}
        pal={pal}
        r={180}
        scale={1.5}
      />
      <Glove
        x={lerp(rightX, 230, 0.25)}
        y={handY + (highN ? 40 : 0)}
        pal={pal}
        r={180}
        flip={-1}
        scale={1.5}
      />
    </g>
  );
};

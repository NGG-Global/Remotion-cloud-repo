/**
 * The choir: raindrops in two rows, mouths open as wide as the vocal is loud,
 * swaying together.
 */
import React from "react";
import { decay, hash } from "../math";
import { Palette } from "../palette";
import { hit, level } from "../song";
import { Buddy } from "./parts";

const COLORS = ["#62D2FF", "#8FE3FF", "#3FB8F0", "#A6ECFF", "#57C7F7"];

export const Choir: React.FC<{
  t: number;
  pal: Palette;
  /** Singers in the front row; the back row has one more. */
  front?: number;
  /** Distance between two singers. */
  spread?: number;
}> = ({ t, pal, front = 4, spread = 170 }) => {
  const snare = decay(hit("snare", t).since, 8);
  const sway = Math.sin(t * (Math.PI / 0.953)) * 6;
  const singers: React.ReactNode[] = [];
  const row = (count: number, y: number, scale: number, offset: number) => {
    for (let k = 0; k < count; k++) {
      const seed = offset + k;
      const voice = level.vocals(t - hash(seed, 1) * 0.06);
      singers.push(
        <Buddy
          key={seed}
          kind="drop"
          x={(k - (count - 1) / 2) * spread}
          y={y - snare * 12 * (0.6 + 0.4 * hash(seed, 2))}
          t={t}
          pal={pal}
          scale={scale}
          r={sway * (0.7 + 0.5 * hash(seed, 3)) * (y < 0 ? -1 : 1)}
          open={Math.max(0, voice * 1.5 - 0.45) * (0.8 + 0.4 * hash(seed, 4))}
          look={[Math.sin(t * 0.9 + seed) * 0.5, -0.5]}
          color={COLORS[seed % COLORS.length]}
          seed={seed}
        />,
      );
    }
  };
  row(front + 1, -70, 0.82, 10);
  row(front, 40, 1, 0);
  return <g>{singers}</g>;
};

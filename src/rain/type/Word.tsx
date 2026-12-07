/**
 * One word of the lyric: its letters, each with its own pose, an outline and a
 * hard shadow, like a sticker.
 */
import React from "react";
import { clamp } from "../math";
import { Palette } from "../palette";
import { hit, level } from "../song";
import type { DecorId } from "./Decor";
import { FACES } from "./faces";
import { Enter, Idle, LEAD, pose } from "./fx";
import type { Placed } from "./layout";

export type ShotWord = Placed & {
  /** When the word is sung. */
  t: number;
  end: number;
  /** When it leaves the screen. */
  until: number;
  enter: Enter;
  idle: Idle;
  decor: DecorId[];
  fill: string;
  /** Faint copies trailing behind the word. */
  echo: number;
  seed: number;
};

export const visible = (w: ShotWord, t: number) =>
  t >= w.t - LEAD[w.enter] && t < w.until;

export const Word: React.FC<{ word: ShotWord; t: number; pal: Palette }> = ({
  word: w,
  t,
  pal,
}) => {
  if (!visible(w, t)) return null;
  const family = FACES[w.face].family;
  const stroke = clamp(w.size * 0.11, 6, 22);
  const offset = clamp(w.size * 0.065, 4, 15);
  const voice = level.vocals(t);
  const kick = hit("kick", t).since;
  const hat = hit("hat", t).since;
  const letters = w.glyphs.filter((g) => g.ch !== " ");
  const n = letters.length;
  // The word leaves quickly at the end of its time on screen.
  const leave = clamp((w.until - t) / 0.12);

  const shadows: React.ReactNode[] = [];
  const faces: React.ReactNode[] = [];
  letters.forEach((g, i) => {
    const p = pose(w.enter, w.idle, {
      t,
      u: t - w.t,
      dur: Math.max(w.end - w.t, 0.2),
      i,
      n,
      size: w.size,
      voice,
      kick,
      hat,
      seed: w.seed,
    });
    if (p.o === 0) return;
    const cx = w.x + g.x + g.w / 2 + p.x;
    // Scaling keeps the foot of the letter on the baseline.
    const cy = w.y - w.h / 2 + p.y + ((1 - p.sy) * w.h) / 2;
    const at = (dx: number, dy: number) =>
      `translate(${cx + dx},${cy + dy}) rotate(${p.r}) scale(${p.sx * leave},${p.sy * leave})`;
    const common = {
      x: -g.w / 2,
      y: w.h / 2,
      fontFamily: family,
      fontSize: w.size,
      strokeLinejoin: "round" as const,
    };
    shadows.push(
      <text
        key={i}
        {...common}
        transform={at(offset, offset)}
        fill={pal.ink}
        stroke={pal.ink}
        strokeWidth={stroke}
        opacity={p.o * (1 - p.hollow)}
      >
        {g.ch}
      </text>,
    );
    faces.push(
      <text
        key={i}
        {...common}
        transform={at(0, 0)}
        fill={w.fill}
        fillOpacity={1 - p.hollow}
        stroke={pal.ink}
        strokeWidth={stroke}
        paintOrder="stroke"
        opacity={p.o}
      >
        {g.ch}
      </text>,
    );
  });

  // Echoes: fainter copies left behind on the way in.
  const echoes: React.ReactNode[] = [];
  for (let k = w.echo; k >= 1; k--) {
    const a = t - w.t - k * 0.09;
    if (a < 0) continue;
    const trail = k * w.size * 0.2 * (0.6 + 0.4 * Math.sin(t * 2.4 + k));
    echoes.push(
      <g key={k} opacity={(0.5 - k * 0.12) * clamp(a / 0.15)}>
        {letters.map((g, i) => (
          <text
            key={i}
            x={w.x + g.x - trail}
            y={w.y}
            fontFamily={family}
            fontSize={w.size}
            fill={w.fill}
          >
            {g.ch}
          </text>
        ))}
      </g>,
    );
  }

  return (
    <g>
      {echoes}
      {shadows}
      {faces}
    </g>
  );
};

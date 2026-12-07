/**
 * A lyric card: its words, with the decorations that belong to them drawn
 * under and over the letters.
 */
import React from "react";
import { H, W } from "./Ground";
import { decay, ramp } from "./math";
import { Palette } from "./palette";
import { hit } from "./song";
import { DECOR } from "./type/Decor";
import { ShotWord, visible, Word } from "./type/Word";

export const Words: React.FC<{
  words: ShotWord[];
  t: number;
  pal: Palette;
}> = ({ words, t, pal }) => {
  const under: React.ReactNode[] = [];
  const over: React.ReactNode[] = [];
  words.forEach((w, i) => {
    if (!visible(w, t)) return;
    w.decor.forEach((id) => {
      const d = DECOR[id];
      (d.under ? under : over).push(
        <g key={`${i}-${id}`}>{d.draw(w, t, pal)}</g>,
      );
    });
  });
  return (
    <g>
      {under}
      {words.map((w, i) => (
        <Word key={i} word={w} t={t} pal={pal} />
      ))}
      {over}
    </g>
  );
};

export const Card: React.FC<{
  words: ShotWord[];
  t: number;
  pal: Palette;
  from: number;
  to: number;
  tilt?: number;
}> = ({ words, t, pal, from, to, tilt = 0 }) => {
  // A slow push in, and a nudge on every backbeat.
  const push =
    1 + 0.03 * ramp(t, from, to) + 0.01 * decay(hit("snare", t).since, 8);
  return (
    <g
      transform={`translate(${W / 2},${H / 2}) rotate(${tilt}) scale(${push}) translate(${-W / 2},${-H / 2})`}
    >
      <Words words={words} t={t} pal={pal} />
    </g>
  );
};

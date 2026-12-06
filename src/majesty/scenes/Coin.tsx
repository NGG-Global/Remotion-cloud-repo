import React from "react";
import { AbsoluteFill } from "remotion";
import { Crown, Sparkle } from "../graphics";
import { CUE, SCENE } from "../lyrics";
import { kick, lerp, outCubic, pop, ramp } from "../motion";
import { FACE, INK } from "../theme";

const cue = CUE.l3;

/** Advance widths in ems for the slab face, measured; used to space the legend. */
const WIDTH: Record<string, number> = {
  M: 1.14,
  I: 0.44,
  E: 0.73,
  A: 0.83,
  J: 0.66,
  S: 0.72,
  T: 0.74,
  Y: 0.8,
  H: 0.87,
  R: 0.84,
  P: 0.78,
  N: 0.86,
  C: 0.74,
  G: 0.8,
  L: 0.68,
  "✦": 0.8,
};
const GAP = 0.5;

const LEGEND: { text: string; at: number }[] = [
  { text: "HER", at: cue.her },
  { text: "MAJESTY", at: cue.majesty },
  { text: "IS", at: cue.is },
  { text: "A", at: cue.a },
  { text: "PRETTY", at: cue.pretty },
  { text: "NICE", at: cue.nice },
  { text: "GIRL", at: cue.girl },
  { text: "✦", at: cue.girl + 0.12 },
];

const TOTAL =
  LEGEND.reduce(
    (sum, w) => sum + w.text.split("").reduce((s, ch) => s + WIDTH[ch], 0),
    0,
  ) +
  LEGEND.length * GAP;

type Glyph = { ch: string; deg: number; at: number; n: number };

/** Every letter's angle on the rim, and each word's centre angle. */
const layout = (() => {
  const glyphs: Glyph[] = [];
  const centres: number[] = [];
  let cursor = 0;
  for (const word of LEGEND) {
    const start = cursor;
    for (const [n, ch] of word.text.split("").entries()) {
      const w = WIDTH[ch];
      glyphs.push({
        ch,
        deg: ((cursor + w / 2) / TOTAL) * 360,
        at: word.at,
        n,
      });
      cursor += w;
    }
    centres.push(((start + cursor) / 2 / TOTAL) * 360);
    cursor += GAP;
  }
  return { glyphs, centres };
})();

const R = 396;
const FONT_SIZE = ((2 * Math.PI * R) / TOTAL) * 0.985;

/**
 * The refrain struck as a coin. The lyric is the legend: each word is minted
 * onto the rim as it is sung, and the coin turns to bring it to the top.
 */
export const Coin: React.FC<{ t: number }> = ({ t }) => {
  // Turn so the word being sung sits at twelve o'clock.
  let spin = -layout.centres[0];
  for (let i = 1; i < LEGEND.length - 1; i++) {
    if (t >= LEGEND[i].at) {
      spin = lerp(
        -layout.centres[i - 1],
        -layout.centres[i],
        outCubic(ramp(t, LEGEND[i].at, LEGEND[i].at + 0.15)),
      );
    }
  }
  spin -= Math.max(0, t - cue.girl - 0.15) * 26;

  const flip = outCubic(ramp(t, SCENE.l3 - 0.02, SCENE.l3 + 0.28));
  const edge = Math.abs(Math.cos((1 - flip) * Math.PI * 1.5));
  const bounce =
    1 +
    0.03 *
      (kick(t, cue.majesty, 0.2) +
        kick(t, cue.pretty, 0.2) +
        kick(t, cue.girl, 0.2));

  return (
    <AbsoluteFill style={{ background: INK.red, overflow: "hidden" }}>
      <svg
        width={1920}
        height={1080}
        viewBox="-960 -540 1920 1080"
        style={{ position: "absolute", inset: 0 }}
      >
        <g transform={`rotate(${t * 9})`}>
          {Array.from({ length: 14 }, (_, i) => {
            const a0 = (i * 2 * Math.PI) / 14;
            const a1 = a0 + Math.PI / 14;
            const r = 1400;
            return (
              <path
                key={i}
                d={`M0 0 L${Math.cos(a0) * r} ${Math.sin(a0) * r} L${Math.cos(a1) * r} ${Math.sin(a1) * r} Z`}
                fill="#bd2026"
              />
            );
          })}
        </g>

        <g transform={`scale(${edge * bounce} ${bounce})`}>
          <circle r={500} cx={10} cy={12} fill={INK.navy} />
          <circle r={500} fill={INK.gold} stroke={INK.navy} strokeWidth={12} />
          <circle r={470} fill="none" stroke={INK.navy} strokeWidth={5} />
          <circle r={318} fill={INK.paper} stroke={INK.navy} strokeWidth={9} />
          {Array.from({ length: 48 }, (_, i) => {
            const a = (i * 2 * Math.PI) / 48;
            return (
              <circle
                key={i}
                cx={Math.cos(a) * 334}
                cy={Math.sin(a) * 334}
                r={4.5}
                fill={INK.navy}
              />
            );
          })}

          <g transform={`rotate(${spin})`}>
            {layout.glyphs.map((g, i) => {
              const s = pop(t, g.at + g.n * 0.012, 0.14, 2.4);
              return (
                <text
                  key={i}
                  transform={`rotate(${g.deg}) translate(0 ${-R}) scale(${s})`}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontFamily={g.ch === "✦" ? "sans-serif" : FACE.slab}
                  fontSize={FONT_SIZE}
                  fill={g.ch === "✦" ? INK.red : INK.navy}
                >
                  {g.ch}
                </text>
              );
            })}
          </g>
        </g>
      </svg>

      <div
        style={{
          position: "absolute",
          left: 960 - 200,
          top: 540 - 150,
          transform: `scale(${edge * bounce * pop(t, cue.her, 0.25)}, ${bounce * pop(t, cue.her, 0.25)}) rotate(${4 * Math.sin(t * 6)}deg)`,
        }}
      >
        <Crown width={400} />
      </div>

      {[
        [300, 220, 90, cue.pretty],
        [1640, 300, 70, cue.pretty + 0.08],
        [1600, 860, 100, cue.girl],
        [280, 830, 64, cue.girl + 0.08],
      ].map(([x, y, size, at], i) => (
        <Sparkle
          key={i}
          x={x}
          y={y}
          size={size}
          color={INK.paper}
          scale={pop(t, at, 0.2) * (0.75 + 0.25 * Math.sin(t * 10 + i))}
          rotate={t * 50}
        />
      ))}
    </AbsoluteFill>
  );
};

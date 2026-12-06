import React from "react";
import { FACE } from "../majesty/theme";
import { mix } from "./graphics";
import { HUE } from "./theme";

const LEFT = { x: 350, y: 420 };
const RIGHT = { x: 1570, y: 420 };

const Palm: React.FC<{ x: number; flip: number; shade: number; t: number }> = ({
  x,
  flip,
  shade,
  t,
}) => {
  const trunk = mix("#6b4630", "#141a33", shade);
  const leaf = mix("#2f7a4a", "#141a33", shade);
  return (
    <g transform={`translate(${x} 0) scale(${flip} 1)`}>
      <path
        d="M-30 930 Q-70 640 0 400"
        fill="none"
        stroke={trunk}
        strokeWidth={46}
        strokeLinecap="round"
      />
      <g transform={`translate(0 396) rotate(${2.5 * Math.sin(t * 1.6 + x)})`}>
        {[-168, -128, -92, -52, -14, 24].map((deg, i) => {
          const a = (deg * Math.PI) / 180;
          const len = i % 2 === 0 ? 250 : 215;
          return (
            <path
              key={i}
              d={`M0 0 Q${Math.cos(a) * len * 0.55} ${Math.sin(a) * len * 0.55 - 70} ${Math.cos(a) * len} ${Math.sin(a) * len + 30}`}
              fill="none"
              stroke={leaf}
              strokeWidth={34}
              strokeLinecap="round"
            />
          );
        })}
      </g>
    </g>
  );
};

/**
 * The film's central calligram: a hammock strung between two palms, and the
 * word "LAZING" lying in it, set along the sag.
 *
 * `sag` is the depth of the curve's control point (about 520 empty, 940 with
 * the word in it); `sway` shifts it sideways. `shade` (0-1) takes the palms to
 * silhouette as the light goes.
 */
export const Hammock: React.FC<{
  t: number;
  sag: number;
  sway: number;
  word: number;
  shade?: number;
  zFrom?: number;
  id: string;
}> = ({ t, sag, sway, word, shade = 0, zFrom, id }) => {
  const cx = 960 + sway;
  const path = `M${LEFT.x} ${LEFT.y} Q${cx} ${sag} ${RIGHT.x} ${RIGHT.y}`;
  const cloth = `M${LEFT.x} ${LEFT.y + 6} Q${cx} ${sag + 76} ${RIGHT.x} ${RIGHT.y + 6}`;
  const midY = (LEFT.y + sag) / 2;
  return (
    <svg
      width={1920}
      height={1080}
      viewBox="0 0 1920 1080"
      style={{ position: "absolute", inset: 0, overflow: "visible" }}
    >
      <defs>
        <path id={id} d={path} />
      </defs>
      <Palm x={LEFT.x - 10} flip={1} shade={shade} t={t} />
      <Palm x={RIGHT.x + 10} flip={-1} shade={shade} t={t} />
      <path
        d={cloth}
        fill="none"
        stroke={HUE.ink}
        strokeWidth={58}
        strokeLinecap="round"
      />
      <path
        d={cloth}
        fill="none"
        stroke={HUE.cream}
        strokeWidth={38}
        strokeLinecap="round"
      />
      <path
        d={cloth}
        fill="none"
        stroke={HUE.tomato}
        strokeWidth={10}
        strokeDasharray="34 30"
      />
      <text
        fontFamily={FACE.swash}
        fontSize={236}
        fill={HUE.tomato}
        stroke={HUE.ink}
        strokeWidth={7}
        strokeLinejoin="round"
        paintOrder="stroke"
        opacity={word}
      >
        <textPath href={`#${id}`} startOffset="50%" textAnchor="middle">
          LAZING
        </textPath>
      </text>
      {zFrom !== undefined &&
        t >= zFrom &&
        [0, 1, 2, 3].map((i) => {
          const life = 2.4;
          const age = (t - zFrom - i * 0.6) % life;
          if (t - zFrom - i * 0.6 < 0) return null;
          const p = age / life;
          return (
            <text
              key={i}
              x={cx - 150 - 190 * p + 26 * Math.sin(p * 9 + i)}
              y={midY - 250 - 250 * p}
              fontFamily={FACE.fat}
              fontSize={64 + 96 * p}
              fill={mix(HUE.ink, HUE.cream, shade)}
              opacity={Math.sin(Math.PI * p)}
              transform={`rotate(${-8 + 6 * p} ${cx - 200} ${midY - 300})`}
            >
              Z
            </text>
          );
        })}
    </svg>
  );
};

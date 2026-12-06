import React from "react";
import { AbsoluteFill } from "remotion";
import { Crown } from "../graphics";
import { BEAT, CUE } from "../lyrics";
import { kick, pop, rise } from "../motion";
import { FACE, INK } from "../theme";

const cue = CUE.l2;

const SENTENCE: { text: string; at: number; big?: boolean }[] = [
  { text: "BUT ", at: cue.but },
  { text: "SHE ", at: cue.she },
  { text: "DOESN’T ", at: cue.doesnt },
  { text: "HAVE ", at: cue.have },
  { text: "A ", at: cue.a, big: true },
  { text: "LOT ", at: cue.lot, big: true },
  { text: "TO ", at: cue.to },
  { text: "SAY", at: cue.say },
];

/**
 * A calligram and a joke at once: the sentence itself is bent into the outline
 * of a speech bubble, and the bubble it draws is all but empty — one tiny
 * "say" and an ellipsis ticking along with the guitar.
 */
export const Bubble: React.FC<{ t: number }> = ({ t }) => {
  const close = rise(t, cue.say + 0.08, 0.5);
  const firstDot = cue.say + 0.55;
  const sag = kick(t, firstDot + BEAT * 3, 0.3);
  const breathe = 1 + 0.012 * Math.sin(t * 5);

  return (
    <AbsoluteFill style={{ background: INK.paper }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <defs>
          <path id="bubble-top" d="M 290 540 A 710 330 0 0 1 1710 540" />
        </defs>

        <g
          transform={`translate(1000 540) scale(${breathe} ${breathe * (1 - 0.05 * sag)}) translate(-1000 -540)`}
        >
          <path
            d="M 1716 560 A 716 336 0 0 1 742 852 L 452 972 L 574 786 A 716 336 0 0 1 284 560"
            fill="none"
            stroke={INK.navy}
            strokeWidth={16}
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - close}
            opacity={t >= cue.say + 0.08 ? 1 : 0}
          />

          <text
            fontFamily={FACE.tall}
            fontSize={100}
            letterSpacing={5}
            fill={INK.navy}
          >
            <textPath href="#bubble-top" startOffset="50%" textAnchor="middle">
              {SENTENCE.map((w, i) => (
                <tspan
                  key={i}
                  fill={w.big ? INK.red : INK.navy}
                  fontSize={w.big ? 136 : 100}
                  fillOpacity={rise(t, w.at, 0.07)}
                >
                  {w.text}
                </tspan>
              ))}
            </textPath>
          </text>

          <text
            x={985}
            y={556}
            textAnchor="middle"
            fontFamily={FACE.serif}
            fontStyle="italic"
            fontWeight={400}
            fontSize={50}
            fill={INK.navy}
            opacity={rise(t, cue.say + 0.04, 0.12)}
          >
            say
          </text>
          {[0, 1, 2].map((i) => (
            <circle
              key={i}
              cx={1050 + i * 30}
              cy={548}
              r={8 * pop(t, firstDot + i * BEAT, 0.16, 3)}
              fill={INK.navy}
            />
          ))}
        </g>

        <g
          transform={`translate(330 ${1010 + 140 * (1 - rise(t, cue.she, 0.22)) + 10 * sag})`}
        >
          <ellipse cx={0} cy={150} rx={170} ry={110} fill={INK.navy} />
          <circle cx={0} cy={0} r={66} fill={INK.navy} />
        </g>
      </svg>

      <div
        style={{
          position: "absolute",
          left: 330 - 95,
          top: 846 + 140 * (1 - rise(t, cue.she, 0.22)) + 10 * sag,
          transform: `rotate(${-8 + 6 * sag}deg)`,
          transformOrigin: "50% 100%",
        }}
      >
        <Crown width={190} />
      </div>
    </AbsoluteFill>
  );
};

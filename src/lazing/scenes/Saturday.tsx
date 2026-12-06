import React from "react";
import { AbsoluteFill } from "remotion";
import { Sparkle } from "../../majesty/graphics";
import { kick, pop, ramp, rise } from "../../majesty/motion";
import { FACE } from "../../majesty/theme";
import { CornerTile, Lead, STARS } from "../graphics";
import { CUE } from "../lyrics";
import { HUE } from "../theme";

const cue = CUE.sat;

const ASIDE = [
  ["(there", cue.there],
  ["he", cue.he],
  ["goes", cue.goes],
  ["again)", cue.again],
] as const;

/**
 * Saturday night. The first O of "proposing" is the ring; the night itself is
 * in neon; and the aside is scrawled in the margin, the way it is sung — by
 * somebody else, under their breath.
 */
export const Saturday: React.FC<{ t: number }> = ({ t }) => {
  const glint = 0.5 + 0.5 * Math.sin(t * 9);
  return (
    <AbsoluteFill style={{ background: HUE.night, overflow: "hidden" }}>
      {STARS.map(([x, y, size, phase], i) => (
        <Sparkle
          key={i}
          x={x}
          y={y}
          size={size}
          color={HUE.cream}
          scale={0.5 + 0.5 * Math.sin(t * 5 + phase)}
          rotate={t * 25}
        />
      ))}
      <CornerTile t={t} at={cue.im} label="SAT" color={HUE.pink} />
      <Lead
        t={t}
        x={420}
        y={130}
        color={HUE.cream}
        words={[
          ["I’m", cue.im],
          ["bound", cue.bound],
          ["to", cue.to],
          ["be", cue.be],
        ]}
      />

      <div
        style={{
          position: "absolute",
          left: 110,
          top: 330,
          display: "flex",
          alignItems: "center",
          fontFamily: FACE.fat,
          fontSize: 230,
          lineHeight: 1,
          color: HUE.cream,
          textShadow: `9px 9px 0 ${HUE.tomato}`,
          transformOrigin: "30% 80%",
          transform: `scale(${pop(t, cue.proposing, 0.2, 2.2)}) rotate(${-3 * ramp(t, cue.proposing + 0.2, cue.proposing + 0.5)}deg)`,
        }}
      >
        <span>PR</span>
        <svg
          width={176}
          height={230}
          viewBox="-88 -150 176 230"
          style={{
            overflow: "visible",
            margin: "0 2px",
            transform: "translateY(-6px)",
          }}
        >
          <circle
            cx={0}
            cy={0}
            r={66}
            fill="none"
            stroke={HUE.tomato}
            strokeWidth={26}
            transform="translate(8 8)"
          />
          <circle
            cx={0}
            cy={0}
            r={66}
            fill="none"
            stroke={HUE.sun}
            strokeWidth={26}
          />
          <g
            transform={`translate(0 -96) scale(${1 + 0.12 * kick(t, cue.proposing + 0.25, 0.3)})`}
          >
            <path
              d="M-46 -20 L-24 -52 H24 L46 -20 L0 34 Z"
              fill={HUE.sky}
              stroke={HUE.ink}
              strokeWidth={8}
              strokeLinejoin="round"
            />
            <path
              d="M-46 -20 H46 M-24 -52 L-10 -20 L0 34 L10 -20 L24 -52"
              fill="none"
              stroke={HUE.ink}
              strokeWidth={5}
              strokeLinejoin="round"
            />
          </g>
          <g
            transform={`translate(58 -140) scale(${glint * rise(t, cue.proposing + 0.2, 0.2)}) rotate(${t * 60})`}
          >
            <path
              d="M0 -40 C3 -11 11 -3 40 0 C11 3 3 11 0 40 C-3 11 -11 3 -40 0 C-11 -3 -3 -11 0 -40 Z"
              fill={HUE.cream}
            />
          </g>
        </svg>
        <span>POSING</span>
      </div>

      <Lead
        t={t}
        x={110}
        y={640}
        color={HUE.cream}
        words={[
          ["on", cue.on],
          ["a", cue.a],
        ]}
      />
      <div
        style={{
          position: "absolute",
          left: 400,
          top: 610,
          fontFamily: FACE.neon,
          fontSize: 150,
          lineHeight: 1,
          color: HUE.pink,
          textShadow: `0 0 26px ${HUE.pink}`,
          opacity:
            t >= cue.saturday
              ? 0.75 +
                0.25 *
                  Math.min(
                    1,
                    Math.abs(Math.sin(t * 30)) +
                      ramp(t, cue.saturday + 0.25, cue.saturday + 0.3),
                  )
              : 0,
        }}
      >
        SATURDAY
      </div>
      <div
        style={{
          position: "absolute",
          left: 400,
          top: 790,
          fontFamily: FACE.neon,
          fontSize: 240,
          lineHeight: 1,
          color: HUE.sun,
          textShadow: `0 0 34px ${HUE.sun}`,
          transformOrigin: "0% 100%",
          transform: `scale(${pop(t, cue.night, 0.16, 2)})`,
        }}
      >
        NIGHT
      </div>

      <div
        style={{
          position: "absolute",
          left: 1400,
          top: 760,
          width: 460,
          display: "flex",
          flexWrap: "wrap",
          gap: "0 22px",
          fontFamily: FACE.marker,
          fontSize: 84,
          lineHeight: 1.05,
          color: HUE.cream,
          transform: "rotate(-7deg)",
        }}
      >
        {ASIDE.map(([word, at], i) => (
          <span
            key={i}
            style={{
              display: "inline-block",
              transform: `scale(${pop(t, at, 0.12, 2.6)})`,
            }}
          >
            {word}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
};

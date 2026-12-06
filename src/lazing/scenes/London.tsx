import React from "react";
import { AbsoluteFill } from "remotion";
import { Sparkle } from "../../majesty/graphics";
import { inCubic, lerp, outBack, pop, ramp, rise } from "../../majesty/motion";
import { FACE } from "../../majesty/theme";
import { Lead } from "../graphics";
import { CUE, SCENE } from "../lyrics";
import { DECO, HUE, PLAIN } from "../theme";

const cue = CUE.london;

/** How tall each letter of LONDON stands, as a multiple of its drawn height. */
const STOREYS = [1.55, 1.0, 1.95, 1.3, 1.0, 1.7];
const GROUND = 780;

/**
 * "London" is its own skyline — six letters built to six heights along the
 * street — and "ordinary guy" is the one phrase in the film set in the
 * plainest type on hand, small and grey, while the choir behind him does the
 * opposite.
 */
export const London: React.FC<{ t: number }> = ({ t }) => {
  const bus = ramp(t, cue.town + 0.1, SCENE.fri + 0.2);
  const swell = ramp(t, cue.guy + 0.25, cue.guy + 1.3);
  return (
    <AbsoluteFill style={{ background: HUE.fog, overflow: "hidden" }}>
      <Lead
        t={t}
        x={110}
        y={60}
        words={[
          ["I", cue.i],
          ["come", cue.come],
          ["from", cue.from],
        ]}
      />

      <div
        style={{
          position: "absolute",
          left: 120,
          top: GROUND - 300,
          height: 300,
          display: "flex",
          alignItems: "flex-end",
          gap: 16,
          fontFamily: FACE.tall,
          fontSize: 300,
          lineHeight: 0.99,
          color: HUE.ink,
        }}
      >
        {"LONDON".split("").map((ch, i) => {
          const at = cue.london + i * 0.045;
          const up = t < at ? 0 : outBack(ramp(t, at, at + 0.26), 1.6);
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                transformOrigin: "50% 91%",
                transform: `scaleY(${STOREYS[i] * up})`,
              }}
            >
              {ch}
            </span>
          );
        })}
      </div>

      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0 }}
      >
        <g
          transform={`translate(1196 ${GROUND}) scale(1 ${t < cue.london + 0.3 ? 0 : outBack(ramp(t, cue.london + 0.3, cue.london + 0.6), 1.4)})`}
        >
          <rect x={-58} y={-470} width={116} height={470} fill={HUE.ink} />
          <rect x={-72} y={-486} width={144} height={30} fill={HUE.ink} />
          <path d="M-58 -486 L0 -640 L58 -486 Z" fill={HUE.ink} />
          <rect x={-5} y={-690} width={10} height={60} fill={HUE.ink} />
          <circle cx={0} cy={-380} r={44} fill={HUE.cream} />
          <line
            x1={0}
            y1={-380}
            x2={0}
            y2={-412}
            stroke={HUE.ink}
            strokeWidth={7}
            strokeLinecap="round"
          />
          <line
            x1={0}
            y1={-380}
            x2={20}
            y2={-368}
            stroke={HUE.ink}
            strokeWidth={7}
            strokeLinecap="round"
          />
          {[-250, -190, -130, -70].map((y) => (
            <rect
              key={y}
              x={-22}
              y={y}
              width={44}
              height={30}
              rx={4}
              fill={HUE.sun}
            />
          ))}
        </g>

        <rect x={0} y={GROUND} width={1920} height={14} fill={HUE.ink} />

        <g
          transform={`translate(${lerp(-300, 1960, bus)} ${GROUND + 44 + 2 * Math.sin(t * 22)}) scale(0.62)`}
        >
          <rect
            x={0}
            y={-236}
            width={400}
            height={214}
            rx={26}
            fill={HUE.tomato}
            stroke={HUE.ink}
            strokeWidth={10}
          />
          <rect
            x={22}
            y={-214}
            width={356}
            height={62}
            rx={10}
            fill={HUE.cream}
          />
          <rect
            x={22}
            y={-132}
            width={270}
            height={62}
            rx={10}
            fill={HUE.cream}
          />
          {[100, 180, 260, 340].map((x) => (
            <rect
              key={x}
              x={x - 4}
              y={-214}
              width={8}
              height={62}
              fill={HUE.tomato}
            />
          ))}
          {[110, 200].map((x) => (
            <rect
              key={x}
              x={x - 4}
              y={-132}
              width={8}
              height={62}
              fill={HUE.tomato}
            />
          ))}
          {[86, 314].map((x) => (
            <g key={x}>
              <circle cx={x} cy={-22} r={38} fill={HUE.ink} />
              <circle cx={x} cy={-22} r={14} fill={HUE.cream} />
            </g>
          ))}
        </g>
      </svg>

      <div
        style={{
          position: "absolute",
          left: 1318,
          top: 404,
          fontFamily: DECO,
          fontSize: 196,
          lineHeight: 1,
          color: HUE.tomato,
          textShadow: `8px 8px 0 ${HUE.ink}`,
          transformOrigin: "50% 100%",
          transform: `scale(${pop(t, cue.town, 0.18, 2.4)})`,
        }}
      >
        town
      </div>

      <Lead
        t={t}
        x={110}
        y={884}
        size={88}
        words={[
          ["I’m", cue.im],
          ["just", cue.just],
          ["an", cue.an],
        ]}
      />
      <div
        style={{
          position: "absolute",
          left: 620,
          top: 914,
          fontFamily: PLAIN,
          fontWeight: 400,
          fontSize: 58,
          lineHeight: 1.2,
          color: "#5f5b68",
          whiteSpace: "pre",
        }}
      >
        <span style={{ opacity: rise(t, cue.ordinary, 0.08) }}>ordinary </span>
        <span style={{ opacity: rise(t, cue.guy, 0.08) }}>guy</span>
      </div>

      {t >= cue.guy + 0.08 && (
        <svg
          width={150}
          height={110}
          viewBox="0 0 150 110"
          style={{
            position: "absolute",
            left: 846,
            top: lerp(
              -140,
              806,
              inCubic(ramp(t, cue.guy + 0.08, cue.guy + 0.3)),
            ),
            transform: `rotate(${-9 + 5 * Math.sin(t * 3)}deg)`,
          }}
        >
          <path d="M34 78 Q34 14 75 14 Q116 14 116 78 Z" fill={HUE.ink} />
          <rect x={8} y={74} width={134} height={18} rx={9} fill={HUE.ink} />
          <rect x={34} y={62} width={82} height={12} fill={HUE.tomato} />
        </svg>
      )}

      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0 }}
      >
        {[1, -1].map((s) => (
          <path
            key={s}
            transform={`translate(${s === 1 ? 1040 : 1040} 950) scale(${s} 1)`}
            d={
              s === 1
                ? "M0 0 C90 -70 200 60 300 -10 C360 -52 420 -40 430 0 C438 34 392 50 380 20 C366 -18 470 -40 560 -18 C640 0 700 -30 760 -60"
                : "M0 60 C90 130 200 0 300 70"
            }
            fill="none"
            stroke={HUE.gold}
            strokeWidth={8}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - swell}
            opacity={s === 1 && swell > 0 ? 1 : 0}
          />
        ))}
      </svg>
      {[
        [1180, 870, 46],
        [1420, 990, 34],
        [1640, 880, 56],
        [1790, 960, 30],
      ].map(([x, y, size], i) => (
        <Sparkle
          key={i}
          x={x}
          y={y}
          size={size}
          color={HUE.gold}
          scale={
            pop(t, cue.guy + 0.4 + i * 0.18, 0.2) *
            (0.7 + 0.3 * Math.sin(t * 8 + i))
          }
          rotate={t * 40}
        />
      ))}
    </AbsoluteFill>
  );
};

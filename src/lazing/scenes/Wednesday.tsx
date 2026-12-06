import React from "react";
import { AbsoluteFill } from "remotion";
import { Sparkle } from "../../majesty/graphics";
import { lerp, outCubic, pop, ramp, rise } from "../../majesty/motion";
import { FACE } from "../../majesty/theme";
import { CornerTile, Lead, mix, RingText, STARS } from "../graphics";
import { CUE, SCENE } from "../lyrics";
import { HUE } from "../theme";

const cue = CUE.wed;
const A = { x: 600, y: 740 };
const B = { x: 1320, y: 740 };
const SEAT = { x: 820, y: 440 };
const CRANK = { x: 905, y: 740 };
const HEAD = { x: 1205, y: 450 };

const Wheel: React.FC<{
  t: number;
  c: { x: number; y: number };
  turn: number;
}> = ({ t, c, turn }) => (
  <g transform={`translate(${c.x} ${c.y})`}>
    <circle r={246} fill="none" stroke={HUE.cream} strokeWidth={12} />
    <circle r={152} fill="none" stroke={HUE.cream} strokeWidth={5} />
    <g transform={`rotate(${turn})`}>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <line
          key={i}
          x1={0}
          y1={0}
          x2={Math.cos((i * Math.PI) / 3) * 150}
          y2={Math.sin((i * Math.PI) / 3) * 150}
          stroke={HUE.cream}
          strokeWidth={4}
        />
      ))}
      <RingText
        text="BICYCLING•BICYCLING•"
        radius={199}
        fontSize={72}
        fontFamily={FACE.slab}
        fill={HUE.sun}
        scaleAt={(i) => pop(t, cue.bicycling + (i % 10) * 0.035, 0.14, 2.4)}
      />
    </g>
    <circle r={24} fill={HUE.tomato} stroke={HUE.cream} strokeWidth={8} />
  </g>
);

/**
 * Wednesday. The bicycle's wheels are the word: "bicycling" set around each
 * rim, turning as it rolls, while the sky goes from dusk to evening.
 */
export const Wednesday: React.FC<{ t: number }> = ({ t }) => {
  const arrive = outCubic(ramp(t, SCENE.wed + 0.05, cue.bicycling));
  const x = lerp(-1750, 0, arrive);
  const turn = (x / 246) * (180 / Math.PI) + (t - SCENE.wed) * 210;
  const evening = ramp(t, cue.evening, cue.evening + 0.6);
  const pedal = ((t - SCENE.wed) * 210 * Math.PI) / 180;

  return (
    <AbsoluteFill
      style={{
        background: mix(HUE.plum, HUE.night, evening),
        overflow: "hidden",
      }}
    >
      {STARS.slice(0, 8).map(([sx, sy, size, phase], i) => (
        <Sparkle
          key={i}
          x={sx}
          y={sy + 260}
          size={size}
          color={HUE.cream}
          scale={
            rise(t, cue.evening + i * 0.05, 0.2) *
            (0.6 + 0.4 * Math.sin(t * 6 + phase))
          }
          rotate={t * 30}
        />
      ))}
      <CornerTile t={t} at={SCENE.wed} label="WED" color={HUE.sun} />

      <div
        style={{
          position: "absolute",
          left: 410,
          top: 76,
          fontFamily: FACE.tall,
          fontSize: 170,
          lineHeight: 1,
          color: HUE.sun,
          textShadow: `8px 8px 0 ${HUE.ink}`,
          transformOrigin: "0% 100%",
          transform: `scale(${pop(t, cue.wednesday, 0.16, 2.2)})`,
        }}
      >
        WEDNESDAY
      </div>
      <div
        style={{
          position: "absolute",
          left: 1170,
          top: 40,
          fontFamily: FACE.script,
          fontSize: 215,
          lineHeight: 1,
          color: HUE.pink,
          padding: "0 20px",
          opacity: t >= cue.evening ? 1 : 0,
          clipPath: `inset(-40% ${100 - 106 * rise(t, cue.evening, 0.35)}% -40% -5%)`,
        }}
      >
        evening
      </div>
      <Lead
        t={t}
        x={1330}
        y={330}
        color={HUE.cream}
        words={[
          ["on", cue.on],
          ["every", cue.every],
        ]}
      />

      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0 }}
      >
        {Array.from({ length: 9 }, (_, i) => (
          <rect
            key={i}
            x={
              ((((i * 260 - (t - SCENE.wed) * 900) % 2340) + 2340) % 2340) - 200
            }
            y={1010}
            width={130}
            height={12}
            rx={6}
            fill={HUE.cream}
            opacity={0.55}
          />
        ))}
        <g transform={`translate(${x} 0)`}>
          <g
            fill="none"
            stroke={HUE.tomato}
            strokeWidth={22}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path
              d={`M${A.x} ${A.y} L${SEAT.x} ${SEAT.y} L${CRANK.x} ${CRANK.y} Z`}
            />
            <path
              d={`M${SEAT.x} ${SEAT.y} L${HEAD.x} ${HEAD.y} L${CRANK.x} ${CRANK.y}`}
            />
            <path d={`M${HEAD.x - 12} ${HEAD.y - 70} L${B.x} ${B.y}`} />
            <path d={`M${SEAT.x} ${SEAT.y} L${SEAT.x - 14} ${SEAT.y - 56}`} />
          </g>
          <rect
            x={SEAT.x - 86}
            y={SEAT.y - 82}
            width={140}
            height={34}
            rx={17}
            fill={HUE.cream}
          />
          <path
            d={`M${HEAD.x - 12} ${HEAD.y - 70} q20 -40 90 -30`}
            fill="none"
            stroke={HUE.cream}
            strokeWidth={22}
            strokeLinecap="round"
          />
          <Wheel t={t} c={A} turn={turn} />
          <Wheel t={t} c={B} turn={turn + 40} />
          <line
            x1={CRANK.x - Math.cos(pedal) * 78}
            y1={CRANK.y - Math.sin(pedal) * 78}
            x2={CRANK.x + Math.cos(pedal) * 78}
            y2={CRANK.y + Math.sin(pedal) * 78}
            stroke={HUE.cream}
            strokeWidth={16}
            strokeLinecap="round"
          />
          <circle
            cx={CRANK.x}
            cy={CRANK.y}
            r={34}
            fill={HUE.sun}
            stroke={HUE.ink}
            strokeWidth={8}
          />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

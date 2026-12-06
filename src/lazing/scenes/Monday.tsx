import React from "react";
import { AbsoluteFill } from "remotion";
import { kick, pop, ramp, slam } from "../../majesty/motion";
import { FACE } from "../../majesty/theme";
import { AlarmClock, CornerTile, Lead } from "../graphics";
import { CUE } from "../lyrics";
import { HUE } from "../theme";

const cue = CUE.mon;

/**
 * Monday. "Work" is packed into the briefcase it gets carried in, and the "o"
 * of "morning" is the alarm clock that started the day.
 */
export const Monday: React.FC<{ t: number }> = ({ t }) => {
  const shake = 14 * kick(t, cue.work, 0.2);
  return (
    <AbsoluteFill style={{ background: HUE.steel, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transform: `translate(${shake * Math.sin(t * 100)}px, ${shake * Math.cos(t * 90)}px)`,
        }}
      >
        <CornerTile t={t} at={CUE.hit} label="MON" color={HUE.tomato} />
        <Lead
          t={t}
          x={420}
          y={120}
          color={HUE.cream}
          words={[
            ["I", cue.i],
            ["go", cue.go],
            ["out", cue.out],
            ["to", cue.to],
          ]}
        />

        {t >= cue.work && (
          <svg
            width={760}
            height={560}
            viewBox="0 0 760 560"
            style={{
              position: "absolute",
              left: 110,
              top: 420,
              overflow: "visible",
              transformOrigin: "50% 60%",
              transform: `scale(${slam(t, cue.work, 1.8, 0.11)}) rotate(-3deg)`,
            }}
          >
            <path
              d="M270 130 V70 Q270 30 310 30 H450 Q490 30 490 70 V130"
              fill="none"
              stroke={HUE.ink}
              strokeWidth={30}
              strokeLinejoin="round"
            />
            <rect
              x={22}
              y={132}
              width={730}
              height={410}
              rx={44}
              fill={HUE.ink}
            />
            <rect
              x={10}
              y={120}
              width={730}
              height={410}
              rx={44}
              fill={HUE.tomato}
              stroke={HUE.ink}
              strokeWidth={14}
            />
            <path d="M10 250 H740" stroke={HUE.ink} strokeWidth={10} />
            {[190, 560].map((x) => (
              <rect
                key={x}
                x={x - 34}
                y={212}
                width={68}
                height={76}
                rx={12}
                fill={HUE.sun}
                stroke={HUE.ink}
                strokeWidth={10}
              />
            ))}
            <text
              x={375}
              y={478}
              textAnchor="middle"
              fontFamily={FACE.slab}
              fontSize={188}
              fill={HUE.cream}
            >
              WORK
            </text>
          </svg>
        )}

        <Lead
          t={t}
          x={960}
          y={360}
          color={HUE.cream}
          words={[["on", cue.on]]}
        />

        <div
          style={{
            position: "absolute",
            left: 950,
            top: 470,
            fontFamily: FACE.tall,
            fontSize: 250,
            lineHeight: 1,
            color: HUE.cream,
            textShadow: `10px 10px 0 ${HUE.ink}`,
            transformOrigin: "0% 100%",
            transform: `scale(${pop(t, cue.monday, 0.16, 2.2)})`,
          }}
        >
          MONDAY
        </div>

        <div
          style={{
            position: "absolute",
            left: 930,
            top: 780,
            display: "flex",
            alignItems: "center",
            fontFamily: FACE.swash,
            fontSize: 172,
            lineHeight: 1,
            color: HUE.sun,
            textShadow: `8px 8px 0 ${HUE.ink}`,
            transformOrigin: "0% 100%",
            transform: `scale(${pop(t, cue.morning, 0.18, 2.4)})`,
          }}
        >
          <span>m</span>
          <svg
            width={150}
            height={200}
            viewBox="-75 -110 150 200"
            style={{ overflow: "visible", margin: "0 -4px" }}
          >
            <AlarmClock
              r={60}
              ring={ramp(t, cue.morning, cue.morning + 0.1)}
              t={t}
            />
            {[-1, 1].map((s) =>
              [0, 1].map((k) => (
                <path
                  key={`${s}${k}`}
                  d={`M${s * (96 + k * 26)} ${-70 + k * 10} q${s * 16} 26 0 52`}
                  fill="none"
                  stroke={HUE.cream}
                  strokeWidth={8}
                  strokeLinecap="round"
                  opacity={0.5 + 0.5 * Math.sin(t * 40 + k * 2)}
                />
              )),
            )}
          </svg>
          <span>rning</span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

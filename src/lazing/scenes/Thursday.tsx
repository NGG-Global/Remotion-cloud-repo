import React from "react";
import { AbsoluteFill } from "remotion";
import { inCubic, kick, lerp, pop, ramp } from "../../majesty/motion";
import { FACE } from "../../majesty/theme";
import { CornerTile, Lead } from "../graphics";
import { BEAT, CUE } from "../lyrics";
import { HUE } from "../theme";

const cue = CUE.thu;

const Eye: React.FC<{ t: number; ear: -1 | 1 }> = ({ t, ear }) => {
  const blink =
    1 -
    0.92 * kick(t, cue.zoo + 0.9, 0.09) -
    0.92 * kick(t, cue.zoo + 1.05, 0.09);
  return (
    <svg
      width={330}
      height={330}
      viewBox="-165 -165 330 330"
      style={{ overflow: "visible", margin: "0 6px" }}
    >
      <circle cx={ear * 112} cy={-128} r={74} fill={HUE.ink} />
      <circle cx={ear * 112} cy={-128} r={34} fill={HUE.pink} />
      <circle r={150} fill={HUE.ink} />
      <g transform={`scale(1 ${Math.max(0.08, blink)})`}>
        <circle r={104} fill={HUE.cream} />
        <circle
          cx={46 * Math.sin((t - cue.zoo) * 3.4)}
          cy={16 * Math.cos((t - cue.zoo) * 2.3)}
          r={48}
          fill={HUE.ink}
        />
      </g>
    </svg>
  );
};

/**
 * Thursday. "Waltzing" waltzes — its letters pair off and turn — and the two
 * O's of "zoo" are the eyes of whatever is looking back from behind the bars.
 */
export const Thursday: React.FC<{ t: number }> = ({ t }) => {
  const phase = ((t - cue.waltzing) / (BEAT * 3)) * Math.PI * 2;
  return (
    <AbsoluteFill style={{ background: HUE.grass, overflow: "hidden" }}>
      <CornerTile t={t} at={cue.thursday} label="THU" color={HUE.tomato} />
      <div
        style={{
          position: "absolute",
          left: 410,
          top: 66,
          fontFamily: FACE.tall,
          fontSize: 250,
          lineHeight: 1,
          color: HUE.cream,
          textShadow: `10px 10px 0 ${HUE.ink}`,
          transformOrigin: "0% 100%",
          transform: `scale(${pop(t, cue.thursday, 0.2, 2.2)})`,
        }}
      >
        THURSDAY
      </div>
      <Lead
        t={t}
        x={1440}
        y={150}
        color={HUE.cream}
        words={[
          ["I", cue.i],
          ["go", cue.go],
        ]}
      />

      <div
        style={{
          position: "absolute",
          left: 110,
          top: 340,
          display: "flex",
          fontFamily: FACE.swash,
          fontSize: 200,
          lineHeight: 1,
          color: HUE.sun,
          textShadow: `7px 7px 0 ${HUE.ink}`,
        }}
      >
        {"WALTZING".split("").map((ch, i) => {
          const lead = i % 2 === 0 ? 0 : Math.PI;
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                transformOrigin: "50% 85%",
                transform: `translate(${16 * Math.cos(phase + lead)}px, ${30 * Math.sin(phase + lead)}px) rotate(${13 * Math.sin(phase + lead + 1.2)}deg) scale(${pop(t, cue.waltzing + i * 0.03, 0.16, 2.4)})`,
              }}
            >
              {ch}
            </span>
          );
        })}
      </div>

      <Lead
        t={t}
        x={110}
        y={640}
        color={HUE.cream}
        words={[
          ["to", cue.to],
          ["the", cue.the],
        ]}
      />

      <div
        style={{
          position: "absolute",
          left: 620,
          top: 640,
          display: "flex",
          alignItems: "center",
          transformOrigin: "50% 100%",
          transform: `scale(${pop(t, cue.zoo, 0.2, 2.2)})`,
        }}
      >
        <span
          style={{
            fontFamily: FACE.slab,
            fontSize: 440,
            lineHeight: 0.9,
            color: HUE.cream,
            textShadow: `12px 12px 0 ${HUE.ink}`,
            marginRight: 18,
          }}
        >
          Z
        </span>
        <Eye t={t} ear={-1} />
        <Eye t={t} ear={1} />
      </div>

      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0 }}
      >
        {Array.from({ length: 9 }, (_, i) => {
          const at = cue.zoo + 0.3 + i * 0.035;
          const y = lerp(-560, 590, inCubic(ramp(t, at, at + 0.2)));
          return (
            <rect
              key={i}
              x={590 + i * 142}
              y={y}
              width={26}
              height={520}
              rx={13}
              fill={HUE.ink}
            />
          );
        })}
        {t >= cue.zoo + 0.5 && (
          <rect
            x={560}
            y={574}
            width={1222}
            height={30}
            rx={15}
            fill={HUE.ink}
          />
        )}
      </svg>
    </AbsoluteFill>
  );
};

import React from "react";
import { AbsoluteFill } from "remotion";
import { kick, lerp, outBack, pop, ramp, rise } from "../../majesty/motion";
import { FACE } from "../../majesty/theme";
import { Lead, Sun } from "../graphics";
import { Hammock } from "../Hammock";
import { CUE } from "../lyrics";
import { DECO, HUE } from "../theme";

const cue = CUE.laze;

/**
 * The first chorus. The hammock hangs empty and taut until "lazing" is sung —
 * then the word drops into it and the hammock takes its weight.
 */
export const Laze: React.FC<{ t: number }> = ({ t }) => {
  const drop = ramp(t, cue.lazing, cue.lazing + 0.3);
  const sag = lerp(520, 930, t < cue.lazing ? 0 : outBack(drop, 2.4));
  const sway =
    60 *
    Math.sin((t - cue.lazing) * 2.3) *
    ramp(t, cue.lazing + 0.3, cue.lazing + 1.2);
  return (
    <AbsoluteFill style={{ background: "#fbd76f", overflow: "hidden" }}>
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0 }}
      >
        <g
          transform={`translate(960 200) scale(${pop(t, cue.sunday, 0.25, 2.2)})`}
        >
          <Sun
            r={105}
            turn={t * 26}
            color={HUE.tomato}
            pulse={kick(t, cue.sunday, 0.3)}
          />
        </g>
        <rect x={0} y={900} width={1920} height={180} fill={HUE.grass} />
        <rect x={0} y={894} width={1920} height={10} fill={HUE.ink} />
      </svg>

      <Hammock
        id="laze-hammock"
        t={t}
        sag={sag}
        sway={sway}
        word={rise(t, cue.lazing, 0.06)}
        zFrom={cue.afternoon + 0.2}
      />

      <Lead
        t={t}
        x={70}
        y={24}
        size={92}
        words={[
          ["I’ll", cue.ill],
          ["be", cue.be],
        ]}
      />

      <div
        style={{
          position: "absolute",
          left: 0,
          width: 1920,
          top: 870,
          display: "flex",
          justifyContent: "center",
          alignItems: "baseline",
          gap: 28,
        }}
      >
        {(
          [
            ["on", cue.on],
            ["a", cue.a],
          ] as const
        ).map(([w, at]) => (
          <span
            key={w}
            style={{
              fontFamily: FACE.serif,
              fontStyle: "italic",
              fontSize: 100,
              color: HUE.cream,
              opacity: rise(t, at, 0.07),
            }}
          >
            {w}
          </span>
        ))}
        <span
          style={{
            display: "inline-block",
            fontFamily: DECO,
            fontSize: 150,
            lineHeight: 1,
            color: HUE.cream,
            textShadow: `7px 7px 0 ${HUE.ink}`,
            transformOrigin: "50% 100%",
            transform: `scale(${pop(t, cue.sunday, 0.16, 2.4)})`,
          }}
        >
          SUNDAY
        </span>
        <span
          style={{
            display: "inline-block",
            fontFamily: FACE.script,
            fontSize: 176,
            lineHeight: 1,
            color: HUE.sun,
            padding: "0 20px",
            opacity: t >= cue.afternoon ? 1 : 0,
            clipPath: `inset(-40% ${100 - 106 * rise(t, cue.afternoon, 0.5)}% -40% -5%)`,
          }}
        >
          afternoon
        </span>
      </div>
    </AbsoluteFill>
  );
};

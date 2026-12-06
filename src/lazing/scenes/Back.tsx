import React from "react";
import { AbsoluteFill } from "remotion";
import { inOut, lerp, outBack, pop, ramp, rise } from "../../majesty/motion";
import { FACE } from "../../majesty/theme";
import { Lead, mix } from "../graphics";
import { CUE, SCENE } from "../lyrics";
import { HUE } from "../theme";

const cue = CUE.back;

/**
 * "Back" comes back — it drives in from the far side with a U-turn behind it —
 * "again" is printed again, and "sunny" does go down: the word is the sun, and
 * it sinks behind the horizon while "down" takes the stairs.
 */
export const Back: React.FC<{ t: number }> = ({ t }) => {
  const set = inOut(ramp(t, cue.down, SCENE.laze + 0.1));
  const sky = mix(HUE.sky, "#f39a5a", set);
  const back = ramp(t, cue.back - 0.1, cue.back + 0.18);

  return (
    <AbsoluteFill style={{ background: sky, overflow: "hidden" }}>
      <Lead
        t={t}
        x={120}
        y={110}
        words={[
          ["I’ll", cue.ill],
          ["be", cue.be],
        ]}
      />

      {back > 0 && (
        <div
          style={{
            position: "absolute",
            left: 470,
            top: 40,
            fontFamily: FACE.tall,
            fontSize: 300,
            lineHeight: 1,
            color: HUE.tomato,
            textShadow: `10px 10px 0 ${HUE.ink}`,
            transform: `translateX(${lerp(1700, 0, outBack(back, 1.2))}px) skewX(${-14 * (1 - back)}deg)`,
          }}
        >
          BACK
        </div>
      )}
      <svg
        width={260}
        height={220}
        viewBox="0 0 260 220"
        style={{
          position: "absolute",
          left: 1040,
          top: 20,
          overflow: "visible",
        }}
      >
        <path
          d="M30 180 H170 Q236 180 236 118 Q236 56 170 56 H50 M92 14 L48 56 L92 98"
          fill="none"
          stroke={HUE.ink}
          strokeWidth={18}
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - rise(t, cue.back + 0.08, 0.3)}
          opacity={t >= cue.back + 0.08 ? 1 : 0}
        />
      </svg>

      {[2, 1, 0].map((k) => (
        <div
          key={k}
          style={{
            position: "absolute",
            left: 1250 + k * 22,
            top: 200 + k * 22,
            fontFamily: FACE.swash,
            fontSize: 190,
            lineHeight: 1,
            color: k === 0 ? HUE.ink : k === 1 ? HUE.cream : HUE.teal,
            transformOrigin: "0% 100%",
            transform: `scale(${pop(t, cue.again + k * 0.09, 0.16, 2.4)})`,
          }}
        >
          again
        </div>
      ))}

      <Lead
        t={t}
        x={120}
        y={400}
        size={100}
        words={[
          ["before", cue.before],
          ["it’s", cue.its],
          ["time", cue.time],
          ["for", cue.for],
        ]}
      />

      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0 }}
      >
        <circle
          cx={690}
          cy={lerp(1260, 790, rise(t, cue.sunny - 0.05, 0.3)) + 330 * set}
          r={430}
          fill="#fbd76f"
          opacity={0.9}
        />
      </svg>

      <div
        style={{
          position: "absolute",
          left: 120,
          top: 560 + 300 * set,
          fontFamily: FACE.slab,
          fontSize: 280,
          lineHeight: 1,
          color: HUE.sun,
          textShadow: `10px 10px 0 ${HUE.ink}`,
          transformOrigin: "30% 100%",
          transform: `scale(${pop(t, cue.sunny, 0.18, 2.2)})`,
        }}
      >
        SUNNY
      </div>

      {"DOWN".split("").map((ch, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: 1330 + i * 128,
            top: 470 + i * 62 + 300 * set * (0.55 + i * 0.15),
            fontFamily: FACE.tall,
            fontSize: 250,
            lineHeight: 1,
            color: HUE.ink,
            transformOrigin: "50% 0%",
            transform: `scale(${pop(t, cue.down + i * 0.06, 0.14, 2.6)})`,
          }}
        >
          {ch}
        </div>
      ))}

      <div
        style={{
          position: "absolute",
          left: 0,
          top: 850,
          width: 1920,
          height: 260,
          background: mix(HUE.teal, HUE.night, set),
          borderTop: `10px solid ${HUE.ink}`,
        }}
      />
    </AbsoluteFill>
  );
};

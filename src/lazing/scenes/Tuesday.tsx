import React from "react";
import { AbsoluteFill } from "remotion";
import { HEART_PATH, Sparkle } from "../../majesty/graphics";
import { inOut, kick, lerp, pop, ramp, rise, slam } from "../../majesty/motion";
import { FACE } from "../../majesty/theme";
import { CornerTile, Lead } from "../graphics";
import { CUE } from "../lyrics";
import { HUE } from "../theme";

const cue = CUE.tue;

/** Where each drip leaves "HONEY", and how far it runs: [x, length, delay]. */
const DRIPS = [
  [210, 150, 0.0],
  [395, 90, 0.25],
  [560, 190, 0.1],
  [770, 70, 0.4],
  [905, 130, 0.18],
  [1075, 100, 0.5],
] as const;

/** One of the two O's of "moon": a night disc holding a crescent or a heart. */
const MoonO: React.FC<{ kind: "crescent" | "heart"; t: number }> = ({
  kind,
  t,
}) => (
  <svg
    width={214}
    height={214}
    viewBox="-107 -107 214 214"
    style={{
      margin: "0 6px",
      overflow: "visible",
      transform: "translateY(8px)",
    }}
  >
    <circle r={100} fill={HUE.sun} stroke={HUE.cream} strokeWidth={10} />
    {kind === "crescent" ? (
      <circle cx={34} cy={-22} r={80} fill={HUE.night} />
    ) : (
      <g
        transform={`scale(${1.15 + 0.12 * Math.max(0, Math.sin(t * 9))}) translate(-50 -47)`}
      >
        <path d={HEART_PATH} fill={HUE.tomato} />
      </g>
    )}
  </svg>
);

/**
 * Tuesday. "Honey" runs — it is set in gold and drips — and "moon" rises on
 * its own patch of night, its two O's a crescent and a heart.
 */
export const Tuesday: React.FC<{ t: number }> = ({ t }) => {
  const nightUp = inOut(ramp(t, cue.moon - 0.12, cue.moon + 0.22));
  return (
    <AbsoluteFill style={{ background: HUE.pink, overflow: "hidden" }}>
      <CornerTile t={t} at={cue.tuesday} label="TUE" color={HUE.honey} />
      <div
        style={{
          position: "absolute",
          left: 410,
          top: 70,
          fontFamily: FACE.tall,
          fontSize: 250,
          lineHeight: 1,
          color: HUE.ink,
          textShadow: `10px 10px 0 ${HUE.cream}`,
          transformOrigin: "0% 100%",
          transform: `scale(${pop(t, cue.tuesday, 0.2, 2.2)})`,
        }}
      >
        TUESDAY
      </div>

      <Lead
        t={t}
        x={1230}
        y={150}
        words={[
          ["I", cue.i],
          ["go", cue.go],
          ["off", cue.off],
          ["to", cue.to],
        ]}
      />

      <div
        style={{
          position: "absolute",
          left: 0,
          top: lerp(1090, 610, nightUp),
          width: 1920,
          height: 600,
          background: HUE.night,
          borderRadius: "50% 50% 0 0 / 90px 90px 0 0",
        }}
      />
      {t >= cue.moon &&
        [
          [180, 760, 44, 0.3],
          [520, 700, 30, 1.6],
          [700, 900, 50, 2.7],
          [330, 960, 26, 3.8],
          [1800, 720, 36, 4.6],
          [60, 900, 22, 5.3],
        ].map(([x, y, size, phase], i) => (
          <Sparkle
            key={i}
            x={x}
            y={y}
            size={size}
            color={HUE.cream}
            scale={
              rise(t, cue.moon + 0.1 + i * 0.08, 0.2) *
              (0.6 + 0.4 * Math.sin(t * 6 + phase))
            }
            rotate={t * 30}
          />
        ))}

      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0 }}
      >
        {DRIPS.map(([x, len, delay], i) => {
          const p = inOut(
            ramp(t, cue.honey + 0.12 + delay, cue.honey + 1.3 + delay),
          );
          if (p <= 0) return null;
          return (
            <g key={i}>
              <rect
                x={x - 13}
                y={560}
                width={26}
                height={len * p + 14}
                rx={13}
                fill={HUE.honey}
              />
              <circle
                cx={x}
                cy={560 + len * p + 10}
                r={19 + 4 * p}
                fill={HUE.honey}
              />
            </g>
          );
        })}
      </svg>

      <div
        style={{
          position: "absolute",
          left: 110,
          top: 330,
          fontFamily: FACE.swash,
          fontSize: 290,
          lineHeight: 1,
          color: HUE.honey,
          textShadow: `10px 10px 0 ${HUE.ink}`,
          transformOrigin: "20% 80%",
          transform: `scale(${slam(t, cue.honey, 1.7, 0.1)}) rotate(-3deg)`,
          opacity: t >= cue.honey ? 1 : 0,
        }}
      >
        HONEY
      </div>

      <div
        style={{
          position: "absolute",
          left: 930,
          top: 690,
          display: "flex",
          alignItems: "center",
          fontFamily: FACE.fat,
          fontSize: 290,
          lineHeight: 1,
          color: HUE.cream,
          transformOrigin: "50% 80%",
          transform: `scale(${pop(t, cue.moon, 0.22, 2.2) * (1 + 0.03 * kick(t, cue.moon + 0.45, 0.3))})`,
        }}
      >
        <span>M</span>
        <MoonO kind="crescent" t={t} />
        <MoonO kind="heart" t={t} />
        <span>N</span>
      </div>

      {t >= cue.moon + 0.2 &&
        Array.from({ length: 7 }, (_, i) => {
          const age = (t - cue.moon - 0.2 - i * 0.17) % 1.3;
          if (t - cue.moon - 0.2 - i * 0.17 < 0) return null;
          const p = age / 1.3;
          return (
            <svg
              key={i}
              width={50}
              height={46}
              viewBox="0 0 100 93"
              style={{
                position: "absolute",
                left: 1000 + i * 118 + 20 * Math.sin(t * 3 + i),
                top: 700 - 190 * p,
                opacity: 1 - p,
                transform: `scale(${0.6 + 0.8 * p})`,
              }}
            >
              <path
                d={HEART_PATH}
                fill={i % 2 === 0 ? HUE.tomato : HUE.cream}
              />
            </svg>
          );
        })}
    </AbsoluteFill>
  );
};

import React from "react";
import { AbsoluteFill } from "remotion";
import { inOut, pop, ramp, slam } from "../../majesty/motion";
import { FACE } from "../../majesty/theme";
import { CornerTile, Lead } from "../graphics";
import { CUE } from "../lyrics";
import { HUE } from "../theme";

const cue = CUE.fri;

const DRIPS = [
  [215, 46, 0.05],
  [430, 60, 0.2],
  [640, 60, 0.32],
  [835, 110, 0.12],
  [1040, 70, 0.4],
] as const;

/**
 * Friday. "Painting" is painted on — a brush lays it down left to right and
 * it runs — and "Louvre" hangs in a gilt frame that has to keep widening,
 * because the vowel is held for two and a half seconds.
 */
export const Friday: React.FC<{ t: number }> = ({ t }) => {
  const stroke = ramp(t, cue.painting, cue.painting + 0.5);
  const held = Math.max(0, t - cue.louvre - 0.35);
  const extra = Math.min(8, Math.floor(held / 0.26));
  const vowels = 1 + extra;
  return (
    <AbsoluteFill style={{ background: HUE.teal, overflow: "hidden" }}>
      <CornerTile t={t} at={cue.fridays} label="FRI" color={HUE.sun} />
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
          transform: `scale(${pop(t, cue.fridays, 0.2, 2.2)})`,
        }}
      >
        FRIDAYS
      </div>
      <Lead
        t={t}
        x={1250}
        y={150}
        color={HUE.cream}
        words={[
          ["I", cue.i],
          ["go", cue.go],
        ]}
      />

      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0 }}
      >
        {DRIPS.map(([x, len, delay], i) => {
          const p = inOut(
            ramp(t, cue.painting + 0.25 + delay, cue.painting + 1.5 + delay),
          );
          if (p <= 0) return null;
          return (
            <g key={i}>
              <rect
                x={x - 11}
                y={556}
                width={22}
                height={len * p + 10}
                rx={11}
                fill={HUE.tomato}
              />
              <circle
                cx={x}
                cy={556 + len * p + 8}
                r={16 + 3 * p}
                fill={HUE.tomato}
              />
            </g>
          );
        })}
      </svg>

      <div
        style={{
          position: "absolute",
          left: 110,
          top: 318,
          fontFamily: FACE.marker,
          fontSize: 270,
          lineHeight: 1,
          color: HUE.tomato,
          textShadow: `8px 8px 0 ${HUE.ink}`,
          padding: "0 30px 30px 0",
          opacity: t >= cue.painting ? 1 : 0,
          clipPath: `inset(-20% ${100 - 102 * stroke}% -20% -5%)`,
        }}
      >
        painting
      </div>

      {stroke > 0 && t < cue.painting + 0.75 && (
        <svg
          width={200}
          height={420}
          viewBox="0 0 200 420"
          style={{
            position: "absolute",
            left: 60 + 1100 * stroke,
            top: 150 + 40 * Math.sin(stroke * 18),
            transform: `rotate(${18 + 8 * Math.sin(stroke * 18)}deg)`,
            opacity: 1 - ramp(t, cue.painting + 0.55, cue.painting + 0.75),
          }}
        >
          <rect
            x={84}
            y={0}
            width={32}
            height={230}
            rx={16}
            fill={HUE.sun}
            stroke={HUE.ink}
            strokeWidth={8}
          />
          <rect
            x={66}
            y={220}
            width={68}
            height={70}
            fill={HUE.cream}
            stroke={HUE.ink}
            strokeWidth={8}
          />
          <path
            d="M62 290 H138 Q150 370 100 410 Q50 370 62 290 Z"
            fill={HUE.tomato}
            stroke={HUE.ink}
            strokeWidth={8}
            strokeLinejoin="round"
          />
        </svg>
      )}

      <Lead
        t={t}
        x={110}
        y={632}
        color={HUE.cream}
        words={[
          ["in", cue.in],
          ["the", cue.the],
        ]}
      />

      {t >= cue.louvre && (
        <div
          style={{
            position: "absolute",
            right: 100,
            top: 790,
            display: "flex",
            alignItems: "center",
            padding: "14px 56px 22px",
            background: HUE.cream,
            border: `26px solid ${HUE.sun}`,
            boxShadow: `0 0 0 9px ${HUE.ink}, inset 0 0 0 9px ${HUE.ink}, 16px 18px 0 9px rgba(0,0,0,0.25)`,
            fontFamily: FACE.fat,
            fontSize: 150,
            lineHeight: 1.05,
            color: HUE.ink,
            whiteSpace: "nowrap",
            transformOrigin: "100% 50%",
            transform: `scale(${slam(t, cue.louvre, 1.6, 0.1)})`,
          }}
        >
          <span>LO</span>
          {Array.from({ length: vowels }, (_, i) => (
            <span
              key={i}
              style={{
                display: "inline-block",
                color: i === 0 ? HUE.ink : HUE.tomato,
                transform:
                  i === 0
                    ? undefined
                    : `scale(${pop(t, cue.louvre + 0.35 + i * 0.26, 0.14, 3)})`,
              }}
            >
              U
            </span>
          ))}
          <span>VRE</span>
        </div>
      )}
    </AbsoluteFill>
  );
};

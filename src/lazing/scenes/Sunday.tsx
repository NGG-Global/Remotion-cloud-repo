import React from "react";
import { AbsoluteFill } from "remotion";
import { inOut, kick, lerp, pop, ramp, rise } from "../../majesty/motion";
import { FACE } from "../../majesty/theme";
import { DayTile, Sun } from "../graphics";
import { CUE } from "../lyrics";
import { DECO, HUE } from "../theme";

const cue = CUE.sun;

const small: React.CSSProperties = {
  fontFamily: FACE.serif,
  fontStyle: "italic",
  fontWeight: 400,
  fontSize: 84,
  lineHeight: 1,
  color: HUE.ink,
};

const Tail: React.FC<{ t: number; on: number; a: number; sunday: number }> = ({
  t,
  on,
  a,
  sunday,
}) => (
  <>
    <span style={{ ...small, opacity: rise(t, on, 0.07) }}>on</span>
    <span style={{ ...small, opacity: rise(t, a, 0.07) }}>a</span>
    <span
      style={{
        display: "inline-block",
        fontFamily: DECO,
        fontSize: 110,
        lineHeight: 1,
        color: HUE.ink,
        transformOrigin: "0% 100%",
        transform: `scale(${pop(t, sunday, 0.16, 2.4)})`,
      }}
    >
      SUNDAY
    </span>
  </>
);

const lazy: React.CSSProperties = {
  fontFamily: FACE.swash,
  fontSize: 162,
  lineHeight: 1,
  color: HUE.tomato,
  textShadow: `7px 7px 0 ${HUE.ink}`,
  whiteSpace: "nowrap",
};

const row = (top: number): React.CSSProperties => ({
  position: "absolute",
  left: 110,
  top,
  display: "flex",
  alignItems: "baseline",
  gap: 30,
});

/**
 * The last chorus says "lazing" three times, and each one is lazier than the
 * last: the first leans, the second yawns and stretches along the held note,
 * and by the third every letter is flat on its back.
 */
export const Sunday: React.FC<{ t: number }> = ({ t }) => {
  const yawn = inOut(ramp(t, cue.lazing2 + 0.05, cue.on2 - 0.1));
  const pulse =
    kick(t, cue.sunday1, 0.3) +
    kick(t, cue.sunday2, 0.3) +
    kick(t, cue.sunday3, 0.3) +
    kick(t, cue.noon, 0.4);
  return (
    <AbsoluteFill style={{ background: "#f9c951", overflow: "hidden" }}>
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0 }}
      >
        <g transform="translate(1712 164)">
          <Sun r={108} turn={t * 24} color={HUE.tomato} pulse={pulse} />
        </g>
      </svg>
      <div
        style={{
          position: "absolute",
          left: 1612,
          top: 72,
          transformOrigin: "50% 100%",
          transform: `scale(${pop(t, cue.ill, 0.2, 2.6)}) rotate(${5 - 8 * kick(t, cue.ill, 0.25)}deg)`,
        }}
      >
        <DayTile label="SUN" color={HUE.sun} size={200} />
      </div>

      <div
        style={{
          ...small,
          position: "absolute",
          left: 116,
          top: 26,
          fontSize: 72,
          opacity: rise(t, cue.ill, 0.07),
        }}
      >
        I’ll be
      </div>
      <div style={row(96)}>
        <span
          style={{
            ...lazy,
            display: "inline-block",
            transformOrigin: "0% 100%",
            transform: `scale(${pop(t, cue.lazing1, 0.16, 2.4)}) rotate(-4deg)`,
          }}
        >
          LAZING
        </span>
        <Tail t={t} on={cue.on1} a={cue.a1} sunday={cue.sunday1} />
      </div>

      <div style={row(340)}>
        <span
          style={{
            ...lazy,
            display: "inline-block",
            letterSpacing: lerp(0, 44, yawn),
            transformOrigin: "0% 100%",
            transform: `scale(${pop(t, cue.lazing2, 0.16, 2.4)}, ${pop(t, cue.lazing2, 0.16, 2.4) * lerp(1, 0.86, yawn)}) rotate(${lerp(-4, -8, yawn)}deg) skewX(${lerp(0, -16, yawn)}deg)`,
          }}
        >
          LAZING
        </span>
        <Tail t={t} on={cue.on2} a={cue.a2} sunday={cue.sunday2} />
      </div>

      <div style={{ ...row(592), alignItems: "flex-end" }}>
        <span
          style={{
            ...lazy,
            display: "inline-flex",
            alignItems: "flex-end",
            height: 190,
          }}
        >
          {"LAZING".split("").map((ch, i) => {
            const at = cue.lazing3 + i * 0.07;
            const fall = inOut(ramp(t, at + 0.08, at + 0.42));
            return (
              <span
                key={i}
                style={{
                  display: "inline-block",
                  width: 150,
                  textAlign: "center",
                  transformOrigin: "50% 78%",
                  transform: `scale(${pop(t, at, 0.14, 2.4)}) rotate(${-90 * fall}deg)`,
                }}
              >
                {ch}
              </span>
            );
          })}
        </span>
        <Tail t={t} on={cue.on3} a={cue.a3} sunday={cue.sunday3} />
      </div>

      <div
        style={{
          position: "absolute",
          left: 0,
          width: 1920,
          top: 838,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          fontFamily: DECO,
          fontSize: 214,
          lineHeight: 1,
          color: HUE.ink,
        }}
      >
        <span
          style={{
            display: "inline-block",
            transformOrigin: "100% 100%",
            transform: `scale(${pop(t, cue.after, 0.18, 2.2)})`,
          }}
        >
          AFTER
        </span>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            transformOrigin: "0% 100%",
            transform: `scale(${pop(t, cue.noon, 0.18, 2.2)})`,
          }}
        >
          N
          {[0, 1].map((k) => (
            <svg
              key={k}
              width={176}
              height={176}
              viewBox="-88 -88 176 176"
              style={{ overflow: "visible", margin: "0 4px" }}
            >
              <g transform="scale(0.5)">
                <Sun
                  r={104}
                  turn={(k === 0 ? 1 : -1) * t * 50}
                  color={HUE.tomato}
                  rays={10}
                  pulse={kick(t, cue.noon, 0.4)}
                />
              </g>
            </svg>
          ))}
          N
        </span>
      </div>
    </AbsoluteFill>
  );
};

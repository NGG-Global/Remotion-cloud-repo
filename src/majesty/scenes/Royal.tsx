import React from "react";
import { AbsoluteFill } from "remotion";
import { Crown, Sparkle } from "../graphics";
import { CUE, RefrainCue } from "../lyrics";
import {
  inCubic,
  inOut,
  kick,
  lerp,
  outCubic,
  pop,
  ramp,
  rise,
  slam,
  wobble,
} from "../motion";
import { FACE, INK } from "../theme";

/**
 * The refrain as a royal proclamation: "Majesty" in a fat face wearing the
 * crown, "pretty" in copperplate with a flourish, and "nice" set deliberately
 * small and plain — the faint praise is the joke.
 *
 * `intro` opens on the orphaned chord: the crown drops on the downbeat and the
 * chord rings out as widening circles until the guitar picks up.
 *
 * `tipsy` is the third refrain, sung after the wine: same layout, seen double,
 * swaying, with the crown sliding off.
 */
export const Royal: React.FC<{
  t: number;
  cue: RefrainCue;
  mode: "intro" | "tipsy";
}> = ({ t, cue, mode }) => {
  const intro = mode === "intro";
  const tipsy = mode === "tipsy";
  const C = CUE.chord;

  const shakeX =
    (intro ? 26 * kick(t, C, 0.35) * Math.sin(t * 95) : 0) +
    11 * kick(t, cue.majesty, 0.2) * Math.sin(t * 110);
  const shakeY =
    (intro ? 20 * kick(t, C, 0.35) * Math.cos(t * 83) : 0) +
    8 * kick(t, cue.majesty, 0.2) * Math.cos(t * 97);

  // Crown path: lands centre stage on the chord, then hops onto the M.
  const rest = { x: 960, y: 560, w: 520, r: 0 };
  const perch = { x: 392, y: 362, w: 280, r: -13 };
  let crown = { ...perch };
  let crownVisible = true;
  let squash = 0;
  if (intro) {
    const fall = ramp(t, C - 0.18, C);
    const hop = inOut(ramp(t, cue.her - 0.14, cue.majesty + 0.04));
    crownVisible = t >= C - 0.18;
    crown = {
      x: lerp(rest.x, perch.x, hop),
      y:
        lerp(-340, lerp(rest.y, perch.y, hop), inCubic(fall)) -
        170 * Math.sin(Math.PI * hop),
      w: lerp(rest.w, perch.w, hop),
      r: lerp(rest.r, perch.r, hop) - 20 * Math.sin(Math.PI * hop),
    };
    squash = kick(t, C, 0.16) + 0.6 * kick(t, cue.majesty + 0.04, 0.14);
  } else {
    const fall = ramp(t, cue.majesty - 0.16, cue.majesty + 0.02);
    const slip = inOut(ramp(t, cue.majesty + 0.25, cue.girl + 0.35));
    crownVisible = t >= cue.majesty - 0.16;
    crown = {
      x: perch.x - 46 * slip,
      y: lerp(-300, perch.y, inCubic(fall)) + 70 * slip,
      w: perch.w,
      r: perch.r - 30 * slip + 5 * wobble(t, 6, 2),
    };
    squash = 0.7 * kick(t, cue.majesty + 0.02, 0.14);
  }

  const sway = tipsy ? 2.4 * wobble(t, 3.1, 1) : 0;
  const drift = tipsy ? 16 * wobble(t, 2.3, 3) : 0;

  const words = (ghost: boolean) => (
    <>
      <div
        style={{
          position: "absolute",
          left: 640,
          top: 120,
          fontFamily: FACE.script,
          fontSize: 290,
          lineHeight: 1,
          color: INK.pink,
          transform: "rotate(-7deg)",
          opacity: t >= cue.her ? 1 : 0,
          clipPath: `inset(-30% ${100 - 110 * rise(t, cue.her, 0.18)}% -30% -10%)`,
        }}
      >
        Her
      </div>

      <div
        style={{
          position: "absolute",
          left: 0,
          width: 1840,
          top: 400,
          textAlign: "center",
          fontFamily: FACE.fat,
          fontSize: 300,
          lineHeight: 1,
          color: INK.paper,
          textShadow: ghost ? "none" : `10px 10px 0 ${INK.red}`,
          transform: `scale(${slam(t, cue.majesty)})`,
          opacity: t >= cue.majesty ? 1 : 0,
          whiteSpace: "nowrap",
        }}
      >
        {"MAJESTY".split("").map((ch, i) => (
          <span
            key={i}
            style={{
              display: "inline-block",
              transform: tipsy
                ? `translateY(${9 * wobble(t, 5, i)}px) rotate(${3.5 * wobble(t, 4.3, i + 9)}deg)`
                : undefined,
            }}
          >
            {ch}
          </span>
        ))}
      </div>

      <div
        style={{
          position: "absolute",
          left: 1612,
          top: 520,
          fontFamily: FACE.serif,
          fontStyle: "italic",
          fontWeight: 400,
          fontSize: 120,
          lineHeight: 1,
          color: INK.gold,
          opacity: rise(t, cue.is, 0.1),
          transform: `translateY(${lerp(24, 0, rise(t, cue.is, 0.14))}px)`,
        }}
      >
        is
      </div>

      <div
        style={{
          position: "absolute",
          left: 0,
          width: 1920,
          top: 700,
          display: "flex",
          justifyContent: "center",
          alignItems: "baseline",
          gap: 44,
        }}
      >
        <span
          style={{
            fontFamily: FACE.serif,
            fontStyle: "italic",
            fontWeight: 400,
            fontSize: 120,
            color: INK.gold,
            opacity: rise(t, cue.a, 0.08),
          }}
        >
          a
        </span>

        <span style={{ position: "relative", display: "inline-block" }}>
          <span
            style={{
              display: "inline-block",
              fontFamily: FACE.script,
              fontSize: 290,
              lineHeight: 1,
              color: INK.pink,
              padding: "0 24px",
              opacity: t >= cue.pretty ? 1 : 0,
              clipPath: `inset(-30% ${100 - 108 * rise(t, cue.pretty, 0.2)}% -30% -5%)`,
            }}
          >
            pretty
          </span>
          {!ghost && (
            <svg
              width={620}
              height={90}
              viewBox="0 0 620 90"
              style={{
                position: "absolute",
                left: -10,
                bottom: -34,
                overflow: "visible",
              }}
            >
              <path
                d="M10 46 C130 -6 250 86 380 38 C440 16 500 14 520 40 C536 62 500 76 486 56 C470 30 560 16 612 30"
                fill="none"
                stroke={INK.gold}
                strokeWidth={7}
                strokeLinecap="round"
                pathLength={1}
                strokeDasharray={1}
                strokeDashoffset={1 - rise(t, cue.pretty + 0.06, 0.26)}
              />
            </svg>
          )}
        </span>

        <span
          style={{
            display: "inline-block",
            fontFamily: FACE.serif,
            fontStyle: "italic",
            fontWeight: 400,
            fontSize: 112,
            color: INK.paper,
            opacity: rise(t, cue.nice, 0.12),
            transform: `translateY(${lerp(20, 0, rise(t, cue.nice, 0.16))}px) rotate(${lerp(-6, 0, rise(t, cue.nice, 0.2))}deg)`,
          }}
        >
          nice
        </span>

        <span
          style={{
            display: "inline-block",
            fontFamily: FACE.swash,
            fontSize: 210,
            lineHeight: 1,
            color: INK.gold,
            textShadow: ghost ? "none" : `7px 7px 0 ${INK.red}`,
            transformOrigin: "50% 80%",
            transform: `scale(${pop(t, cue.girl, 0.2, 2.6)}) rotate(${-4 + (tipsy ? 4 * wobble(t, 4, 5) : 0)}deg)`,
          }}
        >
          girl
        </span>
      </div>
    </>
  );

  const hics = tipsy
    ? [
        { at: cue.is + 0.06, x: 1500, y: 250, r: 10 },
        { at: cue.girl + 0.1, x: 130, y: 170, r: -12 },
      ]
    : [];

  const bg = intro && t < C ? INK.black : INK.navy;

  return (
    <AbsoluteFill style={{ background: bg, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transform: `translate(${shakeX + drift}px, ${shakeY}px) rotate(${sway}deg)`,
        }}
      >
        {intro && t >= C && t < cue.majesty + 0.2 && (
          <svg
            width={1920}
            height={1080}
            viewBox="0 0 1920 1080"
            style={{
              position: "absolute",
              inset: 0,
              overflow: "visible",
              opacity: 1 - ramp(t, cue.her - 0.2, cue.majesty),
            }}
          >
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const age = t - C - i * 0.17;
              if (age <= 0) return null;
              return (
                <circle
                  key={i}
                  cx={960}
                  cy={560}
                  r={250 + 780 * (1 - Math.exp(-age * 1.25))}
                  fill="none"
                  stroke={i % 2 === 0 ? INK.gold : INK.pink}
                  strokeWidth={lerp(9, 2, ramp(age, 0, 1.6))}
                  opacity={0.75 * Math.exp(-age * 1.35)}
                />
              );
            })}
            {Array.from({ length: 20 }, (_, i) => {
              const age = t - C;
              const a = (Math.PI * 2 * i) / 20 + 0.1;
              const inner = 330 + 330 * outCubic(ramp(age, 0, 0.4));
              const len =
                (i % 2 === 0 ? 190 : 110) * (1 - ramp(age, 0.12, 0.7));
              if (len <= 0) return null;
              return (
                <line
                  key={i}
                  x1={960 + Math.cos(a) * inner}
                  y1={560 + Math.sin(a) * inner}
                  x2={960 + Math.cos(a) * (inner + len)}
                  y2={560 + Math.sin(a) * (inner + len)}
                  stroke={INK.paper}
                  strokeWidth={12}
                  strokeLinecap="round"
                />
              );
            })}
          </svg>
        )}

        {intro &&
          t > C + 0.3 &&
          [
            [560, 300, 70, 0.0],
            [1400, 250, 90, 1.1],
            [1480, 760, 60, 2.3],
            [470, 800, 80, 3.4],
            [960, 190, 50, 4.2],
            [1250, 900, 44, 5.0],
          ].map(([x, y, size, phase], i) => (
            <Sparkle
              key={i}
              x={x}
              y={y}
              size={size}
              color={i % 2 === 0 ? INK.gold : INK.paper}
              scale={
                Math.max(0, Math.sin((t - C) * 4.2 + phase)) *
                ramp(t, C + 0.3, C + 0.6) *
                (1 - ramp(t, cue.her - 0.25, cue.her))
              }
              rotate={(t - C) * 40}
            />
          ))}

        {tipsy && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              opacity: 0.4,
              filter: "blur(2.5px)",
              transform: `translate(${30 + 26 * Math.sin(t * 4.2)}px, ${10 * Math.cos(t * 3.1)}px)`,
            }}
          >
            {words(true)}
          </div>
        )}
        {words(false)}

        {!tipsy &&
          [
            [470, 770, 58, 0.04],
            [1010, 716, 44, 0.12],
            [760, 968, 36, 0.2],
          ].map(([x, y, size, d], i) => (
            <Sparkle
              key={i}
              x={x}
              y={y}
              size={size}
              color={INK.paper}
              scale={
                pop(t, cue.pretty + d, 0.2) *
                (0.8 + 0.2 * Math.sin(t * 9 + i * 2))
              }
              rotate={t * 60}
            />
          ))}

        {crownVisible && (
          <div
            style={{
              position: "absolute",
              left: crown.x - crown.w / 2,
              top: crown.y - (crown.w * 290) / 420 / 2,
              transformOrigin: "50% 100%",
              transform: `rotate(${crown.r}deg) scale(${1 + 0.2 * squash}, ${1 - 0.26 * squash})`,
            }}
          >
            <Crown width={crown.w} />
          </div>
        )}

        {hics.map((h, i) => {
          const age = t - h.at;
          if (age < 0 || age > 0.75) return null;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: h.x,
                top: h.y - 44 * outCubic(ramp(age, 0, 0.75)),
                fontFamily: FACE.marker,
                fontSize: 96,
                color: INK.gold,
                transform: `rotate(${h.r}deg) scale(${pop(t, h.at, 0.14, 3)})`,
                opacity: 1 - ramp(age, 0.5, 0.75),
              }}
            >
              hic!
            </div>
          );
        })}
      </AbsoluteFill>

      {intro && (
        <AbsoluteFill
          style={{ background: INK.paper, opacity: 0.9 * kick(t, C, 0.14) }}
        />
      )}
    </AbsoluteFill>
  );
};

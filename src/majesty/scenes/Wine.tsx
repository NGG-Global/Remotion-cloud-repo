import React from "react";
import { AbsoluteFill } from "remotion";
import { CUE, SCENE } from "../lyrics";
import { inOut, kick, lerp, pop, ramp, rise, wobble } from "../motion";
import { FACE, INK } from "../theme";

const cue = CUE.l6;

/** The scene arrives as a pour: wine rises up the frame over this window. */
export const WINE_FLOOD_END = 13.98;

const wave = (
  top: number,
  t: number,
  amp: number,
  from = -40,
  to = 1960,
): string => {
  const pts: string[] = [];
  for (let x = from; x <= to; x += 40) {
    pts.push(`${x} ${(top + amp * Math.sin(x / 130 + t * 7)).toFixed(1)}`);
  }
  return `M${from} 1300 L${pts.join(" L")} L${to} 1300 Z`;
};

const BOWL = "M-190 0 C-190 250 -70 345 0 352 C70 345 190 250 190 0 Z";

/**
 * Dutch courage. The scene pours in from the bottom of the frame; "belly"
 * swells into one as the letters are pumped up; "wine" fills with its own
 * colour; and the glass beside it is filled with nothing but the word, poured
 * in letter by letter — then drained, at which point the room starts to sway.
 */
export const Wine: React.FC<{ t: number }> = ({ t }) => {
  const flood = inOut(ramp(t, SCENE.l6 + 0.05, WINE_FLOOD_END));
  const floodTop = lerp(1140, -70, flood);

  const drink = inOut(ramp(t, 16.12, 16.6));
  const fill = inOut(ramp(t, cue.wine, cue.wine + 0.8)) * (1 - drink);
  const tipsy = ramp(t, 15.9, 16.5);
  const sway = 2.6 * tipsy * Math.sin((t - 15.9) * 4.4);

  // Each syllable is a pump of the bellows; draining the glass is the third.
  const swell =
    0.55 * rise(t, cue.belly, 0.16) +
    0.45 * rise(t, cue.full, 0.16) +
    0.35 * drink;
  const pump = kick(t, cue.belly, 0.16) + kick(t, cue.full, 0.16);

  const lead = [
    ["but", cue.but],
    ["I", cue.i],
    ["gotta", cue.gotta],
    ["get", cue.get],
    ["a", cue.a],
  ] as const;

  const level = lerp(346, 46, fill);

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0 }}
      >
        <path d={wave(floodTop - 26, t + 1, 30)} fill={INK.rose} />
        <path d={wave(floodTop, t, 24)} fill={INK.wine} />
      </svg>

      {flood > 0.45 && (
        <AbsoluteFill
          style={{
            transform: `rotate(${sway}deg) translateX(${14 * tipsy * Math.sin((t - 15.9) * 2.9)}px)`,
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 120,
              top: 70,
              display: "flex",
              gap: 30,
              fontFamily: FACE.serif,
              fontStyle: "italic",
              fontWeight: 400,
              fontSize: 108,
              lineHeight: 1.1,
              color: INK.paper,
            }}
          >
            {lead.map(([word, at], i) => (
              <span
                key={i}
                style={{
                  display: "inline-block",
                  opacity: rise(t, at, 0.07),
                  transform: `translateY(${lerp(-34, 0, rise(t, at, 0.16))}px)`,
                }}
              >
                {word}
              </span>
            ))}
          </div>

          <div
            style={{
              position: "absolute",
              left: 110,
              top: 220,
              width: 1180,
              height: 400,
              display: "flex",
              alignItems: "center",
              fontFamily: FACE.round,
              fontWeight: 700,
              lineHeight: 1,
              color: INK.pink,
              whiteSpace: "nowrap",
            }}
          >
            {"belly".split("").map((ch, i) => {
              const bulge = Math.sin((Math.PI * (i + 0.5)) / 5);
              const size =
                190 * (1 + 0.72 * swell * bulge) * (1 + 0.08 * pump * bulge);
              return (
                <span
                  key={i}
                  style={{
                    display: "inline-block",
                    fontSize: size,
                    textShadow: `8px 8px 0 ${INK.black}`,
                    opacity: t >= cue.belly ? 1 : 0,
                    transform: `rotate(${2.2 * swell * wobble(t, 9, i)}deg) translateY(${5 * swell * wobble(t, 7, i + 3)}px)`,
                  }}
                >
                  {ch}
                </span>
              );
            })}
            <span
              style={{
                display: "inline-block",
                marginLeft: 44,
                fontSize: 210,
                color: INK.gold,
                textShadow: `8px 8px 0 ${INK.black}`,
                transformOrigin: "0% 60%",
                transform: `scale(${pop(t, cue.full, 0.18, 2.6)})`,
              }}
            >
              full
            </span>
          </div>

          <div
            style={{
              position: "absolute",
              left: 130,
              top: 790,
              fontFamily: FACE.serif,
              fontStyle: "italic",
              fontWeight: 400,
              fontSize: 120,
              lineHeight: 1,
              color: INK.paper,
              opacity: rise(t, cue.of, 0.08),
            }}
          >
            of
          </div>

          <svg
            width={1920}
            height={1080}
            viewBox="0 0 1920 1080"
            style={{ position: "absolute", inset: 0, overflow: "visible" }}
          >
            <defs>
              <clipPath id="wine-word">
                <rect
                  x={0}
                  y={lerp(
                    980,
                    660,
                    inOut(ramp(t, cue.wine + 0.05, cue.wine + 0.7)),
                  )}
                  width={1400}
                  height={500}
                />
              </clipPath>
              <clipPath id="wine-bowl">
                <path d={BOWL} />
              </clipPath>
              <clipPath id="wine-level">
                <path d={wave(level, t, 7 * (1 - drink), -200, 200)} />
              </clipPath>
            </defs>

            {t >= cue.wine && (
              <g
                transform={`translate(300 950) scale(${1 + 0.07 * kick(t, cue.wine, 0.2)})`}
              >
                <text
                  fontFamily={FACE.fat}
                  fontSize={330}
                  fill={INK.wine}
                  stroke={INK.paper}
                  strokeWidth={7}
                  strokeLinejoin="round"
                >
                  WINE
                </text>
                <g clipPath="url(#wine-word)" transform="translate(-300 -950)">
                  <text
                    x={300}
                    y={950}
                    fontFamily={FACE.fat}
                    fontSize={330}
                    fill={INK.rose}
                    stroke={INK.paper}
                    strokeWidth={7}
                    strokeLinejoin="round"
                  >
                    WINE
                  </text>
                </g>
              </g>
            )}

            <g
              transform={`translate(1560 300) rotate(${-16 * drink * (1 - ramp(t, 16.6, 16.72))} 0 640)`}
              opacity={rise(t, cue.gotta, 0.1)}
            >
              <g clipPath="url(#wine-bowl)">
                <g clipPath="url(#wine-level)">
                  <rect
                    x={-200}
                    y={0}
                    width={400}
                    height={360}
                    fill={INK.rose}
                    opacity={0.28}
                  />
                  {Array.from({ length: 9 }, (_, row) => (
                    <text
                      key={row}
                      x={
                        -230 +
                        ((t * 26 * (row % 2 === 0 ? 1 : -1) + row * 31) % 96)
                      }
                      y={76 + row * 36}
                      fontFamily={FACE.swash}
                      fontSize={40}
                      fill={row % 2 === 0 ? INK.pink : INK.rose}
                    >
                      {"wine ".repeat(8)}
                    </text>
                  ))}
                </g>
              </g>
              <path
                d={`${BOWL.replace(" Z", "")} M0 352 V640 M-130 650 C-60 628 60 628 130 650`}
                fill="none"
                stroke={INK.paper}
                strokeWidth={13}
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength={1}
                strokeDasharray={1}
                strokeDashoffset={1 - rise(t, cue.gotta, 0.55)}
              />
            </g>

            {/* The pour: the word itself, falling into the glass a letter at a time. */}
            {t >= cue.of &&
              t < cue.wine + 0.85 &&
              Array.from({ length: 16 }, (_, i) => {
                const y = (((t - cue.of) * 1500 + i * 58) % 928) - 60;
                const born = cue.of + (i * 58) / 1500;
                if (t < born || y > 300 + level - 30) return null;
                if (t > cue.wine + 0.6 && y < (t - cue.wine - 0.6) * 1500)
                  return null;
                return (
                  <text
                    key={i}
                    x={1560 + 5 * Math.sin(i * 2.1 + t * 9)}
                    y={y}
                    textAnchor="middle"
                    fontFamily={FACE.swash}
                    fontSize={50}
                    fill={i % 2 === 0 ? INK.pink : INK.rose}
                  >
                    {"wine"[i % 4]}
                  </text>
                );
              })}
          </svg>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

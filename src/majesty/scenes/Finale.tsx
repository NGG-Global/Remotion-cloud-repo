import React from "react";
import { AbsoluteFill } from "remotion";
import { Crown } from "../graphics";
import { CUE } from "../lyrics";
import { inCubic, kick, pop, ramp, slam } from "../motion";
import { FACE, INK } from "../theme";

const cue = CUE.l9;

/**
 * The last line as a full-sheet poster, each row justified to the measure and
 * struck as it is sung. The camera is still pushing in on "mine" when the tape
 * runs out — the film is cut where the recording is, without a resolution.
 */
export const Finale: React.FC<{ t: number }> = ({ t }) => {
  const push = 1 + 0.13 * inCubic(ramp(t, cue.mine, CUE.cut + 0.15));
  const throb =
    1 +
    0.035 *
      Math.max(0, Math.sin((t - cue.mine) * 21)) *
      ramp(t, cue.mine + 0.2, cue.mine + 0.4);
  const shake = 10 * kick(t, cue.someday, 0.18) + 14 * kick(t, cue.mine, 0.2);
  const hit = (at: number, from = 1.5) => slam(t, at, from, 0.1);

  return (
    <AbsoluteFill style={{ background: INK.red, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transformOrigin: "50% 76%",
          transform: `translate(${shake * Math.sin(t * 100)}px, ${shake * Math.cos(t * 87)}px) scale(${push})`,
        }}
      >
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0, overflow: "visible" }}
        >
          {t >= cue.someday && (
            <g
              transform={`translate(960 240) scale(${hit(cue.someday)}) translate(-960 -240)`}
            >
              <text
                x={110}
                y={332}
                textLength={1700}
                lengthAdjust="spacingAndGlyphs"
                fontFamily={FACE.slab}
                fontSize={300}
                fill={INK.navy}
                transform="translate(11 11)"
              >
                SOMEDAY
              </text>
              <text
                x={110}
                y={332}
                textLength={1700}
                lengthAdjust="spacingAndGlyphs"
                fontFamily={FACE.slab}
                fontSize={300}
                fill={INK.paper}
              >
                SOMEDAY
              </text>
            </g>
          )}

          {t >= cue.im && (
            <g
              transform={`translate(260 470) scale(${hit(cue.im)}) translate(-260 -470)`}
            >
              <text
                x={110}
                y={540}
                fontFamily={FACE.tall}
                fontSize={200}
                fill={INK.gold}
              >
                I’M
              </text>
            </g>
          )}
          {t >= cue.gonna && (
            <g
              transform={`translate(640 470) scale(${hit(cue.gonna)}) translate(-640 -470)`}
            >
              <text
                x={372}
                y={540}
                textLength={516}
                lengthAdjust="spacingAndGlyphs"
                fontFamily={FACE.tall}
                fontSize={200}
                fill={INK.gold}
              >
                GONNA
              </text>
            </g>
          )}
          {t >= cue.make && (
            <g
              transform={`translate(1160 470) scale(${hit(cue.make)}) translate(-1160 -470)`}
            >
              <text
                x={940}
                y={540}
                fontFamily={FACE.fat}
                fontSize={168}
                fill={INK.paper}
              >
                MAKE
              </text>
            </g>
          )}
          {t >= cue.her && (
            <g
              transform={`translate(1640 470) scale(${hit(cue.her)}) translate(-1640 -470)`}
            >
              <text
                x={1810}
                y={540}
                textAnchor="end"
                fontFamily={FACE.fat}
                fontSize={168}
                fill={INK.pink}
              >
                HER
              </text>
            </g>
          )}

          {t >= cue.mine && (
            <g
              transform={`translate(960 800) scale(${hit(cue.mine, 2.4) * throb}) translate(-960 -800)`}
            >
              <text
                x={110}
                y={962}
                textLength={1700}
                lengthAdjust="spacingAndGlyphs"
                fontFamily={FACE.slab}
                fontSize={470}
                fill={INK.navy}
                transform="translate(14 14)"
              >
                MINE
              </text>
              <text
                x={110}
                y={962}
                textLength={1700}
                lengthAdjust="spacingAndGlyphs"
                fontFamily={FACE.slab}
                fontSize={470}
                fill={INK.gold}
              >
                MINE
              </text>
            </g>
          )}
        </svg>

        {t >= cue.mine + 0.14 && (
          <div
            style={{
              position: "absolute",
              left: 750,
              top: 536,
              transformOrigin: "50% 100%",
              transform: `rotate(-5deg) scale(${pop(t, cue.mine + 0.14, 0.2, 2.6)})`,
            }}
          >
            <Crown width={150} />
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

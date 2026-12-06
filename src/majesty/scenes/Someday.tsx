import React from "react";
import { AbsoluteFill } from "remotion";
import { Crown, starburst } from "../graphics";
import { CUE } from "../lyrics";
import { inCubic, kick, lerp, pop, ramp, rise, slam, wobble } from "../motion";
import { FACE, INK } from "../theme";

const cue = CUE.l8;

/**
 * The boast. "Someday" is strung out across the top and trails off into dots,
 * as far away as it sounds; "mine" lands in the heaviest type on the sheet and
 * takes the crown for itself; "oh yeah" goes off like a price flash.
 */
export const Someday: React.FC<{ t: number }> = ({ t }) => {
  const shake = 12 * kick(t, cue.mine, 0.2);
  const crownFall = ramp(t, cue.mine + 0.1, cue.mine + 0.26);
  const crownSquash = kick(t, cue.mine + 0.26, 0.14);
  const poster: React.CSSProperties = {
    fontFamily: FACE.tall,
    lineHeight: 1,
    color: INK.navy,
    whiteSpace: "nowrap",
    textTransform: "uppercase",
  };

  return (
    <AbsoluteFill style={{ background: INK.gold, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transform: `translate(${shake * Math.sin(t * 100)}px, ${shake * Math.cos(t * 87)}px)`,
        }}
      >
        <div style={{ position: "absolute", left: 130, top: 44, height: 150 }}>
          {"someday".split("").map((ch, i) => {
            const at = cue.someday + i * 0.04;
            return (
              <span
                key={i}
                style={{
                  position: "absolute",
                  left: i * 128,
                  top: 0,
                  fontFamily: FACE.serif,
                  fontStyle: "italic",
                  fontWeight: 400,
                  fontSize: 132,
                  lineHeight: 1,
                  color: INK.navy,
                  opacity: rise(t, at, 0.1),
                  transform: `translateY(${lerp(30, 0, rise(t, at, 0.2)) + 7 * wobble(t, 3.2, i)}px)`,
                }}
              >
                {ch}
              </span>
            );
          })}
          {Array.from({ length: 9 }, (_, i) => (
            <span
              key={i}
              style={{
                position: "absolute",
                left: 930 + i * 84,
                top: 92,
                width: 18 - i,
                height: 18 - i,
                borderRadius: "50%",
                background: INK.navy,
                opacity: 1 - i * 0.09,
                transform: `scale(${pop(t, cue.someday + 0.3 + i * 0.07, 0.12, 3)})`,
              }}
            />
          ))}
        </div>

        <div
          style={{
            position: "absolute",
            left: 124,
            top: 196,
            fontSize: 170,
            ...poster,
          }}
        >
          <span
            style={{
              display: "inline-block",
              transformOrigin: "0% 100%",
              transform: `scale(${pop(t, cue.im, 0.14)})`,
            }}
          >
            I’m&nbsp;
          </span>
          <span
            style={{
              display: "inline-block",
              transformOrigin: "0% 100%",
              transform: `scale(${pop(t, cue.gonna, 0.14)})`,
            }}
          >
            gonna
          </span>
        </div>

        <div
          style={{
            position: "absolute",
            left: 124,
            top: 350,
            fontSize: 220,
            ...poster,
          }}
        >
          <span
            style={{
              display: "inline-block",
              transformOrigin: "0% 100%",
              transform: `scale(${pop(t, cue.make, 0.14)})`,
            }}
          >
            make&nbsp;
          </span>
          <span
            style={{
              display: "inline-block",
              color: INK.red,
              transformOrigin: "0% 100%",
              transform: `scale(${pop(t, cue.her, 0.14)})`,
            }}
          >
            her
          </span>
        </div>

        <div
          style={{
            position: "absolute",
            left: 110,
            top: 640,
            fontFamily: FACE.fat,
            fontSize: 440,
            lineHeight: 1,
            color: INK.red,
            textShadow: `12px 12px 0 ${INK.navy}`,
            transformOrigin: "30% 70%",
            transform: `scale(${slam(t, cue.mine, 2.1, 0.11)})`,
            opacity: t >= cue.mine ? 1 : 0,
          }}
        >
          MINE
        </div>

        {t >= cue.mine + 0.1 && (
          <div
            style={{
              position: "absolute",
              left: 160,
              top: lerp(-320, 566, inCubic(crownFall)),
              transformOrigin: "50% 100%",
              transform: `rotate(-11deg) scale(${1 + 0.2 * crownSquash}, ${1 - 0.26 * crownSquash})`,
            }}
          >
            <Crown width={260} />
          </div>
        )}

        {t >= cue.oh - 0.04 && (
          <div
            style={{
              position: "absolute",
              left: 1250,
              top: 330,
              width: 620,
              height: 620,
              transform: `scale(${pop(t, cue.oh - 0.04, 0.2, 2.4) * (1 + 0.1 * kick(t, cue.yeah, 0.2))}) rotate(${10 + 3 * Math.sin(t * 5)}deg)`,
            }}
          >
            <svg
              width={620}
              height={620}
              viewBox="-310 -310 620 620"
              style={{ position: "absolute", inset: 0, overflow: "visible" }}
            >
              <g transform={`rotate(${t * 30})`}>
                <path
                  d={starburst(18, 314, 250)}
                  fill={INK.red}
                  transform="translate(9 11)"
                />
                <path
                  d={starburst(18, 310, 248)}
                  fill={INK.navy}
                  stroke={INK.paper}
                  strokeWidth={8}
                  strokeLinejoin="round"
                />
              </g>
            </svg>
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: FACE.marker,
                lineHeight: 0.92,
                color: INK.paper,
              }}
            >
              <span style={{ fontSize: 150 }}>oh</span>
              <span
                style={{
                  fontSize: 176,
                  color: INK.gold,
                  transform: `scale(${pop(t, cue.yeah, 0.16, 3)})`,
                }}
              >
                yeah!
              </span>
            </div>
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

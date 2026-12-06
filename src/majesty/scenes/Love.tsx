import React from "react";
import { AbsoluteFill } from "remotion";
import { HEART_PATH } from "../graphics";
import { CUE } from "../lyrics";
import { kick, lerp, pop, rand, rise, slam, wobble } from "../motion";
import { FACE, INK } from "../theme";

const cue = CUE.l5;

/** Scattered copies for "a lot" — positions fixed by seed, so they never move between renders. */
const LOTS = Array.from({ length: 38 }, (_, i) => ({
  x: 40 + rand(i * 3 + 1) * 1700,
  y: 30 + rand(i * 3 + 2) * 960,
  size: 46 + rand(i * 3 + 3) * 120,
  rot: -28 + rand(i * 7 + 5) * 56,
  color: [INK.navy, INK.red, INK.rose][i % 3],
  heart: i % 4 === 3,
}));

const shy = (t: number, at: number, seed: number): React.CSSProperties => ({
  display: "inline-block",
  opacity: rise(t, at, 0.07),
  transform: `translate(${2.5 * wobble(t, 31, seed)}px, ${lerp(16, 0, rise(t, at, 0.12)) + 2.5 * wobble(t, 37, seed + 4)}px)`,
});

/**
 * The confession. The lead-in is set small and trembling; "love" lands as a
 * heart built from nothing but the word; and "a lot" does what it says,
 * multiplying until it covers the sheet.
 */
export const Love: React.FC<{ t: number }> = ({ t }) => {
  const beat =
    1 +
    0.07 * kick(t, cue.love + 0.12, 0.2) +
    0.06 * kick(t, cue.her2, 0.18) +
    0.05 * kick(t, cue.a, 0.16) +
    0.08 * kick(t, cue.lot, 0.2);
  const heartScale = slam(t, cue.love, 2.2, 0.11) * beat;
  const small: React.CSSProperties = {
    fontFamily: FACE.serif,
    fontStyle: "italic",
    fontWeight: 400,
    fontSize: 112,
    lineHeight: 1,
    color: INK.navy,
  };

  return (
    <AbsoluteFill style={{ background: INK.paper, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 130, top: 130, ...small }}>
        <span style={shy(t, cue.i, 1)}>I&nbsp;</span>
        <span style={shy(t, cue.wanna, 2)}>wanna</span>
      </div>
      <div
        style={{
          position: "absolute",
          left: 124,
          top: 270,
          fontFamily: FACE.serif,
          fontStyle: "italic",
          fontWeight: 900,
          fontSize: 200,
          lineHeight: 1,
          color: INK.navy,
        }}
      >
        <span style={shy(t, cue.tell, 3)}>tell&nbsp;</span>
        <span style={shy(t, cue.her, 4)}>her</span>
      </div>
      <div style={{ position: "absolute", left: 130, top: 510, ...small }}>
        <span style={shy(t, cue.that, 5)}>that&nbsp;</span>
        <span style={shy(t, cue.i2, 6)}>I</span>
      </div>

      {t >= cue.love && (
        <svg
          width={860}
          height={800}
          viewBox="0 0 100 93"
          style={{
            position: "absolute",
            left: 960,
            top: 120,
            overflow: "visible",
            transformOrigin: "50% 55%",
            transform: `scale(${heartScale}) rotate(${-5 + 2 * kick(t, cue.love, 0.3)}deg)`,
          }}
        >
          <defs>
            <clipPath id="love-heart">
              <path d={HEART_PATH} />
            </clipPath>
          </defs>
          <g clipPath="url(#love-heart)">
            {Array.from({ length: 15 }, (_, row) => {
              const y = 6.2 + row * 6.1;
              const dir = row % 2 === 0 ? 1 : -1;
              const slide = ((t * 5 * dir + row * 3.7) % 14.2) - 14.2;
              // The two rows behind the headline are left open for it.
              if (row >= 4 && row <= 8) return null;
              return (
                <text
                  key={row}
                  x={slide - 14}
                  y={y}
                  fontFamily={FACE.swash}
                  fontSize={6.6}
                  fill={row % 3 === 0 ? INK.rose : INK.red}
                >
                  {"love ".repeat(14)}
                </text>
              );
            })}
            <text
              x={50}
              y={46}
              textAnchor="middle"
              fontFamily={FACE.swash}
              fontSize={36}
              fill={INK.red}
            >
              love
            </text>
            <text
              x={50}
              y={59.5}
              textAnchor="middle"
              fontFamily={FACE.serif}
              fontStyle="italic"
              fontWeight={900}
              fontSize={15}
              fill={INK.navy}
              opacity={t >= cue.her2 ? 1 : 0}
              transform={`translate(50 55) scale(${pop(t, cue.her2, 0.14, 2.5)}) translate(-50 -55)`}
            >
              her
            </text>
          </g>
        </svg>
      )}

      <div
        style={{
          position: "absolute",
          left: 124,
          top: 700,
          fontFamily: FACE.slab,
          fontSize: 230,
          lineHeight: 1,
          color: INK.red,
          textShadow: `9px 9px 0 ${INK.navy}`,
          whiteSpace: "nowrap",
        }}
      >
        <span
          style={{
            display: "inline-block",
            transform: `scale(${pop(t, cue.a, 0.14, 2.4)})`,
          }}
        >
          a&nbsp;
        </span>
        <span
          style={{
            display: "inline-block",
            transformOrigin: "20% 80%",
            transform: `scale(${slam(t, cue.lot, 1.9, 0.1)})`,
          }}
        >
          lot
        </span>
      </div>

      {LOTS.map((c, i) => {
        const at = cue.lot + 0.07 + i * 0.013;
        const s = pop(t, at, 0.16, 2.6);
        if (s <= 0) return null;
        return c.heart ? (
          <svg
            key={i}
            width={c.size * 1.3}
            height={c.size * 1.2}
            viewBox="0 0 100 93"
            style={{
              position: "absolute",
              left: c.x,
              top: c.y,
              transform: `scale(${s}) rotate(${c.rot}deg)`,
            }}
          >
            <path
              d={HEART_PATH}
              fill={c.color === INK.navy ? INK.pink : c.color}
            />
          </svg>
        ) : (
          <div
            key={i}
            style={{
              position: "absolute",
              left: c.x,
              top: c.y,
              fontFamily: FACE.slab,
              fontSize: c.size,
              lineHeight: 1,
              color: c.color,
              whiteSpace: "nowrap",
              transform: `scale(${s}) rotate(${c.rot}deg)`,
            }}
          >
            a lot
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

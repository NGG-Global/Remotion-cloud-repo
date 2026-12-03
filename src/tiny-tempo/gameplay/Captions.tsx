import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame } from "remotion";
import { DISPLAY, TT } from "../theme";
import { CAPTION_BAND, PORTRAIT } from "./layout";
import type { Word } from "./narration";

export type CaptionGroup = {
  readonly words: readonly Word[];
  readonly start: number;
  readonly end: number;
};

/**
 * Splits the narration into on-screen phrases. `sizes` is the word count of
 * each phrase, written by hand so a line breaks where the voice breathes, not
 * where a character budget runs out. A phrase stays up until the next one
 * starts, unless the voice pauses for longer than `holdGap`.
 */
export const groupWords = (
  words: readonly Word[],
  sizes: readonly number[],
  holdGap = 1.1,
): CaptionGroup[] => {
  const total = sizes.reduce((a, b) => a + b, 0);
  if (total !== words.length) {
    throw new Error(
      `Caption sizes cover ${total} words, narration has ${words.length}`,
    );
  }
  const groups: CaptionGroup[] = [];
  let index = 0;
  for (const size of sizes) {
    const slice = words.slice(index, index + size);
    index += size;
    const first = slice[0];
    const last = slice[slice.length - 1];
    if (!first || !last) continue;
    groups.push({ words: slice, start: first[1] - 0.06, end: last[2] });
  }
  return groups.map((group, i) => {
    const next = groups[i + 1];
    const until =
      next && next.start - group.end < holdGap ? next.start : group.end + 0.45;
    return { ...group, end: until };
  });
};

const clean = (text: string): string => text.replace(/[,.]+$/u, "");

type CaptionsProps = {
  readonly groups: readonly CaptionGroup[];
  /** Lower-cased words, punctuation stripped, drawn in brass. */
  readonly emphasis: ReadonlySet<string>;
  readonly hideAfter?: number;
};

/**
 * Phrase-at-a-time captions in the game's sticker type: Fredoka, cream on a
 * hard ink outline. Words appear as they are spoken; the word being spoken
 * sits a touch larger. Most of these placements play muted, so the captions
 * carry the script on their own.
 */
export const Captions: React.FC<CaptionsProps> = ({
  groups,
  emphasis,
  hideAfter = Infinity,
}) => {
  const frame = useCurrentFrame();
  const t = frame / PORTRAIT.fps;
  if (t >= hideAfter) return null;
  const group = groups.find((g) => t >= g.start && t < g.end);
  if (!group) return null;

  const groupAge = t - group.start;
  const groupIn = spring({
    frame: Math.round(groupAge * PORTRAIT.fps),
    fps: PORTRAIT.fps,
    config: { damping: 13, stiffness: 210, mass: 0.6 },
  });
  const outFade = interpolate(t, [group.end - 0.08, group.end], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const letters = group.words.reduce((n, w) => n + clean(w[0]).length + 1, 0);
  const size = letters > 30 ? 70 : letters > 22 ? 78 : 88;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: 40,
          right: 40,
          top: CAPTION_BAND.top,
          height: CAPTION_BAND.height,
          display: "flex",
          flexWrap: "wrap",
          alignContent: "center",
          justifyContent: "center",
          columnGap: size * 0.26,
          rowGap: size * 0.02,
          opacity: outFade,
          transform: `translateY(${(1 - groupIn) * 26}px) scale(${0.92 + groupIn * 0.08})`,
        }}
      >
        {group.words.map(([text, start, end], i) => {
          const word = clean(text);
          const key = word.toLowerCase().replace(/[^a-z']/gu, "");
          const lit = emphasis.has(key);
          const age = t - start;
          const shown = age >= -0.02;
          const pop = spring({
            frame: Math.round(age * PORTRAIT.fps),
            fps: PORTRAIT.fps,
            config: { damping: 10, stiffness: 260, mass: 0.5 },
          });
          const speaking = t >= start - 0.02 && t <= end + 0.06;
          const stroke = Math.max(8, size * 0.13);
          return (
            <span
              key={`${i}-${start}`}
              style={{
                display: "inline-block",
                fontFamily: DISPLAY,
                fontWeight: 700,
                fontSize: size,
                lineHeight: 1.02,
                letterSpacing: "-0.02em",
                color: lit ? TT.brassLit : TT.cream,
                WebkitTextStroke: `${stroke}px ${TT.inkDeep}`,
                paintOrder: "stroke fill",
                textShadow: `0 ${size * 0.08}px 0 ${TT.inkDeep}`,
                opacity: shown ? 1 : 0,
                transform: shown
                  ? `translateY(${(1 - pop) * size * 0.35}px) scale(${(0.7 + pop * 0.3) * (speaking ? 1.06 : 1)})`
                  : "none",
                transformOrigin: "50% 80%",
              }}
            >
              {word}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

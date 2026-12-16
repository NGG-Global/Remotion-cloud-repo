import { createTikTokStyleCaptions } from "@remotion/captions";
import React, { useMemo } from "react";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily as defaultFont } from "../fonts";
import { useWords } from "./words";

type WordCaptionsProps = {
  /** Words file under `public/`, as written by `npm run words`. */
  readonly src: string;
  /**
   * Seconds into the audio that frame 0 of this sequence corresponds to. Use
   * it when the sequence starts partway through the narration but the audio
   * file (and so the words file) starts at zero.
   */
  readonly offsetSeconds?: number;
  /** Words closer together than this share a caption page. */
  readonly pageMs?: number;
  readonly fontFamily?: string;
  readonly fontSize?: number;
  readonly color?: string;
  /** Colour of the word being spoken. */
  readonly activeColor?: string;
  /** Opacity of words not yet spoken. */
  readonly upcomingOpacity?: number;
  /** Distance of the caption block from the bottom edge, in pixels. */
  readonly bottom?: number;
  readonly maxWidth?: number;
};

const HEBREW = /[֐-׿]/;

/**
 * Word-synced captions from a WhisperX words file.
 *
 * Pages are built by @remotion/captions' `createTikTokStyleCaptions`: words
 * are grouped until `pageMs` has passed, a sentence end closes a page, and a
 * pause in the voice starts a new one. Within a page each word lights as it
 * is spoken, measured from the audio rather than estimated from its length.
 *
 * Hebrew pages lay out right to left at the container, as the rest of the
 * project does: the words stay in logical order and the flex row puts the
 * first one on the right.
 */
export const WordCaptions: React.FC<WordCaptionsProps> = ({
  src,
  offsetSeconds = 0,
  pageMs = 1400,
  fontFamily = defaultFont,
  fontSize = 56,
  color = "#f7f3ec",
  activeColor = "#e8a188",
  upcomingOpacity = 0.4,
  bottom = 110,
  maxWidth = 1500,
}) => {
  const file = useWords(src);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pages = useMemo(
    () =>
      file
        ? createTikTokStyleCaptions({
            captions: file.captions,
            combineTokensWithinMilliseconds: pageMs,
            breakOnSilenceAfterMilliseconds: 500,
          }).pages
        : [],
    [file, pageMs],
  );

  const nowMs = (frame / fps + offsetSeconds) * 1000;
  const page = pages.find(
    (p) =>
      nowMs >= p.startMs && nowMs < p.startMs + Math.min(p.durationMs, 6000),
  );
  if (!page) {
    return null;
  }

  const lastToken = page.tokens[page.tokens.length - 1];
  const end = Math.min(page.startMs + page.durationMs, lastToken.toMs + 700);
  const opacity = interpolate(
    nowMs,
    [page.startMs - 1, page.startMs + 90, end - 120, end],
    [0, 1, 1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );
  const rtl = HEBREW.test(page.text);

  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-end",
        alignItems: "center",
        paddingBottom: bottom,
      }}
    >
      <div
        style={{
          direction: rtl ? "rtl" : "ltr",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          columnGap: "0.28em",
          maxWidth,
          opacity,
          fontFamily,
          fontSize,
          fontWeight: 600,
          lineHeight: 1.25,
          textAlign: "center",
          textShadow: "0 2px 18px rgba(0,0,0,0.65)",
        }}
      >
        {page.tokens.map((token) => {
          const spoken = nowMs >= token.fromMs;
          const active = spoken && nowMs < token.toMs;
          return (
            <span
              key={token.fromMs}
              style={{
                color: active ? activeColor : color,
                opacity: spoken ? 1 : upcomingOpacity,
              }}
            >
              {token.text.trim()}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

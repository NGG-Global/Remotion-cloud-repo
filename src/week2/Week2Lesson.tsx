import { Audio } from "@remotion/media";
import React from "react";
import {
  AbsoluteFill,
  interpolate,
  Sequence,
  staticFile,
  useVideoConfig,
} from "remotion";
import "../fonts";
import { CHAPTER_COMPONENTS } from "./chapters";
import "./fonts";
import { HE } from "./fonts";
import { ChapterTitle, Chrome, PartCard, Stage } from "./kit/Parts";
import { W2 } from "./theme";
import { fade, pop, TimeOrigin, useT } from "./time";
import {
  Chapter,
  CHAPTERS,
  LESSON_END,
  NARRATION_END,
  PARTS,
} from "./timeline";

const FPS = 30;
const frames = (s: number) => Math.round(s * FPS);

export const WEEK2_DURATION = frames(LESSON_END);

const PART_CARDS: Record<number, { label: string; title: string }> = {
  5: { label: "חלק ב׳", title: "R" },
  12: { label: "חלק ג׳", title: "Python" },
};

const ChapterFrame: React.FC<{
  chapter: Chapter;
  Body: React.FC;
}> = ({ chapter, Body }) => {
  const t = useT();
  const part = PARTS[chapter.part];
  const card = PART_CARDS[chapter.n];
  return (
    <Stage glow={part.color}>
      <Body />
      <Chrome
        number={chapter.n}
        title={chapter.title}
        part={part.label}
        partColor={part.color}
        progress={Math.min(1, t / NARRATION_END)}
        ticks={CHAPTERS.slice(1).map((c) => c.start / NARRATION_END)}
      />
      <ChapterTitle
        number={chapter.n}
        title={chapter.title}
        from={chapter.card}
        to={chapter.content - 0.25}
        color={part.color}
        part={part.label}
      />
      {card ? (
        <PartCard
          label={card.label}
          title={card.title}
          from={chapter.start}
          to={chapter.card}
          color={part.color}
        />
      ) : null}
    </Stage>
  );
};

const Closing: React.FC = () => {
  const t = useT();
  const k = fade(t, NARRATION_END + 0.2, 0.7);
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(900px 600px at 50% 45%, ${W2.teal}33, transparent 70%), ${W2.bgDeep}`,
        alignItems: "center",
        justifyContent: "center",
        fontFamily: HE,
        color: W2.text,
        direction: "rtl",
        opacity: 1 - fade(t, LESSON_END - 0.6, 0.6),
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 26,
          opacity: k,
          transform: `scale(${0.9 + 0.1 * pop(t, NARRATION_END + 0.2, 0.7)})`,
        }}
      >
        <span style={{ fontSize: 100, fontWeight: 800 }}>עכשיו תורכם</span>
        <span style={{ fontSize: 44, color: W2.muted }}>
          פתחו מחברת ב-Colab ונסו בעצמכם
        </span>
        <span style={{ fontSize: 30, color: W2.teal, marginTop: 20 }}>
          יסודות התכנות בפסיכולוגיה · שבוע 2
        </span>
      </div>
    </AbsoluteFill>
  );
};

/**
 * "Programming foundations in psychology, week 2": Colab, readable code,
 * variables, then the same ground in R and in Python.
 */
export const Week2Lesson: React.FC = () => {
  const { fps } = useVideoConfig();
  const audioFrames = frames(NARRATION_END);
  return (
    <AbsoluteFill style={{ background: W2.bgDeep }}>
      <Sequence durationInFrames={audioFrames} layout="none">
        <Audio
          src={staticFile("audio/week2-narration.mp3")}
          volume={(f) =>
            interpolate(f, [audioFrames - 6, audioFrames], [1, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          }
        />
      </Sequence>
      {CHAPTERS.map((chapter, i) => {
        const from = frames(chapter.start);
        const next = CHAPTERS[i + 1]?.start ?? NARRATION_END;
        return (
          <Sequence
            key={chapter.n}
            from={from}
            durationInFrames={frames(next) - from}
            name={`${chapter.n}. ${chapter.title}`}
          >
            <TimeOrigin start={from / fps}>
              <ChapterFrame chapter={chapter} Body={CHAPTER_COMPONENTS[i]} />
            </TimeOrigin>
          </Sequence>
        );
      })}
      <Sequence from={audioFrames} name="Closing">
        <TimeOrigin start={audioFrames / fps}>
          <Closing />
        </TimeOrigin>
      </Sequence>
    </AbsoluteFill>
  );
};

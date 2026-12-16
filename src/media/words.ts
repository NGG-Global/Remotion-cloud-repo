import type { Caption } from "@remotion/captions";
import { useStaticJson } from "./useStaticJson";

/**
 * The file `npm run words` writes next to a narration track
 * (tools/ml/words.py). Times in `segments` and `pauses` are seconds into the
 * audio; `captions` is the same words in @remotion/captions form.
 */
export type WordsFile = {
  readonly version: 1;
  readonly source: string;
  readonly durationSeconds: number;
  readonly language: string;
  readonly model: string;
  readonly alignModel: string | null;
  /** `script` when the text came from --script, `transcription` otherwise. */
  readonly text: "script" | "transcription";
  readonly captions: Caption[];
  readonly segments: readonly WordSegment[];
  readonly pauses: readonly Pause[];
  readonly warnings: readonly string[];
};

export type WordSegment = {
  readonly start: number;
  readonly end: number;
  readonly text: string;
  readonly words: readonly Word[];
};

export type Word = {
  readonly word: string;
  readonly start: number;
  readonly end: number;
  /** Alignment confidence, 0-1. Null when the timing was interpolated. */
  readonly score: number | null;
  readonly interpolated?: true;
};

/** A gap in the voice: from the end of one word to the start of the next. */
export type Pause = {
  readonly from: number;
  readonly to: number;
  readonly duration: number;
  readonly after: string;
  readonly before: string;
};

/** Loads a words file from `public/`, e.g. `useWords("audio/jack-narration.words.json")`. */
export const useWords = (path: string) => useStaticJson<WordsFile>(path);

/**
 * Moves a cut to the middle of the nearest pause, so it does not land on a
 * word. Returns the time unchanged when no pause lies within `maxShift`
 * seconds, which is worth knowing: a cut that cannot be snapped sits on
 * continuous speech.
 */
export const snapToPause = (
  file: WordsFile,
  seconds: number,
  maxShift = 0.6,
): number => {
  let best = seconds;
  let bestDist = maxShift;
  for (const p of file.pauses) {
    const mid = (p.from + p.to) / 2;
    const dist = Math.abs(mid - seconds);
    if (dist <= bestDist) {
      best = mid;
      bestDist = dist;
    }
  }
  return best;
};

/** The word being spoken at a moment, or null between words. */
export const wordAt = (file: WordsFile, seconds: number): Word | null => {
  for (const seg of file.segments) {
    if (seconds < seg.start || seconds > seg.end) {
      continue;
    }
    for (const w of seg.words) {
      if (seconds >= w.start && seconds < w.end) {
        return w;
      }
    }
  }
  return null;
};

/** First occurrence of a word (compared without punctuation) at or after `after` seconds. */
export const findWord = (
  file: WordsFile,
  word: string,
  after = 0,
): Word | null => {
  const norm = (s: string) => s.replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();
  const target = norm(word);
  for (const seg of file.segments) {
    for (const w of seg.words) {
      if (w.start >= after && norm(w.word) === target) {
        return w;
      }
    }
  }
  return null;
};

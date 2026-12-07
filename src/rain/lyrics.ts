/**
 * The lyric, word by word, with the time each word is sung.
 *
 * `data/lines.json` is written by `tools/align-lyrics.py`. The text is the
 * lyric sheet exactly as supplied; only the times are computed.
 */
import lines from "./data/lines.json";

export type Sung = {
  /** As written on the lyric sheet. */
  text: string;
  /** Lower case, letters and apostrophes only: for matching and lookups. */
  key: string;
  t: number;
  end: number;
};

export const keyOf = (word: string) =>
  word
    .toLowerCase()
    .replace(/’/g, "'")
    .replace(/[^a-z']/g, "");

export const WORDS: Sung[] = lines.flatMap((line) =>
  line.words.map((w) => ({ text: w.w, key: keyOf(w.w), t: w.t, end: w.end })),
);

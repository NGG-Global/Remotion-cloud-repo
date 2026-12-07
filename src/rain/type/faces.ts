/**
 * The display faces of the lyric film and their measurements.
 *
 * The fonts are self-hosted in `public/fonts/display`, like every other face in
 * this repository (see `src/fonts.ts` for why). `data/fonts.json` holds their
 * advance widths, written by `tools/font-metrics.py`, so a layout is arithmetic
 * and never waits for the browser to measure text.
 */
import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";
import metrics from "../data/fonts.json";

const FILES = {
  bagel: "bagel-fat-one",
  anton: "anton",
  capra: "caprasimo",
  shrik: "shrikhand",
  bowlby: "bowlby-one",
} as const;

export type FaceId = keyof typeof FILES;

export type Face = {
  family: string;
  /** Height of a capital, in em. */
  cap: number;
  /** Height of a lowercase x, in em. */
  x: number;
  ascent: number;
  descent: number;
  advance: Record<string, number>;
};

export const FACES = Object.fromEntries(
  (Object.keys(FILES) as FaceId[]).map((id) => [
    id,
    metrics[FILES[id]] as Face,
  ]),
) as Record<FaceId, Face>;

for (const id of Object.keys(FILES) as FaceId[]) {
  void loadFont({
    family: FACES[id].family,
    url: staticFile(`fonts/display/${FILES[id]}.woff2`),
    format: "woff2",
  });
}

/** Advance of one character in em. Unknown characters count as an "n". */
export const advance = (face: FaceId, ch: string): number =>
  FACES[face].advance[ch] ?? FACES[face].advance.n;

/** Width of a run of text in em, with `tracking` em added after each glyph. */
export const measure = (face: FaceId, text: string, tracking = 0): number => {
  let w = 0;
  for (const ch of text) w += advance(face, ch) + tracking;
  return w - tracking;
};

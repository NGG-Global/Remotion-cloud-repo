import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

/**
 * Look of the R course episode.
 *
 * The lesson is about code, so the stage is an editor at night: ink blue, with
 * one colour per kind of thing the viewer has to tell apart. The same colours
 * are used for syntax in the console and for the matching part of each
 * diagram, so an argument and the thing it controls are visibly the same
 * object.
 */
export const R = {
  bg: "#0d111c",
  bgDeep: "#070a12",
  panel: "#141a2a",
  panelHi: "#1b2338",
  line: "rgba(255,255,255,0.09)",
  lineHi: "rgba(255,255,255,0.18)",

  text: "#eef1f8",
  muted: "#97a3bf",
  faint: "#5a6684",

  /** Function names, and the lesson's main accent. */
  blue: "#6ea8ff",
  /** Argument names, and whatever is being pointed at. */
  amber: "#ffc66d",
  /** Numbers and results. */
  mint: "#62dfae",
  /** Errors and limits. */
  rose: "#ff7d88",
  /** Text values. */
  violet: "#b9a2ff",
} as const;

/** Hebrew and Latin display face, shared with the rest of the project. */
export const HE = "Rubik";
/** Code. Self-hosted for the same reason every other face here is. */
export const MONO = "JetBrains Mono";

/** JetBrains Mono's advance width, as a fraction of the font size. */
export const MONO_ADVANCE = 0.6;

void loadFont({
  family: MONO,
  url: staticFile("fonts/JetBrainsMono-latin-variable.woff2"),
  weight: "100 800",
  format: "woff2",
});

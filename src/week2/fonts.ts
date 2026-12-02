import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";
import { fontFamily } from "../fonts";

/** Hebrew and Latin text face (Rubik, registered in src/fonts.ts). */
export const HE = fontFamily;

/** Code face. Self-hosted for the same reason as the other fonts. */
export const MONO = "JetBrains Mono";

void loadFont({
  family: MONO,
  url: staticFile("fonts/JetBrainsMono-latin-variable.woff2"),
  weight: "100 800",
  format: "woff2",
});

import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";
import { BODY, DISPLAY } from "./theme";

/**
 * Fredoka and Nunito are the game's own faces, bundled under the OFL beside
 * the files. Loaded from `public/` so a render never fetches a font host.
 *
 * Exported and referenced, not just imported for its side effect:
 * package.json declares only CSS as having side effects, so the bundler drops
 * a bare `import "./fonts"` and the text falls back to a system serif.
 */
export const tinyTempoFonts = Promise.all([
  loadFont({
    family: DISPLAY,
    url: staticFile("fonts/fredoka/Fredoka.ttf"),
    weight: "300 700",
    format: "truetype",
  }),
  loadFont({
    family: BODY,
    url: staticFile("fonts/nunito/Nunito.ttf"),
    weight: "200 1000",
    format: "truetype",
  }),
]);

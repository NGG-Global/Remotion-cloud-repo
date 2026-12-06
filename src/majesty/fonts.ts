import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";
import { FACE } from "./theme";

/**
 * Display faces for the film, self-hosted so a render never reaches for a font
 * host. Each licence sits next to its file in `public/majesty/fonts`.
 *
 * Registration is wrapped in a function the composition calls, rather than
 * left as a module side effect: package.json marks only CSS as side-effectful,
 * so the bundler drops a bare `import "./fonts"` and the film would render in
 * fallback faces without any error.
 */
const face = (
  family: string,
  file: string,
  weight = "400",
  style: "normal" | "italic" = "normal",
) =>
  void loadFont({
    family,
    url: staticFile(`majesty/fonts/${file}.woff2`),
    weight,
    style,
    format: "woff2",
  });

let registered = false;

export const registerMajestyFonts = (): void => {
  if (registered) return;
  registered = true;

  face(FACE.fat, "abril-fatface-latin-400-normal");
  face(FACE.slab, "alfa-slab-one-latin-400-normal");
  face(FACE.tall, "anton-latin-400-normal");
  face(FACE.shade, "bungee-shade-latin-400-normal");
  face(FACE.neon, "monoton-latin-400-normal");
  face(FACE.marker, "permanent-marker-latin-400-normal");
  face(FACE.script, "pinyon-script-latin-400-normal");
  face(FACE.wood, "rye-latin-400-normal");
  face(FACE.swash, "shrikhand-latin-400-normal");
  face(FACE.gothic, "unifrakturcook-latin-700-normal", "700");
  face(FACE.serif, "playfair-display-latin-400-italic", "400", "italic");
  face(FACE.serif, "playfair-display-latin-900-normal", "900");
  face(FACE.serif, "playfair-display-latin-900-italic", "900", "italic");

  void loadFont({
    family: FACE.round,
    url: staticFile("fonts/fredoka/Fredoka.ttf"),
    weight: "300 700",
    format: "truetype",
  });
};

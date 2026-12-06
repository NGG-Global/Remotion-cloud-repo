import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";
import { registerMajestyFonts } from "../majesty/fonts";
import { DECO } from "./theme";

let registered = false;

/**
 * This film shares the display faces bundled for `majesty` and adds one deco
 * face of its own. Called from the composition, not left as an import side
 * effect — see the note in `majesty/fonts.ts`.
 */
export const registerLazingFonts = (): void => {
  registerMajestyFonts();
  if (registered) return;
  registered = true;
  void loadFont({
    family: DECO,
    url: staticFile("lazing/fonts/limelight-latin-400-normal.woff2"),
    weight: "400",
    format: "woff2",
  });
};

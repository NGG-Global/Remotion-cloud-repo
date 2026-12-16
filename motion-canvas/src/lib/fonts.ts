import interUrl from "../../../public/fonts/Inter-latin-variable.woff2?url";
import rubikHebrewUrl from "../../../public/fonts/Rubik-hebrew-variable.woff2?url";
import rubikLatinUrl from "../../../public/fonts/Rubik-latin-variable.woff2?url";

/**
 * The same self-hosted faces the Remotion compositions use, from the repo's
 * public/fonts. Loaded before the project is handed to the editor, so no text
 * is measured against a fallback face: a render on a machine without these
 * fonts installed comes out identical to one with them.
 */
const FACES: [family: string, url: string, descriptors: FontFaceDescriptors][] =
  [
    ["Inter", interUrl, { weight: "100 900" }],
    [
      "Rubik",
      rubikHebrewUrl,
      {
        weight: "300 900",
        unicodeRange:
          "U+0307-0308, U+0590-05FF, U+200C-2010, U+20AA, U+25CC, U+FB1D-FB4F",
      },
    ],
    [
      "Rubik",
      rubikLatinUrl,
      {
        weight: "300 900",
        unicodeRange: "U+0000-00FF, U+0131, U+0152-0153, U+2000-206F",
      },
    ],
  ];

export const loadFonts = async () => {
  await Promise.all(
    FACES.map(async ([family, url, descriptors]) => {
      const face = new FontFace(family, `url(${url})`, descriptors);
      document.fonts.add(await face.load());
    }),
  );
};

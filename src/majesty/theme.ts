/**
 * Design tokens for the "Her Majesty" kinetic-typography film.
 *
 * The look is printed royal ephemera — coronation souvenirs, stamps, coins,
 * music-hall posters: flat inks on paper, heavy display faces, a little
 * misregistration. Five inks only, so every scene reads as the same print job.
 */
export const INK = {
  paper: "#f2e6cd",
  navy: "#1a2142",
  red: "#d42a2f",
  gold: "#e9aa2b",
  pink: "#f3a2ad",
  wine: "#5c0f2b",
  rose: "#e2526f",
  black: "#0b0a0c",
} as const;

/** One face per voice. All bundled under `public/majesty/fonts`. */
export const FACE = {
  /** Fat didone — the regal headline voice. */
  fat: "Abril Fatface",
  /** Heavy slab — coin legends and posters. */
  slab: "Alfa Slab One",
  /** Condensed poster sans. */
  tall: "Anton",
  shade: "Bungee Shade",
  neon: "Monoton",
  marker: "Permanent Marker",
  /** Formal copperplate script. */
  script: "Pinyon Script",
  serif: "Playfair Display",
  wood: "Rye",
  swash: "Shrikhand",
  gothic: "UnifrakturCook",
  /** Round and soft — carries "bellyful". */
  round: "Fredoka",
} as const;

export const MAJESTY_FPS = 30;

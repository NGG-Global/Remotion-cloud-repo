/**
 * Design tokens for "Lazing on a Sunday Afternoon".
 *
 * A music-hall week planner: each day of the song gets its own sheet in its
 * own colour, tied together by the tear-off calendar tile in the corner.
 */
export const HUE = {
  cream: "#f7edd3",
  ink: "#221c35",
  sun: "#f7b733",
  tomato: "#e5533c",
  teal: "#19837f",
  sky: "#a6d8d4",
  grass: "#4f9a5b",
  pink: "#f4a9b8",
  night: "#1d2452",
  steel: "#5f6f92",
  plum: "#532a66",
  honey: "#eb9a17",
  gold: "#c9972c",
  fog: "#ddd6c6",
  black: "#0b0a0c",
} as const;

/** Art-deco marquee face, added for this film. */
export const DECO = "Limelight";
/** The project's UI face, used once — as the most ordinary type available. */
export const PLAIN = "Inter";

export const LAZING_FPS = 30;

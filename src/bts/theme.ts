import "../fonts";
import "../doc/fonts";

/** Palette. One colour per meaning, held across the whole film. */
export const C = {
  /** The workshop: the dark stage the tools sit on. */
  stage: "#0b0c0e",
  stageLift: "#15171b",
  panel: "#1b1e23",
  hair: "rgba(255,255,255,0.10)",

  ink: "#ebe7df",
  muted: "#9a9ca3",
  dim: "#5b5e66",

  /** The Foundation: alerts, classification, the record light. */
  red: "#b8281f",
  redGlow: "#ff4a3a",

  /** The actor's own performance: raw voice, wherever it appears. */
  voice: "#5d7cff",
  /** A reference voice and what it gives the performance. */
  amber: "#eaa23a",
  /** A second reference voice. */
  teal: "#34c3ae",
  /** Sound design: environments, devices. */
  sound: "#9fd0ff",

  /** Premiere clip colours. */
  clipVideo: "#9b86e6",
  clipAudio: "#3e9d68",
  clipGraphic: "#d0709a",
  clipMusic: "#2f8a8a",

  /** Blueprint of the site. */
  plan: "#a9bccf",
  planBg: "#0c1117",

  paper: "#f4f1ea",
  paperInk: "#1b1a18",
} as const;

export const SANS = "Rubik";
export const SERIF = "Frank Ruhl Libre";
export const UI = "Inter";

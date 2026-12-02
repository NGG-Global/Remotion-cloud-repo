/**
 * Design tokens for the "programming foundations, week 2" lesson.
 *
 * The stage is dark so the light Colab notebook reads as the subject. Each
 * language keeps one colour for the whole lesson, so a glance at the frame
 * says which notebook is on screen.
 */
export const W2 = {
  bg: "#0e1322",
  bgDeep: "#090d18",
  surface: "#182036",
  raised: "#232d4a",
  line: "rgba(255,255,255,0.12)",

  text: "#f3f6fc",
  muted: "#9ba8c6",
  ink: "#1c2333",

  /** Colab's orange. The lesson's main accent. */
  accent: "#f9ab00",
  accentSoft: "#ffd27a",
  r: "#5aa2ff",
  py: "#ffd43b",
  pyBlue: "#4b8bbe",

  good: "#4ade80",
  bad: "#f87171",
  violet: "#b79cff",
  teal: "#3dd6c4",
  pink: "#ff8fb3",
} as const;

/** Notebook (light) palette, close to Colab's light theme. */
export const NB = {
  window: "#ffffff",
  chrome: "#f8f9fb",
  border: "#dfe3ea",
  cell: "#f5f6f8",
  cellActive: "#eef3fe",
  text: "#202124",
  muted: "#6b7280",
  blue: "#1a73e8",
  comment: "#1f8a3b",
  string: "#b3261e",
  number: "#0b7d5c",
  keyword: "#9c27b0",
  fn: "#7a5a12",
  bang: "#c2410c",
  outText: "#202124",
  errorBg: "#fdecea",
  errorText: "#b3261e",
} as const;

export const SIZE = {
  h1: 64,
  h2: 50,
  body: 40,
  small: 32,
  tiny: 26,
  code: 38,
} as const;

/** Height reserved by the top bar and the progress strip. */
export const TOP_BAR = 84;
export const BOTTOM_BAR = 30;

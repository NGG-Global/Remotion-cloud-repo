/**
 * Colour sets. One per shot: a flat ground, one ink for every outline and
 * shadow, and a few fills that all read against the ground.
 */
export type Palette = {
  /** Background. */
  ground: string;
  /** Background pattern: a step away from the ground. */
  tone: string;
  /** Outlines and shadows. */
  ink: string;
  /**
   * Fills, always in the same order: a light neutral, a warm accent, the
   * colour of water on this ground, and a hot accent.
   */
  fills: string[];
};

const CREAM = "#FFF4DC";
const YELLOW = "#FFD23F";
const SKY = "#62D2FF";
const PINK = "#FF6B9A";
const CORAL = "#FF6252";
const BLUE = "#2D5BFF";
const MINT = "#7CF0D6";

export const PALETTES = {
  night: {
    ground: "#1E2A78",
    tone: "#27369A",
    ink: "#0B1030",
    fills: [CREAM, YELLOW, SKY, PINK],
  },
  cream: {
    ground: "#FFF1D0",
    tone: "#F8DFA8",
    ink: "#1B1F4B",
    fills: [CORAL, "#FFB800", BLUE, "#19B5A5"],
  },
  coral: {
    ground: "#FF6B5B",
    tone: "#FF8573",
    ink: "#2A1240",
    fills: [CREAM, "#FFE14D", SKY, "#8B5CF6"],
  },
  mustard: {
    ground: "#FFC93C",
    tone: "#FFDB70",
    ink: "#22184A",
    fills: ["#FFF8E7", "#FF4F79", BLUE, MINT],
  },
  teal: {
    ground: "#0FA3A3",
    tone: "#1BB8B4",
    ink: "#06283D",
    fills: [CREAM, YELLOW, "#B8F1FF", "#FF7A59"],
  },
  plum: {
    ground: "#5B2A86",
    tone: "#6E3A9E",
    ink: "#1A0B2E",
    fills: [CREAM, YELLOW, SKY, "#FF8FB1"],
  },
  sky: {
    ground: "#58C4F6",
    tone: "#7DD3FA",
    ink: "#10244F",
    fills: ["#FFFFFF", "#FFE14D", BLUE, "#FF5D8F"],
  },
  storm: {
    ground: "#141B52",
    tone: "#1D2770",
    ink: "#070A22",
    fills: [CREAM, YELLOW, SKY, PINK],
  },
  pink: {
    ground: "#FF7EA8",
    tone: "#FF98BA",
    ink: "#3A0F3F",
    fills: [CREAM, "#FFE14D", SKY, "#7B2CBF"],
  },
} satisfies Record<string, Palette>;

export type PaletteId = keyof typeof PALETTES;

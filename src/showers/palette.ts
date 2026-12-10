import type { Light } from "../gacy/engine/color";

/**
 * Light for every place in the film. The story has three layers and each
 * has its own light, so the viewer always knows which one they are in:
 *
 * - the narrator now and his school years: ordinary daylight and lamps;
 * - Mr. Mays' Halloween lesson: candlelight, amber against black;
 * - Mays' own story: night, cold blue, and later the sick yellow-green of
 *   bare bulbs. The red door is the only saturated colour in it.
 */

export const L: Record<string, Light> = {
  // the narrator, now
  laptop: { key: "#9fb8d8", ambient: "#05070c", amb: 0.55, desat: 0.25 },
  // school, day
  schoolDay: { key: "#f4efe2", ambient: "#3a3e44", amb: 0.12, desat: 0.15 },
  hallDay: { key: "#eef0ea", ambient: "#3c4048", amb: 0.14, desat: 0.2 },
  // the Halloween lesson
  candle: { key: "#ffb766", ambient: "#120904", amb: 0.42, desat: 0.05 },
  candleDeep: { key: "#ff9a4a", ambient: "#0a0503", amb: 0.62, desat: 0.05 },
  fluoroClass: { key: "#eef4ee", ambient: "#3a4040", amb: 0.1, desat: 0.25 },
  // the trip
  tripDay: { key: "#ffe8c0", ambient: "#4a4030", amb: 0.1, desat: 0.1 },
  dusk: { key: "#ffb48a", ambient: "#2a1c2c", amb: 0.32, desat: 0.1 },
  night: { key: "#8aa0c8", ambient: "#04060c", amb: 0.62, desat: 0.4 },
  headlight: { key: "#e8e6d6", ambient: "#04060c", amb: 0.45, desat: 0.3 },
  // the farm
  fluoro: { key: "#d8f0d8", ambient: "#1a2420", amb: 0.15, desat: 0.35 },
  moon: { key: "#7d93bd", ambient: "#03050a", amb: 0.6, desat: 0.45 },
  // underground
  bulb: { key: "#d8e08a", ambient: "#050603", amb: 0.48, desat: 0.3 },
  bulbDim: { key: "#b8c070", ambient: "#030402", amb: 0.72, desat: 0.35 },
  dark: { key: "#5a6070", ambient: "#010102", amb: 0.86, desat: 0.5 },
  // later
  bar: { key: "#ffc07a", ambient: "#140a08", amb: 0.32, desat: 0.05 },
  barNeon: { key: "#c8a0ff", ambient: "#0a0614", amb: 0.4, desat: 0.1 },
  snowNight: { key: "#b8c8e0", ambient: "#0a0e18", amb: 0.45, desat: 0.3 },
  hospital: { key: "#d8e8f0", ambient: "#2a3440", amb: 0.25, desat: 0.35 },
  campfire: { key: "#ff9850", ambient: "#06040a", amb: 0.48 },
  dawn: { key: "#c8c0d0", ambient: "#2a2a38", amb: 0.3, desat: 0.4 },
  pulp: { key: "#fff0d0", ambient: "#1a0a20", amb: 0.15 },
};

/** The one saturated colour in Mays' story. */
export const RED_DOOR = "#b0201c";

/**
 * The cut: which scene plays when, in what colours.
 *
 * Every `at` is a time in the track, in seconds, placed on an onset that
 * `tools/analyze-music.py` found, so the picture changes with the sound.
 */
import { BLOBS } from "./shaders/blobs";
import { CLOCK } from "./shaders/clock";
import { GATES } from "./shaders/gates";
import { KALEIDO } from "./shaders/kaleido";
import { MOIRE } from "./shaders/moire";
import { RIDGES } from "./shaders/ridges";
import { RISER } from "./shaders/riser";
import { SLICES } from "./shaders/slices";
import { STRINGS } from "./shaders/strings";
import { SUN } from "./shaders/sun";
import { TILES } from "./shaders/tiles";

export const SHADERS = {
  blobs: BLOBS,
  clock: CLOCK,
  gates: GATES,
  kaleido: KALEIDO,
  moire: MOIRE,
  ridges: RIDGES,
  riser: RISER,
  slices: SLICES,
  strings: STRINGS,
  sun: SUN,
  tiles: TILES,
} as const;

export type ShaderName = keyof typeof SHADERS;

type Rgb = [number, number, number];

export type Scene = {
  /** What is happening in the music here. */
  note: string;
  at: number;
  shader: ShaderName;
  /** Background and three working colours, as hex. */
  palette: [string, string, string, string];
  /** Scene parameters; each shader documents its own. */
  p?: [number, number, number, number];
  /** How hard the lens reacts in this scene: zoom blur, colour split, shake. */
  lens?: [number, number, number];
  /** Bloom amount. */
  bloom?: number;
};

export const hex = (value: string): Rgb => {
  const n = parseInt(value.slice(1), 16);
  // Palette is authored in sRGB and used as-is: the scenes are flat graphics.
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

const CREAM = "#f4ead6";
const CORAL = "#ff4a3d";
const CYAN = "#35e0d0";

export const SCENES: Scene[] = [
  {
    note: "Sparse notes, one at a time",
    at: 0,
    shader: "clock",
    palette: ["#06070d", CREAM, CORAL, CYAN],
    lens: [0.5, 0.6, 0.5],
    bloom: 0.8,
  },
  {
    note: "The held roar",
    at: 9.27,
    shader: "riser",
    palette: ["#06070d", CORAL, "#ffb03a", CREAM],
    lens: [0.6, 1.2, 0.5],
  },
  {
    note: "Silence, then a low hum",
    at: 13.58,
    shader: "strings",
    palette: ["#030305", CREAM, CORAL, CYAN],
    p: [6, 0, 0, 0],
    lens: [0, 0.6, 0],
    bloom: 0.9,
  },
  {
    note: "First groove",
    at: 15.77,
    shader: "tiles",
    palette: ["#0b0b13", "#f23d2e", CREAM, "#2b50ff"],
    p: [6, 0, 0.16, 0],
    lens: [0.7, 0.45, 0.8],
    bloom: 0.12,
  },
  {
    note: "Groove opens up",
    at: 31.92,
    shader: "sun",
    palette: ["#0a0613", "#ffb000", "#ff3d7f", "#6a5cff"],
    lens: [0.8, 0.8, 0.8],
  },
  {
    note: "Second groove, after the break",
    at: 47.05,
    shader: "blobs",
    palette: ["#04100e", "#00e5a0", CREAM, "#ff5c39"],
    lens: [0.8, 0.5, 0.8],
    bloom: 0.12,
  },
  {
    note: "Bass wobbles",
    at: 63.54,
    shader: "ridges",
    palette: ["#070312", "#ff2e88", "#ffc233", "#3d2bff"],
    lens: [0.6, 0.8, 0.6],
    bloom: 0.45,
  },
  {
    note: "Run-up to the buzz",
    at: 78.6,
    shader: "tiles",
    palette: ["#0d0a08", "#ffd23f", CREAM, "#ff2e88"],
    p: [7, 1, -0.2, 0],
    lens: [0.7, 0.45, 0.8],
    bloom: 0.12,
  },
  {
    note: "The buzzing note",
    at: 85.31,
    shader: "moire",
    palette: ["#0b0a0a", CREAM, "#ff3d2e", "#000000"],
    lens: [0.3, 0.35, 0.3],
    bloom: 0.15,
  },
  {
    note: "Faster groove",
    at: 92.65,
    shader: "kaleido",
    palette: ["#05030a", "#ff2e63", "#08d9d6", "#f9ed69"],
    p: [6, 1.5, 8, 0],
    lens: [1, 0.8, 1],
    bloom: 0.8,
  },
  {
    note: "Faster groove, second half",
    at: 106.27,
    shader: "kaleido",
    palette: ["#04030c", "#7c4dff", "#00e5ff", "#ff6ec7"],
    p: [8, 1.35, 7, 1],
    lens: [1, 0.8, 1],
    bloom: 0.8,
  },
  {
    note: "A clean chord, then a breath",
    at: 120.05,
    shader: "strings",
    palette: ["#030305", CREAM, CYAN, CORAL],
    p: [9, 1, 0.07, 0],
    lens: [0, 0.6, 0],
    bloom: 0.9,
  },
  {
    note: "The drop",
    at: 121.98,
    shader: "gates",
    palette: ["#020106", "#ff3d00", "#7c4dff", "#ffd740"],
    p: [4, 0.09, 0.25, 0],
    lens: [1.2, 1, 1.2],
  },
  {
    note: "Chops, no top end",
    at: 137.25,
    shader: "slices",
    palette: ["#050506", CREAM, "#ff3d2e", "#2b50ff"],
    lens: [0.9, 0.5, 1.2],
    bloom: 0.3,
  },
  {
    note: "Everything at once",
    at: 144.05,
    shader: "gates",
    palette: ["#030108", "#ff2e88", "#00e5ff", "#ffe14d"],
    p: [6, 0.13, 0.3, 6],
    lens: [1.2, 1, 1.2],
  },
  {
    note: "The last tone",
    at: 152.79,
    shader: "clock",
    palette: ["#06070d", CREAM, CORAL, CYAN],
    p: [1, 0, 0, 0],
    lens: [0, 0.6, 0],
    bloom: 0.8,
  },
];

export const sceneAt = (
  t: number,
): { scene: Scene; index: number; end: number } => {
  let index = 0;
  for (let i = 0; i < SCENES.length; i++) {
    if (SCENES[i].at <= t) index = i;
  }
  const end = index + 1 < SCENES.length ? SCENES[index + 1].at : Infinity;
  return { scene: SCENES[index], index, end };
};

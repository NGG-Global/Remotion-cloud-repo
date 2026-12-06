/**
 * The state of the blob film at one moment, and the arithmetic on it: defaults,
 * blending between two states, and packing a state into shader uniforms.
 */
import type { UniformValue } from "../gl";
import { BLOB_COUNT, RING_COUNT } from "./shader";

export type Rgb = [number, number, number];

export type Blob = {
  x: number;
  y: number;
  /** Radius in screen heights. 0 hides the blob. */
  r: number;
  /** Lean, radians. */
  rot: number;
  /** Stretch: above 1 is wide and flat, below 1 is tall and thin. */
  sx: number;
  /** Polygon sides, and how far the outline is pulled towards it (0 = circle). */
  n: number;
  w: number;
  /** Spike height and count. */
  spike: number;
  spikeN: number;
  wobble: number;
  /** Eye openness: 0 shut, 1 open, above 1 wide. */
  eye: number;
  /** Mouth openness 0..1 and width 0..1. */
  mouth: number;
  mouthW: number;
  lookX: number;
  lookY: number;
  /** Face visibility 0..1. */
  face: number;
  color: Rgb;
};

export type Ring = { x: number; y: number; radius: number; strength: number };

export type World = {
  camX: number;
  camY: number;
  zoom: number;
  bgTop: Rgb;
  bgBot: Rgb;
  /** Floor visibility and height. */
  ground: number;
  groundY: number;
  hills: number;
  /** How far the dust stretches into streaks. */
  streak: number;
  scrollX: number;
  scrollY: number;
  aura: number;
  dust: number;
  /** How readily blobs melt into each other. */
  goo: number;
  glow: number;
  /** Waveform and spectrum on the main blob's outline. */
  wave: number;
  specSpikes: number;
  /** The chop: strip offset, strip count, and a seed that changes per hit. */
  slice: number;
  sliceRows: number;
  sliceSeed: number;
  spikePhase: number;
  rings: Ring[];
  ringColor: Rgb;
  blobs: Blob[];
  /** Lens: zoom blur, shake, colour fringing, each 0..1 or so. */
  punch: number;
  shake: number;
  fringe: number;
};

export const lerp = (a: number, b: number, f: number) => a + (b - a) * f;
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smooth = (x: number) => {
  const c = clamp01(x);
  return c * c * (3 - 2 * c);
};
export const easeOut = (x: number) => 1 - (1 - clamp01(x)) ** 3;
export const backOut = (x: number) => {
  const c = clamp01(x) - 1;
  return 1 + c * c * (2.70158 * c + 1.70158);
};
export const mixRgb = (a: Rgb, b: Rgb, f: number): Rgb => [
  lerp(a[0], b[0], f),
  lerp(a[1], b[1], f),
  lerp(a[2], b[2], f),
];
export const rgb = (value: string): Rgb => {
  const n = parseInt(value.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

export const CREAM = rgb("#f4ead6");

export const blob = (over: Partial<Blob> = {}): Blob => ({
  x: 0,
  y: 0,
  r: 0,
  rot: 0,
  sx: 1,
  n: 4,
  w: 0,
  spike: 0,
  spikeN: 5,
  wobble: 0,
  eye: 1,
  mouth: 0,
  mouthW: 0.4,
  lookX: 0,
  lookY: 0,
  face: 0,
  color: CREAM,
  ...over,
});

/** Floor height in every act. */
export const GROUND = -0.3;

export const world = (over: Partial<World> = {}): World => ({
  camX: 0,
  camY: 0,
  zoom: 1,
  bgTop: [0.02, 0.024, 0.047],
  bgBot: [0.047, 0.06, 0.12],
  ground: 1,
  groundY: GROUND,
  hills: 0,
  streak: 0,
  scrollX: 0,
  scrollY: 0,
  aura: 0.4,
  dust: 0.4,
  goo: 0.07,
  glow: 0.3,
  wave: 0,
  specSpikes: 0,
  slice: 0,
  sliceRows: 9,
  sliceSeed: 0,
  spikePhase: 0,
  rings: [],
  ringColor: CREAM,
  blobs: [],
  punch: 0,
  shake: 0,
  fringe: 1,
  ...over,
});

const BLOB_NUMBERS = [
  "x",
  "y",
  "r",
  "rot",
  "sx",
  "n",
  "w",
  "spike",
  "spikeN",
  "wobble",
  "eye",
  "mouth",
  "mouthW",
  "lookX",
  "lookY",
  "face",
] as const;

const WORLD_NUMBERS = [
  "camX",
  "camY",
  "zoom",
  "ground",
  "groundY",
  "hills",
  "streak",
  "scrollX",
  "scrollY",
  "aura",
  "dust",
  "goo",
  "glow",
  "wave",
  "specSpikes",
  "slice",
  "spikePhase",
  "punch",
  "shake",
  "fringe",
] as const;

const mixBlob = (a: Blob, b: Blob, f: number): Blob => {
  const out = { ...b };
  for (const key of BLOB_NUMBERS) out[key] = lerp(a[key], b[key], f);
  // A blob that is appearing or leaving keeps the shape and colour of the side
  // where it exists, so it grows out of (or sinks into) its neighbour cleanly.
  if (a.r < 1e-4) return { ...out, n: b.n, w: b.w, color: b.color };
  if (b.r < 1e-4) return { ...out, n: a.n, w: a.w, color: a.color };
  out.n = f < 0.5 ? a.n : b.n;
  out.w = a.n === b.n ? out.w : f < 0.5 ? a.w * (1 - 2 * f) : b.w * (2 * f - 1);
  out.color = mixRgb(a.color, b.color, f);
  return out;
};

/** Blend two states of the world, f = 0 is `a`, 1 is `b`. */
export const mixWorld = (a: World, b: World, f: number): World => {
  if (f <= 0) return a;
  if (f >= 1) return b;
  const out = { ...b };
  for (const key of WORLD_NUMBERS) out[key] = lerp(a[key], b[key], f);
  out.bgTop = mixRgb(a.bgTop, b.bgTop, f);
  out.bgBot = mixRgb(a.bgBot, b.bgBot, f);
  out.ringColor = mixRgb(a.ringColor, b.ringColor, f);
  out.sliceRows = f < 0.5 ? a.sliceRows : b.sliceRows;
  out.sliceSeed = f < 0.5 ? a.sliceSeed : b.sliceSeed;
  out.rings = [
    ...a.rings.map((r) => ({ ...r, strength: r.strength * (1 - f) })),
    ...b.rings.map((r) => ({ ...r, strength: r.strength * f })),
  ];
  const count = Math.max(a.blobs.length, b.blobs.length);
  out.blobs = [];
  for (let i = 0; i < count; i++) {
    // A blob missing on one side starts (or ends) inside the main blob.
    const from = a.blobs[i] ?? { ...(b.blobs[i] as Blob), ...at(a.blobs[0]) };
    const to = b.blobs[i] ?? { ...(a.blobs[i] as Blob), ...at(b.blobs[0]) };
    out.blobs.push(mixBlob(from, to, f));
  }
  return out;
};

const at = (main: Blob | undefined) => ({
  x: main ? main.x : 0,
  y: main ? main.y : 0,
  r: 0,
  face: 0,
});

/** Pack a world into the uniforms of the blob shader. */
export const worldUniforms = (
  w: World,
  t: number,
): Record<string, UniformValue> => {
  // Blobs in use come first, those with a face before those without; the
  // main blob stays in front. The shader stops its loops at these counts.
  const [main, ...rest] = w.blobs;
  const shown = (b: Blob) => b.r > 0.0005;
  const faced = (b: Blob) => b.face > 0.01;
  const inUse = [
    ...(main ? [main] : []),
    ...rest.filter((b) => shown(b) && faced(b)),
    ...rest.filter((b) => shown(b) && !faced(b)),
  ].slice(0, BLOB_COUNT);
  const faces = inUse.filter(faced).length;
  const facesFirst =
    main && !faced(main) ? Math.min(faces + 1, inUse.length) : faces;

  const bp: number[] = [];
  const bs: number[] = [];
  const bt: number[] = [];
  const bl: number[] = [];
  const bc: number[] = [];
  for (let i = 0; i < BLOB_COUNT; i++) {
    const b = inUse[i] ?? blob();
    bp.push(b.x, b.y, Math.max(b.r, 0), b.rot);
    bs.push(Math.max(b.sx, 0.2), b.n, clamp01(b.w), b.spike);
    bt.push(b.spikeN, b.wobble, Math.max(b.eye, 0), clamp01(b.mouth));
    bl.push(b.lookX, b.lookY, clamp01(b.mouthW), clamp01(b.face));
    bc.push(...b.color);
  }
  const rings: number[] = [];
  const strongest = w.rings
    .filter((r) => r.strength > 0.002)
    .sort((a, b) => b.strength - a.strength)
    .slice(0, RING_COUNT);
  for (let i = 0; i < RING_COUNT; i++) {
    const r = strongest[i];
    rings.push(r ? r.x : 0, r ? r.y : 0, r ? r.radius : 0, r ? r.strength : 0);
  }
  return {
    uTime: t,
    uBP: bp,
    uBS: bs,
    uBT: bt,
    uBL: bl,
    uBC: bc,
    uCam: [w.camX, w.camY, w.zoom],
    uBgTop: w.bgTop,
    uBgBot: w.bgBot,
    uEnv: [w.ground, w.groundY, w.hills, w.streak],
    uEnv2: [w.scrollX, w.scrollY, w.aura, w.dust],
    uMain: [w.wave, w.specSpikes, w.slice, w.sliceRows],
    uLook: [w.goo, w.glow, w.sliceSeed, 0],
    uCount: [inUse.length, facesFirst],
    uPhase: [t * 2.1, t * 1.7, t * 1.3, w.spikePhase],
    uRing: rings,
    uRingCol: w.ringColor,
    uRingCount: strongest.length,
  };
};

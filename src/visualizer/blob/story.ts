/**
 * The story of the blob, act by act. Each act is a function from a moment of
 * the track to a state of the world; the director blends from one act into the
 * next, so the blob is one continuous character from the first frame to the last.
 *
 * Times are seconds into the track, on onsets found by tools/analyze-music.py.
 */
import { audioAt, TRACK_SECONDS, type AudioFrame, type Pulse } from "../audio";
import type { Director } from "../renderer";
import { BLOB_SHADER } from "./shader";
import {
  backOut,
  blob,
  clamp01,
  CREAM,
  easeOut,
  GROUND,
  lerp,
  mixRgb,
  mixWorld,
  rgb,
  smooth,
  world,
  worldUniforms,
  type Blob,
  type Rgb,
  type Ring,
  type World,
} from "./world";

const CORAL = rgb("#ff5a4a");
const YELLOW = rgb("#ffd23f");
const CYAN = rgb("#35e0d0");
const PINK = rgb("#ff4f9a");
const VIOLET = rgb("#8a63ff");
const MINT = rgb("#3df0a8");
const ORANGE = rgb("#ff7a2e");
const MAGENTA = rgb("#ff2e88");
const ELECTRIC = rgb("#fff04a");
const AQUA = rgb("#2fd8e8");
const WHITE: Rgb = [1, 1, 1];

/** What an act is given: the moment, and counts measured from the act's start. */
type Moment = {
  t: number;
  /** Seconds into the act, and until it ends. */
  u: number;
  left: number;
  a: AudioFrame;
  hit: number;
  snap: number;
  any: number;
  beat: number;
  /** Loudness summed since the act began: a clock that runs with the music. */
  flow: number;
};

type Act = { at: number; fade: number; play: (m: Moment) => World };

// --- small tools ----------------------------------------------------------

const env = (since: number, rate: number) =>
  Math.exp(-Math.max(since, 0) * rate);
const hash = (n: number): number => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
/** 0 -> 1 -> 0 over x in 0..1, zero outside. */
const arc = (x: number) => (x <= 0 || x >= 1 ? 0 : 4 * x * (1 - x));
const pick = <T>(list: readonly T[], i: number): T =>
  list[((Math.floor(i) % list.length) + list.length) % list.length];

/** Eyes close for a moment every few seconds. */
const blink = (t: number, offset = 0) => {
  const ph = (t + offset * 1.37) % 2.9;
  return ph < 0.14 ? 1 - 0.93 * Math.sin((Math.PI * ph) / 0.14) : 1;
};

/** A hop that leaves on one beat and lands exactly on the next. */
const hopOn = (p: Pulse, height: number) => {
  const gap = p.since + p.until;
  const land = env(p.since, 10);
  if (p.since > 5 || p.until > 5 || gap > 0.9) {
    return { y: 0, air: 0, land, ph: 1 };
  }
  const ph = p.since / gap;
  const air = 4 * ph * (1 - ph);
  return { y: air * height * Math.min(1, gap / 0.47), air, land, ph };
};

/** The squash of a landing and the stretch of a jump. */
const squash = (h: { air: number; land: number }) =>
  1 + 0.3 * h.land - 0.13 * h.air * (1 - h.land);

type Shape = { n: number; w: number; spike: number; spikeN: number };
const ROUND: Shape = { n: 4, w: 0, spike: 0, spikeN: 5 };
const SQUARE: Shape = { n: 4, w: 0.88, spike: 0, spikeN: 5 };
const TRIANGLE: Shape = { n: 3, w: 0.84, spike: 0, spikeN: 5 };
const PENTAGON: Shape = { n: 5, w: 0.9, spike: 0, spikeN: 5 };
const HEXAGON: Shape = { n: 6, w: 0.95, spike: 0, spikeN: 5 };
const STAR: Shape = { n: 4, w: 0, spike: 0.32, spikeN: 5 };
const BURST: Shape = { n: 4, w: 0, spike: 0.2, spikeN: 9 };

/** The shape for onset number `count`, morphing through a circle from the last. */
const shapeAt = (
  shapes: readonly Shape[],
  count: number,
  since: number,
  seconds = 0.16,
): Shape => {
  const cur = pick(shapes, count);
  const prev = pick(shapes, count - 1);
  const pr = count > 0 ? easeOut(since / seconds) : 1;
  const src = pr < 0.5 ? prev : cur;
  const f = pr < 0.5 ? 1 - 2 * pr : 2 * pr - 1;
  return { n: src.n, w: src.w * f, spike: src.spike * f, spikeN: src.spikeN };
};

/** How far the bottom of a shape is from its centre, in radii. */
const foot = (s: Shape) =>
  lerp(1, Math.sqrt(Math.cos(Math.PI / Math.max(s.n, 3))) * 1.05, s.w);

/** A colour per onset, easing from the last one. */
const colorAt = (
  colors: readonly Rgb[],
  count: number,
  since: number,
  seconds = 0.2,
): Rgb =>
  mixRgb(
    pick(colors, count - 1),
    pick(colors, count),
    count > 0 ? easeOut(since / seconds) : 1,
  );

/** A counter that glides to its new value after each onset. */
const stepped = (count: number, since: number, seconds: number) =>
  count - 1 + easeOut(since / seconds);

/** The mouth follows the sound: open with loudness, wide on bass. */
const sing = (a: AudioFrame) => clamp01(a.loud * 1.25 - 0.12) ** 1.3;
const mouthWidth = (a: AudioFrame) =>
  clamp01(0.25 + 0.7 * a.sub + 0.2 * a.bass - 0.3 * a.high);

/** Ripples from the last few onsets of a list. */
const ripples = (
  p: Pulse,
  x: number,
  y: number,
  start: number,
  speed: number,
  strength: number,
  fade: number,
): Ring[] => {
  const out: Ring[] = [];
  for (let k = 0; k < 3; k++) {
    const age = p.recent[k];
    if (age > 2) continue;
    out.push({
      x,
      y,
      radius: start + age * speed,
      strength: strength * Math.exp(-age * fade),
    });
  }
  return out;
};

/** Rings closing in on a point: breath being drawn, or a charge building. */
const drawIn = (
  t: number,
  x: number,
  y: number,
  inner: number,
  strength: number,
): Ring[] => {
  const out: Ring[] = [];
  for (let i = 0; i < 3; i++) {
    const ph = (t * 1.3 + i / 3) % 1;
    out.push({
      x,
      y,
      radius: inner + 0.55 * (1 - ph),
      strength: strength * arc(ph),
    });
  }
  return out;
};

// The world moves only while the blob travels, so scroll is a function of time.
const flowAt = (t: number) => audioAt(t, false).flowLoud;
const span = (t: number, from: number, to: number) =>
  flowAt(Math.min(Math.max(t, from), to)) - flowAt(from);
const scrollX = (t: number) => 0.62 * span(t, 31.92, 47.05);
const scrollY = (t: number) =>
  -0.12 * span(t, 63.54, 85.31) +
  1.5 * span(t, 92.65, 120.05) +
  0.5 * span(t, 121.98, 152.79);

// --- the acts -------------------------------------------------------------

/** 0:00 A droplet asleep. Each note makes it pulse and grow; a big hit wakes it. */
const wake = ({ t, a, any }: Moment): World => {
  const grow = Math.min(any / 44, 1);
  const note = any > 0 ? env(a.any.since, 9) : 0;
  const awake = backOut((t - 1.82) / 0.3);
  const build = smooth((t - 7.3) / 1.9);
  const r = 0.04 + 0.085 * grow + 0.012 * note;
  const sx = 1 + 0.14 * note * (any % 2 === 0 ? 1 : -0.7);
  const startle = arc((t - 4.35) / 0.42) * 0.1 + arc((t - 6.24) / 0.36) * 0.06;
  const look = lerp(
    Math.sin((any - 1) * 1.3),
    Math.sin(any * 1.3),
    easeOut(a.any.since / 0.12),
  );
  const zoomIn = smooth(t / 8.5);
  const y = GROUND + r / sx + startle;
  return world({
    zoom: lerp(2.7, 1.55, zoomIn),
    camY: lerp(GROUND + 0.07, GROUND + 0.16, zoomIn),
    ground: 0.75,
    aura: 0.2 + 0.5 * note,
    dust: 0.25,
    glow: 0.2 + 0.45 * note,
    ringColor: CORAL,
    rings: any > 0 ? ripples(a.any, 0, y, r, 0.32, 0.3, 4.5) : [],
    blobs: [
      blob({
        x: build * 0.004 * Math.sin(t * 95),
        y,
        r,
        sx,
        wobble: 0.008 + 0.02 * note,
        eye:
          lerp(0.08, 1, awake) * blink(t) * (1 + 0.2 * note * clamp01(awake)),
        mouth: note * (0.25 + 0.5 * clamp01(awake)),
        mouthW: 0.2,
        lookX: 0.9 * look * clamp01(awake),
        lookY: 0.15,
        face: 1,
        color: mixRgb(CREAM, CORAL, grow ** 1.4),
      }),
    ],
  });
};

/** 0:09 The held roar: it draws breath and swells until it cannot hold more. */
const inhale = ({ t, u }: Moment): World => {
  const k = clamp01(u / 4.25);
  const r = 0.125 + 0.2 * k ** 1.2;
  const strain = smooth((k - 0.72) / 0.2);
  const out = smooth(k * 1.3);
  const y = GROUND + r * 0.97 + 0.004 * k * Math.sin(t * 71);
  return world({
    zoom: lerp(1.55, 1.02, out),
    camY: lerp(GROUND + 0.16, -0.02, out),
    ground: 0.75,
    aura: 0.5 + 0.8 * k,
    dust: 0.3,
    glow: 0.3 + 0.35 * k,
    wave: 0.035 * k,
    ringColor: mixRgb(CORAL, YELLOW, k),
    rings: drawIn(t, 0, y, r, 0.5 * k),
    shake: 0.5 * k * k,
    blobs: [
      blob({
        x: 0.006 * k * Math.sin(t * 83),
        y,
        r,
        sx: 1 + 0.03 * k * Math.sin(t * 40),
        wobble: 0.012 + 0.03 * k,
        eye: lerp(1.25, 0.14, strain),
        mouth: 0.8 + 0.2 * k,
        mouthW: 0.75,
        lookY: 0.5 * k,
        face: 1,
        color: mixRgb(CORAL, YELLOW, k),
      }),
    ],
  });
};

/** 0:13 Silence: it bursts into droplets, which drift back during the hum. */
const pop = ({ t, u, a }: Moment): World => {
  const back = smooth((u - 0.55) / 1.5);
  const r = 0.055 + 0.075 * back;
  const main = blob({
    y: GROUND + r,
    r,
    wobble: 0.01,
    eye: 1.3 * blink(t * 2.2),
    mouth: u > 0.4 ? 0.06 + 0.5 * a.loud : 0.03,
    mouthW: 0.15,
    lookX: Math.sin(u * 3.1) * 0.8 * (1 - back),
    lookY: 0.5,
    face: 1,
    color: mixRgb(YELLOW, CORAL, smooth(u / 0.9)),
  });
  const drops: Blob[] = [];
  for (let i = 1; i < 10; i++) {
    const ang = i * 2.399;
    const reach = (0.26 + 0.3 * hash(i)) * (1 - Math.exp(-u * 6)) * (1 - back);
    drops.push(
      blob({
        x: Math.cos(ang) * reach * 1.25,
        y: main.y + 0.2 * (1 - back) + Math.sin(ang) * reach * 0.7,
        r: (0.022 + 0.016 * hash(i + 9)) * (1 - smooth((u - 1.7) / 0.35)),
        color: mixRgb(YELLOW, CORAL, smooth(u / 0.9)),
      }),
    );
  }
  return world({
    zoom: 1.2,
    camY: -0.12,
    ground: 0.75,
    aura: 0.2,
    dust: 0.25,
    glow: 0.25,
    goo: 0.09,
    ringColor: YELLOW,
    rings: [
      { x: 0, y: main.y, radius: 0.25 + u * 1.7, strength: 0.8 * env(u, 5) },
    ],
    blobs: [main, ...drops],
  });
};

/** 0:16 It finds the beat: a hop on every beat, a new shape on every snap. */
const beat = ({ t, a, hit, snap, beat: beats }: Moment): World => {
  const lit = smooth((t - 16.2) / 0.2);
  const h = hopOn(a.beat, 0.2);
  const spots = [-0.2, 0.2, 0, 0.26, -0.26, 0.08];
  const x = lerp(pick(spots, beats), pick(spots, beats + 1), smooth(h.ph));
  const heading = pick(spots, beats + 1) - pick(spots, beats);
  const shape = shapeAt(
    [ROUND, SQUARE, TRIANGLE, ROUND, PENTAGON, STAR],
    snap,
    a.snap.since,
  );
  const hitEnv = env(a.hit.since, 6) * a.hit.strength;
  const r = 0.135 + 0.02 * a.sub;
  const sx = squash(h) * lerp(1.25, 1, lit);
  return world({
    camY: -0.06,
    bgTop: mixRgb([0.02, 0.024, 0.047], [0.04, 0.06, 0.21], lit),
    bgBot: mixRgb([0.047, 0.06, 0.12], [0.1, 0.15, 0.4], lit),
    aura: 0.5 + 0.5 * hitEnv,
    dust: 0.45,
    glow: 0.3 + 0.35 * hitEnv,
    ringColor: CREAM,
    rings: ripples(a.hit, x, GROUND, 0.1, 0.75, 0.35 * lit, 3.5),
    punch: hitEnv * lit,
    shake: 0.5 * hitEnv * lit,
    blobs: [
      blob({
        x: x * lit + (1 - lit) * 0.004 * Math.sin(t * 90),
        y: GROUND + (r * foot(shape)) / sx + h.y * lit,
        r,
        sx,
        rot: -0.25 * heading * h.air * lit,
        ...shape,
        wobble: 0.012,
        eye: blink(t) * (1 + 0.22 * hitEnv),
        mouth: sing(a),
        mouthW: mouthWidth(a),
        lookX: clamp01(Math.abs(heading) * 4) * Math.sign(heading) * 0.8,
        lookY: 0.1 + 0.3 * h.air,
        face: 1,
        color: colorAt([CORAL, YELLOW, CYAN, PINK], hit, a.hit.since),
      }),
    ],
  });
};

const CREW_COLORS = [YELLOW, CYAN, PINK, MINT, VIOLET, ORANGE];

/** 0:32 It sets off across the hills, and three small blobs fall in behind. */
const journey = ({ t, u, a, hit, snap }: Moment): World => {
  const h = hopOn(a.beat, 0.18);
  const shape = shapeAt(
    [ROUND, SQUARE, ROUND, TRIANGLE, ROUND, PENTAGON],
    snap,
    a.snap.since,
  );
  const hitEnv = env(a.hit.since, 6) * a.hit.strength;
  const r = 0.125 + 0.015 * a.sub;
  const sx = squash(h);
  const mainX = -0.2;
  const blobs: Blob[] = [
    blob({
      x: mainX,
      y: GROUND + (r * foot(shape)) / sx + h.y,
      r,
      sx,
      rot: 0.1 + 0.08 * h.air,
      ...shape,
      wobble: 0.012,
      eye: blink(t) * (1 + 0.2 * hitEnv),
      mouth: sing(a),
      mouthW: mouthWidth(a),
      lookX: 0.8,
      lookY: 0.1 + 0.25 * h.air,
      face: 1,
      color: colorAt([CORAL, ORANGE, PINK], hit, a.hit.since),
    }),
  ];
  for (let i = 1; i <= 6; i++) {
    const joined = i <= 3 ? easeOut((u - (2.6 + (i - 1) * 3.4)) / 1.5) : 0;
    const fh = hopOn(audioAt(t - 0.07 * i, false).beat, 0.12);
    const fr = i <= 3 ? 0.07 : 0;
    const fsx = squash(fh);
    blobs.push(
      blob({
        x: i <= 3 ? lerp(1.3, mainX - 0.06 - 0.22 * i, joined) : mainX,
        y: i <= 3 ? GROUND + fr / fsx + fh.y * joined : blobs[0].y,
        r: fr,
        sx: fsx,
        rot: 0.1 * joined,
        eye: blink(t, i),
        mouth: sing(a) * 0.7 * joined,
        mouthW: 0.3,
        lookX: joined > 0.9 ? 0.8 : -0.8,
        lookY: 0.2,
        face: 1,
        color: pick(CREW_COLORS, i - 1),
      }),
    );
  }
  return world({
    camY: -0.06,
    bgTop: [0.09, 0.05, 0.26],
    bgBot: [0.44, 0.19, 0.42],
    hills: smooth(u / 1.5),
    aura: 0.5 + 0.4 * hitEnv,
    dust: 0.4,
    glow: 0.3 + 0.3 * hitEnv,
    ringColor: CREAM,
    rings: ripples(a.hit, mainX, GROUND, 0.1, 0.75, 0.3, 3.5),
    punch: hitEnv * 0.8,
    shake: 0.4 * hitEnv,
    blobs,
  });
};

/** 0:47 The crew: seven of them, dancing in three formations. */
const crew = ({ t, a, hit, snap, beat: beats, flow }: Moment): World => {
  const hitEnv = env(a.hit.since, 6) * a.hit.strength;
  const h = hopOn(a.beat, 0.17);
  // A new formation every eight beats, taken up over the first of them.
  const form = Math.floor(beats / 8);
  const moved = form > 0 && beats % 8 === 0 ? smooth(h.ph) : 1;
  const mainShape = shapeAt(
    [ROUND, SQUARE, TRIANGLE, PENTAGON, ROUND, STAR],
    snap,
    a.snap.since,
  );
  const r = 0.13 + 0.015 * a.sub;

  /** Where blob i stands in formation f, and how much it hops there. */
  const place = (f: number, i: number) => {
    const side = i % 2 === 0 ? 1 : -1;
    const j = Math.floor((i - 1) / 2);
    const kind = ((f % 3) + 3) % 3;
    if (kind === 0) {
      // A line, the main blob in the middle.
      return i === 0
        ? { x: 0, y: GROUND, hop: 1 }
        : { x: side * (0.3 + 0.24 * j), y: GROUND, hop: 1 };
    }
    if (kind === 1) {
      // A ring turning in the air around it.
      const ang = (i / 6) * Math.PI * 2 + flow * 0.9;
      const rad = 0.37 + 0.05 * hitEnv;
      return i === 0
        ? { x: 0, y: GROUND + 0.34, hop: 0.25 }
        : {
            x: Math.cos(ang) * rad * 1.25,
            y: GROUND + 0.4 + Math.sin(ang) * rad * 0.72,
            hop: 0,
          };
    }
    // A V, rising to the sides.
    return i === 0
      ? { x: 0, y: GROUND, hop: 1 }
      : { x: side * (0.24 + 0.22 * j), y: GROUND + 0.14 * (j + 1), hop: 0.6 };
  };

  const blobs: Blob[] = [];
  for (let i = 0; i <= 6; i++) {
    const from = place(form - 1, i);
    const to = place(form, i);
    const x = lerp(from.x, to.x, moved);
    const base = lerp(from.y, to.y, moved);
    const hopAmount = lerp(from.hop, to.hop, moved);
    // The hop passes down the line like a wave.
    const j = Math.floor((i + 1) / 2);
    const fh = i === 0 ? h : hopOn(audioAt(t - 0.05 * j, false).beat, 0.13);
    const shape =
      i === 0
        ? mainShape
        : shapeAt(
            (i + j) % 2 === 0 ? [SQUARE, TRIANGLE] : [TRIANGLE, SQUARE],
            snap,
            a.snap.since,
          );
    const size = i === 0 ? r : 0.072;
    const sx = lerp(1, squash(fh), hopAmount);
    blobs.push(
      blob({
        x,
        y: base + (size * foot(shape)) / sx + fh.y * hopAmount,
        r: size,
        sx,
        ...shape,
        wobble: 0.01,
        eye: blink(t, i) * (1 + 0.2 * hitEnv),
        mouth: sing(a) * (i === 0 ? 1 : 0.75),
        mouthW: i === 0 ? mouthWidth(a) : 0.35,
        lookX: i === 0 ? Math.sin(flow * 0.7) * 0.6 : -Math.sign(x) * 0.6,
        lookY: 0.15 + 0.3 * fh.air * hopAmount,
        face: 1,
        color:
          i === 0
            ? colorAt([CORAL, PINK, ORANGE], hit, a.hit.since)
            : pick(CREW_COLORS, i - 1),
      }),
    );
  }
  return world({
    zoom: 0.86,
    camY: -0.03,
    bgTop: [0.03, 0.03, 0.15],
    bgBot: [0.17, 0.1, 0.44],
    hills: 1,
    aura: 0.7 + 0.5 * hitEnv,
    dust: 0.6,
    glow: 0.35 + 0.35 * hitEnv,
    ringColor: CREAM,
    rings: ripples(a.hit, blobs[0].x, blobs[0].y, 0.14, 0.8, 0.3, 3.5),
    punch: hitEnv,
    shake: 0.5 * hitEnv,
    blobs,
  });
};

/** 1:04 The bass wobbles: they melt into one mound whose surface is the waveform. */
const melt = ({ t, u, a, hit }: Moment): World => {
  const m = smooth((u - 0.2) / 1.8);
  const hitEnv = env(a.hit.since, 5) * a.hit.strength;
  const r = lerp(0.14, 0.25, m);
  const sx = lerp(1, 2.0, m) - 0.42 * hitEnv * m;
  const y = GROUND + (r / sx) * 0.92;
  const body = mixRgb(CORAL, AQUA, m);
  const blobs: Blob[] = [
    blob({
      y,
      r,
      sx,
      wobble: 0.012 + 0.03 * a.bass,
      eye: lerp(1, 0.55, m) * blink(t),
      mouth: 0.12 + 0.55 * a.bass,
      mouthW: 0.85,
      lookX: 0.7 * Math.sin(t * 0.9),
      lookY: 0.2 * Math.sin(t * 1.3),
      face: 1,
      color: body,
    }),
  ];
  // Droplets thrown up by each hit fall back into the mound.
  for (let j = 0; j < 3; j++) {
    const age = a.hit.recent[j];
    const flying = age < 0.5 && m > 0.6;
    const seed = hit - j;
    blobs.push(
      blob({
        x: (hash(seed * 3 + 1) - 0.5) * 0.8,
        y: y + (r / sx) * 0.7 + 1.15 * age - 2.3 * age * age,
        r: flying ? 0.03 + 0.012 * hash(seed) : 0,
        color: mixRgb(body, WHITE, 0.3),
      }),
    );
  }
  return world({
    camY: -0.08,
    bgTop: [0.01, 0.07, 0.15],
    bgBot: [0.03, 0.23, 0.35],
    hills: 1 - m,
    aura: 0.6 + 0.4 * a.sub,
    dust: 0.6,
    glow: 0.3 + 0.3 * a.sub,
    goo: 0.09,
    wave: 0.32 * m,
    ringColor: AQUA,
    rings: ripples(a.hit, 0, GROUND, 0.2, 0.7, 0.3 * m, 3),
    punch: hitEnv * 0.7,
    shake: 0.4 * hitEnv,
    blobs,
  });
};

/** 1:19 It gathers itself up into a column, and something starts to charge. */
const rise = ({ t, u, a }: Moment): World => {
  const k = smooth(u / 2.6);
  const charge = smooth((u - 2.4) / 4);
  const snapEnv = env(a.snap.since, 10);
  const r = lerp(0.25, 0.185, k);
  const sx = lerp(2.0, 0.66, k) - 0.06 * snapEnv * k;
  const y = GROUND + (r / sx) * 0.95;
  return world({
    camY: lerp(-0.08, 0.02, k),
    bgTop: mixRgb([0.01, 0.07, 0.15], [0.03, 0.01, 0.07], charge),
    bgBot: mixRgb([0.03, 0.23, 0.35], [0.09, 0.03, 0.17], charge),
    aura: 0.6 + 0.5 * charge,
    dust: 0.5,
    glow: 0.3 + 0.5 * charge,
    wave: 0.32 * (1 - k),
    ringColor: ELECTRIC,
    rings: drawIn(t, 0, y, r, 0.45 * charge),
    shake: 0.3 * charge,
    blobs: [
      blob({
        x: 0.004 * charge * Math.sin(t * 77),
        y,
        r,
        sx,
        spike: 0.05 * charge,
        spikeN: 12,
        wobble: 0.02 + 0.02 * charge,
        eye: lerp(0.55, 1.2, k) * blink(t),
        mouth: 0.1 + 0.5 * sing(a),
        mouthW: 0.3,
        lookY: 0.8 * k,
        face: 1,
        color: mixRgb(AQUA, ELECTRIC, charge),
      }),
    ],
  });
};

/** 1:25 The buzzing note: spikes. It holds its breath when the note stops. */
const electric = ({ t, u, left, a, flow }: Moment): World => {
  const on = smooth((left - 0.15) / 1.0);
  const snapEnv = env(a.snap.since, 13);
  const r = lerp(0.12, 0.16, on);
  const y = lerp(GROUND + r, 0.03, smooth(u / 0.5));
  return world({
    bgTop: [0.02, 0.01, 0.05],
    bgBot: [0.07, 0.03, 0.14],
    ground: 0.4,
    aura: (0.6 + 0.8 * snapEnv) * on + 0.2,
    dust: 0.5,
    glow: 0.3 + 0.7 * on,
    specSpikes: 0.22 * on,
    spikePhase: flow * 5,
    ringColor: ELECTRIC,
    rings: ripples(a.snap, 0, y, r, 0.9, 0.5 * on, 5.5),
    shake: 0.5 * snapEnv * on,
    fringe: 1.6,
    blobs: [
      blob({
        x: 0.005 * on * Math.sin(t * 87),
        y: y + 0.004 * on * Math.sin(t * 69),
        r,
        spike: (0.2 + 0.14 * snapEnv) * on,
        spikeN: 12,
        wobble: 0.01,
        eye: lerp(1.38, 1.2, on),
        mouth: lerp(0.03, sing(a), on),
        mouthW: 0.5,
        lookY: 0.9 * (1 - on),
        face: 1,
        color: ELECTRIC,
      }),
    ],
  });
};

/** 1:33 Flight: it steers from beat to beat, with satellites in orbit. */
const flight = ({ t, u, a, hit, snap, beat: beats, flow }: Moment): World => {
  const second = smooth((t - 106.27) / 0.4);
  const h = hopOn(a.beat, 0);
  const hitEnv = env(a.hit.since, 6) * a.hit.strength;
  const spots = [-0.3, 0.26, -0.06, 0.34, -0.34, 0.1, 0.3, -0.18];
  const from = pick(spots, beats);
  const to = pick(spots, beats + 1);
  const x = lerp(from, to, smooth(h.ph));
  const shape = shapeAt(
    [ROUND, STAR, SQUARE, ROUND, TRIANGLE, BURST, HEXAGON],
    snap,
    a.snap.since,
  );
  const launch = easeOut(u / 0.7);
  const y =
    0.02 + 0.07 * Math.sin(flow * 1.3) + 0.04 * hitEnv - 0.5 * (1 - launch);
  const r = 0.145 + 0.012 * a.sub;
  const color = mixRgb(
    colorAt([PINK, CYAN, YELLOW], hit, a.hit.since),
    colorAt([VIOLET, MINT, CORAL], hit, a.hit.since),
    second,
  );
  const blobs: Blob[] = [
    blob({
      x,
      y,
      r,
      sx: 0.9 + 0.22 * h.land,
      rot: -0.6 * (to - from) * h.air,
      ...shape,
      wobble: 0.012,
      eye: blink(t) * (1 + 0.2 * hitEnv),
      mouth: sing(a),
      mouthW: mouthWidth(a),
      lookX: Math.sign(to - from) * 0.7,
      lookY: 0.5,
      face: 1,
      color,
    }),
  ];
  for (let i = 1; i <= 6; i++) {
    const inner = i <= 3;
    const ang = inner
      ? (i / 3) * Math.PI * 2 + flow * 2.0
      : -((i / 3) * Math.PI * 2 + flow * 1.4);
    const rad = (inner ? 0.25 : 0.4) + 0.07 * hitEnv;
    blobs.push(
      blob({
        x: x + Math.cos(ang) * rad,
        y: y + Math.sin(ang) * rad * (inner ? 1 : 0.75),
        r: inner ? 0.04 * launch : 0.032 * second,
        eye: blink(t, i),
        face: inner ? 1 : 0,
        lookX: -Math.cos(ang) * 0.7,
        lookY: -Math.sin(ang) * 0.7,
        color: pick(inner ? [YELLOW, CYAN, PINK] : [MINT, VIOLET, CORAL], i),
      }),
    );
  }
  return world({
    zoom: 1 + 0.05 * hitEnv,
    bgTop: mixRgb([0.03, 0.01, 0.1], [0.01, 0.03, 0.13], second),
    bgBot: mixRgb([0.13, 0.05, 0.31], [0.03, 0.18, 0.33], second),
    ground: 0,
    streak: 0.9,
    aura: 0.7 + 0.5 * hitEnv,
    dust: 0.95,
    glow: 0.4 + 0.4 * hitEnv,
    ringColor: color,
    rings: ripples(a.hit, x, y, r, 1.0, 0.4, 3.5),
    punch: hitEnv,
    shake: 0.6 * hitEnv,
    blobs,
  });
};

/** 2:00 A clean chord. It floats with its eyes shut, then they snap open. */
const breath = ({ t, u }: Moment): World => {
  const open = backOut((u - 1.46) / 0.25);
  const r = 0.09 + 0.022 * open;
  return world({
    bgTop: [0.008, 0.008, 0.025],
    bgBot: [0.02, 0.02, 0.06],
    ground: 0,
    aura: 0.3 + 0.5 * clamp01(open),
    dust: 0.5,
    glow: 0.3,
    wave: 0.06,
    ringColor: CREAM,
    rings: drawIn(t, 0, 0, r, 0.4 * smooth((u - 0.8) / 0.6)),
    blobs: [
      blob({
        y: 0.012 * Math.sin(t * 2.2),
        r,
        wobble: 0.008,
        eye: lerp(0.07, 1.4, clamp01(open)),
        mouth: 0.02 + 0.25 * clamp01(open),
        mouthW: 0.15,
        lookY: 0.2,
        face: 1,
        color: CREAM,
      }),
    ],
  });
};

/** 2:02 The drop: it is enormous, and it roars. */
const giant = ({ t, a, hit, flow }: Moment): World => {
  const hitEnv = env(a.hit.since, 5) * a.hit.strength;
  const r = 0.27 + 0.045 * a.sub + 0.035 * hitEnv;
  const color = colorAt([MAGENTA, ORANGE], hit, a.hit.since, 0.25);
  const blobs: Blob[] = [
    blob({
      y: -0.03,
      r,
      wobble: 0.018 + 0.02 * a.bass,
      eye: 1.1 + 0.25 * hitEnv,
      mouth: 0.35 + 0.65 * a.loud,
      mouthW: 1,
      lookX: 0.3 * Math.sin(t * 7),
      lookY: 0.2 * Math.sin(t * 5.3),
      face: 1,
      color,
    }),
  ];
  for (let i = 1; i <= 9; i++) {
    const ang = (i / 9) * Math.PI * 2 + flow * 1.1;
    const rad = 0.45 + 0.15 * hitEnv;
    blobs.push(
      blob({
        x: Math.cos(ang) * rad * 1.4,
        y: -0.03 + Math.sin(ang) * rad * 0.84,
        r: 0.032 + 0.028 * (a.spectrum[i * 5] / 255),
        color: i % 2 === 0 ? YELLOW : CYAN,
      }),
    );
  }
  return world({
    zoom: 1 + 0.07 * hitEnv,
    bgTop: [0.1, 0.01, 0.13],
    bgBot: [0.27, 0.03, 0.17],
    ground: 0,
    streak: 0.5,
    aura: 1.0,
    dust: 0.8,
    glow: 0.25 + 0.25 * a.sub,
    goo: 0.05,
    wave: 0.05,
    specSpikes: 0.4,
    spikePhase: flow * 2,
    ringColor: YELLOW,
    rings: ripples(a.hit, 0, -0.03, r, 1.4, 0.55, 3),
    punch: 1.3 * hitEnv,
    shake: hitEnv,
    blobs,
  });
};

/** 2:17 The chops: each hit makes it whole in a new shape, each chop slices it. */
const chopped = ({ t, a, hit, snap }: Moment): World => {
  const whole = env(a.hit.since, 4);
  const shape = shapeAt(
    [
      { ...ROUND },
      { ...TRIANGLE, w: 1 },
      { ...SQUARE, w: 1 },
      { ...HEXAGON, w: 1 },
    ],
    hit - 1,
    a.hit.since,
    0.09,
  );
  const r = 0.2 * (1 + 0.16 * whole * a.hit.strength);
  const swing = Math.cos(Math.PI * stepped(snap, a.snap.since, 0.075));
  return world({
    bgTop: [0.02, 0.02, 0.03],
    bgBot: [0.035, 0.03, 0.05],
    ground: 0,
    aura: 0.3 + 0.5 * whole,
    dust: 0.25,
    glow: 0.1 + 0.2 * whole,
    slice: (1 - whole) * 0.11 * swing,
    sliceRows: 9 * 2 ** Math.min(Math.floor(Math.max(hit - 1, 0) / 3), 2),
    sliceSeed: hit * 7.7,
    ringColor: CORAL,
    rings: ripples(a.hit, 0, 0, r, 1.1, 0.6, 3),
    punch: whole * a.hit.strength,
    shake: 1.1 * env(a.hit.since, 8),
    fringe: 1.4,
    blobs: [
      blob({
        r,
        ...shape,
        eye: blink(t) * (0.95 + 0.3 * whole),
        mouth: sing(a),
        mouthW: mouthWidth(a),
        face: 1,
        color: CREAM,
      }),
    ],
  });
};

/** 2:24 Everything it has been, at once. */
const everything = ({ t, a, hit, snap, flow }: Moment): World => {
  const hitEnv = env(a.hit.since, 5) * a.hit.strength;
  const shape = shapeAt(
    [ROUND, STAR, SQUARE, BURST, TRIANGLE, HEXAGON, PENTAGON],
    snap,
    a.snap.since,
    0.12,
  );
  const colors = [CORAL, YELLOW, MINT, CYAN, VIOLET, PINK];
  const x = 0.12 * Math.sin(flow * 1.7);
  const y = 0.05 * Math.sin(flow * 2.3);
  const r = 0.165 + 0.02 * a.sub + 0.03 * hitEnv;
  const skies: [Rgb, Rgb][] = [
    [
      [0.11, 0.02, 0.2],
      [0.3, 0.05, 0.31],
    ],
    [
      [0.02, 0.07, 0.2],
      [0.05, 0.25, 0.36],
    ],
    [
      [0.15, 0.04, 0.03],
      [0.4, 0.14, 0.09],
    ],
  ];
  const sky = easeOut(a.hit.since / 0.25);
  const blobs: Blob[] = [
    blob({
      x,
      y,
      r,
      rot: 0.4 * Math.sin(Math.PI * (stepped(snap, a.snap.since, 0.14) + 0.5)),
      ...shape,
      wobble: 0.015,
      eye: blink(t) * (1.05 + 0.25 * hitEnv),
      mouth: sing(a),
      mouthW: mouthWidth(a),
      lookX: 0.5 * Math.sin(t * 6),
      face: 1,
      color: colorAt(colors, snap, a.snap.since, 0.12),
    }),
  ];
  for (let i = 1; i <= 9; i++) {
    const inner = i <= 4;
    const ang = inner
      ? (i / 4) * Math.PI * 2 + flow * 2.4
      : -((i / 5) * Math.PI * 2 + flow * 1.6);
    const rad = (inner ? 0.3 : 0.46) + (inner ? 0.1 : 0.12) * hitEnv;
    blobs.push(
      blob({
        x: x + Math.cos(ang) * rad * (inner ? 1 : 1.35),
        y: y + Math.sin(ang) * rad * (inner ? 1 : 0.8),
        r: inner ? 0.046 : 0.036,
        eye: blink(t, i),
        face: inner ? 1 : 0,
        lookX: -Math.cos(ang) * 0.7,
        lookY: -Math.sin(ang) * 0.7,
        color: pick(colors, i + hit),
      }),
    );
  }
  return world({
    zoom: 1 + 0.07 * hitEnv,
    bgTop: mixRgb(pick(skies, hit - 1)[0], pick(skies, hit)[0], sky),
    bgBot: mixRgb(pick(skies, hit - 1)[1], pick(skies, hit)[1], sky),
    ground: 0,
    streak: 0.7,
    aura: 1.2,
    dust: 1,
    glow: 0.3 + 0.3 * hitEnv,
    specSpikes: 0.2,
    spikePhase: flow * 3,
    ringColor: CREAM,
    rings: ripples(a.hit, x, y, r, 1.3, 0.5, 3),
    punch: 1.2 * hitEnv,
    shake: hitEnv,
    blobs,
  });
};

/** 2:33 The last tone. It settles, shrinks back to a droplet and shuts its eyes. */
const sleep = ({ t, u }: Moment): World => {
  const k = smooth(u / 3.0);
  const r = lerp(0.165, 0.05, k);
  const down = smooth(u / 2.2);
  return world({
    zoom: lerp(1, 2.3, k),
    camY: lerp(0, GROUND + 0.07, k),
    ground: 0.75 * smooth(u / 1.4),
    aura: 0.1 + 0.3 * (1 - k),
    dust: 0.25,
    glow: 0.25,
    wave: 0.03 * (1 - k),
    blobs: [
      blob({
        y: lerp(0.02, GROUND + r, down),
        r,
        wobble: 0.008,
        eye: lerp(0.8, 0.07, smooth((u - 1.1) / 1.4)) * blink(t),
        mouth: 0.3 * (1 - smooth((u - 0.4) / 2.3)),
        mouthW: 0.18,
        lookY: -0.2 * k,
        face: 1,
        color: mixRgb(CORAL, CREAM, k),
      }),
    ],
  });
};

/** The acts in order. `fade` is how long each takes to blend in from the last. */
export const ACTS: Act[] = [
  { at: 0, fade: 0, play: wake },
  { at: 9.27, fade: 0.15, play: inhale },
  { at: 13.58, fade: 0.05, play: pop },
  { at: 15.77, fade: 0.25, play: beat },
  { at: 31.92, fade: 0.6, play: journey },
  { at: 47.05, fade: 0.5, play: crew },
  { at: 63.54, fade: 0.8, play: melt },
  { at: 78.6, fade: 0.6, play: rise },
  { at: 85.31, fade: 0.12, play: electric },
  { at: 92.65, fade: 0.2, play: flight },
  { at: 120.05, fade: 0.5, play: breath },
  { at: 121.98, fade: 0.1, play: giant },
  { at: 137.25, fade: 0.08, play: chopped },
  { at: 144.05, fade: 0.1, play: everything },
  { at: 152.79, fade: 0.9, play: sleep },
];

const starts = ACTS.map((act) => audioAt(act.at - 1e-4, false));

const playAct = (index: number, t: number, a: AudioFrame): World => {
  const act = ACTS[index];
  const start = starts[index];
  const end = index + 1 < ACTS.length ? ACTS[index + 1].at : TRACK_SECONDS;
  return act.play({
    t,
    u: t - act.at,
    left: end - t,
    a,
    hit: a.hit.count - start.hit.count,
    snap: a.snap.count - start.snap.count,
    any: a.any.count - start.any.count,
    beat: a.beat.count - start.beat.count,
    flow: a.flowLoud - start.flowLoud,
  });
};

/** The world at time t: the current act, blended in from the one before. */
export const worldAt = (t: number, a: AudioFrame): World => {
  let index = 0;
  for (let i = 0; i < ACTS.length; i++) if (ACTS[i].at <= t) index = i;
  const act = ACTS[index];
  let w = playAct(index, t, a);
  if (index > 0 && act.fade > 0 && t - act.at < act.fade) {
    w = mixWorld(playAct(index - 1, t, a), w, smooth((t - act.at) / act.fade));
  }
  return { ...w, scrollX: scrollX(t), scrollY: scrollY(t) };
};

export const directBlob: Director = (t, a) => {
  const w = worldAt(t, a);
  const snapEnv = env(a.snap.since, 9) * a.snap.strength;
  const angle = hash(a.hit.count + 3) * Math.PI * 2;
  const shake = 0.005 * w.shake;
  return {
    fragment: BLOB_SHADER,
    uniforms: worldUniforms(w, t),
    zoom: 0.035 * w.punch,
    split: (0.003 + 0.012 * snapEnv) * w.fringe,
    shake: [Math.cos(angle) * shake, Math.sin(angle) * shake],
    bloom: 0.55,
  };
};

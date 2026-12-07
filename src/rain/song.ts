/**
 * The analysed song, as numbers the scenes can ask for at any time.
 *
 * `data/song.json` is written by `tools/analyze-song.py` from the four stems
 * of the track. Nothing here touches the audio file, so a frame is a pure
 * function of its time and renders the same in any order.
 */
import raw from "./data/song.json";

type HitList = number[][];

const decode = (text: string): Uint8Array => {
  const bin = atob(text);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
};

export const SONG_SECONDS = raw.duration;
const RATE = raw.rate;
const FRAMES = raw.frames;
const NOTE_RATE = raw.noteRate;
const NOTE_FRAMES = raw.noteFrames;
export const KEY_LOW = raw.keyLow;
export const N_KEYS = raw.nKeys;
const PITCH_LOW = raw.pitchLow;

const loud = decode(raw.loud);
const env = decode(raw.env);
const keys = decode(raw.keys);
const pitchTracks = {
  lead: decode(raw.lead),
  voice: decode(raw.voice),
  bass: decode(raw.bassline),
};

const lerp = (a: number, b: number, f: number) => a + (b - a) * f;

const sample = (
  data: Uint8Array,
  stride: number,
  offset: number,
  t: number,
): number => {
  const x = Math.min(Math.max(t * RATE, 0), FRAMES - 1);
  const i = Math.floor(x);
  const j = Math.min(i + 1, FRAMES - 1);
  return (
    lerp(data[i * stride + offset], data[j * stride + offset], x - i) / 255
  );
};

/** Envelopes, 0..1. */
export const level = {
  loud: (t: number) => sample(loud, 1, 0, t),
  drums: (t: number) => sample(env, 4, 0, t),
  bass: (t: number) => sample(env, 4, 1, t),
  other: (t: number) => sample(env, 4, 2, t),
  vocals: (t: number) => sample(env, 4, 3, t),
};

export type Stem = keyof typeof level;

/** Average of an envelope over a stretch of the song. */
export const average = (stem: Stem, from: number, to: number): number => {
  let sum = 0;
  let n = 0;
  for (let t = from; t <= to; t += 1 / 30, n++) sum += level[stem](t);
  return n ? sum / n : 0;
};

export type Hit = {
  /** Hits so far. */
  count: number;
  /** Seconds since the last one (large before the first). */
  since: number;
  /** Strength of the last one, 0..1. */
  strength: number;
  /** Seconds until the next one (large after the last). */
  until: number;
  /** Strength of the next one. */
  nextStrength: number;
};

const FAR = 99;

const hitAt = (list: HitList, t: number): Hit => {
  let lo = 0;
  let hi = list.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (list[mid][0] <= t) lo = mid + 1;
    else hi = mid;
  }
  const last = lo - 1;
  return {
    count: last + 1,
    since: last >= 0 ? t - list[last][0] : FAR,
    strength: last >= 0 ? list[last][1] : 0,
    until: lo < list.length ? list[lo][0] - t : FAR,
    nextStrength: lo < list.length ? list[lo][1] : 0,
  };
};

const strong = (list: HitList, min: number): HitList =>
  list.filter((e) => e[1] >= min);

const LISTS = {
  kick: strong(raw.kick, 0.3),
  snare: strong(raw.snare, 0.3),
  tom: strong(raw.tom, 0.3),
  hat: strong(raw.hat, 0.25),
  beat: raw.beat as HitList,
};

export type Drum = keyof typeof LISTS;

export const hit = (drum: Drum, t: number): Hit => hitAt(LISTS[drum], t);

/** The hits of one drum inside a stretch of the song, as [time, strength]. */
export const hitsBetween = (drum: Drum, from: number, to: number): HitList =>
  LISTS[drum].filter((e) => e[0] >= from && e[0] < to);

/** How hard semitone `k` above KEY_LOW sounds in the guitar-and-keys stem. */
export const keyAt = (k: number, t: number): number => {
  const x = Math.min(Math.max(t * NOTE_RATE, 0), NOTE_FRAMES - 1);
  const i = Math.floor(x);
  const j = Math.min(i + 1, NOTE_FRAMES - 1);
  return lerp(keys[i * N_KEYS + k], keys[j * N_KEYS + k], x - i) / 255;
};

export type Line = keyof typeof pitchTracks;

/**
 * The pitch of a single line as a MIDI note number, or 0 when it is silent.
 * No interpolation: a glide between two notes that was never played would
 * look wrong on a fretboard.
 */
export const pitch = (line: Line, t: number): number => {
  const i = Math.min(Math.max(Math.round(t * NOTE_RATE), 0), NOTE_FRAMES - 1);
  const v = pitchTracks[line][i];
  return v === 0 ? 0 : PITCH_LOW + (v - 1) / 4;
};

/**
 * The last pitch heard at or before `t`, looking back at most `reach` seconds,
 * with how long ago it was. Keeps a hand on the neck between two notes.
 */
export const lastPitch = (
  line: Line,
  t: number,
  reach = 1.5,
): { midi: number; age: number } => {
  const start = Math.min(
    Math.max(Math.round(t * NOTE_RATE), 0),
    NOTE_FRAMES - 1,
  );
  const stop = Math.max(0, start - Math.round(reach * NOTE_RATE));
  for (let i = start; i >= stop; i--) {
    const v = pitchTracks[line][i];
    if (v !== 0) {
      return { midi: PITCH_LOW + (v - 1) / 4, age: (start - i) / NOTE_RATE };
    }
  }
  return { midi: 0, age: FAR };
};

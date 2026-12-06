/**
 * The analysed track, as numbers a shader can use.
 *
 * `data/features.json` is written by `tools/analyze-music.py`: band envelopes,
 * a display spectrum, a low-passed waveform and onset lists, all on a 60 Hz
 * grid. Nothing here touches the audio file, so a frame is a pure function of
 * its time and renders the same in any order.
 */
import raw from "./data/features.json";

type OnsetList = number[][];

const decode = (text: string): Uint8Array => {
  const bin = atob(text);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
};

export const RATE = raw.rate;
export const TRACK_SECONDS = raw.duration;
export const N_SPECTRUM = raw.nSpectrum;
export const N_WAVE = raw.nWave;
/** Rows of spectrum history handed to the shaders, newest first. */
export const N_HISTORY = 64;
/** Seconds between two rows of history. */
const HISTORY_STEP = 1 / 30;

const FRAMES = raw.frames;
const bands = decode(raw.bands);
const loud = decode(raw.loud);
const centroid = decode(raw.centroid);
const spectrum = decode(raw.spectrum);
const wave = decode(raw.wave);

/** Running sums, so motion can speed up with the music and still be seekable. */
const integrate = (value: (i: number) => number): Float32Array => {
  const out = new Float32Array(FRAMES + 1);
  for (let i = 0; i < FRAMES; i++) out[i + 1] = out[i] + value(i) / RATE;
  return out;
};
const flowLoud = integrate((i) => loud[i] / 255);
const flowLow = integrate((i) => (bands[i * 5] + bands[i * 5 + 1]) / 510);
const flowHigh = integrate((i) => (bands[i * 5 + 3] + bands[i * 5 + 4]) / 510);

/** One-second average of the loudness, centred on the frame. */
const energy = (() => {
  const out = new Float32Array(FRAMES);
  const half = RATE / 2;
  for (let i = 0; i < FRAMES; i++) {
    const a = Math.max(0, i - half);
    const b = Math.min(FRAMES, i + half);
    out[i] = (flowLoud[b] - flowLoud[a]) / ((b - a) / RATE);
  }
  return out;
})();

const position = (t: number) => {
  const x = Math.min(Math.max(t * RATE, 0), FRAMES - 1);
  const i = Math.floor(x);
  return { i, j: Math.min(i + 1, FRAMES - 1), f: x - i };
};

const lerp = (a: number, b: number, f: number) => a + (b - a) * f;

const sample = (
  data: Uint8Array,
  stride: number,
  offset: number,
  t: number,
): number => {
  const { i, j, f } = position(t);
  return lerp(data[i * stride + offset], data[j * stride + offset], f) / 255;
};

const sampleFloat = (data: Float32Array, t: number): number => {
  const x = Math.min(Math.max(t * RATE, 0), data.length - 1);
  const i = Math.floor(x);
  return lerp(data[i], data[Math.min(i + 1, data.length - 1)], x - i);
};

/** How many of the most recent onsets are handed to a shader. */
export const N_RECENT = 8;

export type Pulse = {
  /** Onsets so far. */
  count: number;
  /** Seconds since the last one (large before the first). */
  since: number;
  /** Strength of the last one, 0..1. */
  strength: number;
  /** Seconds until the next one (large after the last). */
  until: number;
  /** Seconds since each of the last N_RECENT onsets, newest first. */
  recent: Float32Array;
  /** Their strengths. */
  recentStrength: Float32Array;
};

const FAR = 99;

const pulseAt = (list: OnsetList, t: number, minStrength = 0): Pulse => {
  // Last onset at or before t.
  let lo = 0;
  let hi = list.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (list[mid][0] <= t) lo = mid + 1;
    else hi = mid;
  }
  const last = lo - 1;
  const recent = new Float32Array(N_RECENT).fill(FAR);
  const recentStrength = new Float32Array(N_RECENT);
  for (let k = 0, i = last; k < N_RECENT && i >= 0; i--) {
    if (list[i][1] < minStrength) continue;
    recent[k] = t - list[i][0];
    recentStrength[k] = list[i][1];
    k++;
  }
  return {
    count: last + 1,
    since: last >= 0 ? t - list[last][0] : FAR,
    strength: last >= 0 ? list[last][1] : 0,
    until: lo < list.length ? list[lo][0] - t : FAR,
    recent,
    recentStrength,
  };
};

const strong = (list: OnsetList, min: number): OnsetList =>
  list.filter((e) => e[1] >= min);

/** Onsets, thinned to the ones worth a visible reaction. */
const LOW = strong(raw.low, 0.3);
const SNAP = strong(raw.snap, 0.4);
const TICK = strong(raw.tick, 0.3);
const ANY = strong(raw.any, 0.2);
/** The big hits only: scene-level punches. */
const HIT = strong(raw.low, 0.6);
/** The tracked pulse of the track. */
const BEAT: OnsetList = raw.beat;

export const onsetTimes = {
  low: LOW.map((e) => e[0]),
  hit: HIT.map((e) => e[0]),
  any: ANY.map((e) => e[0]),
};

export type AudioFrame = {
  sub: number;
  bass: number;
  mid: number;
  high: number;
  air: number;
  loud: number;
  centroid: number;
  energy: number;
  flowLoud: number;
  flowLow: number;
  flowHigh: number;
  low: Pulse;
  snap: Pulse;
  tick: Pulse;
  any: Pulse;
  hit: Pulse;
  beat: Pulse;
  /** N_SPECTRUM bytes. */
  spectrum: Uint8Array;
  /** N_WAVE bytes, 128 is zero. */
  wave: Uint8Array;
  /** N_HISTORY rows of N_SPECTRUM bytes, newest first. */
  history: Uint8Array;
};

const spectrumRow = (t: number, out: Uint8Array, offset: number) => {
  const { i, j, f } = position(t);
  const silent = t < 0;
  for (let b = 0; b < N_SPECTRUM; b++) {
    out[offset + b] = silent
      ? 0
      : lerp(spectrum[i * N_SPECTRUM + b], spectrum[j * N_SPECTRUM + b], f);
  }
};

/**
 * The track at one moment. Pass `history: false` when only the levels and
 * onsets are needed: the spectrum history is the costly part.
 */
export const audioAt = (t: number, history_ = true): AudioFrame => {
  const spec = new Uint8Array(N_SPECTRUM);
  spectrumRow(t, spec, 0);

  const history = new Uint8Array(N_SPECTRUM * N_HISTORY);
  for (let r = 0; history_ && r < N_HISTORY; r++) {
    spectrumRow(t - r * HISTORY_STEP, history, r * N_SPECTRUM);
  }

  const { i, j, f } = position(t);
  const w = new Uint8Array(N_WAVE);
  for (let k = 0; k < N_WAVE; k++) {
    w[k] = lerp(wave[i * N_WAVE + k], wave[j * N_WAVE + k], f);
  }

  return {
    sub: sample(bands, 5, 0, t),
    bass: sample(bands, 5, 1, t),
    mid: sample(bands, 5, 2, t),
    high: sample(bands, 5, 3, t),
    air: sample(bands, 5, 4, t),
    loud: sample(loud, 1, 0, t),
    centroid: sample(centroid, 1, 0, t),
    energy: sampleFloat(energy, t),
    flowLoud: sampleFloat(flowLoud, t),
    flowLow: sampleFloat(flowLow, t),
    flowHigh: sampleFloat(flowHigh, t),
    low: pulseAt(LOW, t),
    snap: pulseAt(SNAP, t),
    tick: pulseAt(TICK, t),
    any: pulseAt(ANY, t),
    hit: pulseAt(HIT, t),
    beat: pulseAt(BEAT, t),
    spectrum: spec,
    wave: w,
    history,
  };
};

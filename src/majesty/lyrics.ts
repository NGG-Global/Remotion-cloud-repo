/**
 * Word timings for the vocal, in seconds from the start of the track.
 *
 * Derived from three local speech-recognition passes over the recording and
 * then corrected by hand against a spectrogram: recognisers place the first
 * word of each line 150-400 ms early on sung material, so every line's pickup
 * was moved to where the voice actually enters.
 *
 * The three "pretty nice girl" lines share one rhythm, so they are stored as
 * an offset table and a start time each.
 */

/** Offsets from "Her" for the refrain. */
const REFRAIN = {
  her: 0,
  majesty: 0.22,
  is: 0.52,
  a: 0.63,
  pretty: 0.75,
  nice: 0.96,
  girl: 1.27,
} as const;

export type RefrainCue = { [K in keyof typeof REFRAIN]: number };

const refrain = (start: number): RefrainCue => ({
  her: start + REFRAIN.her,
  majesty: start + REFRAIN.majesty,
  is: start + REFRAIN.is,
  a: start + REFRAIN.a,
  pretty: start + REFRAIN.pretty,
  nice: start + REFRAIN.nice,
  girl: start + REFRAIN.girl,
});

export const CUE = {
  /** The orphaned chord that opens the track. */
  chord: 0.35,
  /** The guitar picks up. */
  guitar: 2.1,

  l1: refrain(2.52),
  l2: {
    but: 4.18,
    she: 4.3,
    doesnt: 4.43,
    have: 4.72,
    a: 4.9,
    lot: 5.04,
    to: 5.23,
    say: 5.42,
  },
  l3: refrain(7.3),
  l4: {
    but: 8.98,
    she: 9.12,
    changes: 9.22,
    from: 9.5,
    day1: 9.72,
    to: 9.91,
    day2: 10.12,
  },
  l5: {
    i: 11.9,
    wanna: 11.98,
    tell: 12.18,
    her: 12.38,
    that: 12.53,
    i2: 12.68,
    love: 12.84,
    her2: 13.03,
    a: 13.17,
    lot: 13.34,
  },
  l6: {
    but: 13.6,
    i: 13.88,
    gotta: 14.03,
    get: 14.26,
    a: 14.46,
    belly: 14.62,
    full: 14.84,
    of: 15.05,
    wine: 15.22,
  },
  l7: refrain(16.84),
  l8: {
    someday: 18.46,
    im: 18.8,
    gonna: 19.1,
    make: 19.27,
    her: 19.54,
    mine: 19.66,
    oh: 20.08,
    yeah: 20.27,
  },
  l9: {
    someday: 20.6,
    im: 21.2,
    gonna: 21.43,
    make: 21.57,
    her: 21.79,
    mine: 21.94,
  },
  /** The recording is cut off mid-phrase; the last chord never arrives. */
  cut: 22.95,
} as const;

/** Guitar pulse, measured between the vocal lines. */
export const BEAT = 0.3;

/** Scene boundaries, each placed just ahead of the line's first word. */
export const SCENE = {
  l1: 0,
  l2: 4.15,
  l3: 7.18,
  l4: 8.95,
  l5: 11.8,
  l6: 13.5,
  l7: 16.72,
  l8: 18.42,
  l9: 20.52,
  end: CUE.cut,
  total: 24.5,
} as const;

/**
 * Word timings for the vocal, in seconds of the source file (which opens with
 * 6.5 s of digital silence — see `LEAD`).
 *
 * Taken from two local speech-recognition passes and corrected against a
 * spectrogram. The first word of each line and the multi-tracked day names
 * ("Tuesday", "Thursday") were placed by hand from the spectrogram, because
 * the recognisers disagree there by several tenths of a second.
 */

/** Seconds of the file skipped before the film starts. */
export const LEAD = 6.2;

/** Band pulse through the verses and the guitar outro. */
export const BEAT = 0.4545;

export const CUE = {
  /** Solo piano chords of the introduction. */
  piano: [6.69, 7.14, 8.04, 8.94, 9.84, 10.72, 11.59, 12.0, 12.16, 12.44],
  /** The band's first hit. */
  hit: 13.28,

  mon: {
    i: 13.76,
    go: 13.92,
    out: 14.2,
    to: 14.45,
    work: 14.62,
    on: 14.92,
    monday: 15.08,
    morning: 15.48,
  },
  tue: {
    tuesday: 16.03,
    i: 17.68,
    go: 18.06,
    off: 18.27,
    to: 18.54,
    honey: 18.7,
    moon: 19.05,
  },
  back: {
    ill: 20.85,
    be: 21.24,
    back: 21.42,
    again: 21.62,
    before: 22.05,
    its: 22.42,
    time: 22.72,
    for: 23.02,
    sunny: 23.24,
    down: 23.5,
  },
  laze: {
    ill: 24.2,
    be: 24.52,
    lazing: 24.62,
    on: 25.06,
    a: 25.4,
    sunday: 25.54,
    afternoon: 25.92,
    hit: 27.42,
  },
  wed: {
    bicycling: 28.35,
    on: 28.95,
    every: 29.24,
    wednesday: 29.62,
    evening: 29.96,
  },
  thu: {
    thursday: 30.65,
    band: 31.97,
    i: 32.25,
    go: 32.6,
    waltzing: 32.84,
    to: 33.38,
    the: 33.68,
    zoo: 33.8,
  },
  london: {
    i: 35.8,
    come: 36.2,
    from: 36.65,
    london: 36.98,
    town: 37.4,
    im: 37.92,
    just: 38.24,
    an: 38.9,
    ordinary: 39.08,
    guy: 40.04,
  },
  fri: {
    fridays: 42.2,
    i: 42.66,
    go: 43.13,
    painting: 43.36,
    in: 43.92,
    the: 44.55,
    louvre: 44.82,
    louvreEnd: 47.3,
  },
  sat: {
    im: 47.9,
    bound: 48.32,
    to: 48.62,
    be: 48.82,
    proposing: 49.05,
    on: 49.65,
    a: 50.08,
    saturday: 50.22,
    night: 50.68,
    there: 51.16,
    he: 51.38,
    goes: 51.58,
    again: 51.78,
  },
  sun: {
    ill: 51.96,
    lazing1: 52.05,
    on1: 52.46,
    a1: 52.82,
    sunday1: 52.94,
    lazing2: 53.38,
    on2: 54.36,
    a2: 54.68,
    sunday2: 54.8,
    lazing3: 55.25,
    on3: 56.1,
    a3: 56.46,
    sunday3: 56.58,
    after: 57.0,
    noon: 57.5,
  },
  /** Guitar outro. */
  solo: 58.43,
  /** The last chord. */
  final: 73.08,
} as const;

/** Scene boundaries in file time. */
export const SCENE = {
  intro: LEAD,
  mon: CUE.hit,
  tue: 15.98,
  back: 20.5,
  laze: 24.1,
  wed: CUE.laze.hit,
  thu: 30.62,
  london: 35.4,
  fri: 41.9,
  sat: 47.86,
  sun: 52.0,
  outro: CUE.solo,
  end: 74.6,
} as const;

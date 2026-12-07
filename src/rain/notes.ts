/**
 * What the guitar, the bass and the keyboards play, note by note.
 *
 * `data/notes.json` is written by `tools/transcribe-band.py` from the stems of
 * the three instruments. A note has a start and an end, so a hand can be on
 * its way before the note and stay down for as long as it rings.
 */
import raw from "./data/notes.json";
import { smooth } from "./math";

type Timed = { t: number; end: number };

/** A note on a string. */
export type Fretted = Timed & {
  midi: number;
  /** 0 is the lowest string. */
  string: number;
  /** 0 is the open string. */
  fret: number;
  /** 0 is the first finger; -1 for an open string. */
  finger: number;
  /** How hard it was played, 0..1. */
  strength: number;
  /** Tenths of a semitone the string is pushed sharp, `RATE` times a second. */
  bend?: number[];
};

/** A note on the keyboard. */
export type Pressed = Timed & {
  midi: number;
  /** 0 is the left hand. */
  hand: number;
  /** 0 is the finger on the lowest key of that hand. */
  finger: number;
  strength: number;
};

/** A value that changes at given times: [time, value], in order. */
export type Track = number[][];

const RATE = raw.rate;
export const KEY_LOW = raw.keyLow;
/** Five octaves and the C on top. */
export const N_KEYS = 61;

type RawNote = (number | number[])[];

const fretted = (list: RawNote[]): Fretted[] =>
  list.map((n) => ({
    t: n[0] as number,
    end: n[1] as number,
    midi: n[2] as number,
    string: n[3] as number,
    fret: n[4] as number,
    finger: n[5] as number,
    strength: n[6] as number,
    bend: n[7] as number[] | undefined,
  }));

const longest = (list: Timed[]) =>
  list.reduce((most, n) => Math.max(most, n.end - n.t), 0);

const part = <T extends Timed>(notes: T[]) => ({
  notes,
  longest: longest(notes),
});

export const LINES = {
  guitar: {
    ...part(fretted(raw.guitar.notes as RawNote[])),
    hand: raw.guitar.hand as Track,
  },
  bass: {
    ...part(fretted(raw.bass.notes as RawNote[])),
    hand: raw.bass.hand as Track,
  },
};

export type LineId = keyof typeof LINES;

export const KEYS = {
  ...part(
    (raw.keys.notes as number[][]).map(
      (n): Pressed => ({
        t: n[0],
        end: n[1],
        midi: n[2],
        hand: n[3],
        finger: n[4],
        strength: n[5],
      }),
    ),
  ),
  hands: raw.keys.hands as Track[],
};

/** Index of the last item that starts at or before `t`; -1 before the first. */
const lastAt = (count: number, start: (i: number) => number, t: number) => {
  let lo = 0;
  let hi = count;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (start(mid) <= t) lo = mid + 1;
    else hi = mid;
  }
  return lo - 1;
};

/**
 * The notes that sound at `t`, widened by `ahead` seconds before each note
 * and `after` seconds past its end. In the order they were played.
 */
export const sounding = <T extends Timed>(
  played: { notes: T[]; longest: number },
  t: number,
  ahead = 0,
  after = 0,
): T[] => {
  const { notes } = played;
  const out: T[] = [];
  const oldest = t - after - played.longest;
  for (
    let i = lastAt(notes.length, (k) => notes[k].t, t + ahead);
    i >= 0 && notes[i].t >= oldest;
    i--
  ) {
    if (notes[i].end + after > t) out.push(notes[i]);
  }
  return out.reverse();
};

/** The last note begun at or before `t` and the one that follows it. */
export const neighbours = <T extends Timed>(
  notes: T[],
  t: number,
): { index: number; last?: T; next?: T } => {
  const index = lastAt(notes.length, (k) => notes[k].t, t);
  return { index, last: notes[index], next: notes[index + 1] };
};

/**
 * A track read the way a hand moves: it stays where it is, sets off shortly
 * before the next change and arrives exactly on it. `lead` is the longest the
 * trip may take.
 */
export const glide = (track: Track, t: number, lead: number): number => {
  if (!track.length) return 0;
  const i = lastAt(track.length, (k) => track[k][0], t);
  const here = track[Math.max(i, 0)][1];
  const next = track[i + 1];
  if (!next) return here;
  const since = i >= 0 ? next[0] - track[i][0] : lead;
  const trip = Math.min(lead, since * 0.6);
  return here + (next[1] - here) * smooth(1 - (next[0] - t) / trip);
};

/** How far a note is bent at `t`, in semitones. */
export const bendAt = (note: Fretted, t: number): number => {
  const { bend } = note;
  if (!bend) return 0;
  const x = Math.min(Math.max((t - note.t) * RATE, 0), bend.length - 1);
  const i = Math.floor(x);
  const j = Math.min(i + 1, bend.length - 1);
  return (bend[i] + (bend[j] - bend[i]) * (x - i)) / 10;
};

/**
 * The film as a list of shots, and the small language the script is written
 * in: `lyric()` for a card of words, `band()` for the instruments.
 *
 * A lyric card takes its words from the lyric in order and refuses a word that
 * is not the next one on the sheet, so the script cannot drift from the text.
 */
import type { GroundId } from "./Ground";
import { keyOf, WORDS } from "./lyrics";
import { PaletteId, PALETTES } from "./palette";
import { SONG_SECONDS } from "./song";
import type { DecorId } from "./type/Decor";
import type { FaceId } from "./type/faces";
import { Enter, Idle, LEAD } from "./type/fx";
import { block, Box, Placed, solo, stairs, WordIn } from "./type/layout";
import type { ShotWord } from "./type/Word";

export type WipeId = "cut" | "circle" | "drip" | "slash" | "up";

export type StageId =
  | "drums"
  | "guitar"
  | "bass"
  | "keys"
  | "band"
  | "choir"
  | "duo"
  | "bow"
  /** Nothing on stage: a ground for a caption. */
  | "empty";

export type Shot = {
  from: number;
  to: number;
  pal: PaletteId;
  ground: GroundId;
  wipe: WipeId;
  /** 0 = dry, 1 = pouring. */
  rain: number;
  /** Lyric card. */
  words?: ShotWord[];
  /** Tilt of the whole card in degrees. */
  tilt?: number;
  /** Band shot. */
  stage?: StageId;
  /** Words drawn over a band shot. */
  over?: ShotWord[];
};

type Fx = {
  enter?: Enter;
  idle?: Idle;
  decor?: DecorId[];
  echo?: number;
  /** Index into the palette's fills. */
  fill?: number;
};

/** What a word does by default, wherever it is sung. */
const BY_WORD: Record<string, Fx> = {
  rain: { enter: "drop", idle: "drip", decor: ["drops"], fill: 2 },
  down: { enter: "drop", idle: "sink", decor: ["splash", "arrows"] },
  wish: { enter: "rise", idle: "float", decor: ["sparkles"], fill: 1 },
  ooh: { enter: "spell", idle: "ooh", decor: ["rings"] },
  oh: { enter: "spell", idle: "ooh", decor: ["rings"] },
  yeah: { enter: "slam", idle: "wobble", decor: ["burst"], fill: 1 },
  yes: { enter: "pop", decor: ["check"] },
  no: { enter: "slam", idle: "shake", decor: ["cross"] },
  never: { enter: "slam", idle: "shake" },
  "didn't": { idle: "shake", decor: ["cross"] },
  pain: { enter: "slam", idle: "shake", decor: ["bolts"], fill: 3 },
  hurt: { idle: "shake", decor: ["bolts"] },
  again: { enter: "slide", echo: 3 },
  friend: { decor: ["smile"] },
  time: { decor: ["clock"] },
  sight: { decor: ["eyes"] },
  see: { decor: ["eyes"] },
  why: { enter: "swing", idle: "wobble", decor: ["questions"], fill: 1 },
  "wonderin'": { idle: "float", decor: ["questions"] },
  me: { decor: ["underline"] },
  right: { decor: ["check"] },
  gone: { idle: "ghost" },
  hanging: { enter: "swing", idle: "pendulum", decor: ["strings"] },
  inside: { enter: "slam", decor: ["hug"] },
  eating: { idle: "chew", decor: ["bite"] },
  through: { enter: "slide" },
  night: { decor: ["moon"] },
  day: { decor: ["sun"], fill: 1 },
  waiting: { enter: "spell", decor: ["dots"] },
  sign: { decor: ["sign"] },
  realize: { decor: ["sparkles"] },
  heart: { idle: "beat", decor: ["hearts"], fill: 3 },
  hearts: { idle: "beat", decor: ["hearts"], fill: 3 },
  hold: { decor: ["hug"] },
  over: { enter: "arc" },
  now: { enter: "slam" },
  girl: { decor: ["hearts"] },
  life: { decor: ["sparkles"] },
};

export type CardOptions = {
  pal: PaletteId;
  ground?: GroundId;
  wipe?: WipeId;
  rain?: number;
  layout?: "block" | "solo" | "stairs";
  /** One face per row, repeated if there are more rows. */
  faces?: FaceId[];
  /** One fill index per row, repeated. */
  fills?: number[];
  /** Keep the case of the lyric sheet instead of capitals. */
  asWritten?: boolean;
  /** Default entrance of the card's words. */
  enter?: Enter;
  tilt?: number;
  box?: Box;
  align?: "left" | "center" | "right";
  uniform?: boolean;
  maxRow?: number;
  /** Overrides for single words of this card, by word. */
  fx?: Record<string, Fx>;
  /** Start of the shot, when it should not follow from its first word. */
  from?: number;
};

const DEFAULT_BOX: Box = { x: 90, y: 70, w: 1100, h: 560 };

const list: Shot[] = [];
let cursor = 0;
let seed = 1;

const take = (written: string): { text: string; t: number; end: number } => {
  const sung = WORDS[cursor];
  if (!sung || sung.key !== keyOf(written)) {
    throw new Error(
      `Script and lyric disagree at word ${cursor}: script has "${written}", lyric has "${sung?.text}"`,
    );
  }
  cursor++;
  return sung;
};

const build = (rows: string, o: CardOptions) => {
  const faces = o.faces ?? ["bagel"];
  const fills = o.fills ?? [0];
  const pal = PALETTES[o.pal];
  const sung: { text: string; t: number; end: number; row: number }[] = [];
  const grid: WordIn[][] = rows.split("|").map((row, r) =>
    row
      .trim()
      .split(/\s+/)
      .map((written) => {
        const s = take(written);
        sung.push({ ...s, row: r });
        return {
          text: o.asWritten ? s.text : s.text.toUpperCase(),
          face: faces[r % faces.length],
        };
      }),
  );
  const box = o.box ?? DEFAULT_BOX;
  const flat = grid.flat();
  const placed: Placed[] =
    o.layout === "solo"
      ? solo(flat, box)
      : o.layout === "stairs"
        ? stairs(flat, box)
        : block(grid, box, {
            align: o.align,
            uniform: o.uniform,
            maxRow: o.maxRow,
          });
  return placed.map((p, i): ShotWord => {
    const s = sung[i];
    const key = keyOf(s.text);
    const fx = { ...BY_WORD[key], ...o.fx?.[key] };
    return {
      ...p,
      t: s.t,
      end: s.end,
      until: 0,
      enter: fx.enter ?? o.enter ?? "pop",
      idle: fx.idle ?? "bob",
      decor: fx.decor ?? [],
      echo: fx.echo ?? 0,
      fill: pal.fills[
        (fx.fill ?? fills[s.row % fills.length]) % pal.fills.length
      ],
      seed: seed++,
    };
  });
};

/** A card of lyric: rows separated by `|`, words exactly as on the sheet. */
export const lyric = (rows: string, o: CardOptions) => {
  const words = build(rows, o);
  const first = words[0];
  const prev = list[list.length - 1];
  const prevLast = prev?.words?.[prev.words.length - 1];
  // Early enough for the wipe to finish before the first word arrives.
  let from = first.t - Math.max(0.42, LEAD[first.enter] + 0.2);
  if (prevLast)
    from = Math.max(from, Math.min(prevLast.t + 0.4, first.t - 0.1));
  list.push({
    from: o.from ?? from,
    to: 0,
    pal: o.pal,
    ground: o.ground ?? "dots",
    wipe: o.wipe ?? "cut",
    rain: o.rain ?? 0,
    words,
    tilt: o.tilt,
  });
  if (o.layout === "solo") {
    words.forEach((w, i) => {
      w.until = words[i + 1] ? words[i + 1].t - LEAD[words[i + 1].enter] : 0;
    });
  }
};

/** The instruments, from `from` until the next shot. */
export const band = (
  from: number,
  stage: StageId,
  o: { pal: PaletteId; ground?: GroundId; wipe?: WipeId; rain?: number },
) => {
  list.push({
    from,
    to: 0,
    pal: o.pal,
    ground: o.ground ?? "rays",
    wipe: o.wipe ?? "circle",
    rain: o.rain ?? 0,
    stage,
  });
};

/** Words laid over the band shot that was just added: not from the lyric. */
export const caption = (
  rows: {
    text: string;
    t: number;
    face: FaceId;
    fill: number;
    enter?: Enter;
    idle?: Idle;
    decor?: DecorId[];
  }[][],
  box: Box,
) => {
  const shot = list[list.length - 1];
  const pal = PALETTES[shot.pal];
  const flat = rows.flat();
  const placed = block(
    rows.map((row) => row.map((w) => ({ text: w.text, face: w.face }))),
    box,
    { maxRow: 0.7 },
  );
  shot.over = placed.map((p, i) => ({
    ...p,
    t: flat[i].t,
    end: flat[i].t + 0.8,
    until: 0,
    enter: flat[i].enter ?? "drop",
    idle: flat[i].idle ?? "bob",
    decor: flat[i].decor ?? [],
    echo: 0,
    fill: pal.fills[flat[i].fill % pal.fills.length],
    seed: seed++,
  }));
};

/** Close the list: every shot runs until the next one starts. */
export const finish = (): Shot[] => {
  if (cursor !== WORDS.length) {
    throw new Error(`The script stops at word ${cursor} of ${WORDS.length}`);
  }
  list.forEach((shot, i) => {
    shot.to = list[i + 1]?.from ?? SONG_SECONDS;
    if (shot.to <= shot.from) {
      throw new Error(`Shot ${i} at ${shot.from} does not end after it starts`);
    }
    for (const w of [...(shot.words ?? []), ...(shot.over ?? [])]) {
      if (!w.until) w.until = shot.to + 1;
    }
  });
  return list;
};

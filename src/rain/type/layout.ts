/**
 * Lyric layouts: words in, positioned glyphs out.
 *
 * Every layout is arithmetic on the advance widths in `faces.ts`, so it runs
 * once when the module loads and gives the same answer on every worker.
 */
import { advance, FaceId, FACES, measure } from "./faces";

export type Box = { x: number; y: number; w: number; h: number };

export type WordIn = {
  /** As it is shown: case and punctuation included. */
  text: string;
  face: FaceId;
};

export type Glyph = {
  ch: string;
  /** Left edge, from the left edge of the word, in px. */
  x: number;
  /** Advance in px. */
  w: number;
};

export type Placed = {
  text: string;
  face: FaceId;
  /** Font size in px. */
  size: number;
  /** Left edge and baseline. */
  x: number;
  y: number;
  w: number;
  /** Height of the letters above the baseline. */
  h: number;
  glyphs: Glyph[];
  row: number;
};

const DESCENDERS = /[gjpqy,;]/;

/** Letter height above the baseline, in em: capitals or lowercase with ascenders. */
const rise = (face: FaceId, text: string): number => {
  const f = FACES[face];
  return /[A-Zbdfhklt0-9!?']/.test(text) ? f.cap : f.x;
};

/** Word space, as a share of the face's own. */
const SPACE = 0.9;
/** Extra room after every glyph, in em: the outlines need it. */
const TRACKING = 0.035;

const place = (
  word: WordIn,
  size: number,
  x: number,
  y: number,
  row: number,
): Placed => {
  let pen = 0;
  const glyphs: Glyph[] = [];
  for (const ch of word.text) {
    const w = advance(word.face, ch) * size;
    glyphs.push({ ch, x: pen, w });
    pen += w + TRACKING * size;
  }
  pen -= TRACKING * size;
  return {
    text: word.text,
    face: word.face,
    size,
    x,
    y,
    w: pen,
    h: rise(word.face, word.text) * size,
    glyphs,
    row,
  };
};

/** Natural width of a row at 1 px font size. */
const rowWidth = (row: WordIn[]): number =>
  row.reduce(
    (w, word, i) =>
      w +
      measure(word.face, word.text, TRACKING) +
      (i ? advance(word.face, " ") * SPACE : 0),
    0,
  );

const rowRise = (row: WordIn[]): number =>
  Math.max(...row.map((w) => rise(w.face, w.text)));

const rowDrop = (row: WordIn[]): number =>
  row.some((w) => DESCENDERS.test(w.text)) ? 0.2 : 0;

export type BlockOptions = {
  /** Largest letter height of a row, as a share of the box height. */
  maxRow?: number;
  /** Every row at the size of the smallest one. */
  uniform?: boolean;
  align?: "left" | "center" | "right";
  /** Space between rows, as a share of the smaller neighbour's letter height. */
  gap?: number;
};

/**
 * The poster lock-up: every row is scaled until it is as wide as the box, so a
 * short row comes out huge and a long one small. The stack is then fitted to
 * the height of the box.
 */
export const block = (
  rows: WordIn[][],
  box: Box,
  options: BlockOptions = {},
): Placed[] => {
  const {
    maxRow = 0.6,
    uniform = false,
    align = "center",
    gap = 0.3,
  } = options;

  let sizes = rows.map((row) =>
    Math.min(box.w / rowWidth(row), (box.h * maxRow) / rowRise(row)),
  );
  if (uniform) sizes = sizes.map(() => Math.min(...sizes));

  const height = (s: number[]) =>
    rows.reduce((h, row, i) => {
      const own =
        s[i] * (rowRise(row) + (i < rows.length - 1 ? rowDrop(row) : 0));
      const space =
        i < rows.length - 1
          ? gap * Math.min(s[i] * rowRise(row), s[i + 1] * rowRise(rows[i + 1]))
          : 0;
      return h + own + space;
    }, 0);

  const total = height(sizes);
  if (total > box.h) sizes = sizes.map((s) => (s * box.h) / total);
  const fitted = height(sizes);

  const out: Placed[] = [];
  let top = box.y + (box.h - fitted) / 2;
  rows.forEach((row, r) => {
    const size = sizes[r];
    const width = rowWidth(row) * size;
    let x =
      align === "left"
        ? box.x
        : align === "right"
          ? box.x + box.w - width
          : box.x + (box.w - width) / 2;
    const baseline = top + rowRise(row) * size;
    for (const word of row) {
      const p = place(word, size, x, baseline, r);
      out.push(p);
      x += p.w + advance(word.face, " ") * SPACE * size;
    }
    const next = rows[r + 1];
    top =
      baseline +
      rowDrop(row) * size +
      (next
        ? gap * Math.min(size * rowRise(row), sizes[r + 1] * rowRise(next))
        : 0);
  });
  return out;
};

/** Each word alone, as large as the box allows, all centred on the same spot. */
export const solo = (words: WordIn[], box: Box): Placed[] =>
  words.map((word, i) => {
    const r = rise(word.face, word.text);
    const size = Math.min(
      box.w / measure(word.face, word.text, TRACKING),
      box.h / (r + (DESCENDERS.test(word.text) ? 0.2 : 0)),
    );
    const w = measure(word.face, word.text, TRACKING) * size;
    return place(
      word,
      size,
      box.x + (box.w - w) / 2,
      box.y + (box.h + r * size) / 2,
      i,
    );
  });

/** One word per step, walking down from the top left to the bottom right. */
export const stairs = (words: WordIn[], box: Box): Placed[] => {
  const n = words.length;
  const widest = Math.max(
    ...words.map((w) => measure(w.face, w.text, TRACKING)),
  );
  const tallest = Math.max(...words.map((w) => rise(w.face, w.text)));
  const step = box.h / n;
  const size = Math.min((box.w * 0.52) / widest, (step * 0.78) / tallest);
  return words.map((word, i) => {
    const w = measure(word.face, word.text, TRACKING) * size;
    const x = box.x + (n > 1 ? ((box.w - w) * i) / (n - 1) : (box.w - w) / 2);
    const y = box.y + step * i + (step + tallest * size) / 2;
    return place(word, size, x, y, i);
  });
};

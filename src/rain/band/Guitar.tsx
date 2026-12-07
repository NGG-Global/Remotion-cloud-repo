/**
 * An electric guitar or a bass, drawn lying with the neck to the right, played
 * from the transcription of its stem.
 *
 * The fretting hand comes up from under the neck and stays where it is until a
 * note is out of its reach; then it slides, and arrives on the note. A finger
 * goes down on the string and fret of each note for as long as the note lasts,
 * and pushes the string aside when the note is bent. Only a string that was
 * picked moves, and it rings down as the note does.
 */
import React from "react";
import { decay, hash, lerp, ramp, smooth, TAU } from "../math";
import {
  bendAt,
  Fretted,
  glide,
  LineId,
  LINES,
  neighbours,
  sounding,
} from "../notes";
import { Palette } from "../palette";
import { DARK_WOOD, Glove, ink, METAL, Quaver, WOOD } from "./parts";

type Spec = {
  who: LineId;
  strings: number;
  /** Bridge and nut along the x axis. */
  bridge: number;
  nut: number;
  frets: number;
  /** Half the spread of the strings at the bridge and at the nut. */
  spreadBridge: number;
  spreadNut: number;
  thickness: [number, number];
  /** Where the string is picked. */
  pick: number;
  /** How far a string swings when it is picked hard. */
  swing: number;
};

const GUITAR: Spec = {
  who: "guitar",
  strings: 6,
  bridge: -70,
  nut: 600,
  frets: 21,
  spreadBridge: 24,
  spreadNut: 16,
  thickness: [4.2, 1.8],
  pick: 33,
  swing: 5,
};

const BASS: Spec = {
  who: "bass",
  strings: 4,
  bridge: -80,
  nut: 680,
  frets: 20,
  spreadBridge: 24,
  spreadNut: 17,
  thickness: [6.5, 4],
  pick: 10,
  swing: 7,
};

const fretX = (spec: Spec, n: number) =>
  spec.nut - (spec.nut - spec.bridge) * (1 - Math.pow(2, -n / 12));

/** The longest the hand takes to slide to a new place on the neck. */
const SLIDE = 0.28;
/** A finger is on its way this long before its note, and off this long after. */
const REACH = 0.07;
const LET_GO = 0.07;
/** Pixels a string is pushed aside for a semitone of bend. */
const PUSH = 6;
/** The pick waits this far from the string, on one side or the other. */
const CLEAR = 8;
/** Two notes closer than this are picked down and up; slower ones all down. */
const ALTERNATE = 0.4;

/** Which way the pick crosses the string on each note: 1 is away from the player. */
const strokes = (notes: Fretted[]): number[] => {
  const out: number[] = [];
  notes.forEach((n, i) => {
    out.push(i > 0 && n.t - notes[i - 1].t < ALTERNATE ? -out[i - 1] : 1);
  });
  return out;
};

/** A few of the notes let a quaver go: one at most every half second. */
const released = (notes: Fretted[]): Fretted[] => {
  const out: Fretted[] = [];
  for (const n of notes) {
    if (!out.length || n.t - out[out.length - 1].t >= 0.5) out.push(n);
  }
  return out;
};

const PLAY = {
  guitar: {
    strokes: strokes(LINES.guitar.notes),
    released: released(LINES.guitar.notes),
    picked: LINES.guitar.notes.map((n) => [n.t, n.string]),
  },
  bass: {
    strokes: strokes(LINES.bass.notes),
    released: released(LINES.bass.notes),
    picked: LINES.bass.notes.map((n) => [n.t, n.string]),
  },
};

/** How firmly the finger of a note is down: 0 in the air, 1 on the string. */
const down = (n: Fretted, t: number) =>
  smooth(ramp(t, n.t - REACH, n.t)) *
  (1 - smooth(ramp(t, n.end, n.end + LET_GO)));

/** The note that is ringing on the instrument, if any, and for how long. */
export const ringing = (who: LineId, t: number) => {
  const now = sounding(LINES[who], t);
  const note = now[now.length - 1] as Fretted | undefined;
  return { note, age: note ? t - note.t : 99 };
};

const Finger: React.FC<{
  from: [number, number];
  to: [number, number];
  pal: Palette;
}> = ({ from, to, pal }) => (
  <g>
    <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} {...ink(pal, 18)} />
    <line
      x1={from[0]}
      y1={from[1]}
      x2={to[0]}
      y2={to[1]}
      stroke="#FFFFFF"
      strokeWidth={10.5}
      strokeLinecap="round"
    />
  </g>
);

const BODY =
  "M176,-112 C120,-152 40,-128 -20,-132 C-110,-140 -242,-150 -246,-20 C-250,112 -150,166 -40,150 C20,142 50,120 95,128 C130,134 162,110 150,84 C120,70 110,52 110,30 L110,-30 C110,-60 136,-80 176,-112Z";
const GUARD =
  "M106,-30 C60,-54 -20,-62 -92,-42 C-146,-22 -128,72 -62,104 C0,124 62,98 104,58Z";
const BASS_BODY =
  "M196,-124 C130,-160 40,-126 -30,-130 C-130,-136 -262,-140 -262,-16 C-262,112 -160,160 -50,146 C10,138 50,112 92,118 C126,122 150,104 140,80 C118,68 110,52 110,30 L110,-30 C110,-64 150,-86 196,-124Z";

export const Guitar: React.FC<{
  t: number;
  pal: Palette;
  bass?: boolean;
  /** Body colour. */
  color?: string;
  /** Draw the notes floating off the strings. */
  notes?: boolean;
}> = ({ t, pal, bass = false, color, notes = true }) => {
  const spec = bass ? BASS : GUITAR;
  const line = LINES[spec.who];
  const play = PLAY[spec.who];
  const n = spec.strings;

  const stringY = (s: number, x: number) => {
    const k = (x - spec.bridge) / (spec.nut - spec.bridge);
    const f = n > 1 ? s / (n - 1) - 0.5 : 0;
    return lerp(f * 2 * spec.spreadBridge, f * 2 * spec.spreadNut, k);
  };
  /** A bent string is pushed towards the middle of the neck. */
  const pushed = (note: Fretted) =>
    bendAt(note, t) *
    PUSH *
    down(note, t) *
    (note.fret === 0 ? 0 : note.string >= n / 2 ? -1 : 1);

  const body = color ?? pal.fills[3];
  const neckEnd = fretX(spec, spec.frets + 0.6);
  const half = (x: number) =>
    lerp(
      spec.spreadBridge + 6,
      spec.spreadNut + 5,
      (x - spec.bridge) / (spec.nut - spec.bridge),
    );

  const frets = [];
  for (let f = 1; f <= spec.frets; f++) {
    const x = fretX(spec, f);
    frets.push(
      <line
        key={f}
        x1={x}
        y1={-half(x)}
        x2={x}
        y2={half(x)}
        stroke={METAL}
        strokeWidth={3}
      />,
    );
  }
  const inlays = [3, 5, 7, 9, 12, 15, 17, 19]
    .filter((f) => f <= spec.frets)
    .map((f) => {
      const x = (fretX(spec, f) + fretX(spec, f - 1)) / 2;
      return f === 12 ? (
        <g key={f}>
          <circle cx={x} cy={-9} r={4} fill="#FFF4DC" />
          <circle cx={x} cy={9} r={4} fill="#FFF4DC" />
        </g>
      ) : (
        <circle key={f} cx={x} cy={0} r={4} fill="#FFF4DC" />
      );
    });

  // The strings: the last note picked on each one, while it still rings.
  const heard = sounding(line, t, 0, 0.35);
  const strings = [];
  for (let s = 0; s < n; s++) {
    const note = [...heard].reverse().find((h) => h.string === s);
    const width = lerp(
      spec.thickness[0],
      spec.thickness[1],
      n > 1 ? s / (n - 1) : 0,
    );
    const head = `L${spec.nut + 46 + ((s * 86) / n) * (bass ? 1.2 : 1)},${stringY(s, spec.nut) * 1.3}`;
    const yBridge = stringY(s, spec.bridge);
    const yNut = stringY(s, spec.nut);
    if (!note) {
      strings.push(
        <path
          key={s}
          d={`M${spec.bridge},${yBridge} L${spec.nut},${yNut} ${head}`}
          fill="none"
          stroke="#F4F1EA"
          strokeWidth={width}
          strokeLinejoin="round"
        />,
      );
      continue;
    }
    const age = t - note.t;
    const stop = note.fret ? fretX(spec, note.fret - 0.3) : spec.nut;
    const yStop = stringY(s, stop) + pushed(note);
    const swing =
      spec.swing *
      (0.55 + 0.45 * note.strength) *
      Math.exp(-age / 1.3) *
      decay(t - note.end, 16);
    const mx = (spec.bridge + stop) / 2;
    const my = (yBridge + yStop) / 2;
    // The blur of the string, and the string itself swinging inside it.
    const blur = `M${spec.bridge},${yBridge} Q${mx},${my - 2 * swing} ${stop.toFixed(1)},${yStop.toFixed(1)} Q${mx},${my + 2 * swing} ${spec.bridge},${yBridge}Z`;
    const now = my + 1.5 * swing * Math.cos(TAU * 7.5 * age);
    strings.push(
      <g key={s}>
        <path d={blur} fill={pal.fills[1]} opacity={0.45} />
        <path
          d={`M${spec.bridge},${yBridge} Q${mx},${now.toFixed(1)} ${stop.toFixed(1)},${yStop.toFixed(1)} L${spec.nut},${yNut} ${head}`}
          fill="none"
          stroke={pal.fills[1]}
          strokeWidth={width + 1.2}
          strokeLinejoin="round"
        />
      </g>,
    );
  }

  // The fretting hand: four fingers over four frets, from under the neck.
  const at = glide(line.hand, t, SLIDE);
  const reach = sounding(line, t, REACH, LET_GO);
  const first = fretX(spec, at - 0.35);
  const fourth = fretX(spec, at + 2.65);
  const palmX = (first + fourth) / 2;
  const palmY = half(palmX) + 36;
  const palm = (
    <g>
      <rect
        x={palmX - 21}
        y={palmY + 6}
        width={42}
        height={46}
        rx={9}
        fill="#FFFFFF"
        {...ink(pal, 4.5)}
      />
      <ellipse
        cx={palmX}
        cy={palmY}
        rx={(first - fourth) / 2 + 17}
        ry={25}
        fill="#FFFFFF"
        {...ink(pal, 4.5)}
      />
    </g>
  );
  const fingers = [];
  for (let f = 0; f < 4; f++) {
    const restX = fretX(spec, at + f - 0.35);
    let tip: [number, number] = [restX, half(restX) - 4];
    let firm = 0;
    for (const note of reach) {
      const d = note.finger === f ? down(note, t) : 0;
      if (d <= firm) continue;
      firm = d;
      const x = fretX(spec, note.fret - 0.35);
      tip = [
        lerp(restX, x, d),
        lerp(half(restX) - 4, stringY(note.string, x) + pushed(note), d),
      ];
    }
    fingers.push(
      <Finger
        key={f}
        from={[lerp(restX, palmX, 0.3), palmY - 8]}
        to={tip}
        pal={pal}
      />,
    );
  }

  // The picking hand: over the string of the next note, and through it on time.
  const { index, last, next } = neighbours(line.notes, t);
  const pickAt = glide(play.picked, t, 0.16);
  let side = -CLEAR;
  let lift = 0;
  if (last) {
    const stroke = play.strokes[index];
    side = lerp(-stroke, stroke, smooth((t - last.t) / 0.05)) * CLEAR;
    if ((next ? play.strokes[index + 1] : 1) === stroke) {
      // Back over the string for the next stroke, clear of it this time.
      const back = smooth((t - last.t - 0.14) / 0.2);
      side = lerp(side, -stroke * CLEAR, back);
      lift = Math.sin(Math.PI * back);
    }
  }
  const pickX = spec.pick + lift * 9;
  const pickY = stringY(pickAt, spec.pick) + side;
  const struck = last ? decay(t - last.t, 14) * play.strokes[index] : 0;

  const floating = [];
  if (notes) {
    for (const note of play.released) {
      const a = t - note.t;
      if (a < 0) break;
      if (a > 1.7) continue;
      const seed = note.t * 13.7;
      floating.push(
        <Quaver
          key={note.t}
          x={
            spec.pick -
            60 +
            hash(seed, 1) * 90 +
            a * 26 +
            Math.sin(a * 2.4 + seed) * 9
          }
          y={-84 - a * 78}
          pal={pal}
          color={pal.fills[note.midi % pal.fills.length]}
          scale={0.85 * smooth(a / 0.18)}
          r={Math.sin(a * 2 + seed) * 10}
          opacity={1 - ramp(a, 1.1, 1.7)}
          double={hash(seed, 5) > 0.6}
        />,
      );
    }
  }

  const tuners = [];
  for (let s = 0; s < n; s++) {
    const x = spec.nut + 46 + ((s * 86) / n) * (bass ? 1.2 : 1);
    tuners.push(
      <g key={s}>
        <rect
          x={x - 6}
          y={-58}
          width={12}
          height={20}
          rx={5}
          fill={METAL}
          {...ink(pal, 3.5)}
        />
        <circle
          cx={x}
          cy={stringY(s, spec.nut) * 1.3}
          r={5}
          fill={METAL}
          {...ink(pal, 3)}
        />
      </g>,
    );
  }

  return (
    <g>
      <path d={bass ? BASS_BODY : BODY} fill={body} {...ink(pal, 7)} />
      {bass ? null : <path d={GUARD} fill="#FFF8E7" {...ink(pal, 4)} />}
      {palm}
      {/* Neck and head. */}
      <path
        d={`M${spec.nut - 4},${-spec.spreadNut - 6} C${spec.nut + 30},${-spec.spreadNut - 10} ${spec.nut + 40},-44 ${spec.nut + 70},-46 L${spec.nut + (bass ? 172 : 150)},-40 C${spec.nut + (bass ? 196 : 172)},-36 ${spec.nut + (bass ? 196 : 172)},-8 ${spec.nut + (bass ? 172 : 150)},2 C${spec.nut + 110},16 ${spec.nut + 60},${spec.spreadNut + 12} ${spec.nut - 4},${spec.spreadNut + 6}Z`}
        fill={WOOD}
        {...ink(pal, 6)}
      />
      <path
        d={`M${neckEnd},${-half(neckEnd)} L${spec.nut},${-half(spec.nut)} V${half(spec.nut)} L${neckEnd},${half(neckEnd)}Z`}
        fill={DARK_WOOD}
        {...ink(pal, 6)}
      />
      {frets}
      {inlays}
      <rect
        x={spec.nut - 3}
        y={-half(spec.nut)}
        width={7}
        height={half(spec.nut) * 2}
        fill="#FFF8E7"
        {...ink(pal, 3)}
      />
      {tuners}
      {/* Pickups, bridge, knobs. */}
      {(bass ? [40, -20] : [62, 4, -44]).map((x, k) => (
        <rect
          key={k}
          x={x - 8}
          y={-spec.spreadBridge - 9}
          width={16}
          height={spec.spreadBridge * 2 + 18}
          rx={7}
          fill={pal.ink}
          transform={!bass && k === 2 ? `rotate(-8 ${x} 0)` : undefined}
        />
      ))}
      <rect
        x={spec.bridge - 14}
        y={-spec.spreadBridge - 9}
        width={22}
        height={spec.spreadBridge * 2 + 18}
        rx={5}
        fill={METAL}
        {...ink(pal, 4)}
      />
      {[
        [-118, 62],
        [-84, 96],
        [-140, 102],
      ].map(([x, y], k) => (
        <g key={k}>
          <circle cx={x} cy={y} r={11} fill={METAL} {...ink(pal, 4)} />
          <line
            x1={x}
            y1={y}
            x2={x + 8 * Math.cos(k)}
            y2={y - 8 * Math.sin(k)}
            {...ink(pal, 3)}
          />
        </g>
      ))}
      {strings}
      {fingers}
      <g>
        <path
          d={`M${pickX - 7},${pickY - 17} L${pickX + 7},${pickY - 17} L${pickX},${pickY + 1}Z`}
          fill={pal.fills[1]}
          {...ink(pal, 3)}
        />
        <Glove
          x={pickX}
          y={pickY - 31}
          pal={pal}
          r={180 + struck * 7}
          scale={1.25}
        />
      </g>
      {floating}
    </g>
  );
};

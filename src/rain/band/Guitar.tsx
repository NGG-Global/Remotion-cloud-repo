/**
 * An electric guitar or a bass, drawn lying with the neck to the right.
 *
 * The fretting glove goes where the tracked pitch says the note is, the played
 * string only vibrates between that fret and the bridge, and the picking glove
 * strikes on every new note.
 */
import React from "react";
import { decay, hash, lerp, ramp } from "../math";
import { Palette } from "../palette";
import { lastPitch, level, Line, pitch, SONG_SECONDS } from "../song";
import { DARK_WOOD, Glove, ink, METAL, Quaver, WOOD } from "./parts";

type Spec = {
  line: Line;
  /** MIDI note of each open string, lowest (drawn on top) first. */
  open: number[];
  /** Bridge and nut along the x axis. */
  bridge: number;
  nut: number;
  frets: number;
  /** Half the spread of the strings at the bridge and at the nut. */
  spreadBridge: number;
  spreadNut: number;
  /** The frets a player would rather use, lowest and highest. */
  comfort: [number, number];
  thickness: [number, number];
};

const GUITAR: Spec = {
  line: "lead",
  open: [40, 45, 50, 55, 59, 64],
  bridge: -70,
  nut: 600,
  frets: 21,
  spreadBridge: 24,
  spreadNut: 16,
  comfort: [5, 17],
  thickness: [4.2, 1.8],
};

const BASS: Spec = {
  line: "bass",
  open: [28, 33, 38, 43],
  bridge: -80,
  nut: 680,
  frets: 20,
  spreadBridge: 24,
  spreadNut: 17,
  comfort: [0, 9],
  thickness: [6.5, 4],
};

const fretX = (spec: Spec, n: number) =>
  spec.nut - (spec.nut - spec.bridge) * (1 - Math.pow(2, -n / 12));

/** Where on the neck a note is played: the string, and the fret on it. */
const finger = (spec: Spec, midi: number) => {
  const [lo, hi] = spec.comfort;
  const want = (lo + hi) / 2;
  let best = { string: 0, fret: 0, cost: Infinity };
  spec.open.forEach((open, string) => {
    const fret = Math.round(midi) - open;
    if (fret < 0 || fret > spec.frets) return;
    const cost = Math.abs(fret - want) + (fret < lo || fret > hi ? 6 : 0);
    if (cost < best.cost) best = { string, fret, cost };
  });
  if (best.cost === Infinity) {
    // Out of range: the nearest end of the nearest string.
    const string = midi < spec.open[0] ? 0 : spec.open.length - 1;
    return { string, fret: midi < spec.open[0] ? 0 : spec.frets };
  }
  return best;
};

type Note = { t: number; midi: number };

/** The single-note line, cut into notes: a new one whenever the pitch moves. */
const notesOf = (line: Line): Note[] => {
  const out: Note[] = [];
  let prev = 0;
  for (let t = 0; t < SONG_SECONDS; t += 1 / 30) {
    const m = Math.round(pitch(line, t));
    if (
      m !== 0 &&
      m !== prev &&
      (!out.length || t - out[out.length - 1].t > 0.1)
    ) {
      out.push({ t, midi: m });
    }
    prev = m;
  }
  return out;
};

const NOTES: Record<"lead" | "bass", Note[]> = {
  lead: notesOf("lead"),
  bass: notesOf("bass"),
};

/** The notes of a line that start inside a stretch of the song. */
export const notesBetween = (line: "lead" | "bass", from: number, to: number) =>
  NOTES[line].filter((n) => n.t >= from && n.t < to);

const noteAt = (line: "lead" | "bass", t: number) => {
  const list = NOTES[line];
  let lo = 0;
  let hi = list.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (list[mid].t <= t) lo = mid + 1;
    else hi = mid;
  }
  return { index: lo - 1, note: list[lo - 1] as Note | undefined };
};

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
  /** Draw the notes flying off the strings. */
  notes?: boolean;
}> = ({ t, pal, bass = false, color, notes = true }) => {
  const spec = bass ? BASS : GUITAR;
  const line = spec.line as "lead" | "bass";
  const n = spec.open.length;
  const loud = bass ? level.bass(t) : level.other(t);
  const heard = lastPitch(spec.line, t, 1.2);
  const { index, note } = noteAt(line, t);
  const age = note ? t - note.t : 99;
  const playing = heard.midi > 0 && heard.age < 0.5;
  const at = heard.midi > 0 ? finger(spec, heard.midi) : null;

  const stringY = (s: number, x: number) => {
    const k = (x - spec.bridge) / (spec.nut - spec.bridge);
    const f = n > 1 ? s / (n - 1) - 0.5 : 0;
    return lerp(f * 2 * spec.spreadBridge, f * 2 * spec.spreadNut, k);
  };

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

  const strings = [];
  for (let s = 0; s < n; s++) {
    const active = playing && at?.string === s;
    const stop =
      active && at ? fretX(spec, Math.max(at.fret - 0.35, 0)) : spec.nut;
    const amp = active
      ? (3 + 7 * loud) * (0.45 + 0.55 * decay(age, 2.5))
      : 0.4 + 1.6 * loud * hash(s, 3);
    const rate = 60 + s * 9;
    const points: string[] = [];
    const steps = 22;
    for (let k = 0; k <= steps; k++) {
      const u = k / steps;
      const x = lerp(spec.bridge, stop, u);
      const swing =
        amp *
        (Math.sin(Math.PI * u) * Math.sin(t * rate + s) +
          0.35 * Math.sin(2 * Math.PI * u) * Math.sin(t * rate * 1.9 + s * 2));
      points.push(
        `${k ? "L" : "M"}${x.toFixed(1)},${(stringY(s, x) + swing).toFixed(1)}`,
      );
    }
    if (stop < spec.nut) points.push(`L${spec.nut},${stringY(s, spec.nut)}`);
    points.push(
      `L${spec.nut + 46 + ((s * 86) / n) * (bass ? 1.2 : 1)},${stringY(s, spec.nut) * 1.3}`,
    );
    const width = lerp(
      spec.thickness[0],
      spec.thickness[1],
      n > 1 ? s / (n - 1) : 0,
    );
    strings.push(
      <path
        key={s}
        d={points.join(" ")}
        fill="none"
        stroke={active ? pal.fills[1] : "#F4F1EA"}
        strokeWidth={active ? width + 1.5 : width}
        strokeLinejoin="round"
      />,
    );
  }

  // The fretting glove, with one finger down on the string.
  let fretHand: React.ReactNode = null;
  if (at) {
    const x = fretX(spec, Math.max(at.fret - 0.5, 0.3));
    const y = stringY(at.string, x);
    const vibrato = playing
      ? Math.sin(t * 34) * 2.2 * ramp(heard.age === 0 ? age : 0, 0.15, 0.4)
      : 0;
    const press = heard.age < 0.4 ? 0 : -10 * ramp(heard.age, 0.4, 0.9);
    const top = -half(x) - 30;
    fretHand = (
      <g>
        <line
          x1={x}
          y1={top + 8}
          x2={x}
          y2={y + vibrato + press}
          {...ink(pal, 19)}
        />
        <line
          x1={x}
          y1={top + 8}
          x2={x}
          y2={y + vibrato + press}
          stroke="#FFFFFF"
          strokeWidth={11}
          strokeLinecap="round"
        />
        <Glove x={x - 4} y={top + press} pal={pal} r={184} scale={1.25} />
      </g>
    );
  }

  // The picking glove strikes down and up in turn.
  const pickX = bass ? 30 : 34;
  const target = at ? stringY(at.string, pickX) : 0;
  const strike = decay(age, 12) * (index % 2 ? 1 : -1);
  const pickY = target + strike * 20 + Math.sin(t * 3) * 3 + 26;

  const flying = [];
  if (notes) {
    for (const nt of notesBetween(line, t - 1.9, t)) {
      const a = t - nt.t;
      const k = a / 1.9;
      const seed = nt.t * 13.7;
      const x =
        -30 +
        hash(seed, 1) * 120 +
        a * (40 + 60 * hash(seed, 2)) +
        Math.sin(a * 5 + seed) * 16;
      const y =
        -70 -
        a * (120 + 70 * hash(seed, 3)) -
        (nt.midi - (bass ? 36 : 66)) * 2.5;
      flying.push(
        <Quaver
          key={nt.t}
          x={x}
          y={y}
          pal={pal}
          color={pal.fills[Math.abs(nt.midi) % pal.fills.length]}
          scale={(0.75 + 0.45 * hash(seed, 4)) * Math.min(1, a / 0.1 + 0.2)}
          r={Math.sin(a * 4 + seed) * 16}
          opacity={1 - ramp(k, 0.75, 1)}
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

  const pulse = 1 + 0.025 * decay(age, 8);
  return (
    <g>
      <g transform={`scale(${pulse})`}>
        <path d={bass ? BASS_BODY : BODY} fill={body} {...ink(pal, 7)} />
        {bass ? null : <path d={GUARD} fill="#FFF8E7" {...ink(pal, 4)} />}
      </g>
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
            x2={x + 8 * Math.cos(k + loud * 2)}
            y2={y - 8 * Math.sin(k + loud * 2)}
            {...ink(pal, 3)}
          />
        </g>
      ))}
      {strings}
      {fretHand}
      <g>
        <path
          d={`M${pickX - 6},${pickY - 18} L${pickX + 6},${pickY - 18} L${pickX},${pickY - 34}Z`}
          fill={pal.fills[1]}
          {...ink(pal, 3)}
        />
        <Glove
          x={pickX}
          y={pickY}
          pal={pal}
          r={8 + strike * 14}
          flip={-1}
          scale={1.25}
        />
      </g>
      {flying}
    </g>
  );
};

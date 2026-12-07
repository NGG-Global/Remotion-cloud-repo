/**
 * The drum kit, played by a cloud.
 *
 * Every stick knows its next hit as well as its last, so it lifts off one drum
 * and comes down on the next exactly when the drum sounds.
 */
import React from "react";
import { decay, hash, lerp, ring, smooth } from "../math";
import { Palette } from "../palette";
import { hit, hitsBetween, SONG_SECONDS } from "../song";
import { Buddy, Glove, ink, METAL, WOOD } from "./parts";

type Target = "snare" | "tomA" | "tomB" | "floor" | "hat" | "crash" | "ride";

/** Where a stick lands on each drum. */
const SPOT: Record<Target, [number, number]> = {
  snare: [-215, 40],
  tomA: [-80, -92],
  tomB: [84, -92],
  floor: [232, 34],
  hat: [-338, -30],
  crash: [-200, -214],
  ride: [226, -196],
};

type Strike = { t: number; target: Target; strength: number };

const byTime = (a: Strike, b: Strike) => a.t - b.t;

/** The hand on the cymbals: the hi-hat, and a crash on the biggest hits. */
const CYMBAL_HAND: Strike[] = hitsBetween("hat", 0, SONG_SECONDS).map(
  ([t, strength], i): Strike => ({
    t,
    strength,
    target:
      strength > 0.97 && hit("kick", t + 0.03).since < 0.07
        ? i % 2
          ? "crash"
          : "ride"
        : "hat",
  }),
);

/** The hand on the skins: the snare, and the toms in a fill. */
const SKIN_HAND: Strike[] = (() => {
  const toms: Target[] = ["tomA", "tomB", "floor"];
  let run = 0;
  let last = -9;
  const fills = hitsBetween("tom", 0, SONG_SECONDS).map(
    ([t, strength]): Strike => {
      run = t - last < 0.7 ? run + 1 : 0;
      last = t;
      return { t, strength, target: toms[run % 3] };
    },
  );
  const snares = hitsBetween("snare", 0, SONG_SECONDS)
    .filter(([t]) => !fills.some((f) => Math.abs(f.t - t) < 0.08))
    .map(([t, strength]): Strike => ({ t, strength, target: "snare" }));
  return [...fills, ...snares].sort(byTime);
})();

const around = (list: Strike[], t: number) => {
  let lo = 0;
  let hi = list.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (list[mid].t <= t) lo = mid + 1;
    else hi = mid;
  }
  return { last: list[lo - 1], next: list[lo] };
};

/** Seconds since `target` was last struck by this hand, and how hard. */
const struck = (list: Strike[], target: Target, t: number) => {
  const { last } = around(list, t);
  for (
    let i = last ? list.indexOf(last) : -1;
    i >= 0 && t - list[i].t < 2;
    i--
  ) {
    if (list[i].target === target) {
      return { since: t - list[i].t, strength: list[i].strength };
    }
  }
  return { since: 99, strength: 0 };
};

const grip = ([x, y]: [number, number]): [number, number] => [
  x + (x < 0 ? 62 : -62),
  y - 84,
];

/** A stick between two hits: tip and hand. */
const stick = (list: Strike[], home: Target, t: number) => {
  const { last, next } = around(list, t);
  const from = SPOT[last?.target ?? home];
  const to = SPOT[next?.target ?? last?.target ?? home];
  const t0 = last?.t ?? -1;
  const t1 = next?.t ?? t0 + 99;
  // A long wait is not spent hanging in the air: the stick rests, then goes.
  const gap = Math.min(t1 - t0, 0.9);
  const phase = t1 - t > gap ? 0 : 1 - (t1 - t) / gap;
  const resting = t - t0 > 0.5 && t1 - t > gap;
  const k = smooth(phase);
  const lift =
    Math.min(96, 60 + gap * 120) * Math.sin(Math.PI * Math.pow(phase, 0.75));
  const rebound = last
    ? 26 * decay(t - t0, 9) * Math.abs(Math.sin((t - t0) * 30))
    : 0;
  const tip: [number, number] = [
    lerp(from[0], to[0], k),
    lerp(from[1], to[1], k) - lift - rebound - (resting ? 34 : 0),
  ];
  const g0 = grip(from);
  const g1 = grip(to);
  const hand: [number, number] = [
    lerp(g0[0], g1[0], k),
    lerp(g0[1], g1[1], k) - lift * 0.3 - (resting ? 10 : 0),
  ];
  return { tip, hand, target: next?.target ?? last?.target ?? home };
};

const Stick: React.FC<{
  tip: [number, number];
  hand: [number, number];
  pal: Palette;
}> = ({ tip, hand, pal }) => {
  // The stick runs through the hand and out the back a little.
  const bx = hand[0] + (hand[0] - tip[0]) * 0.28;
  const by = hand[1] + (hand[1] - tip[1]) * 0.28;
  return (
    <g>
      <line x1={bx} y1={by} x2={tip[0]} y2={tip[1]} {...ink(pal, 15)} />
      <line
        x1={bx}
        y1={by}
        x2={tip[0]}
        y2={tip[1]}
        stroke={WOOD}
        strokeWidth={8}
        strokeLinecap="round"
      />
      <circle cx={tip[0]} cy={tip[1]} r={7} fill={WOOD} {...ink(pal, 3.5)} />
      <Glove
        x={hand[0]}
        y={hand[1]}
        pal={pal}
        r={hand[0] < tip[0] ? 30 : -30}
        flip={hand[0] < tip[0] ? -1 : 1}
      />
    </g>
  );
};

/** A drum seen from the front: a shell with an oval skin on top. */
const Shell: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  pal: Palette;
  color: string;
  /** 0..1: how freshly it was hit. */
  hit: number;
  tilt?: number;
}> = ({ x, y, w, h, pal, color, hit: k, tilt = 0 }) => {
  const dip = k * 7;
  return (
    <g
      transform={`translate(${x},${y + dip}) rotate(${tilt}) scale(${1 + k * 0.05},${1 - k * 0.07})`}
    >
      <path
        d={`M${-w / 2},0 V${h} A${w / 2},${w * 0.12} 0 0,0 ${w / 2},${h} V0Z`}
        fill={color}
        {...ink(pal, 6)}
      />
      <path
        d={`M${-w / 2},${h * 0.5} A${w / 2},${w * 0.12} 0 0,0 ${w / 2},${h * 0.5}`}
        fill="none"
        stroke={pal.ink}
        strokeWidth={3}
        opacity={0.5}
      />
      <ellipse
        cx={0}
        cy={0}
        rx={w / 2}
        ry={w * 0.12}
        fill="#FFF8E7"
        {...ink(pal, 6)}
      />
    </g>
  );
};

const Cymbal: React.FC<{
  x: number;
  y: number;
  rx: number;
  pal: Palette;
  /** Seconds since it was hit. */
  since: number;
  tilt: number;
  floor: number;
}> = ({ x, y, rx, pal, since, tilt, floor }) => (
  <g>
    <line x1={x} y1={y} x2={x} y2={floor} {...ink(pal, 7)} />
    <g
      transform={`translate(${x},${y}) rotate(${tilt + ring(since, 3.2, 3.5) * 16})`}
    >
      <ellipse rx={rx} ry={rx * 0.16} fill="#FFCF4A" {...ink(pal, 5)} />
      <ellipse
        rx={rx * 0.22}
        ry={rx * 0.05}
        cy={-3}
        fill="#FFE596"
        {...ink(pal, 3)}
      />
    </g>
  </g>
);

const FLOOR = 236;

export const Drums: React.FC<{ t: number; pal: Palette; buddy?: boolean }> = ({
  t,
  pal,
  buddy = true,
}) => {
  const kick = hit("kick", t);
  const boom = decay(kick.since, 9) * kick.strength;
  const snare = struck(SKIN_HAND, "snare", t);
  const tomA = struck(SKIN_HAND, "tomA", t);
  const tomB = struck(SKIN_HAND, "tomB", t);
  const floor = struck(SKIN_HAND, "floor", t);
  const hat = struck(CYMBAL_HAND, "hat", t);
  const crash = struck(CYMBAL_HAND, "crash", t);
  const ride = struck(CYMBAL_HAND, "ride", t);
  const left = stick(CYMBAL_HAND, "hat", t);
  const right = stick(SKIN_HAND, "snare", t);
  const shell = pal.fills[3];
  const snap = decay(snare.since, 10);

  // Sparks off the snare.
  const sparks = [];
  if (snare.since < 0.3) {
    for (let k = 0; k < 7; k++) {
      const a = -Math.PI * (0.15 + 0.7 * hash(k, Math.floor(t - snare.since)));
      const d = 30 + snare.since * 420;
      sparks.push(
        <line
          key={k}
          x1={SPOT.snare[0] + Math.cos(a) * d}
          y1={SPOT.snare[1] + Math.sin(a) * d * 0.8}
          x2={SPOT.snare[0] + Math.cos(a) * (d + 22)}
          y2={SPOT.snare[1] + Math.sin(a) * (d + 22) * 0.8}
          stroke={pal.fills[1]}
          strokeWidth={7}
          strokeLinecap="round"
          opacity={1 - snare.since / 0.3}
        />,
      );
    }
  }

  const lookAt = SPOT[right.target];
  return (
    <g>
      {buddy ? (
        <Buddy
          kind="cloud"
          x={0}
          y={-178 + boom * 10 - snap * 8}
          t={t}
          pal={pal}
          scale={1.25}
          look={[lookAt[0] / 260, 0.7]}
          open={snap}
          r={Math.sin(t * 3.3) * 3}
        />
      ) : null}

      <Cymbal
        x={SPOT.crash[0]}
        y={SPOT.crash[1]}
        rx={98}
        pal={pal}
        since={crash.since}
        tilt={-10}
        floor={FLOOR}
      />
      <Cymbal
        x={SPOT.ride[0]}
        y={SPOT.ride[1]}
        rx={104}
        pal={pal}
        since={ride.since}
        tilt={9}
        floor={FLOOR}
      />

      {/* Hi-hat: the top cymbal claps down on every stroke. */}
      <line
        x1={SPOT.hat[0]}
        y1={-30}
        x2={SPOT.hat[0]}
        y2={FLOOR}
        {...ink(pal, 7)}
      />
      <path
        d={`M${SPOT.hat[0] - 38},${FLOOR} L${SPOT.hat[0]},${FLOOR - 40} L${SPOT.hat[0] + 38},${FLOOR}`}
        fill="none"
        {...ink(pal, 6)}
      />
      <ellipse
        cx={SPOT.hat[0]}
        cy={-16}
        rx={76}
        ry={11}
        fill="#FFCF4A"
        {...ink(pal, 5)}
      />
      <ellipse
        cx={SPOT.hat[0]}
        cy={-30 + decay(hat.since, 14) * 9}
        rx={76}
        ry={11}
        fill="#FFE07A"
        {...ink(pal, 5)}
        transform={`rotate(${ring(hat.since, 7, 9) * 4},${SPOT.hat[0]},-30)`}
      />

      {/* Floor tom and snare stand. */}
      <path
        d={`M${SPOT.floor[0] - 62},70 V${FLOOR} M${SPOT.floor[0] + 62},70 V${FLOOR}`}
        {...ink(pal, 6)}
      />
      <Shell
        x={SPOT.floor[0]}
        y={SPOT.floor[1]}
        w={156}
        h={128}
        pal={pal}
        color={shell}
        hit={decay(floor.since, 9)}
      />
      <path
        d={`M${SPOT.snare[0]},90 V${FLOOR - 30} M${SPOT.snare[0] - 46},${FLOOR} L${SPOT.snare[0]},${FLOOR - 34} L${SPOT.snare[0] + 46},${FLOOR}`}
        fill="none"
        {...ink(pal, 6)}
      />
      <Shell
        x={SPOT.snare[0]}
        y={SPOT.snare[1]}
        w={156}
        h={50}
        pal={pal}
        color={METAL}
        hit={snap}
      />

      {/* Kick drum, facing us. */}
      <g transform={`translate(0,112) scale(${1 + boom * 0.07})`}>
        <path d="M-96,84 L-128,124 M96,84 L128,124" {...ink(pal, 7)} />
        <circle r={122} fill={shell} {...ink(pal, 7)} />
        <circle r={100} fill="#FFF8E7" {...ink(pal, 5)} />
        {Array.from({ length: 8 }, (_, k) => (
          <rect
            key={k}
            x={-5}
            y={-121}
            width={10}
            height={22}
            rx={3}
            fill={METAL}
            {...ink(pal, 3)}
            transform={`rotate(${k * 45 + 22.5})`}
          />
        ))}
        <path
          d="M0,-52 C22,-16 40,2 40,22 C40,44 22,58 0,58 C-22,58 -40,44 -40,22 C-40,2 -22,-16 0,-52Z"
          fill={pal.fills[2]}
          {...ink(pal, 5)}
          transform={`scale(${1 + boom * 0.25})`}
        />
      </g>
      {kick.since < 0.35 ? (
        <circle
          cx={0}
          cy={112}
          r={126 + kick.since * 300}
          fill="none"
          stroke={pal.fills[1]}
          strokeWidth={8 * (1 - kick.since / 0.35)}
          opacity={0.9 * (1 - kick.since / 0.35)}
        />
      ) : null}

      {/* Rack toms on the kick. */}
      <path d="M-80,-40 L-30,0 M84,-40 L30,0" {...ink(pal, 7)} />
      <Shell
        x={SPOT.tomA[0]}
        y={SPOT.tomA[1]}
        w={128}
        h={66}
        pal={pal}
        color={shell}
        hit={decay(tomA.since, 9)}
        tilt={-6}
      />
      <Shell
        x={SPOT.tomB[0]}
        y={SPOT.tomB[1]}
        w={128}
        h={66}
        pal={pal}
        color={shell}
        hit={decay(tomB.since, 9)}
        tilt={6}
      />

      {sparks}
      <Stick tip={left.tip} hand={left.hand} pal={pal} />
      <Stick tip={right.tip} hand={right.hand} pal={pal} />
    </g>
  );
};

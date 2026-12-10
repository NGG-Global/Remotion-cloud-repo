import React from "react";
import { AbsoluteFill } from "remotion";
import { Plane, Stage } from "../../../gacy/engine/camera";
import { darken, lit, mix, type Light } from "../../../gacy/engine/color";
import { Haze } from "../../../gacy/engine/look";
import { EASE, clamp, hash, keys, lerp, noise, ramp } from "../../../gacy/engine/time";
import { Beam, Glow } from "../../../gacy/kit/light";
import { GroundStrip } from "../../../gacy/kit/street";
import { Person, type Look } from "../../../gacy/rig/Person";
import { ARMS_FOLDED, idle, pose, talk, walk, type Pose } from "../../../gacy/rig/pose";
import { LightMap, type Lamp } from "../../kit/lightmap";
import { FLOOR_SIT, Frame, floorY, useT } from "../../shots/common";
import { JACK_DIRTY, JACK_TRIP, STEVE } from "../cast";
import { TORCH, Torch, handAim, headAt } from "./Torch";

/**
 * The cellar under the shed: a big room of smooth poured concrete, colder
 * than it has any right to be, with the hole Jack came through in the
 * ceiling. Along one wall, at head height, pipes stick out of the concrete
 * and turn down into shower heads. Nothing lights it but his small torch
 * and, through the hole, a little of the night.
 *
 * Elevation, x along the wall. Jack lands at x ≈ 0; the dark he hears
 * breathing is to the left; the pipes run off to the right, and so does
 * the opening at the end.
 */

const HOLE_X = 0;
const CEIL = -800;
/** The first pipe, the one he walks into. Then one every PIPE_GAP. */
const PIPE0 = 900;
const PIPE_GAP = 620;
const PIPES = Array.from({ length: 9 }, (_, i) => PIPE0 + i * PIPE_GAP);
const PIPE_Y = -352;
const OPENING_X = PIPE0 + PIPE_GAP * 9 + 200;
const SEAT_X = 250;
const MOON = "#7a8ab0";
const OOZE = "#1c120a";

export type CellarBeat =
  | "wake"
  | "lift"
  | "knee"
  | "find"
  | "lookup"
  | "talkup"
  | "walls"
  | "alone"
  | "lean"
  | "cold"
  | "listen"
  | "aimLeft"
  | "glint"
  | "off"
  | "stand"
  | "limp"
  | "hit"
  | "forehead"
  | "torchOn"
  | "puddle"
  | "pipe"
  | "head"
  | "sick"
  | "along"
  | "row"
  | "thick"
  | "nose"
  | "opening";

const CAMS: Record<CellarBeat, { x: number; y: number; z: [number, number] }> = {
  wake: { x: 60, y: -80, z: [2.4, 2.6] },
  lift: { x: 30, y: -90, z: [2.9, 3.05] },
  knee: { x: SEAT_X - 60, y: -110, z: [2.3, 2.45] },
  find: { x: SEAT_X - 120, y: -120, z: [1.9, 2.0] },
  lookup: { x: 180, y: -400, z: [1.3, 1.36] },
  talkup: { x: SEAT_X - 40, y: -190, z: [2.2, 2.3] },
  walls: { x: 300, y: -430, z: [0.6, 0.64] },
  alone: { x: 200, y: -380, z: [0.8, 0.74] },
  lean: { x: SEAT_X - 20, y: -150, z: [1.7, 1.8] },
  cold: { x: SEAT_X - 10, y: -180, z: [2.6, 2.8] },
  listen: { x: SEAT_X - 60, y: -200, z: [2.4, 2.6] },
  aimLeft: { x: -400, y: -260, z: [0.75, 0.8] },
  glint: { x: -150, y: -220, z: [1.3, 1.45] },
  off: { x: SEAT_X - 80, y: -200, z: [1.8, 1.9] },
  stand: { x: SEAT_X, y: -260, z: [1.6, 1.7] },
  limp: { x: 560, y: -280, z: [1.2, 1.25] },
  hit: { x: 800, y: -270, z: [1.55, 1.6] },
  forehead: { x: 760, y: -130, z: [2.4, 2.55] },
  torchOn: { x: 820, y: -160, z: [1.4, 1.5] },
  puddle: { x: 940, y: -20, z: [3.6, 3.9] },
  pipe: { x: 930, y: -350, z: [3.8, 4.2] },
  head: { x: 915, y: -320, z: [5.4, 5.9] },
  sick: { x: 720, y: -200, z: [1.6, 1.65] },
  along: { x: 0, y: -300, z: [0.95, 1.0] },
  row: { x: 0, y: -360, z: [0.6, 0.62] },
  thick: { x: PIPES[4] + 10, y: -300, z: [4.6, 5.0] },
  nose: { x: 0, y: -300, z: [2.4, 2.5] },
  opening: { x: OPENING_X - 300, y: -300, z: [1.1, 1.18] },
};

/** A pipe out of the wall at head height, turning down into a shower head. */
const ShowerHead: React.FC<{ readonly x: number; readonly light: Light; readonly t: number; readonly seed: number; readonly flow?: number; readonly thick?: boolean }> = ({ x, light, t, seed, flow = 1, thick = false }) => {
  const c = (h: string) => lit(h, light);
  const drip = (i: number) => (t * (thick ? 0.35 : 0.8) + hash(seed * 3 + i)) % 1;
  return (
    <g>
      {/* supply pipe down from the ceiling, rust on it, a crack */}
      <rect x={x - 11} y={CEIL} width={22} height={PIPE_Y - CEIL - 20} fill={c("#5a4634")} />
      <rect x={x - 11} y={CEIL + 120 + hash(seed) * 160} width={22} height={40 + hash(seed * 2) * 60} fill={c("#7a4a26")} />
      <path d={`M${x - 4} ${PIPE_Y - 120} l6 18 l-5 14 l7 16`} stroke={c("#160e08")} strokeWidth={3} fill="none" />
      <rect x={x - 16} y={PIPE_Y - 30} width={32} height={22} rx={6} fill={c("#6a5240")} />
      {/* the head */}
      <path d={`M${x - 10} ${PIPE_Y - 8} L${x + 10} ${PIPE_Y - 8} L${x + 30} ${PIPE_Y + 22} L${x - 30} ${PIPE_Y + 22} Z`} fill={c("#8a8070")} />
      <ellipse cx={x} cy={PIPE_Y + 22} rx={31} ry={6} fill={c("#3a3228")} />
      {/* what seeps out of it */}
      <path d={`M${x - 11} ${PIPE_Y - 70} q-3 30 1 62`} stroke={OOZE} strokeWidth={5} fill="none" opacity={0.8} />
      {flow > 0
        ? [0, 1, 2].map((i) => {
            const u = drip(i);
            const len = thick ? 18 + u * 60 : 10;
            return (
              <g key={i} opacity={flow * (1 - u * 0.4)}>
                {thick ? <path d={`M${x - 10 + i * 10} ${PIPE_Y + 24} L${x - 10 + i * 10} ${PIPE_Y + 24 + u * 330}`} stroke={OOZE} strokeWidth={3} opacity={0.6} /> : null}
                <ellipse cx={x - 10 + i * 10} cy={PIPE_Y + 26 + u * (-PIPE_Y - 26)} rx={thick ? 7 : 5} ry={len} fill={OOZE} />
              </g>
            );
          })
        : null}
      {/* the dark patch on the floor under it */}
      <ellipse cx={x} cy={4} rx={120 + hash(seed * 5) * 60} ry={14} fill={OOZE} opacity={0.85 * Math.max(0.4, flow)} />
      <ellipse cx={x - 20} cy={2} rx={50} ry={5} fill={mix(OOZE, "#ffe8c0", 0.25)} opacity={0.35} />
    </g>
  );
};

/** The cellar, seen side-on. */
/** `span`: where a limp starts and ends, so successive limp shots carry on along the wall. */
export const Cellar: React.FC<{ readonly beat: CellarBeat; readonly look?: Look; readonly span?: readonly [number, number] }> = ({ beat, look, span = [300, 700] }) => {
  const { t, dur } = useT();
  const c = CAMS[beat];
  const hitAt = 2.0;
  const shake = beat === "hit" && t > hitAt ? Math.exp(-(t - hitAt) * 4) * 22 * Math.sin(t * 60) : beat === "opening" && t > 1.4 ? Math.exp(-(t - 1.4) * 3) * 14 * Math.sin(t * 50) : 0;
  let camX = c.x;
  if (beat === "along") {
    camX = keys(t, [[0, PIPES[1] - 200], [dur, PIPES[3]]], EASE.linear);
  } else if (beat === "nose") {
    camX = keys(t, [[0, PIPES[4] - 120], [dur, PIPES[5] - 200]], EASE.linear);
  } else if (beat === "row") {
    camX = keys(t, [[0, PIPES[1]], [dur, PIPES[4]]], EASE.inOut);
  } else if (beat === "limp") {
    camX = keys(t, [[0, span[0] + 140], [dur, span[1] + 40]], EASE.linear);
  }
  const cam = { x: camX + shake, y: c.y + shake * 0.4, zoom: keys(t, [[0, c.z[0]], [dur, c.z[1]]], EASE.drift) };
  const l: Light = { key: TORCH, ambient: "#020203", amb: 0.28, desat: 0.3 };
  const jack = look ?? JACK_TRIP;
  const people: React.ReactNode[] = [];
  const over: React.ReactNode[] = [];
  const lamps: Lamp[] = [];

  // light through the hole: the night, or Steve's torch
  const steveUp = beat === "lookup" || beat === "talkup" || beat === "walls";
  const holeK = beat === "wake" || beat === "lift" ? 0.55 : steveUp ? 1 : beat === "puddle" || beat === "pipe" || beat === "head" || beat === "thick" ? 0 : 0.45;
  if (holeK > 0) {
    lamps.push({ x: HOLE_X, y: -200, r: 520, color: steveUp ? TORCH : MOON, k: 0.6 * holeK, squash: 0.6 });
    lamps.push({ x: HOLE_X, y: CEIL + 40, r: 300, color: steveUp ? TORCH : MOON, k: 0.5 * holeK });
    lamps.push({ x: HOLE_X + 100, y: -80, r: 700, color: steveUp ? TORCH : MOON, k: 0.45 * holeK, squash: 0.5 });
  }

  /** Jack with a torch in his near hand, lit or not. */
  const J = (x: number, p: Pose, facing: 1 | -1, torchK: number, y = 0, s = 1, reach = 1600) => {
    people.push(<Person key={`j${people.length}`} x={x} y={y} s={s} look={jack} facing={facing} light={l} pose={p} />);
    if (torchK >= 0) {
      const h = handAim(x, y, p, jack, facing, s);
      const tipX = h.x + h.dx * 26 * s;
      const tipY = h.y + h.dy * 26 * s;
      people.push(<Torch key={`t${people.length}`} x={tipX} y={tipY} angle={h.angle} light={l} t={t} length={reach} k={torchK} />);
      if (torchK > 0) {
        lamps.push({ x: tipX + h.dx * reach * 0.55, y: tipY + h.dy * reach * 0.55, r: reach * 0.5, color: TORCH, k: 0.95 * torchK });
        lamps.push({ x: tipX, y: tipY, r: 380, color: TORCH, k: 0.7 * torchK });
        // light thrown back off the concrete: the room is there, dimly
        lamps.push({ x: tipX + h.dx * reach * 0.3, y: -380, d: 1.4, r: 1300, color: TORCH, k: 0.4 * torchK });
      }
    }
  };
  /** A torch lying on the floor. */
  const floorTorch = (x: number, angle: number, k: number, reach = 1400) => {
    people.push(<Torch key={`ft${people.length}`} x={x} y={-10} angle={angle} light={l} t={0} length={reach} k={k} />);
    if (k > 0) {
      const a = (angle * Math.PI) / 180;
      lamps.push({ x: x + Math.cos(a) * reach * 0.5, y: -10 + Math.sin(a) * reach * 0.5, r: reach * 0.45, color: TORCH, k: 0.9 * k });
      lamps.push({ x, y: -20, r: 300, color: TORCH, k: 0.6 * k });
      lamps.push({ x: x + Math.cos(a) * reach * 0.3, y: -380, d: 1.4, r: 1100, color: TORCH, k: 0.35 * k });
    }
  };
  const sit = (o: Partial<Pose>) => pose(o, FLOOR_SIT);
  const sy = floorY(jack.build);
  let dark = false;
  switch (beat) {
    case "wake":
    case "lift": {
      // flat on his back in the rubble, head toward the dark
      const u = beat === "lift" ? ramp(t, 0.4, 2.2, EASE.inOut) : 0;
      const p = idle(pose({ lids: lerp(1, 0.45, u), brow: lerp(0.2, 1, u), mouth: 0.12 + u * 0.2, neck: lerp(0, 34, u), nearUpper: -4, nearFore: 6, farUpper: 4, farFore: 8, nearThigh: 10, nearKnee: 24 }), t, 3, 0.15);
      people.push(
        <g key="lying" transform={`translate(0 -26) rotate(-90 300 0)`}>
          <Person x={300} look={jack} facing={1} light={l} pose={p} shadow={false} />
        </g>,
      );
      floorTorch(-200, 200, 0);
      lamps.push({ x: 80, y: -60, r: 420, color: MOON, k: 0.45 });
      break;
    }
    case "knee": {
      const p = idle(sit({ lean: 24, neck: 14, brow: 1, mouth: 0.25, lids: 0.6, nearUpper: 40, nearFore: 50, farUpper: 46, farFore: 40, nearKnee: 40, nearThigh: 70 }), t, 3, 0.6);
      J(SEAT_X, p, -1, -1, sy);
      floorTorch(-200, 200, 0);
      lamps.push({ x: SEAT_X - 40, y: -140, r: 460, color: MOON, k: 0.5 });
      break;
    }
    case "find": {
      const on = t > 1.4 ? 1 : 0;
      const reach = ramp(t, 0.2, 1.2, EASE.inOut);
      J(SEAT_X, idle(sit({ lean: lerp(10, 30, reach), neck: 10, brow: 0.8, nearUpper: lerp(30, 70, reach), nearFore: lerp(40, 0, reach) }), t, 3, 0.4), -1, -1, sy);
      floorTorch(SEAT_X - 190, 196, on);
      break;
    }
    case "lookup":
    case "talkup": {
      const base = sit({ neck: -46, lean: -6, brow: 0.7, nearUpper: 150, nearFore: -6, farUpper: 20, farFore: 30 });
      const p = beat === "talkup" ? talk(idle(base, t, 3, 0.4), t, 3, 0.9) : idle(base, t, 3, 0.4);
      J(SEAT_X, p, -1, 0.85, sy, 1, 900);
      break;
    }
    case "walls": {
      const a = keys(t, [[0, 60], [dur * 0.5, 130], [dur, 175]], EASE.inOut);
      J(SEAT_X, idle(sit({ neck: -20, lean: -4, brow: 0.6, nearUpper: a, nearFore: 0 }), t, 3, 0.4), -1, 1, sy, 1, 2200);
      break;
    }
    case "alone":
      J(SEAT_X, idle(sit({ neck: -40, brow: 0.8, nearUpper: 30, nearFore: 30 }), t, 3, 0.4), -1, 0.4, sy, 1, 700);
      break;
    case "lean":
      J(SEAT_X, idle(sit({ lean: -14, neck: 6, lids: 0.8, brow: 0.5, nearUpper: 20, nearFore: 60 }), t, 3, 0.5), -1, 0.55, sy, 1, 800);
      break;
    case "cold": {
      const p = idle({ ...sit({ lean: -4, neck: 10, brow: 0.8, lids: 0.5 }), nearUpper: ARMS_FOLDED.nearUpper, nearFore: ARMS_FOLDED.nearFore + 6, farUpper: ARMS_FOLDED.farUpper, farFore: ARMS_FOLDED.farFore }, t, 3, 0.6);
      J(SEAT_X, p, -1, -1, sy);
      floorTorch(SEAT_X - 120, 186, 0.5, 700);
      // his breath, slow puffs
      const hd = headAt(SEAT_X, sy, p, jack, -1);
      const u = (t * 0.33) % 1;
      over.push(<ellipse key="breath" cx={hd.x - 40 - u * 90} cy={hd.y + 18 - u * 30} rx={8 + u * 22} ry={5 + u * 10} fill="#c8d0e0" opacity={0.18 * Math.sin(u * Math.PI)} />);
      break;
    }
    case "listen": {
      const turn = ramp(t, 0.5, 1.4, EASE.inOut);
      J(SEAT_X, idle(sit({ lean: -8, neck: lerp(6, -4, turn), turn: lerp(0, 0.6, turn), brow: lerp(0.5, 1, turn), lids: lerp(0.7, 0.05, turn), nearUpper: 20, nearFore: 60 }), t, 3, 0.2), -1, 0.5, sy, 1, 700);
      break;
    }
    case "aimLeft":
      J(SEAT_X, idle(sit({ lean: 2, neck: -2, brow: 1, lids: 0, nearUpper: 84, nearFore: 4 }), t, 3, 0.3), -1, 1, sy, 1, 1700);
      // dust in the beam, and no far wall: it never reaches one
      for (let i = 0; i < 26; i++) {
        const px = SEAT_X - 200 - hash(i) * 1500 + noise(t * 0.2, i) * 40;
        const py = -230 + (hash(i * 3) - 0.5) * (220 + (SEAT_X - px) * 0.18) + noise(t * 0.3, i * 2) * 20;
        over.push(<circle key={`d${i}`} cx={px} cy={py} r={2 + hash(i * 7) * 2} fill="#f0e0c0" opacity={0.35} />);
      }
      break;
    case "glint": {
      J(SEAT_X, idle(sit({ lean: 2, neck: -2, brow: 1, lids: 0, mouth: 0.2, nearUpper: 84, nearFore: 4 }), t, 3, 0.2), -1, 0.5 + 0.25 * Math.max(0, noise(t * 3, 4)), sy, 1, 600);
      // something catches the light, right in front of him, once
      const g = clamp(1 - Math.abs(t - 0.9) / 0.18);
      if (g > 0) {
        over.push(
          <g key="glint" opacity={g}>
            <circle cx={-60} cy={-236} r={4} fill="#fff4d8" />
            <Glow x={-60} y={-236} r={40} color="#fff4d8" opacity={0.8} />
          </g>,
        );
      }
      // and dirt shifting on the floor where it stood
      const sc = ramp(t, 1.3, 2.2);
      over.push(<ellipse key="scuff" cx={-40 - sc * 60} cy={-6} rx={30 + sc * 40} ry={6} fill="#8a7a60" opacity={0.3 * Math.sin(sc * Math.PI)} />);
      break;
    }
    case "off": {
      const k = t < 0.8 ? 0.6 : 0;
      J(SEAT_X, idle(sit({ lean: -6, neck: 4, brow: 1, lids: 0, nearUpper: 30, nearFore: 70 }), t, 3, 0.2), -1, k, sy, 1, 700);
      dark = t > 0.8;
      break;
    }
    case "stand": {
      const u = ramp(t, 0.2, 2.2, EASE.inOut);
      const p = pose({ hipDrop: lerp(90, 0, u), lean: lerp(30, 4, u), nearThigh: lerp(80, 30, u), nearKnee: lerp(110, 60, u), farThigh: lerp(70, 0, u), farKnee: lerp(100, 4, u), brow: 1, mouth: 0.3, farUpper: lerp(60, 80, u), farFore: lerp(30, 10, u), nearUpper: 10, nearFore: 20 });
      J(SEAT_X, p, 1, -1);
      dark = true;
      break;
    }
    case "limp": {
      const x = keys(t, [[0, span[0]], [dur, span[1]]], EASE.linear);
      const ph = (t * 0.9) % 1;
      const hop = Math.abs(Math.sin(ph * Math.PI)) * 10;
      J(x, idle(pose({ lean: 6, neck: 4, nearThigh: 20 + Math.sin(ph * Math.PI * 2) * 16, nearKnee: 40, farThigh: -6 + Math.sin(ph * Math.PI * 2) * 6, farKnee: 6, farUpper: -40, farFore: 10, nearUpper: 10, nearFore: 20, mouth: 0.1 + Math.max(0, Math.sin(t * 5)) * 0.15 }), t, 3, 0.3), 1, -1, -hop);
      dark = true;
      break;
    }
    case "hit": {
      const x = t < hitAt ? keys(t, [[0, PIPE0 - 220], [hitAt, PIPE0 - 50]], EASE.linear) : PIPE0 - 50 - ramp(t, hitAt, hitAt + 0.6) * 90;
      const fall = ramp(t, hitAt + 0.15, hitAt + 0.9, EASE.in);
      const p = pose({ lean: lerp(6, -30, fall), neck: lerp(4, -30, ramp(t, hitAt, hitAt + 0.2)), hipDrop: fall * 150, nearThigh: fall * 80, nearKnee: fall * 60, farThigh: fall * 70, farKnee: fall * 40, farUpper: lerp(-40, 120, fall), farFore: 20, nearUpper: lerp(10, 100, fall), nearFore: 20, brow: 1, mouth: t > hitAt ? 0.5 : 0.1, lids: t > hitAt ? 0.8 : 0 });
      J(x, p, 1, -1);
      if (t > hitAt) {
        const f = clamp(1 - (t - hitAt) / 0.25);
        over.push(<rect key="flash" x={-6000} y={-3000} width={12000} height={6000} fill="#ffffff" opacity={0.18 * f} />);
      }
      dark = true;
      break;
    }
    case "forehead":
      J(PIPE0 - 170, idle(sit({ lean: 26, neck: 26, brow: 1, mouth: 0.3, lids: 0.8, nearUpper: 120, nearFore: 120, farUpper: 110, farFore: 126 }), t, 3, 0.6), 1, -1, sy);
      dark = true;
      break;
    case "torchOn": {
      const on = t > 0.9 ? 1 : 0;
      J(PIPE0 - 170, idle(sit({ lean: 10, neck: -6, brow: 0.8, nearUpper: 70, nearFore: 10 }), t, 3, 0.4), 1, on, sy, 1, 1300);
      break;
    }
    case "puddle":
    case "pipe":
    case "head": {
      const a = beat === "puddle" ? 16 : beat === "pipe" ? -28 : -22;
      lamps.push({ x: PIPE0 - 30, y: beat === "puddle" ? -20 : PIPE_Y, r: 520, color: TORCH, k: 0.9 });
      people.push(<Beam key="beam" x={PIPE0 - 600} y={-200} angle={a} length={900} spread={22} color={TORCH} opacity={0.35} />);
      if (beat === "puddle") {
        const r = (t * 0.8) % 1;
        over.push(
          <g key="rings">
            <ellipse cx={PIPE0} cy={4} rx={20 + r * 110} ry={3 + r * 10} fill="none" stroke={mix(OOZE, "#ffe8c0", 0.5)} strokeWidth={2} opacity={0.6 * (1 - r)} />
            <ellipse cx={PIPE0} cy={4} rx={10 + ((r + 0.5) % 1) * 110} ry={2 + ((r + 0.5) % 1) * 10} fill="none" stroke={mix(OOZE, "#ffe8c0", 0.5)} strokeWidth={2} opacity={0.6 * (1 - ((r + 0.5) % 1))} />
          </g>,
        );
      }
      break;
    }
    case "sick":
      J(PIPE0 - 260, idle(pose({ lean: 52, neck: 30, nearThigh: 10, nearKnee: 20, farThigh: -8, farKnee: 10, nearUpper: 50, nearFore: 10, farUpper: 40, farFore: 20, brow: 1, lids: 0.9 }), t, 3, 0.8), -1, 0.5, 0, 1, 500);
      break;
    case "along": {
      const x = keys(t, [[0, PIPES[1] - 260], [dur, PIPES[3] + 100]], EASE.linear);
      const near = PIPES.reduce((m, px) => Math.min(m, Math.abs(x + 40 - px)), 9999);
      const duck = clamp(1 - near / 160);
      const ph = (t * 0.9) % 1;
      lamps.push({ x: x + 300, y: PIPE_Y, d: 0.2, r: 700, color: TORCH, k: 0.6 });
      J(x, idle(pose({ lean: 8 + duck * 34, neck: duck * 20, hipDrop: duck * 30, nearThigh: 20 + Math.sin(ph * Math.PI * 2) * 14 + duck * 20, nearKnee: 40 + duck * 20, farThigh: -6 + duck * 20, farKnee: 6 + duck * 30, nearUpper: 70, nearFore: 14, farUpper: -30, farFore: 10, brow: 1 }), t, 3, 0.3), 1, 1, -Math.abs(Math.sin(ph * Math.PI)) * 8, 1, 1500);
      break;
    }
    case "row":
      J(PIPES[1] - 120, idle(pose({ lean: 6, nearUpper: 80, nearFore: 8, brow: 1, mouth: 0.15 }), t, 3, 0.3), 1, 1, 0, 1, 2600);
      lamps.push({ x: PIPES[3], y: -300, r: 900, color: TORCH, k: 0.5 });
      break;
    case "thick":
      lamps.push({ x: PIPES[4], y: PIPE_Y + 60, r: 600, color: TORCH, k: 1 });
      people.push(<Beam key="beam" x={PIPES[4] - 700} y={-150} angle={-16} length={900} spread={24} color={TORCH} opacity={0.3} />);
      break;
    case "nose": {
      const x = keys(t, [[0, PIPES[4] - 60], [dur, PIPES[5] - 180]], EASE.linear);
      const ph = (t * 0.9) % 1;
      const p = idle(pose({ lean: 10, neck: 6, nearThigh: 20 + Math.sin(ph * Math.PI * 2) * 14, nearKnee: 40, farThigh: -6, farKnee: 6, nearUpper: 76, nearFore: 10, farUpper: 24, farFore: 150, brow: 1, lids: 0.5 }), t, 3, 0.3);
      J(x, p, 1, 1, -Math.abs(Math.sin(ph * Math.PI)) * 8, 1, 1300);
      // the collar of his T-shirt pulled up over his nose and mouth
      const hd = headAt(x, 0, p, jack, 1);
      over.push(<path key="collar" d={`M${hd.x - 6} ${hd.y + 6} q22 -6 30 6 l0 22 q-16 12 -34 4 Z`} fill={lit(jack.top ?? "#4e5e72", { ...l, amb: 0.42 })} />);
      break;
    }
    case "opening": {
      const u = ramp(t, 1.0, 1.9, EASE.in);
      const x = keys(t, [[0, OPENING_X - 420], [1.0, OPENING_X - 140], [1.9, OPENING_X + 40]], EASE.linear);
      J(x, idle(pose({ lean: lerp(8, 70, u), neck: lerp(4, -20, u), hipDrop: u * 80, nearUpper: lerp(70, 140, u), nearFore: 10, farUpper: lerp(-20, 150, u), farFore: 10, brow: 1, mouth: u * 0.5 }), t, 3, 0.3), 1, 1 - u * 0.6, u * 40, 1, 1200);
      break;
    }
  }
  if (dark) {
    // almost nothing: the hole's faint night and the shape of him against it
    lamps.push({ x: HOLE_X, y: -300, r: 1300, color: MOON, k: 0.5 });
    lamps.push({ x: HOLE_X + 600, y: -300, d: 1.4, r: 1600, color: MOON, k: 0.3 });
  }
  const hole = beat !== "puddle" && beat !== "pipe" && beat !== "head" && beat !== "thick";
  const ambient = beat === "puddle" || beat === "pipe" || beat === "head" || beat === "thick" ? "#121318" : dark ? "#262c40" : "#1a1d28";
  const showSteve = steveUp;
  const heads = PIPES.map((x, i) => <ShowerHead key={x} x={x} light={l} t={t} seed={i} flow={beat === "wake" || beat === "lift" ? 0.6 : 1} thick={beat === "thick" ? i === 4 : i >= 4} />);
  return (
    <Frame grade={{ vignette: 1.25, grain: 0.55, temp: 0.05 }}>
      <Stage cam={cam} t={t} bg="#000">
        <Plane d={1.4}>
          {/* poured concrete, smooth, form seams and tie holes; it stops where the light does */}
          <rect x={-5200} y={CEIL - 200} width={OPENING_X + 5800} height={-CEIL + 200} fill={lit("#5c5a54", l)} />
          {Array.from({ length: 32 }, (_, i) => (
            <rect key={i} x={-5200 + i * 360} y={CEIL - 200} width={3} height={-CEIL + 200} fill={lit("#4a4842", l)} />
          ))}
          {Array.from({ length: 64 }, (_, i) => (
            <circle key={`h${i}`} cx={-5100 + (i % 32) * 360 + 180} cy={i < 32 ? -560 : -220} r={6} fill={lit("#3a3832", l)} />
          ))}
          {Array.from({ length: 10 }, (_, i) => (
            <path key={`s${i}`} d={`M${-4000 + hash(i) * 9000} ${CEIL} q${(hash(i * 2) - 0.5) * 40} ${200 + hash(i * 3) * 300} ${(hash(i * 4) - 0.5) * 20} ${400 + hash(i * 5) * 300}`} stroke={lit("#3e3c36", l)} strokeWidth={10} fill="none" opacity={0.5} />
          ))}
          {/* the opening at the far end, low in the wall */}
          <path d={`M${OPENING_X - 160} 0 L${OPENING_X - 150} -380 Q${OPENING_X} -420 ${OPENING_X + 150} -380 L${OPENING_X + 160} 0 Z`} fill="#000" />
          <path d={`M${OPENING_X - 160} 0 L${OPENING_X - 150} -380 Q${OPENING_X} -420 ${OPENING_X + 150} -380 L${OPENING_X + 160} 0`} stroke={lit("#3a2e22", l)} strokeWidth={18} fill="none" />
        </Plane>
        {hole ? (
          <Plane d={0.7}>
            {/* the floor of the shed above: boards, and the hole Jack made */}
            <rect x={-6000} y={CEIL - 260} width={HOLE_X - 170 + 6000} height={260} fill={lit("#3a2e22", l)} />
            <rect x={HOLE_X + 170} y={CEIL - 260} width={9000} height={260} fill={lit("#3a2e22", l)} />
            {Array.from({ length: 60 }, (_, i) => (
              <rect key={i} x={-6000 + i * 250} y={CEIL - 30} width={240} height={30} fill={lit("#2e241a", l)} />
            ))}
            <rect x={HOLE_X - 170} y={CEIL - 260} width={340} height={260} fill={steveUp ? "#2a2620" : "#141a28"} />
            {[-1, 1].map((s) => (
              <path key={s} d={`M${HOLE_X + s * 170} ${CEIL} l${-s * 40} 70 l${-s * 10} -40 l${-s * 30} 90 l${-s * 10} -120 Z`} fill={lit("#4a3a28", l)} />
            ))}
            {showSteve ? (
              <g>
                {/* Steve's head over the edge, his torch pointing down */}
                <Person x={HOLE_X + 30} y={CEIL - 40} s={0.9} look={STEVE} facing={-1} light={{ ...l, amb: 0.7 }} pose={pose({ hipDrop: 120, lean: 80, neck: 20, nearUpper: 160, nearFore: 0 })} shadow={false} />
                <Beam x={HOLE_X + 10} y={CEIL - 20} angle={100 + noise(t * 0.8, 9) * 6} length={1100} spread={26} color={TORCH} opacity={0.5} />
                <Glow x={HOLE_X + 10} y={CEIL - 20} r={120} color={TORCH} opacity={0.7} />
              </g>
            ) : null}
            {/* a faint shaft of the night */}
            {!steveUp && holeK > 0 ? <path d={`M${HOLE_X - 170} ${CEIL} L${HOLE_X + 170} ${CEIL} L${HOLE_X + 320} 0 L${HOLE_X - 260} 0 Z`} fill={MOON} opacity={0.07 * holeK} style={{ mixBlendMode: "screen" }} /> : null}
          </Plane>
        ) : null}
        <Plane d={0.2}>{heads}</Plane>
        <GroundStrip near={-10} far={1.5} color="#3e3c36" light={l} />
        <Plane d={0}>
          {/* the rubble he came down with */}
          {Array.from({ length: 14 }, (_, i) => (
            <rect key={i} x={HOLE_X - 260 + hash(i) * 500} y={-8 - hash(i * 3) * 16} width={60 + hash(i * 2) * 120} height={12} fill={lit(i % 3 ? "#4a3a28" : "#5a4a34", l)} transform={`rotate(${(hash(i * 5) - 0.5) * 50} ${HOLE_X - 200 + hash(i) * 500} 0)`} />
          ))}
          {Array.from({ length: 20 }, (_, i) => (
            <ellipse key={`dirt${i}`} cx={HOLE_X - 300 + hash(i * 9) * 600} cy={-2} rx={20 + hash(i) * 40} ry={5} fill={lit("#4a3e30", l)} />
          ))}
          {people}
          {over}
        </Plane>
      </Stage>
      <LightMap cam={cam} ambient={ambient} lamps={lamps} />
      <Haze t={t} density={0.08} color="#3a3c46" y={760} />
      {beat === "hit" && t > hitAt && t < hitAt + 0.5 ? <AbsoluteFill style={{ backgroundColor: "#000", opacity: clamp((t - hitAt - 0.2) * 3) * 0.6 }} /> : null}
    </Frame>
  );
};

// ------------------------------------------------------------- looking up

export type HoleBeat = "fall" | "glare" | "steve" | "talk" | "empty";

/** Straight up from the cellar floor: the hole in the boards, and whatever is in it. */
export const HoleView: React.FC<{ readonly beat: HoleBeat }> = ({ beat }) => {
  const { t, dur } = useT();
  const fallU = beat === "fall" ? ramp(t, 0, dur * 0.85, EASE.out) : 0;
  const sc = beat === "fall" ? lerp(1.6, 0.16, fallU) : keys(t, [[0, 1], [dur, 1.06]], EASE.drift);
  const blur = beat === "glare" ? lerp(18, 2, ramp(t, 0, dur, EASE.inOut)) : 0;
  const steve = beat === "steve" || beat === "talk" || beat === "glare" || beat === "fall";
  const torchK = beat === "fall" ? 1 - fallU * 0.6 : steve ? 1 : 0;
  const pts = Array.from({ length: 18 }, (_, i) => {
    const a = (i / 18) * Math.PI * 2;
    const r = 330 + (hash(i * 3.1) - 0.5) * 160;
    return `${(Math.cos(a) * r * 1.2).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
  });
  const bob = beat === "talk" ? Math.sin(t * 5) * 6 : 0;
  return (
    <Frame grade={{ vignette: 1.3, grain: 0.6, temp: 0 }}>
      <AbsoluteFill style={{ backgroundColor: "#000" }} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, filter: blur > 0.5 ? `blur(${blur}px)` : undefined }}>
        <defs>
          <radialGradient id="hv-torch">
            <stop offset="0" stopColor="#fffaf0" stopOpacity={1} />
            <stop offset="0.12" stopColor="#fff1d0" stopOpacity={0.85} />
            <stop offset="0.45" stopColor="#fff1d0" stopOpacity={0.18} />
            <stop offset="1" stopColor="#fff1d0" stopOpacity={0} />
          </radialGradient>
        </defs>
        <g transform={`translate(960 540) scale(${sc.toFixed(3)})`}>
          {/* the boards around the hole, seen from below */}
          {Array.from({ length: 9 }, (_, i) => (
            <rect key={i} x={-1400} y={-900 + i * 200} width={2800} height={190} fill={mix("#000", "#3a2e22", steve ? 0.55 : 0.25)} />
          ))}
          <path d={`M${pts.join(" L")} Z`} fill={steve ? "#1e1c1a" : "#0a0c12"} />
          {/* splinters round the edge */}
          {Array.from({ length: 14 }, (_, i) => {
            const a = (i / 14) * Math.PI * 2 + 0.2;
            const r = 330;
            return <path key={`s${i}`} d={`M${Math.cos(a) * r * 1.2} ${Math.sin(a) * r} l${-Math.cos(a) * 60} ${-Math.sin(a) * 50} l${Math.sin(a) * 18} ${-Math.cos(a) * 18} Z`} fill={mix("#000", "#5a4630", steve ? 0.6 : 0.3)} />;
          })}
          {steve ? (
            <g transform={`translate(${60} ${-40 + bob})`}>
              {/* his head and shoulders against the dark of the shed, cap brim toward us */}
              <ellipse cx={0} cy={0} rx={130} ry={150} fill="#0a0806" />
              <ellipse cx={0} cy={-90} rx={150} ry={46} fill="#0e0c0a" />
              <path d="M-260 120 Q0 60 260 120 L300 400 L-300 400 Z" fill="#0a0806" />
              {beat === "talk" || beat === "steve" ? <ellipse cx={0} cy={60} rx={40} ry={10 + Math.abs(Math.sin(t * 7)) * 8 * (beat === "talk" ? 1 : 0)} fill="#000" /> : null}
            </g>
          ) : null}
          {torchK > 0 ? (
            <g style={{ mixBlendMode: "screen" }}>
              <circle cx={-160} cy={120} r={900} fill="url(#hv-torch)" opacity={torchK} />
              <circle cx={-160} cy={120} r={26} fill="#ffffff" opacity={torchK} />
            </g>
          ) : (
            <circle cx={0} cy={0} r={420} fill="#3a4a6a" opacity={0.08} />
          )}
        </g>
        {beat === "fall"
          ? Array.from({ length: 16 }, (_, i) => {
              const u = clamp(t * 0.9 - hash(i) * 0.3);
              const a = hash(i * 7) * Math.PI * 2;
              const r = 60 + u * 1100;
              return <rect key={i} x={960 + Math.cos(a) * r} y={540 + Math.sin(a) * r * 0.8} width={20 + u * 120} height={8 + u * 30} fill="#2a2016" transform={`rotate(${hash(i) * 180} ${960 + Math.cos(a) * r} ${540 + Math.sin(a) * r * 0.8})`} opacity={1 - u * 0.3} />;
            })
          : null}
      </svg>
      {beat === "fall" ? <AbsoluteFill style={{ backgroundColor: "#000", opacity: ramp(t, dur * 0.75, dur - 0.3) }} /> : null}
    </Frame>
  );
};

// ------------------------------------------------------------- the light

/** Coming round: a white light that fills everything, then pulls back into a point. */
export const WhiteLight: React.FC<{ readonly kind?: "bloom" | "tunnel" | "recede" }> = ({ kind = "bloom" }) => {
  const { t, dur } = useT();
  const u = ramp(t, 0, dur, EASE.inOut);
  const r = kind === "bloom" ? lerp(80, 1400, u) : kind === "tunnel" ? lerp(520, 700, u) : lerp(900, 160, u);
  const rings = kind === "tunnel" ? 10 : 0;
  return (
    <Frame grade={{ vignette: 1.1, grain: 0.5, temp: 0.1 }}>
      <AbsoluteFill style={{ backgroundColor: "#000" }} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="wl">
            <stop offset="0" stopColor="#ffffff" stopOpacity={1} />
            <stop offset="0.35" stopColor="#fff6e8" stopOpacity={0.85} />
            <stop offset="0.7" stopColor="#e8e0d0" stopOpacity={0.25} />
            <stop offset="1" stopColor="#e8e0d0" stopOpacity={0} />
          </radialGradient>
        </defs>
        {Array.from({ length: rings }, (_, i) => {
          const k = ((i + t * 0.6) % rings) / rings;
          return <ellipse key={i} cx={960} cy={540} rx={1400 * (1 - k) + 60} ry={900 * (1 - k) + 40} fill="none" stroke="#2a2a28" strokeWidth={40 * (1 - k) + 4} opacity={0.6 * k} />;
        })}
        <circle cx={960 + noise(t * 0.4, 2) * 20} cy={540 + noise(t * 0.4, 3) * 14} r={r} fill="url(#wl)" />
      </svg>
    </Frame>
  );
};

/** The small torch from the front as he switches it off: the filament cooling from white to a red thread to nothing. */
export const TorchOff: React.FC<{ readonly offAt?: number }> = ({ offAt = 0.5 }) => {
  const { t, dur } = useT();
  const s = t < offAt ? 1 : Math.exp(-(t - offAt) / 1.3) * 0.95;
  const col = s > 0.6 ? mix("#ffc070", "#fff6e0", (s - 0.6) / 0.4) : s > 0.25 ? mix("#e05a18", "#ffc070", (s - 0.25) / 0.35) : mix("#1a0402", "#e05a18", s / 0.25);
  const zoom = keys(t, [[0, 1], [dur, 1.1]], EASE.drift);
  return (
    <Frame grade={{ vignette: 1.25, grain: 0.55, temp: 0.15 }}>
      <AbsoluteFill style={{ backgroundColor: "#000" }} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="to-glow">
            <stop offset="0" stopColor={col} stopOpacity={0.9} />
            <stop offset="0.3" stopColor={col} stopOpacity={0.3} />
            <stop offset="1" stopColor={col} stopOpacity={0} />
          </radialGradient>
          <radialGradient id="to-refl">
            <stop offset="0" stopColor={mix("#000", col, s * 0.9)} />
            <stop offset="0.6" stopColor={mix("#000", "#8a8070", s * 0.6)} />
            <stop offset="1" stopColor="#050505" />
          </radialGradient>
        </defs>
        <g transform={`translate(960 540) scale(${zoom})`}>
          {/* the red body, the bezel, the reflector bowl */}
          <circle r={330} fill={mix("#000", "#6a1a16", 0.25 + s * 0.4)} />
          <circle r={290} fill={mix("#000", "#8a8a8a", 0.2 + s * 0.5)} />
          <circle r={262} fill="url(#to-refl)" />
          {[200, 140, 80].map((r) => (
            <circle key={r} r={r} fill="none" stroke={mix("#000", col, s * 0.25)} strokeWidth={2} />
          ))}
          <circle r={600 * (0.2 + s * 0.8)} fill="url(#to-glow)" opacity={Math.min(1, s * 1.5)} style={{ mixBlendMode: "screen" }} />
          <path d={`M-30 0 ${Array.from({ length: 8 }, (_, i) => `q3.75 ${i % 2 ? 9 : -9} 7.5 0`).join(" ")}`} stroke={col} strokeWidth={5} fill="none" />
        </g>
      </svg>
    </Frame>
  );
};

// ------------------------------------------------------------- faces in the dark

export type FaceMood = "pain" | "fear" | "shut" | "scream" | "croak" | "listen" | "breath" | "relief" | "sick" | "dazed";

/**
 * Jack's face, close, lit from below by the torch he is holding (or by
 * the slits of light in the exit door, or by almost nothing).
 */
export const DarkFace: React.FC<{ readonly mood: FaceMood; readonly look?: Look; readonly lightFrom?: "torch" | "slits" | "none" | "moon"; readonly lying?: boolean }> = ({ mood, look = JACK_TRIP, lightFrom = "torch", lying = false }) => {
  const { t, dur } = useT();
  const l: Light = { key: lightFrom === "moon" ? "#a8b4d0" : TORCH, ambient: "#020203", amb: 0.3, desat: 0.3 };
  const m = {
    pain: { brow: 1, mouth: 0.25, lids: 0.6, smile: 0, neck: 8 },
    fear: { brow: 1, mouth: 0.15, lids: 0, smile: 0, neck: -4 },
    shut: { brow: 1, mouth: 0.05, lids: 1, smile: 0, neck: 14 },
    scream: { brow: 1, mouth: lerp(0.2, 1, ramp(t, 0.2, 0.6)), lids: 0, smile: 0, neck: -12 },
    croak: { brow: 1, mouth: 0.4 + Math.abs(Math.sin(t * 3)) * 0.2, lids: 0.5, smile: 0, neck: -6 },
    listen: { brow: 0.8, mouth: 0.05, lids: 0.1, smile: 0, neck: 0 },
    breath: { brow: 0.7, mouth: 0.2 + Math.max(0, Math.sin(t * 2.4)) * 0.15, lids: 0.6, smile: 0, neck: 6 },
    relief: { brow: 0.4, mouth: 0.15, lids: 0.7, smile: 0.4, neck: -8 },
    sick: { brow: 1, mouth: 0.3, lids: 0.9, smile: 0, neck: 24 },
    dazed: { brow: 0.6, mouth: 0.2, lids: 0.7, smile: 0, neck: 4 },
  }[mood];
  const p = idle(pose({ ...m, turn: mood === "listen" ? lerp(0, 0.7, ramp(t, 0.3, 1.4, EASE.inOut)) : 0, lean: lying ? 0 : 6 }), t, 5, mood === "fear" || mood === "listen" ? 0.2 : 0.6);
  const jolt = mood === "scream" ? Math.sin(t * 40) * 4 * ramp(t, 0.2, 0.4) : 0;
  const hd = headAt(0, 0, p, look, 1);
  const cam = { x: hd.x + 10 + jolt, y: hd.y + 14, zoom: keys(t, [[0, 5.4], [dur, mood === "fear" || mood === "listen" ? 6.3 : 5.8]], EASE.drift) };
  const lamps: Lamp[] =
    lightFrom === "torch"
      ? [{ x: hd.x + 40, y: hd.y + 60, r: 160, color: TORCH, k: 0.95 }, { x: hd.x, y: hd.y, r: 120, color: TORCH, k: 0.4 }]
      : lightFrom === "slits"
        ? [0, 1, 2].map((i) => ({ x: hd.x + (i - 1) * 30, y: hd.y - 10 + i * 6, r: 40, color: "#fff4d8", k: 0.9 }))
        : lightFrom === "moon"
          ? [{ x: hd.x, y: hd.y - 60, r: 220, color: "#a8b4d0", k: 0.6 }]
          : [{ x: hd.x + 20, y: hd.y, r: 140, color: "#6a7088", k: 0.5 }];
  if (lightFrom === "slits") {
    lamps.push({ x: hd.x, y: hd.y, r: 160, color: "#fff4d8", k: 0.35 });
  }
  // what is behind him, just there: concrete, the tunnel's boards, or the night
  const wallC = lightFrom === "slits" ? "#4a3a28" : lightFrom === "moon" ? "#3a4256" : "#4e4c46";
  const spill = lightFrom === "moon" ? "#a8b4d0" : lightFrom === "slits" ? "#fff4d8" : TORCH;
  lamps.push({ x: hd.x - 90, y: hd.y - 30, d: 0.6, r: 440, color: spill, k: lightFrom === "none" ? 0.24 : 0.36 });
  return (
    <Frame grade={{ vignette: 1.35, grain: 0.6, temp: 0.05 }}>
      <Stage cam={cam} t={t} bg="#000">
        <Plane d={0.6}>
          <rect x={hd.x - 3000} y={hd.y - 3000} width={6000} height={6000} fill={lit(wallC, l)} />
          {lightFrom === "slits"
            ? Array.from({ length: 14 }, (_, i) => <rect key={i} x={hd.x - 700 + i * 110} y={hd.y - 3000} width={6} height={6000} fill={lit("#2e2418", l)} />)
            : null}
        </Plane>
        <Plane d={0}>
          <g transform={lying ? `rotate(-80 ${hd.x} ${hd.y})` : undefined}>
            <Person x={0} look={look} facing={1} light={l} pose={p} />
          </g>
          {lightFrom === "slits" ? (
            <g style={{ mixBlendMode: "screen" }}>
              {[-1, 0, 1].map((i) => (
                <rect key={i} x={hd.x - 300} y={hd.y - 16 + i * 22} width={700} height={4} fill="#fff4d8" opacity={0.35} />
              ))}
            </g>
          ) : null}
        </Plane>
      </Stage>
      <LightMap cam={cam} ambient={lightFrom === "none" ? "#0a0c12" : "#0c0d12"} lamps={lamps} />
    </Frame>
  );
};

void darken;
void walk;
void JACK_DIRTY;

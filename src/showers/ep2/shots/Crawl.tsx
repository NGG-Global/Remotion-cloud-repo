import React from "react";
import { AbsoluteFill } from "remotion";
import { Plane, Stage } from "../../../gacy/engine/camera";
import { darken, lit, mix, type Light } from "../../../gacy/engine/color";
import { EASE, clamp, hash, keys, lerp, noise, ramp } from "../../../gacy/engine/time";
import { Glow } from "../../../gacy/kit/light";
import { Person, type Look } from "../../../gacy/rig/Person";
import { CRAWL, KNEEL, PRONE, idle, pose, type Pose } from "../../../gacy/rig/pose";
import { CHILD } from "../../cast";
import { LightMap, type Lamp } from "../../kit/lightmap";
import { Tunnel, rib, type Figure } from "../../kit/tunnel";
import { RED_DOOR } from "../../palette";
import { FLOOR_SIT, Frame, floorY, useT } from "../../shots/common";
import { JACK_DIRTY, JACK_TRIP } from "../cast";
import { TORCH, Torch, handAim, headAt } from "./Torch";

/**
 * From the opening in the cellar wall to the way out: the old red door
 * with the demon knocker, the crawl through a tunnel of roofing sheet
 * and timber, the slope up to a wooden door with light in its cracks,
 * and what came up the tunnel after him.
 *
 * The child is shown the way Jack saw it: in a torch beam, mostly hair
 * and one eye. The stains on the gown are there; nothing else is.
 */

const KID: Look = { ...CHILD(2), hairColor: "#141210", top: "#b0a690", shirt: "#b0a690", skin: "#b8ab9c" };
const STAIN = "#2e2014";
const SPLAT = "#4a1210";
const UNDER = { vignette: 1.3, grain: 0.58, temp: 0.08 };

// ------------------------------------------------------------- the old door

export type OldDoorBeat = "land" | "aim" | "door" | "knocker" | "peel" | "burst";

/** A dirt passage behind the opening, and the old door at the end of it. */
export const OldDoor: React.FC<{ readonly beat: OldDoorBeat }> = ({ beat }) => {
  const { t, dur } = useT();
  const DX = 900;
  const cams: Record<OldDoorBeat, { x: number; y: number; z: [number, number] }> = {
    land: { x: 0, y: -100, z: [2.0, 2.1] },
    aim: { x: 420, y: -260, z: [0.95, 1.0] },
    door: { x: DX, y: -430, z: [1.5, 1.62] },
    knocker: { x: DX, y: -540, z: [5.2, 5.6] },
    peel: { x: DX - 120, y: -300, z: [3.2, 3.4] },
    burst: { x: DX - 200, y: -380, z: [1.3, 1.36] },
  };
  const c = cams[beat];
  const burstAt = 0.9;
  const jolt = beat === "burst" && t > burstAt ? Math.exp(-(t - burstAt) * 4) * 18 * Math.sin(t * 50) : beat === "land" ? Math.exp(-t * 5) * 24 * Math.sin(t * 50) : 0;
  const cam = { x: c.x + jolt, y: c.y + jolt * 0.5, zoom: keys(t, [[0, c.z[0]], [dur, c.z[1]]], EASE.drift) };
  const l: Light = { key: TORCH, ambient: "#020203", amb: 0.26, desat: 0.3 };
  const cc = (h: string) => lit(h, l);
  const people: React.ReactNode[] = [];
  const lamps: Lamp[] = [];
  const open = beat === "burst" ? ramp(t, burstAt, burstAt + 0.35, EASE.out) : 0;
  const J = (x: number, p: Pose, k: number, y = 0, reach = 1300) => {
    people.push(<Person key={`j${people.length}`} x={x} y={y} look={JACK_TRIP} facing={1} light={l} pose={p} />);
    const h = handAim(x, y, p, JACK_TRIP, 1);
    const tx = h.x + h.dx * 26;
    const ty = h.y + h.dy * 26;
    people.push(<Torch key={`t${people.length}`} x={tx} y={ty} angle={h.angle} light={l} t={t} length={reach} k={k} />);
    if (k > 0) {
      lamps.push({ x: tx + h.dx * reach * 0.6, y: ty + h.dy * reach * 0.6, r: reach * 0.45, color: TORCH, k: 0.95 * k });
      lamps.push({ x: tx, y: ty, r: 320, color: TORCH, k: 0.6 * k });
    }
  };
  switch (beat) {
    case "land":
      J(0, idle(pose({ brow: 1, mouth: 0.3, lids: 0.6, neck: -50 }, CRAWL), t, 3, 0.5), 0.8, 0, 900);
      // the shower room's last grey, through the opening behind him
      lamps.push({ x: -120, y: -160, r: 620, color: "#8a8478", k: 0.45 });
      break;
    case "aim":
      J(-200, idle(pose({ neck: -4, brow: 0.8, nearUpper: 96, nearFore: 4 }, KNEEL), t, 3, 0.3), 1, 0, 1400);
      break;
    case "door":
    case "knocker":
    case "peel": {
      // the beam's spot wandering over the door
      const sx = DX + noise(t * 0.5, 2) * 120 + (beat === "peel" ? -120 : 0);
      const sy = (beat === "knocker" ? -540 : beat === "peel" ? -300 : -460) + noise(t * 0.5, 3) * 80;
      lamps.push({ x: sx, y: sy, r: beat === "knocker" ? 260 : 420, color: TORCH, k: 1 });
      lamps.push({ x: DX, y: -400, r: 900, color: TORCH, k: 0.3 });
      break;
    }
    case "burst": {
      const x = keys(t, [[0, DX - 420], [burstAt, DX - 260], [dur, DX + 60]], EASE.linear);
      J(x, idle(pose({ lean: 40, neck: -10, hipDrop: 40, nearThigh: 50, nearKnee: 60, farThigh: -10, farKnee: 20, nearUpper: 70, nearFore: 10, farUpper: lerp(60, 100, open), farFore: 10, brow: 1, mouth: 0.4 }), t, 3, 0.3), 1, 0, 1000);
      lamps.push({ x: DX, y: -400, r: 700, color: TORCH, k: 0.4 });
      break;
    }
  }
  // flakes of red paint falling off the door
  const flakes = Array.from({ length: beat === "peel" ? 18 : 8 }, (_, i) => {
    const u = (t * (0.25 + hash(i) * 0.2) + hash(i * 3)) % 1;
    const fx = DX - 200 + hash(i * 5) * 400 + Math.sin(u * 9 + i) * 14;
    const fy = -720 + hash(i * 7) * 500 + u * 700;
    return fy < 0 ? <rect key={i} x={fx} y={fy} width={8 + hash(i) * 8} height={5 + hash(i * 2) * 5} fill={cc(RED_DOOR)} transform={`rotate(${u * 400 + i * 40} ${fx} ${fy})`} /> : null;
  });
  return (
    <Frame grade={UNDER}>
      <Stage cam={cam} t={t} bg="#000">
        <Plane d={1.6}>
          {/* packed dirt, roots, a few old boards */}
          <rect x={-3000} y={-1200} width={6000} height={1200} fill={cc("#4a3a2a")} />
          {Array.from({ length: 30 }, (_, i) => (
            <path key={i} d={`M${-3000 + hash(i) * 6000} ${-1200 + hash(i * 2) * 900} q${(hash(i * 3) - 0.5) * 200} ${80 + hash(i * 4) * 120} ${(hash(i * 5) - 0.5) * 300} ${200 + hash(i * 6) * 200}`} stroke={cc("#2e2418")} strokeWidth={4 + hash(i) * 6} fill="none" />
          ))}
        </Plane>
        <Plane d={0.15}>
          {/* the door in its frame */}
          <rect x={DX - 290} y={-880} width={580} height={880} fill={cc("#3a2a1c")} />
          <rect x={DX - 250} y={-840} width={500} height={840} fill="#000" />
          <g transform={`translate(${DX - 250} 0) scale(${lerp(1, 0.08, open)} 1) translate(${-(DX - 250)} 0)`}>
            <rect x={DX - 250} y={-840} width={500} height={840} fill={cc(darken(RED_DOOR, 0.15))} />
            {/* the paint gone in patches: grey wood under it */}
            {Array.from({ length: 16 }, (_, i) => (
              <path key={i} d={`M${DX - 240 + hash(i) * 440} ${-820 + hash(i * 2) * 780} l${20 + hash(i * 3) * 60} ${-10 + hash(i * 4) * 20} l${-10 + hash(i * 5) * 20} ${20 + hash(i * 6) * 50} l${-30 - hash(i * 7) * 40} ${-5} Z`} fill={cc("#6a6258")} />
            ))}
            {/* a small, fine design: two raised panels with carved corners */}
            {[
              [DX - 200, -790, 170, 330],
              [DX + 30, -790, 170, 330],
              [DX - 200, -410, 170, 370],
              [DX + 30, -410, 170, 370],
            ].map(([x, y, w, h], i) => (
              <g key={i}>
                <rect x={x} y={y} width={w} height={h} fill={cc(darken(RED_DOOR, 0.32))} />
                <rect x={x + 14} y={y + 14} width={w - 28} height={h - 28} fill={cc(darken(RED_DOOR, 0.1))} />
                {[0, 1, 2, 3].map((k) => (
                  <circle key={k} cx={x + 14 + (k % 2) * (w - 28)} cy={y + 14 + Math.floor(k / 2) * (h - 28)} r={7} fill={cc("#c8a04a")} opacity={0.6} />
                ))}
              </g>
            ))}
            <rect x={DX + 170} y={-430} width={30} height={100} rx={12} fill={cc("#a8863a")} />
            <Knocker x={DX} y={-540} l={l} />
          </g>
          {flakes}
        </Plane>
        {open > 0 ? (
          <Plane d={0.4}>
            {/* beyond the door: roofing sheet, and a panel hanging loose right in the way */}
            <rect x={DX - 250} y={-840} width={500} height={840} fill="#050505" />
            <g transform={`rotate(${8 + Math.sin(t * 3) * 6 * Math.exp(-(t - burstAt) * 0.8)} ${DX - 150} -700)`}>
              <rect x={DX - 180} y={-700} width={300} height={360} fill={cc("#7a7a6a")} />
              {Array.from({ length: 8 }, (_, i) => (
                <rect key={i} x={DX - 180 + i * 38} y={-700} width={16} height={360} fill={cc("#5e5e52")} />
              ))}
            </g>
          </Plane>
        ) : null}
        <Plane d={0}>
          <rect x={-4000} y={0} width={8000} height={400} fill={cc("#3a2e22")} />
          {people}
        </Plane>
      </Stage>
      <LightMap cam={cam} ambient="#0a0a0e" lamps={lamps} />
    </Frame>
  );
};

/** The knocker: a brass demon's head baring its teeth, a ring through its jaw. */
const Knocker: React.FC<{ readonly x: number; readonly y: number; readonly l: Light }> = ({ x, y, l }) => {
  const b = (h: string) => lit(h, l);
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* horns */}
      <path d="M-30 -22 Q-56 -60 -40 -86 Q-42 -56 -18 -34 Z" fill={b("#8a6a2a")} />
      <path d="M30 -22 Q56 -60 40 -86 Q42 -56 18 -34 Z" fill={b("#8a6a2a")} />
      {/* the head */}
      <path d="M-40 -20 Q-44 -46 0 -48 Q44 -46 40 -20 Q42 20 22 38 Q0 50 -22 38 Q-42 20 -40 -20 Z" fill={b("#a8863a")} />
      {/* heavy brow, deep eyes */}
      <path d="M-34 -18 Q-18 -30 -4 -14 L4 -14 Q18 -30 34 -18 L30 -8 Q18 -16 6 -6 L-6 -6 Q-18 -16 -30 -8 Z" fill={b("#6a4e1a")} />
      <ellipse cx={-16} cy={-6} rx={7} ry={4} fill={b("#2a1c08")} />
      <ellipse cx={16} cy={-6} rx={7} ry={4} fill={b("#2a1c08")} />
      {/* the nose, and the mouth pulled wide over bared teeth */}
      <path d="M-6 0 L0 12 L6 0 Z" fill={b("#7a5a22")} />
      <path d="M-26 18 Q0 8 26 18 Q20 36 0 38 Q-20 36 -26 18 Z" fill={b("#2a1c08")} />
      {Array.from({ length: 8 }, (_, i) => (
        <path key={i} d={`M${-22 + i * 6} 18 l3 ${i % 2 ? 7 : 10} l3 ${i % 2 ? -7 : -10} Z`} fill={b("#d8c890")} />
      ))}
      {Array.from({ length: 7 }, (_, i) => (
        <path key={`l${i}`} d={`M${-19 + i * 6} 36 l3 -7 l3 7 Z`} fill={b("#c8b880")} />
      ))}
      {/* the ring, hanging from the jaw */}
      <circle cx={0} cy={78} r={36} fill="none" stroke={b("#b8963e")} strokeWidth={10} />
      <rect x={-6} y={34} width={12} height={12} fill={b("#8a6a2a")} />
    </g>
  );
};

// ------------------------------------------------------------- the crawl, in perspective

export type CrawlBeat = "panel" | "crawl" | "snake" | "low" | "back" | "slope" | "door";

const CRAWL_LOW: [number, number, number][] = [
  [-20, 300, 1.12],
  [14, 19, 0.22],
  [31, 36, 0.24],
];
const EXIT_Z = 70;

/** The tunnel ahead of Jack's torch, from where his eyes are: a foot and a half off the floor. */
export const Crawl: React.FC<{ readonly beat: CrawlBeat; readonly z0?: number }> = ({ beat, z0 }) => {
  const { t } = useT();
  const start = z0 ?? { panel: 0.3, crawl: 3, snake: 20, low: 12.5, back: 40, slope: EXIT_Z - 9, door: EXIT_Z - 4.2 }[beat];
  const speed = beat === "panel" ? 0.12 : beat === "door" ? 0.18 : beat === "back" ? 0 : 0.42;
  const z = start + t * speed;
  // a crawl has a rhythm: hand, knee, hand
  const bob = beat === "back" ? 0 : Math.abs(Math.sin(t * 3.2)) * 0.04;
  const r = rib(z + 0.8, CRAWL_LOW);
  const camY = Math.min(0.5, r.h * 0.5) + bob;
  const cam = { x: r.cx + Math.sin(t * 1.6) * 0.06, y: camY, z, f: 860, roll: (beat === "snake" ? 1.6 : 0.6) * Math.sin(t * 1.6) };
  const torchK = 0.95 + noise(t * 2, 3) * 0.05;
  const torch = beat === "back" ? { z: z - 0.3, y: 0.3, k: 0.45, fall: 0.5 } : { z: z - 0.1, y: 0.3, k: 0.78 * torchK, fall: beat === "door" || beat === "slope" ? 0.16 : 0.34 };
  const panel = beat === "panel" ? { z: 1.4, u: 0.42 + Math.sin(t * 2.6) * 0.04 } : null;
  const exitVisible = beat === "slope" || beat === "door";
  const overlay = exitVisible
    ? (P: (x: number, y: number, z: number) => { x: number; y: number }) => {
        // the wooden exit door at the top of the slope, light in every crack between its boards
        const R = rib(EXIT_Z, CRAWL_LOW);
        const lift = 0.35;
        const a = P(R.cx - R.hw * 0.9, R.h + lift, EXIT_Z);
        const b = P(R.cx + R.hw * 0.9, lift, EXIT_Z);
        const w = b.x - a.x;
        const h = b.y - a.y;
        return (
          <g>
            <rect x={a.x} y={a.y} width={w} height={h} fill="#1c140c" />
            {[0.2, 0.4, 0.6, 0.8].map((u) => (
              <g key={u}>
                <rect x={a.x + w * u - w * 0.008} y={a.y} width={w * 0.016} height={h} fill="#fff4d8" />
                <rect x={a.x + w * u - w * 0.05} y={a.y} width={w * 0.1} height={h} fill="#fff4d8" opacity={0.18} style={{ mixBlendMode: "screen" }} />
              </g>
            ))}
            <Glow x={a.x + w / 2} y={a.y + h / 2} r={w * 1.2} color="#fff4d8" opacity={0.3} />
          </g>
        );
      }
    : undefined;
  return (
    <Frame grade={UNDER}>
      <Tunnel cam={cam} t={t} bulbs={[]} power={0} far={exitVisible ? EXIT_Z : beat === "back" ? z + 30 : 40} low={CRAWL_LOW} tint="#e8dcc0" flicker={0} torch={torch} timber={1.8} fallingPanel={panel} dir={beat === "back" ? -1 : 1} overlay={overlay} nearFill />
    </Frame>
  );
};

// ------------------------------------------------------------- the crawl, side-on

export type SideBeat = "crawl" | "bump" | "low" | "feet" | "look" | "slope" | "shoulder" | "collapse" | "noise" | "aim" | "claw" | "eyesShut" | "child" | "close" | "open";

const CEIL_Y = -200;
const DOOR_X = 1500;
/** The slope: the floor rises from x = 300 to the door. */
const floorAt = (x: number) => -clamp((x - 300) / (DOOR_X - 300)) * 160;
/** The ceiling: a metre off the floor in the crawl, opening up to a small chamber at the top of the slope. */
const ceilAt = (x: number) => (x < 300 ? CEIL_Y : x < 800 ? lerp(CEIL_Y, -600, EASE.inOut((x - 300) / 500)) : -600);

/**
 * The tunnel in section: roofing sheet on the far side, timber sets every
 * couple of metres, a ceiling a metre off the floor. Near the end the floor
 * rises into a small chamber with the wooden door at its head; the light
 * from outside comes through the cracks between its boards.
 */
export const CrawlSide: React.FC<{ readonly beat: SideBeat }> = ({ beat }) => {
  const { t, dur } = useT();
  const atDoor = !(beat === "crawl" || beat === "bump" || beat === "low" || beat === "feet" || beat === "look");
  const cams: Record<SideBeat, { x: number; y: number; z: [number, number] }> = {
    crawl: { x: 0, y: -120, z: [1.6, 1.65] },
    bump: { x: 0, y: -120, z: [2.0, 2.05] },
    low: { x: 0, y: -100, z: [2.0, 2.1] },
    feet: { x: -270, y: -80, z: [2.4, 2.55] },
    look: { x: -60, y: -120, z: [2.6, 2.75] },
    slope: { x: 800, y: -300, z: [1.0, 1.05] },
    shoulder: { x: DOOR_X - 200, y: -330, z: [2.0, 2.1] },
    collapse: { x: DOOR_X - 220, y: -300, z: [2.0, 2.15] },
    noise: { x: DOOR_X - 220, y: -300, z: [2.3, 2.5] },
    aim: { x: DOOR_X - 600, y: -330, z: [1.15, 1.2] },
    claw: { x: DOOR_X - 140, y: -360, z: [2.6, 2.8] },
    eyesShut: { x: DOOR_X - 520, y: -330, z: [1.2, 1.26] },
    child: { x: DOOR_X - 560, y: -330, z: [1.05, 1.15] },
    close: { x: DOOR_X - 230, y: -340, z: [1.9, 2.2] },
    open: { x: DOOR_X - 150, y: -340, z: [1.5, 1.55] },
  };
  const c = cams[beat];
  const openAt = 2.0;
  const shake = beat === "bump" && t > 1.0 ? Math.exp(-(t - 1.0) * 4) * 16 * Math.sin(t * 50) : beat === "shoulder" ? Math.max(0, Math.sin(t * 2.4)) * 5 : 0;
  let camX = c.x;
  if (beat === "feet") {
    camX = c.x + t * 40;
  }
  if (beat === "crawl" || beat === "bump" || beat === "low") {
    camX = c.x + t * (beat === "low" ? 50 : 90);
  }
  const cam = { x: camX + shake, y: c.y + shake * 0.3, zoom: keys(t, [[0, c.z[0]], [dur, c.z[1]]], EASE.drift) };
  const l: Light = { key: TORCH, ambient: "#020203", amb: 0.26, desat: 0.3 };
  const cc = (h: string) => lit(h, l);
  const people: React.ReactNode[] = [];
  const over: React.ReactNode[] = [];
  const lamps: Lamp[] = [];
  const look = atDoor ? JACK_DIRTY : JACK_TRIP;
  const opened = beat === "open" ? ramp(t, openAt, openAt + 0.3, EASE.out) : 0;
  /** Jack, with the torch in his near hand; `aim` fixes the beam's direction instead of following the forearm. */
  const J = (x: number, p: Pose, facing: 1 | -1, k: number, y?: number, reach = 1000, aim?: number) => {
    const yy = y ?? floorAt(x);
    people.push(<Person key={`j${people.length}`} x={x} y={yy} look={look} facing={facing} light={l} pose={p} />);
    if (k >= 0) {
      const h = handAim(x, yy, p, look, facing);
      const ang = aim ?? h.angle;
      const dx = Math.cos((ang * Math.PI) / 180);
      const dy = Math.sin((ang * Math.PI) / 180);
      const tx = h.x + dx * 20;
      const ty = h.y + dy * 20;
      people.push(<Torch key={`t${people.length}`} x={tx} y={ty} angle={ang} light={l} t={t} length={reach} k={k} />);
      if (k > 0) {
        lamps.push({ x: tx + dx * reach * 0.55, y: ty + dy * reach * 0.55, r: reach * 0.45, color: TORCH, k: 0.95 * k });
        lamps.push({ x: tx, y: ty, r: 300, color: TORCH, k: 0.6 * k });
        lamps.push({ x: tx + dx * reach * 0.3, y: ty - 120, d: 0.6, r: 900, color: TORCH, k: 0.35 * k });
      }
    }
  };
  const crawlP = (ph: number, o: Partial<Pose> = {}) => {
    const s = Math.sin(ph * Math.PI * 2);
    return pose({ ...o, nearThigh: CRAWL.nearThigh + s * 14, farThigh: CRAWL.farThigh - s * 14, nearUpper: CRAWL.nearUpper - s * 10, farUpper: CRAWL.farUpper + s * 10 }, pose({ hipDrop: 120, lean: 80, neck: -70 }, CRAWL));
  };
  /** The torch on the ground, rolled down the slope, pointing back down the tunnel. */
  const groundTorch = (x: number, k = 1) => {
    people.push(<Torch key="gt" x={x} y={floorAt(x) - 8} angle={182} light={l} t={0} length={900} k={k} />);
    lamps.push({ x: x - 450, y: floorAt(x) - 120, r: 460, color: TORCH, k: 0.9 * k });
    lamps.push({ x, y: floorAt(x) - 20, r: 240, color: TORCH, k: 0.5 * k });
  };
  /** The child: hunched, dragging forward, a step and a stop. */
  const Kid = (x: number, s: number, k: number, front = false) => {
    const y = floorAt(x);
    const p = pose({ lean: 22, neck: -18, hipDrop: 14, nearThigh: 12, nearKnee: 20, farThigh: -4, farKnee: 10, nearUpper: 8, nearFore: 4, farUpper: 4, farFore: 6 });
    const kl: Light = { key: TORCH, ambient: "#000000", amb: clamp(1 - k * 0.8, 0.2, 1), desat: 0.45 };
    people.push(
      <g key="kid">
        <Person x={x} y={y} s={s} look={KID} facing={1} view={front ? "front" : "3q"} light={kl} pose={p} shadow={false} />
        <g opacity={0.55 * k}>
          {[0, 1, 2, 3, 4].map((i) => (
            <ellipse key={i} cx={x + (-12 + hash(i * 3) * 30) * s} cy={y + (-160 + hash(i * 5) * 110) * s} rx={(i === 3 ? 2 : 4 + hash(i) * 6) * s} ry={(i === 3 ? 2.5 : 6 + hash(i * 2) * 9) * s} fill={i === 3 ? SPLAT : STAIN} />
          ))}
        </g>
      </g>,
    );
    return headAt(x, y, p, KID, 1, s);
  };
  // kneeling at the door, facing it
  const atDoorP = (o: Partial<Pose>) => pose({ lean: 12, nearUpper: 140, nearFore: -10, farUpper: 130, farFore: 0, neck: -10, ...o }, KNEEL);
  const JX = DOOR_X - 110;
  switch (beat) {
    case "crawl":
    case "bump": {
      const x = c.x + t * 90 - 120;
      const ph = (t * 0.8) % 1;
      const bumpK = beat === "bump" && t > 1.0 ? Math.exp(-(t - 1.0) * 5) : 0;
      J(x, crawlP(ph, { brow: 0.8 + bumpK * 0.2, mouth: 0.2 + bumpK * 0.3, neck: -70 + bumpK * 30 }), 1, 1, 0, 1000, 4);
      break;
    }
    case "low": {
      const x = c.x + t * 50 - 120;
      const ph = (t * 0.6) % 1;
      J(x, pose({ brow: 0.9, mouth: 0.25, nearUpper: PRONE.nearUpper + Math.sin(ph * Math.PI * 2) * 12, farUpper: PRONE.farUpper - Math.sin(ph * Math.PI * 2) * 12 }, PRONE), 1, 1, 0, 900, 2);
      break;
    }
    case "feet": {
      const ph = (t * 0.8) % 1;
      J(-60 + t * 40, crawlP(ph, { brow: 0.8 }), 1, 0.9, 0, 900, 4);
      // nothing behind him, only the dark, the dirt shifting, the denim catching
      const sc = (t * 0.7) % 1;
      over.push(<ellipse key="scuff" cx={-520 + t * 40 - sc * 30} cy={-4} rx={30 + sc * 30} ry={5} fill="#8a7a60" opacity={0.3 * Math.sin(sc * Math.PI)} />);
      lamps.push({ x: -280 + t * 40, y: -60, r: 560, color: "#8a8478", k: 0.5 });
      break;
    }
    case "look": {
      const turn = ramp(t, 0.4, 1.2, EASE.inOut) * (1 - ramp(t, dur - 0.8, dur));
      J(0, pose({ brow: 1, lids: 0, mouth: 0.15, neck: lerp(-70, -40, turn), turn: lerp(0, -0.8, turn) }, pose({ hipDrop: 120, lean: 80 }, CRAWL)), 1, 0.9, 0, 900, 4);
      break;
    }
    case "slope": {
      const x = keys(t, [[0, 400], [dur, 900]], EASE.linear);
      J(x, crawlP((t * 0.8) % 1, { brow: 0.4, neck: -60, smile: ramp(t, 1, 2) * 0.5 }), 1, 0.8, floorAt(x), 800, -6);
      break;
    }
    case "shoulder": {
      const push = Math.max(0, Math.sin(t * 2.4));
      J(JX - push * 10, idle(atDoorP({ lean: 30 + push * 14, nearUpper: 40, nearFore: 70, farUpper: 30, farFore: 80, brow: 1, mouth: 0.3 + push * 0.3, neck: -6 }), t, 3, 0.3), 1, -1);
      groundTorch(DOOR_X - 320, 0.8);
      break;
    }
    case "collapse":
      J(DOOR_X - 150, idle(sit({ lean: -24, neck: -36, brow: 0.9, mouth: 0.3, lids: 0.6, nearUpper: 10, nearFore: 20, farUpper: 10, farFore: 20 }), t, 3, 0.8), -1, -1, floorAt(DOOR_X - 150) + floorY());
      groundTorch(DOOR_X - 340, 0.8);
      break;
    case "noise": {
      const turn = ramp(t, 0.3, 0.8, EASE.out);
      J(DOOR_X - 150, idle(sit({ lean: lerp(-24, -6, turn), neck: lerp(-36, 2, turn), brow: 1, lids: 0, mouth: 0.15 }), t, 3, 0.2), -1, -1, floorAt(DOOR_X - 150) + floorY());
      groundTorch(DOOR_X - 340, 0.8);
      break;
    }
    case "aim": {
      const shakeA = Math.sin(t * 13) * 3 + noise(t * 4, 2) * 3;
      J(DOOR_X - 150, idle(sit({ lean: -6, neck: 0, brow: 1, lids: 0, mouth: 0.2, nearUpper: 84, nearFore: 6 }), t, 3, 0.2), -1, 1, floorAt(DOOR_X - 150) + floorY(), 1200, 184 + shakeA);
      break;
    }
    case "claw": {
      const sc = Math.sin(t * 9);
      J(JX, idle(atDoorP({ nearUpper: 150 + sc * 8, nearFore: -10 - sc * 10, farUpper: 140 - sc * 8, farFore: -6 + sc * 10, brow: 1, lids: 0.6, mouth: 0.4 + Math.abs(sc) * 0.3, neck: -24 }), t, 3, 0.3), 1, -1);
      // the torch slips and rolls away down the slope
      const roll = ramp(t, 0.6, 2.2, EASE.out);
      groundTorch(lerp(DOOR_X - 200, DOOR_X - 820, roll), 0.9);
      break;
    }
    case "eyesShut":
    case "child": {
      J(JX, idle(atDoorP({ brow: 1, lids: beat === "eyesShut" ? 1 : 0, mouth: 0.2, neck: beat === "eyesShut" ? -16 : 4, turn: beat === "child" ? 0.6 : 0 }), t, 3, 0.3), 1, -1);
      groundTorch(DOOR_X - 820, 0.9);
      // step, stop, step
      const step = (u: number) => Math.floor(u) + EASE.inOut(clamp((u % 1) * 2.2));
      const kx = DOOR_X - 1240 + step(t * 0.45) * 70;
      const hd = Kid(kx, 1, 0.9, beat === "child");
      if (beat === "child") {
        over.push(<circle key="eye" cx={hd.x + 7} cy={hd.y - 2} r={3} fill="#fff0c8" opacity={0.95} />);
      }
      break;
    }
    case "close": {
      J(JX, idle(atDoorP({ brow: 1, lids: 1, mouth: 0.5 + Math.abs(Math.sin(t * 5)) * 0.3, neck: -16 }), t, 3, 0.3), 1, -1);
      groundTorch(DOOR_X - 820, 0.5);
      const hd = Kid(DOOR_X - 330, 1, 0.45, true);
      over.push(<circle key="eye" cx={hd.x + 6} cy={hd.y - 2} r={2.5} fill="#fff0c8" opacity={0.8 * (0.5 + 0.5 * Math.sin(t * 4))} />);
      break;
    }
    case "open": {
      const fall = ramp(t, openAt + 0.1, openAt + 0.9, EASE.in);
      J(JX + fall * 300, atDoorP({ lean: 12 + fall * 50, brow: 1, lids: 1, mouth: 0.8, neck: -16 }), 1, -1, floorAt(JX) + fall * 60);
      groundTorch(DOOR_X - 820, 0.5);
      break;
    }
  }
  const slits = beat === "open" ? 1 - opened : 1;
  if (atDoor) {
    // the cracks of light, falling in stripes down the slope
    lamps.push({ x: DOOR_X - 80, y: -380, r: 420, color: "#fff4d8", k: 0.5 * slits });
    lamps.push({ x: DOOR_X - 400, y: -300, d: 0.6, r: 900, color: "#fff4d8", k: 0.2 * slits });
  }
  if (opened > 0) {
    lamps.push({ x: DOOR_X + 200, y: -300, r: 1800, color: "#fff4d8", k: opened });
  }
  const ceilPath = (() => {
    const pts: string[] = [];
    for (let x = -4000; x <= DOOR_X; x += 50) {
      pts.push(`L${x} ${ceilAt(x).toFixed(1)}`);
    }
    return `M-4000 -1400 ${pts.join(" ")} L${DOOR_X} -1400 Z`;
  })();
  const DOOR_TOP = -600;
  const doorBot = floorAt(DOOR_X);
  return (
    <Frame grade={UNDER}>
      <Stage cam={cam} t={t} bg="#000">
        <Plane d={0.6}>
          {/* roofing sheet, ridges running along the tunnel */}
          <rect x={-3000} y={-760} width={DOOR_X + 3000} height={760} fill={cc("#76766a")} />
          {Array.from({ length: 22 }, (_, i) => (
            <rect key={i} x={-3000} y={-760 + i * 36} width={DOOR_X + 3000} height={16} fill={cc("#5a5a50")} />
          ))}
          {Array.from({ length: 14 }, (_, i) => (
            <rect key={`r${i}`} x={-2800 + hash(i) * 4000} y={-500 + hash(i * 2) * 400} width={100 + hash(i * 3) * 200} height={60 + hash(i * 4) * 80} fill={cc("#6a4a30")} opacity={0.55} />
          ))}
        </Plane>
        <Plane d={0.2}>
          {/* timber sets: posts and a cap, roughly every two metres */}
          {Array.from({ length: 13 }, (_, i) => {
            const x = -3000 + i * 380 + hash(i) * 40;
            if (x > DOOR_X - 100) {
              return null;
            }
            const top = ceilAt(x);
            return (
              <g key={i}>
                <rect x={x - 22} y={top - 10} width={44} height={floorAt(x) - top + 10} fill={cc("#5a3e24")} />
                <rect x={x - 30} y={top - 10} width={60} height={14} fill={cc("#3e2a18")} />
              </g>
            );
          })}
          {/* the ceiling: sheet over beams */}
          <path d={ceilPath} fill={cc("#3a3a32")} />
          <path d={ceilPath.replace(/^M-4000 -1400 /, "M-4000 " + CEIL_Y + " ").replace(/ L1500 -1400 Z$/, "")} stroke={cc("#24241e")} strokeWidth={12} fill="none" />
          {/* the wooden exit door at the head of the slope, edge-on, light through its cracks */}
          {opened <= 0 ? (
            <g>
              <rect x={DOOR_X} y={DOOR_TOP} width={60} height={doorBot - DOOR_TOP + 10} fill={cc("#4a3422")} />
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <rect key={i} x={DOOR_X - 2} y={DOOR_TOP + 40 + i * ((doorBot - DOOR_TOP - 60) / 5)} width={64} height={4} fill="#fff4d8" opacity={0.9 * slits} />
              ))}
            </g>
          ) : (
            <g>
              <rect x={DOOR_X} y={DOOR_TOP} width={2400} height={doorBot - DOOR_TOP} fill="#e8e4d8" opacity={opened} />
              <rect x={DOOR_X} y={DOOR_TOP} width={60} height={doorBot - DOOR_TOP + 10} fill={cc("#4a3422")} transform={`rotate(${-opened * 70} ${DOOR_X + 60} ${DOOR_TOP})`} />
            </g>
          )}
          <rect x={DOOR_X + 60} y={-2400} width={4000} height={2400 + DOOR_TOP} fill="#000" />
          <rect x={DOOR_X + 60} y={doorBot} width={4000} height={800} fill="#000" />
        </Plane>
        <Plane d={0}>
          {/* the floor: dirt, rising to the door */}
          <path d={`M-4000 0 L300 0 L${DOOR_X} ${doorBot} L${DOOR_X + 2000} ${doorBot} L${DOOR_X + 2000} 600 L-4000 600 Z`} fill={cc("#3e3226")} />
          {atDoor && opened <= 0
            ? [0, 1, 2, 3, 4, 5].map((i) => {
                const y0 = DOOR_TOP + 40 + i * ((doorBot - DOOR_TOP - 60) / 5);
                return <path key={i} d={`M${DOOR_X} ${y0} L${DOOR_X - 700} ${floorAt(DOOR_X - 700) - 6 + i * 3} L${DOOR_X - 700} ${floorAt(DOOR_X - 700) + i * 3} L${DOOR_X} ${y0 + 4} Z`} fill="#fff4d8" opacity={0.07 * slits} style={{ mixBlendMode: "screen" }} />;
              })
            : null}
          {people}
          {over}
        </Plane>
      </Stage>
      <LightMap cam={cam} ambient={atDoor ? "#1a1a1e" : "#141418"} lamps={lamps} />
      {opened > 0 ? <AbsoluteFill style={{ backgroundColor: "#fff6e6", opacity: opened * 0.5 * (1 - ramp(t, openAt + 0.4, dur)) }} /> : null}
    </Frame>
  );
};

const sit = (o: Partial<Pose>) => pose(o, FLOOR_SIT);

// ------------------------------------------------------------- what came up the tunnel

export type KidBeat = "empty" | "reveal" | "approach" | "near";

/** From the foot of the exit door, down the tunnel along the torch beam. */
export const TunnelChild: React.FC<{ readonly beat: KidBeat }> = ({ beat }) => {
  const { t, dur } = useT();
  const shakeA = noise(t * 6, 2) * 0.012;
  const cam = { x: rib(1.5, CRAWL_LOW).cx * 0.3 + shakeA, y: 0.55 + noise(t * 5, 3) * 0.01, z: -1.2, f: 900, roll: noise(t * 3, 4) * 1.2 };
  // step, stop, step
  const step = (u: number) => Math.floor(u) + EASE.inOut(clamp((u % 1) * 2.2));
  const kz = beat === "reveal" ? 4.6 : beat === "approach" ? 4.4 - step(t * 0.4) * 0.45 : beat === "near" ? keys(t, [[0, 1.9], [dur, 1.25]], EASE.inOut) : 99;
  const figures: Figure[] =
    beat === "empty"
      ? []
      : [
          {
            z: kz,
            x: 0.05,
            look: KID,
            view: "front",
            pose: pose({ lean: 18, neck: -16, hipDrop: 10, nearUpper: 6, farUpper: 6, nearFore: 4, farFore: 4 }),
          },
        ];
  // only the first few metres have headroom: the tunnel drops to a crawl past z = 6
  const low: [number, number, number][] = [[6, 300, 1.12]];
  const overlay = (P: (x: number, y: number, z: number) => { x: number; y: number }) => {
    if (beat === "empty") {
      return null;
    }
    const R = rib(kz, low);
    const e = P(R.cx + 0.05 + 0.04, 0.98, kz);
    const g = beat === "near" ? 1 : 0.85;
    const stains = [0, 1, 2, 3, 4].map((i) => {
      const p = P(R.cx + 0.05 + (hash(i * 3) - 0.5) * 0.16, 0.25 + hash(i * 5) * 0.5, kz - 0.05);
      const s = 900 / Math.max(0.3, kz - cam.z) / 200;
      return <ellipse key={i} cx={p.x} cy={p.y} rx={(i === 3 ? 2.5 : 5 + hash(i) * 6) * s} ry={(i === 3 ? 3 : 7 + hash(i * 2) * 9) * s} fill={i === 3 ? SPLAT : STAIN} opacity={0.55} />;
    });
    return (
      <g>
        {stains}
        <circle cx={e.x} cy={e.y} r={Math.max(2, 900 / (kz - cam.z) * 0.006)} fill="#fff4d8" opacity={g} />
        <circle cx={e.x} cy={e.y} r={Math.max(6, 900 / (kz - cam.z) * 0.02)} fill="#fff4d8" opacity={0.25 * g} />
      </g>
    );
  };
  return (
    <Frame grade={UNDER}>
      <Tunnel cam={cam} t={t} bulbs={[]} power={0} far={30} low={low} tint="#e8dcc0" flicker={0} torch={{ z: -1.2, y: 0.35, k: 0.6, fall: 0.06 }} timber={1.8} figures={figures} overlay={overlay} nearFill />
    </Frame>
  );
};

// ------------------------------------------------------------- the child, close

export type CloseBeat = "gown" | "thin" | "eye" | "hair";

/** The child in the torch beam, close: the gown, the arms, the one eye; then the hair in front of his face. */
export const ChildClose: React.FC<{ readonly beat: CloseBeat }> = ({ beat }) => {
  const { t, dur } = useT();
  if (beat === "hair") {
    // eyes open for a split second: black hair swinging right in front of them, a glint inside it
    const sw = Math.sin(t * 1.7) * 30;
    return (
      <Frame grade={UNDER}>
        <AbsoluteFill style={{ backgroundColor: "#1a1510" }} />
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: 70 }, (_, i) => {
            const x = -100 + i * 31 + hash(i) * 20;
            const k = hash(i * 3);
            return <path key={i} d={`M${x} -40 C${x + sw * k + 20} 300 ${x - sw * 0.6} 700 ${x + sw * (1 - k)} 1140`} stroke={mix("#080605", "#40362a", k * 0.7)} strokeWidth={18 + k * 26} fill="none" />;
          })}
          <circle cx={1010 + sw * 0.4} cy={470} r={6} fill="#fff4d8" opacity={clamp((t - 0.4) * 3) * (0.7 + 0.3 * Math.sin(t * 9))} />
          <circle cx={1010 + sw * 0.4} cy={470} r={26} fill="#fff4d8" opacity={0.2 * clamp((t - 0.4) * 3)} />
        </svg>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse 50% 50% at 52% 45%, rgba(0,0,0,0) 30%, rgba(0,0,0,0.8) 100%)" }} />
      </Frame>
    );
  }
  const cams: Record<Exclude<CloseBeat, "hair">, { x: number; y: number; z: [number, number] }> = {
    gown: { x: 0, y: -130, z: [3.0, 3.3] },
    thin: { x: 20, y: -110, z: [3.6, 3.9] },
    eye: { x: 6, y: -205, z: [6.2, 7.2] },
  };
  const c = cams[beat];
  const cam = { x: c.x + noise(t * 2, 1) * 4, y: c.y + noise(t * 2, 2) * 3, zoom: keys(t, [[0, c.z[0]], [dur, c.z[1]]], EASE.drift) };
  const l: Light = { key: TORCH, ambient: "#000000", amb: 0.32, desat: 0.45 };
  const p = idle(pose({ lean: 14, neck: -10, hipDrop: 8, nearUpper: 6, farUpper: 4, nearFore: 4, farFore: 6 }), t, 7, 0.3);
  const hd = headAt(0, 0, p, KID, 1);
  const lamps: Lamp[] = [{ x: 30, y: beat === "eye" ? -150 : -60, r: beat === "eye" ? 260 : 380, color: TORCH, k: 0.95 }];
  // the tunnel behind the child, at the edge of the beam
  lamps.push({ x: 70, y: c.y, d: 0.5, r: 520, color: TORCH, k: 0.34 });
  return (
    <Frame grade={UNDER}>
      <Stage cam={cam} t={t} bg="#000">
        <Plane d={0.5}>
          <rect x={-3000} y={-3000} width={6000} height={6000} fill={lit("#4a3e30", l)} />
          {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-660 + i * 120} y={-3000} width={6} height={6000} fill={lit("#2a2016", l)} />)}
        </Plane>
        <Plane d={0}>
          <Person x={0} look={KID} facing={1} view="front" light={l} pose={p} shadow={false} />
          {/* the gown: dark brown stains, a few deep red spatters */}
          <g opacity={0.75}>
            {Array.from({ length: 9 }, (_, i) => (
              <ellipse key={i} cx={-22 + hash(i * 3) * 44} cy={-170 + hash(i * 5) * 150} rx={i % 4 === 3 ? 2 : 4 + hash(i) * 6} ry={i % 4 === 3 ? 2.5 : 6 + hash(i * 2) * 9} fill={i % 4 === 3 ? SPLAT : STAIN} opacity={i % 4 === 3 ? 0.8 : 0.6} />
            ))}
          </g>
          {/* fingertips black with dirt, the hair hanging past them */}
          {beat === "thin" ? (
            <g>
              {[-1, 1].map((s) => (
                <ellipse key={s} cx={s * 30} cy={-62} rx={6} ry={9} fill="#1a140e" />
              ))}
              {[-34, -26, 26, 34].map((x) => (
                <path key={x} d={`M${x} -150 q${x > 0 ? 4 : -4} 60 ${x > 0 ? 2 : -2} 110`} stroke={KID.hairColor} strokeWidth={6} fill="none" />
              ))}
            </g>
          ) : null}
          <circle cx={hd.x + 7} cy={hd.y - 3} r={beat === "eye" ? 2.4 : 2} fill="#fff4d8" opacity={0.95} />
          <circle cx={hd.x + 7} cy={hd.y - 3} r={beat === "eye" ? 7 : 5} fill="#fff4d8" opacity={0.25} />
        </Plane>
      </Stage>
      <LightMap cam={cam} ambient="#08080a" lamps={lamps} />
    </Frame>
  );
};

void PRONE;

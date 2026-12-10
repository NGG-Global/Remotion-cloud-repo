import React from "react";
import { AbsoluteFill } from "remotion";
import { Plane, Stage } from "../../../gacy/engine/camera";
import { darken, lit, mix, type Light } from "../../../gacy/engine/color";
import { Haze } from "../../../gacy/engine/look";
import { EASE, clamp, hash, keys, lerp, noise, ramp } from "../../../gacy/engine/time";
import { Glow, Pool } from "../../../gacy/kit/light";
import { Sky } from "../../../gacy/kit/sky";
import { Bush, GroundStrip } from "../../../gacy/kit/street";
import { Person, type Look } from "../../../gacy/rig/Person";
import { CROUCH, KNEEL, PRONE, SIT, idle, pose, talk, walk, walkBetween, type Pose } from "../../../gacy/rig/pose";
import { ClawTrees, Pines } from "../../kit/land";
import { LightMap, type Lamp } from "../../kit/lightmap";

import { Frame, NIGHT, useT } from "../../shots/common";
import { JACK_DIRTY, JACK_TRIP, STEVE } from "../cast";
import { TORCH, Torch } from "./Torch";

/**
 * The building in the clearing. Not a barn with a pitched roof but a low
 * steel shed, bigger than a barn, with a big sliding door on a rail, a
 * ring of bare earth round it where nothing grows, and a stand of dense
 * bushes on one side. Inside: nothing at all.
 */

const MOON: Light = { key: "#8aa0c8", ambient: "#04060c", amb: 0.46, desat: 0.4 };
const HEAD: Light = { key: "#fff0d0", ambient: "#06070a", amb: 0.3, desat: 0.25 };
const W = 1400;
const H = 1100;
const DOOR_W = 760;
const DOOR_H = 840;

/** The shed's front: corrugated steel, a shed roof, the sliding door at `open` (0 shut, 1 fully along its rail). */
export const Shed: React.FC<{ readonly light: Light; readonly open?: number; readonly back?: boolean; readonly inside?: string }> = ({ light, open = 0, back = false, inside = "#020203" }) => {
  const c = (h: string) => lit(h, light);
  const slide = open * (DOOR_W + 40);
  return (
    <g>
      <rect x={-W} y={-H} width={W * 2} height={H} fill={c("#6a6a62")} />
      {Array.from({ length: Math.ceil((W * 2) / 36) }, (_, i) => (
        <rect key={i} x={-W + i * 36} y={-H} width={14} height={H} fill={c("#56564e")} />
      ))}
      {/* rust runs and patched sheets */}
      {Array.from({ length: 9 }, (_, i) => (
        <rect key={`r${i}`} x={-W + 120 + hash(i * 3.3) * (W * 2 - 300)} y={-H + hash(i) * 500} width={40 + hash(i * 7) * 90} height={200 + hash(i * 2) * 500} fill={c("#6a4a30")} opacity={0.55} />
      ))}
      <rect x={-W - 60} y={-H - 70} width={W * 2 + 120} height={80} fill={c("#3a3a36")} />
      <rect x={-W} y={-60} width={W * 2} height={60} fill={c("#3e3a32")} />
      {back ? null : (
        <g>
          {/* the opening, the rail, the door */}
          <rect x={-DOOR_W / 2} y={-DOOR_H} width={DOOR_W} height={DOOR_H} fill={inside} />
          <rect x={-DOOR_W / 2 - 30} y={-DOOR_H - 50} width={DOOR_W * 2 + 120} height={22} fill={c("#2e2e2a")} />
          <g transform={`translate(${slide} 0)`}>
            <rect x={-DOOR_W / 2 - 10} y={-DOOR_H - 30} width={DOOR_W + 20} height={DOOR_H + 30} fill={c("#7a7a70")} />
            {Array.from({ length: Math.ceil((DOOR_W + 20) / 30) }, (_, i) => (
              <rect key={i} x={-DOOR_W / 2 - 10 + i * 30} y={-DOOR_H - 30} width={11} height={DOOR_H + 30} fill={c("#64645c")} />
            ))}
            <path d={`M${-DOOR_W / 2} -20 L${DOOR_W / 2} ${-DOOR_H + 20}`} stroke={c("#4a4a44")} strokeWidth={26} />
            <rect x={-DOOR_W / 2 + 40} y={-500} width={24} height={150} rx={8} fill={c("#2a2a28")} />
            {[-DOOR_W / 2 + 60, DOOR_W / 2 - 60].map((x) => (
              <circle key={x} cx={x} cy={-DOOR_H - 18} r={18} fill={c("#3a3a36")} />
            ))}
          </g>
        </g>
      )}
    </g>
  );
};

const SURROUND: React.FC<{ readonly light: Light; readonly t: number }> = ({ light, t }) => (
  <>
    <Plane d={22}>
      <Pines x0={-16000} x1={16000} light={{ ...light, amb: 0.8 }} h={2600} seed={44} tone="#0c1412" gap={300} t={t} />
    </Plane>
    <Plane d={9}>
      <ClawTrees x0={-9000} x1={9000} light={{ ...light, amb: 0.85 }} h={2300} seed={45} reach={0.5} t={t} tone="#06080a" gap={500} />
    </Plane>
  </>
);

export type ExtBeat =
  | "reveal"
  | "building"
  | "approach"
  | "bare"
  | "door"
  | "steve"
  | "laugh"
  | "mouth"
  | "pull"
  | "count"
  | "slide"
  | "slam"
  | "steveIn"
  | "search"
  | "nothing"
  | "bushes"
  | "night"
  | "rescue";

/** The clearing and the shed, under the moon and the car's high beams. */
export const BarnExt: React.FC<{ readonly beat: ExtBeat }> = ({ beat }) => {
  const { t, dur } = useT();
  const cams: Partial<Record<ExtBeat, { x: number; y: number; z: [number, number] }>> = {
    reveal: { x: 0, y: -560, z: [0.42, 0.46] },
    building: { x: 0, y: -600, z: [0.68, 0.76] },
    approach: { x: -1200, y: -480, z: [0.85, 0.9] },
    bare: { x: -820, y: -160, z: [2.4, 2.6] },
    door: { x: -250, y: -460, z: [1.35, 1.45] },
    steve: { x: -500, y: -420, z: [1.4, 1.5] },
    laugh: { x: -560, y: -360, z: [2.4, 2.55] },
    mouth: { x: -280, y: -380, z: [2.5, 2.7] },
    pull: { x: -150, y: -460, z: [1.4, 1.48] },
    count: { x: -250, y: -440, z: [1.25, 1.32] },
    slide: { x: 0, y: -480, z: [1.0, 1.0] },
    slam: { x: 100, y: -500, z: [0.95, 0.95] },
    steveIn: { x: -100, y: -480, z: [1.05, 1.12] },
    search: { x: 0, y: -600, z: [0.55, 0.58] },
    nothing: { x: 0, y: -620, z: [0.38, 0.4] },
    bushes: { x: 2300, y: -480, z: [0.95, 1.02] },
    night: { x: 0, y: -620, z: [0.5, 0.58] },
    rescue: { x: -700, y: -480, z: [0.8, 0.84] },
  };
  const c = cams[beat] ?? cams.building!;
  const shake = beat === "slam" ? Math.exp(-t * 4) * 22 * Math.sin(t * 60) : 0;
  const panX = beat === "nothing" ? keys(t, [[0, -2400], [dur, 2600]], EASE.inOut) : beat === "search" ? keys(t, [[0, 1200], [dur, -1600]], EASE.inOut) : c.x;
  const cam = { x: panX + shake, y: c.y + shake * 0.4, zoom: keys(t, [[0, c.z[0]], [dur, c.z[1]]], EASE.drift) };
  const open =
    beat === "pull"
      ? 0.03 + Math.max(0, Math.sin(t * 3)) * 0.015
      : beat === "count"
        ? 0.04
        : beat === "slide"
          ? 0.04 + ramp(t, 0.5, 1.6, EASE.in) * 0.96
          : beat === "slam" || beat === "steveIn" || beat === "search" || beat === "nothing" || beat === "night" || beat === "rescue" || beat === "bushes"
            ? 1
            : beat === "mouth"
              ? 0.02 + Math.max(0, Math.sin(t * 2.5)) * 0.02
              : 0;
  const people: React.ReactNode[] = [];
  const atDoor = (x: number, lk: Look, seed: number, strain = 0, mouthTorch = false) => {
    const p = idle(pose({ lean: 10 + strain * 16, nearUpper: 70, nearFore: 20, farUpper: 66, farFore: 26, brow: 0.4 + strain * 0.5, mouth: mouthTorch ? 0.5 : 0, hipX: -strain * 10 }), t, seed, 0.5);
    people.push(<Person key={`p${seed}`} x={x} look={lk} facing={1} light={HEAD} pose={p} />);
    if (mouthTorch) {
      people.push(<Torch key={`mt${seed}`} x={x + 44} y={-312} angle={8} length={900} spread={18} light={HEAD} t={t} />);
    }
  };
  const handTorch = (x: number, y: number, angle: number, big = false, k = 1) => people.push(<Torch key={`ht${x}${y}`} x={x} y={y} angle={angle} big={big} light={HEAD} t={t} k={k} length={big ? 2000 : 1500} />);
  switch (beat) {
    case "approach": {
      const w = walkBetween(t, 0, dur, -2600, -700, 1);
      people.push(<Person key="j" x={w.x} look={JACK_TRIP} facing={1} light={HEAD} pose={walk(idle(pose({ brow: 0.5 }), t, 3, 0.4), w.phase, w.amt)} />);
      break;
    }
    case "bare": {
      const w = walkBetween(t, 0.2, dur, -1400, -500, 1);
      people.push(<Person key="j" x={w.x} look={JACK_TRIP} facing={1} light={HEAD} pose={walk(idle(pose({ neck: 14 }), t, 3, 0.4), w.phase, w.amt)} />);
      break;
    }
    case "door": {
      const w = walkBetween(t, 0, 2.2, -1300, -560, 1);
      people.push(<Person key="j" x={w.x} look={JACK_TRIP} facing={1} light={HEAD} pose={w.amt > 0.05 ? walk(pose({}), w.phase, w.amt) : idle(pose({ neck: -10, turn: 0.4, brow: 0.5 }), t, 3, 0.5)} />);
      break;
    }
    case "steve":
    case "laugh": {
      const w = beat === "steve" ? walkBetween(t, 0, 2.0, -1700, -820, 1) : { x: -820, phase: 0, amt: 0, facing: 1 as const };
      const give = beat === "laugh" ? ramp(t, 0.8, 1.6) : 0;
      people.push(
        <Person key="j" x={-560} look={JACK_TRIP} facing={-1} light={HEAD} pose={beat === "laugh" ? idle(pose({ smile: 0.7, mouth: 0.25, nearUpper: lerp(6, 60, give), nearFore: lerp(10, 30, give) }), t, 3, 0.5) : idle(pose({ turn: 0.2, brow: 0.3 }), t, 3, 0.5)} />,
      );
      people.push(
        <Person key="s" x={w.x} look={STEVE} facing={1} light={HEAD} pose={w.amt > 0.05 ? walk(pose({ nearUpper: 30, nearFore: 60 }), w.phase, w.amt) : talk(idle(pose({ smile: 0.8, nearUpper: 40, nearFore: 60, farUpper: 30, farFore: 70 }), t, 5, 0.5), t, 5, beat === "steve" ? 1 : 0.2)} />,
      );
      handTorch(w.x + 70, -220, 10, true, beat === "steve" ? 1 : 0.6);
      if (beat === "laugh") {
        handTorch(-560 - 50 - give * 20, -230 - give * 30, 190, false, give);
      }
      break;
    }
    case "mouth":
      atDoor(-470, JACK_TRIP, 3, 0.8, true);
      break;
    case "pull":
      atDoor(-470, JACK_TRIP, 3, 1, true);
      break;
    case "count": {
      atDoor(-470, JACK_TRIP, 3, 0.5, true);
      const crouch = ramp(t, 0.2, 0.8) * (1 - ramp(t, 1.4, 2.0));
      people.push(<Person key="s" x={-760} look={STEVE} facing={1} light={HEAD} pose={talk(idle(pose({ lean: 10 + crouch * 40, hipDrop: crouch * 60, nearUpper: lerp(30, 70, 1 - crouch), nearFore: 20, farUpper: 64, farFore: 24, brow: 0.6 }), t, 5, 0.4), t, 5, 1)} />);
      people.push(<Torch key="gt" x={-900} y={-14} angle={-6} big light={HEAD} t={t} length={1200} />);
      break;
    }
    case "slide": {
      const u = ramp(t, 0.5, 1.6, EASE.in);
      const x = -470 + u * 500;
      people.push(<Person key="j" x={x} look={JACK_TRIP} facing={1} light={HEAD} pose={idle(pose({ lean: 22 - u * 30, nearUpper: 70 - u * 50, nearFore: 20, farUpper: 66 - u * 40, farFore: 26, brow: 0.8, mouth: 0.5 }), t, 3, 0.5)} />);
      people.push(<Person key="s" x={x - 280} look={STEVE} facing={1} light={HEAD} pose={idle(pose({ lean: 20 - u * 26, nearUpper: 70 - u * 40, nearFore: 20, farUpper: 66, farFore: 24, brow: 0.8 }), t, 5, 0.5)} />);
      people.push(<Torch key="gt" x={-900} y={-14} angle={-6} big light={HEAD} t={t} length={1200} />);
      break;
    }
    case "slam":
      people.push(<Person key="j" x={-80} look={JACK_TRIP} facing={1} light={HEAD} pose={idle(pose({ lean: -6, brow: 1, mouth: 0.3, nearUpper: 20, farUpper: 20 }), t, 3, 0.5)} />);
      people.push(<Person key="s" x={-420} look={STEVE} facing={1} light={HEAD} pose={idle(pose({ lean: -8, brow: 1, smile: 0.3 }), t, 5, 0.5)} />);
      break;
    case "steveIn": {
      const w = walkBetween(t, 0.6, dur, -700, 120, 1);
      const pick = ramp(t, 0, 0.6) * (1 - ramp(t, 0.6, 1.0));
      people.push(<Person key="s" x={w.x} look={STEVE} facing={1} light={HEAD} pose={w.amt > 0.05 ? walk(pose({ nearUpper: 40, nearFore: 50 }), w.phase, w.amt) : idle(pose({ lean: 10 + pick * 40, hipDrop: pick * 60 }), t, 5, 0.5)} opacity={1 - ramp(t, dur - 0.8, dur) * 0.8} />);
      handTorch(w.x + 70, -230, 6, true, 1);
      break;
    }
    case "search": {
      const x = keys(t, [[0, 2000], [dur, -2400]], EASE.linear);
      people.push(<Person key="j" x={x} look={JACK_TRIP} facing={-1} light={MOON} pose={walk(pose({ lean: 16, brow: 0.6 }), (t * 2.2) % 1, 1.3)} />);
      handTorch(x - 70, -220, 180 + Math.sin(t * 4) * 20, false, 1);
      break;
    }
    case "bushes": {
      // Jack pushing through the bushes with his torch, finding nothing
      const x = keys(t, [[0, 1900], [dur, 2600]], EASE.linear);
      people.push(<Person key="j" x={x} look={JACK_TRIP} facing={1} light={MOON} pose={walk(pose({ lean: 10, brow: 0.7, nearUpper: 60, nearFore: 20 }), (t * 1.2) % 1, 0.8)} />);
      handTorch(x + 70, -230, 10 + Math.sin(t * 2) * 25, false, 1);
      break;
    }
    case "rescue": {
      const w = walkBetween(t, 0, dur, 600, -1600, 1);
      people.push(<Person key="s" x={w.x + 90} look={STEVE} facing={-1} light={HEAD} pose={walk(pose({ farUpper: 60, farFore: 40, lean: 6 }), w.phase * 0.7, w.amt)} />);
      people.push(<Person key="j" x={w.x} look={JACK_DIRTY} facing={-1} light={HEAD} pose={walk(pose({ lean: 14, neck: 20, nearUpper: 70, nearFore: 10, lids: 0.5 }), w.phase * 0.5, w.amt * 0.6)} />);
      break;
    }
    default:
      break;
  }
  const heads = beat === "search" || beat === "nothing" || beat === "bushes" ? 0.6 : 1;
  const lamps: Lamp[] = [
    { x: 0, y: -400, r: 2600, color: "#fff2d0", k: heads },
    { x: 0, y: 0, r: 2400, color: "#ffe8c0", k: 0.5 * heads, squash: 0.25 },
    { x: 1400, y: -2400, d: 22, r: 5000, color: "#a8b8d8", k: 0.5 },
    { x: 2400, y: -500, d: 1.4, r: 2200, color: "#9aaad0", k: beat === "bushes" || beat === "nothing" ? 0.7 : 0.3 },
  ];
  if (beat === "mouth" || beat === "pull" || beat === "count" || beat === "laugh") {
    lamps.push({ x: -200, y: -300, r: 700, color: TORCH, k: 0.8 });
  }
  if (beat === "steveIn") {
    lamps.push({ x: 300, y: -300, r: 900, color: TORCH, k: 0.8 });
  }
  return (
    <Frame grade={{ ...NIGHT, vignette: 1.1 }}>
      <Stage cam={cam} t={t} bg="#02030a">
        <Sky mode="night" t={t} moon={{ x: 1450, y: 170 }} clouds={0.5} />
        <SURROUND light={MOON} t={t} />
        <GroundStrip near={-30} far={22} color="#1a1e16" farColor="#121612" light={MOON} />
        <Plane d={1.4}>
          {/* the dense bushes on the east side */}
          {Array.from({ length: 9 }, (_, i) => (
            <Bush key={i} x={1700 + i * 230 + hash(i) * 80} w={520 + hash(i * 3) * 260} tone={beat === "bushes" ? "#3a4c30" : "#1e2a1a"} light={{ ...MOON, amb: beat === "bushes" ? 0.38 : 0.6 }} />
          ))}
        </Plane>
        <Plane d={0.6}>
          <Shed light={HEAD} open={open} />
        </Plane>
        <Plane d={0}>
          {/* the ring of bare earth: a lighter, dead band, then the grass starting again */}
          <rect x={-3000} y={-8} width={6000} height={120} fill={lit("#3e382c", HEAD)} />
          {Array.from({ length: 30 }, (_, i) => {
            const x = -6000 + i * 400;
            if (x > -2600 && x < 2600) {
              return null;
            }
            return <path key={i} d={`M${x} 0 l20 -70 l20 70 l20 -50 l20 50`} stroke={lit("#2a3420", MOON)} strokeWidth={8} fill="none" />;
          })}
          {people}
        </Plane>
        {beat === "approach" || beat === "bare" ? (
          <Plane d={-0.8}>
            {Array.from({ length: 7 }, (_, i) => (
              <Bush key={i} x={-4400 + i * 420 + hash(i) * 120} w={300 + hash(i * 5) * 160} tone="#1e2a18" light={{ ...MOON, amb: 0.6 }} />
            ))}
          </Plane>
        ) : null}
        {beat === "reveal" ? (
          <Plane d={-17}>
            {/* the dead tree across the track, black against the lit clearing */}
            <path d="M-3000 140 Q-600 30 1200 80 Q2000 100 3000 60 L3000 400 L-3000 400 Z" fill="#030304" />
            {[-1400, -300, 900].map((x, i) => (
              <path key={x} d={`M${x} ${70 - i * 6} q${40 + i * 20} -120 ${-30 + i * 30} -200`} stroke="#030304" strokeWidth={16} fill="none" strokeLinecap="round" />
            ))}
          </Plane>
        ) : null}
      </Stage>
      <LightMap cam={cam} ambient="#4e5872" lamps={lamps} />
      {beat === "reveal" ? (
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          <svg width={1920} height={1080}>
            <defs>
              <linearGradient id="hb" x1="0" y1="1" x2="0.4" y2="0">
                <stop offset="0" stopColor="#fff2d0" stopOpacity={0.35} />
                <stop offset="1" stopColor="#fff2d0" stopOpacity={0} />
              </linearGradient>
            </defs>
            <path d="M300 1080 L820 560 L1200 600 L760 1080 Z" fill="url(#hb)" style={{ mixBlendMode: "screen" }} />
            <path d="M1260 1080 L860 600 L1180 560 L1720 1080 Z" fill="url(#hb)" style={{ mixBlendMode: "screen" }} />
          </svg>
        </AbsoluteFill>
      ) : null}
      <Haze t={t} density={0.22} color="#3a4660" y={780} />
    </Frame>
  );
};

export type InBeat =
  | "enter"
  | "empty"
  | "floor"
  | "wander"
  | "remember"
  | "runout"
  | "back"
  | "steve"
  | "tell"
  | "deflate"
  | "pat"
  | "laugh"
  | "cameraRun"
  | "alone"
  | "deeper"
  | "stomp"
  | "inspect"
  | "call"
  | "hop"
  | "collapse";

const DOOR_X = -2200;


/**
 * Inside the shed: a back wall of the same corrugated steel, timber posts,
 * a clean dirt floor, the doorway glowing with the car's lights at one
 * end and real dark at the other. Only the torches light anything.
 */
export const BarnInside: React.FC<{ readonly beat: InBeat }> = ({ beat }) => {
  const { t, dur } = useT();
  const cams: Record<InBeat, { x: number; y: number; z: [number, number] }> = {
    enter: { x: -1300, y: -480, z: [0.8, 0.85] },
    empty: { x: 0, y: -520, z: [0.55, 0.58] },
    floor: { x: -300, y: -60, z: [2.6, 2.8] },
    wander: { x: -500, y: -480, z: [0.62, 0.66] },
    remember: { x: -1460, y: -320, z: [3.4, 3.6] },
    runout: { x: -1700, y: -460, z: [0.9, 0.95] },
    back: { x: -900, y: -480, z: [0.7, 0.74] },
    steve: { x: -200, y: -330, z: [2.6, 2.75] },
    tell: { x: -400, y: -360, z: [1.8, 1.9] },
    deflate: { x: -200, y: -330, z: [3.4, 3.6] },
    pat: { x: -400, y: -360, z: [2.0, 2.1] },
    laugh: { x: -200, y: -330, z: [2.8, 2.95] },
    cameraRun: { x: -1000, y: -480, z: [0.72, 0.75] },
    alone: { x: -200, y: -560, z: [0.45, 0.5] },
    deeper: { x: 1500, y: -440, z: [0.85, 0.92] },
    stomp: { x: 2060, y: -60, z: [3.0, 3.2] },
    inspect: { x: 2300, y: -300, z: [1.6, 1.75] },
    call: { x: 1800, y: -400, z: [1.25, 1.32] },
    hop: { x: 2060, y: -380, z: [1.5, 1.55] },
    collapse: { x: 2060, y: -380, z: [1.4, 1.4] },
  };
  const c = cams[beat];
  const shake = beat === "collapse" ? ramp(t, 0.3, 0.5) * Math.exp(-(t - 0.4) * 3) * 26 * Math.sin(t * 55) : 0;
  const panX = beat === "empty" ? keys(t, [[0, -1200], [dur, 1400]], EASE.inOut) : c.x;
  const cam = { x: panX + shake, y: c.y + shake * 0.5, zoom: keys(t, [[0, c.z[0]], [dur, c.z[1]]], EASE.drift) };
  const l: Light = { key: TORCH, ambient: "#030305", amb: 0.32, desat: 0.25 };
  const people: React.ReactNode[] = [];
  const lamps: Lamp[] = [{ x: DOOR_X, y: -400, d: 4, r: 1600, color: "#c8d0e8", k: 0.7 }];
  const torch = (x: number, y: number, angle: number, big: boolean, k = 1) => {
    people.push(<Torch key={`t${x}${y}${angle}`} x={x} y={y} angle={angle} big={big} light={l} t={t} length={big ? 2200 : 1700} k={k} />);
    const a = (angle * Math.PI) / 180;
    const len = big ? 1500 : 1100;
    lamps.push({ x: x + Math.cos(a) * len, y: y + Math.sin(a) * len, r: big ? 900 : 700, color: TORCH, k: 0.9 * k });
    lamps.push({ x, y, r: 420, color: TORCH, k: 0.6 * k });
  };
  const J = (x: number, p: Pose, facing: 1 | -1 = 1, look: Look = JACK_TRIP, y = 0) => people.push(<Person key={`j${people.length}`} x={x} y={y} look={look} facing={facing} light={l} pose={p} />);
  const S = (x: number, p: Pose, facing: 1 | -1 = 1, opacity = 1) => people.push(<Person key={`s${people.length}`} x={x} look={STEVE} facing={facing} light={l} pose={p} opacity={opacity} />);
  const sweep = (seed: number, base: number, amp = 18) => base + noise(t * 0.5, seed) * amp;
  switch (beat) {
    case "enter": {
      J(-1500, idle(pose({ brow: 0.5, nearUpper: 60, nearFore: 20 }), t, 3, 0.4));
      torch(-1440, -230, sweep(1, 6), false);
      const w = walkBetween(t, 0.3, dur, DOOR_X - 200, -1900, 1);
      S(w.x, walk(pose({ nearUpper: 50, nearFore: 20 }), w.phase, w.amt));
      torch(w.x + 70, -230, sweep(2, 4), true);
      break;
    }
    case "empty":
      J(-1200, idle(pose({ nearUpper: 60, nearFore: 20, brow: 0.5 }), t, 3, 0.4));
      torch(-1140, -230, sweep(1, 10, 30), false);
      S(-700, idle(pose({ nearUpper: 60, nearFore: 20, brow: 0.3 }), t, 5, 0.4));
      torch(-630, -230, sweep(2, 14, 30), true);
      break;
    case "floor":
      torch(-1200, -300, 12, false);
      break;
    case "wander": {
      J(-1700, idle(pose({ nearUpper: 50, nearFore: 30, turn: 0.3 }), t, 3, 0.4));
      torch(-1640, -230, sweep(1, 12), false);
      const w = walkBetween(t, 0, dur, -900, 1400, 1);
      S(w.x, walk(pose({ nearUpper: 60, nearFore: 20 }), w.phase, w.amt));
      torch(w.x + 70, -230, sweep(2, 2, 25), true);
      break;
    }
    case "remember":
      J(-1500, idle(pose({ nearUpper: 40, nearFore: 40, brow: lerp(0.2, 0.9, ramp(t, 0.5, 1.5)), neck: -4, lids: 0.9, turn: -0.3 }), t, 3, 0.3));
      torch(-1440, -250, 30, false);
      break;
    case "runout": {
      const x = keys(t, [[0, -1500], [dur, DOOR_X - 300]], EASE.in);
      J(x, walk(pose({ lean: 16 }), (t * 2.4) % 1, 1.3), -1);
      torch(x - 70, -230, 175, false);
      break;
    }
    case "back": {
      const w = walkBetween(t, 0, dur, DOOR_X, -1500, 1);
      J(w.x, walk(pose({ neck: 14, lean: 4, nearUpper: 20, nearFore: 30 }), w.phase * 0.8, w.amt));
      torch(w.x + 60, -200, 40, false, 0.8);
      const sx = 400 + Math.sin(t * 1.2) * 700;
      S(sx, walk(pose({ nearUpper: 60, nearFore: 20, smile: 0.8 }), (t * 1.4) % 1, 1), Math.cos(t * 1.2) > 0 ? 1 : -1);
      torch(sx + (Math.cos(t * 1.2) > 0 ? 70 : -70), -230, Math.cos(t * 1.2) > 0 ? sweep(2, 10, 30) : 180 + sweep(3, 0, 30), true);
      break;
    }
    case "steve":
      S(-80, talk(idle(pose({ smile: 1, brow: 0.6, nearUpper: 50, nearFore: 50, farUpper: 40 + Math.max(0, Math.sin(t * 3)) * 40, farFore: 70 }), t, 5, 0.7), t, 5, 1.1), -1);
      torch(-150, -240, 160, true);
      J(-620, idle(pose({ nearUpper: 20, nearFore: 50, brow: 0.4 }), t, 3, 0.4));
      break;
    case "tell":
      J(-620, talk(idle(pose({ nearUpper: 20, nearFore: 50, brow: 0.5, smile: 0.2 }), t, 3, 0.4), t, 3, 1));
      torch(-560, -200, 40, false, 0.8);
      S(-120, idle(pose({ smile: 0.6, brow: 0.3, nearUpper: 30, nearFore: 50 }), t, 5, 0.5), -1);
      torch(-180, -220, 150, true, 0.8);
      break;
    case "deflate":
      S(-80, idle(pose({ smile: lerp(0.8, 0, ramp(t, 0.2, 1.2)), brow: lerp(0.3, 1, ramp(t, 0.3, 1.4)), neck: lerp(0, 16, ramp(t, 0.5, 2)), lids: 0.7, nearUpper: 10, nearFore: 30 }), t, 5, 0.4), -1);
      torch(-150, -170, 120, true, 0.7);
      break;
    case "pat": {
      const pat = ramp(t, 0.3, 0.9) * (1 - ramp(t, dur - 0.6, dur));
      J(-560, talk(idle(pose({ farUpper: lerp(10, 80, pat), farFore: lerp(20, 10, pat), smile: 0.6 }), t, 3, 0.4), t, 3, 0.8));
      torch(-520, -190, 50, false, 0.6);
      S(-260, idle(pose({ smile: 0.1, brow: 0.8, neck: 12, lids: 0.7 }), t, 5, 0.4), -1);
      break;
    }
    case "laugh":
      S(-80, idle(pose({ smile: 1, mouth: 0.3 + Math.max(0, Math.sin(t * 8)) * 0.35, neck: -8, lean: -4, nearUpper: 20, nearFore: 50 }), t, 5, 0.8), -1);
      torch(-150, -220, 140, true, 0.7);
      J(-620, idle(pose({ smile: 0.7 }), t, 3, 0.4));
      break;
    case "cameraRun": {
      const x = keys(t, [[0, -600], [dur, DOOR_X - 400]], EASE.in);
      S(x, walk(pose({ lean: 16, smile: 0.6 }), (t * 2.4) % 1, 1.3), -1, 1 - ramp(t, dur - 0.5, dur) * 0.7);
      torch(x - 70, -230, 180, true);
      J(-500, idle(pose({ turn: 0.5, smile: 0.3 }), t, 3, 0.4));
      torch(-440, -220, 20, false, 0.8);
      break;
    }
    case "alone":
      J(-200, idle(pose({ nearUpper: 50, nearFore: 30, brow: 0.6 }), t, 3, 0.4));
      torch(-140, -230, sweep(1, 8, 25), false);
      break;
    case "deeper": {
      const w = walkBetween(t, 0, dur, 600, 1900, 1);
      J(w.x, walk(idle(pose({ nearUpper: 50, nearFore: 30, brow: 0.6, neck: 6 }), t, 3, 0.3), w.phase, w.amt));
      torch(w.x + 60, -230, sweep(1, 16, 14), false);
      break;
    }
    case "stomp": {
      const st = Math.max(0, Math.sin(t * 2.6));
      J(2000, idle(pose({ nearThigh: st * 30, nearKnee: st * 50, neck: 20, nearUpper: 40, nearFore: 40 }), t, 3, 0.3));
      torch(2060, -230, 70, false);
      break;
    }
    case "inspect":
      J(2200, idle(pose({ lean: 30, neck: 30, nearUpper: 70, nearFore: 30, brow: 0.7 }, CROUCH), t, 3, 0.3));
      torch(2280, -150, 40, false);
      break;
    case "call":
      J(2060, talk(idle(pose({ turn: 0.1, brow: 0.3, smile: 0.4, mouth: 0.4, nearUpper: 30, nearFore: 60 }), t, 3, 0.5), t, 3, 1), -1);
      torch(2000, -230, 150, false, 0.8);
      break;
    case "hop": {
      const hop = Math.max(0, Math.sin(clamp(t - 0.6, 0, 0.5) * Math.PI * 2)) * 40;
      J(2060, idle(pose({ smile: 0.4, nearUpper: 20, nearFore: 50, farUpper: 20, farFore: 50 }), t, 3, 0.4), -1, JACK_TRIP, -hop);
      torch(2000, -230 - hop, 150, false, 0.8);
      break;
    }
    case "collapse": {
      const drop = ramp(t, 0.35, 0.9, EASE.in) * 700;
      J(2060, pose({ nearUpper: lerp(20, 150, ramp(t, 0.3, 0.6)), farUpper: lerp(20, 140, ramp(t, 0.3, 0.6)), nearFore: 20, farFore: 20, brow: 1, mouth: 0.6, lean: 10 }), -1, JACK_TRIP, drop);
      torch(2000, -230 + drop, 150 + t * 90, false, 1 - ramp(t, 0.5, 0.9));
      break;
    }
  }
  const fill: Partial<Record<InBeat, [number, number]>> = { remember: [-1500, -330], steve: [-80, -330], deflate: [-80, -330], laugh: [-80, -330], tell: [-370, -330], pat: [-420, -330] };
  const f = fill[beat];
  if (f) {
    lamps.push({ x: f[0], y: f[1], r: 650, color: "#e8d8b8", k: 0.75 });
  }
  if (beat === "collapse") {
    lamps.push({ x: 2060, y: -200, r: 900, color: "#c8d0e8", k: 0.45 });
  }
  if (beat === "call" || beat === "hop") {
    // Steve's torch bobbing in the bushes beyond the doorway
    lamps.push({ x: DOOR_X - 200 + Math.sin(t * 2) * 80, y: -300 + Math.abs(Math.sin(t * 5)) * 60, d: 4, r: 500, color: TORCH, k: 0.8 });
  }
  const hole = beat === "collapse" ? ramp(t, 0.3, 0.7) : 0;
  return (
    <Frame grade={{ vignette: 1.2, grain: 0.52, temp: 0.05 }}>
      <Stage cam={cam} t={t} bg="#020203">
        <Plane d={4}>
          {/* the back wall, the doorway at the west end */}
          <rect x={-5000} y={-1600} width={10000} height={1600} fill={lit("#5e5e56", l)} />
          {Array.from({ length: 220 }, (_, i) => (
            <rect key={i} x={-5000 + i * 46} y={-1600} width={18} height={1600} fill={lit("#4a4a44", l)} />
          ))}
          <rect x={DOOR_X - 380} y={-860} width={760} height={860} fill="#1a2234" />
          <rect x={DOOR_X - 380} y={-60} width={760} height={60} fill="#2a3020" />
          <Glow x={DOOR_X} y={-300} r={700} color="#c8d0e8" opacity={0.25} />
          {/* gaps in the sheets let the moon in */}
          {[-900, 600, 1800].map((x) => (
            <rect key={x} x={x} y={-1500} width={10} height={300} fill="#8aa0c8" opacity={0.5} />
          ))}
        </Plane>
        <Plane d={2.5}>
          {[-3400, -1200, 1000, 3200].map((x) => (
            <rect key={x} x={x - 40} y={-1700} width={80} height={1700} fill={lit("#4a3624", l)} />
          ))}
          <rect x={-5000} y={-1700} width={10000} height={70} fill={lit("#3a2a1c", l)} />
        </Plane>
        <GroundStrip near={-10} far={4} color="#4a4034" light={l} />
        <Plane d={0}>
          {beat === "collapse" || beat === "hop" || beat === "stomp" || beat === "inspect" ? (
            // boards under the dirt where he is standing
            <g>
              <rect x={1800} y={-6} width={520} height={30} fill={lit("#3a2e22", l)} opacity={beat === "inspect" ? 0.6 : 0.3} />
              {hole > 0 ? (
                <g>
                  <ellipse cx={2060} cy={10} rx={300 * hole} ry={60 * hole} fill="#000" />
                  {[-1, 1].map((s) => (
                    <path key={s} d={`M${2060 + s * 260 * hole} 0 l${s * 40} ${-80 * hole} l${s * 20} ${90 * hole}`} fill={lit("#5a4630", l)} />
                  ))}
                  {Array.from({ length: 12 }, (_, i) => (
                    <rect key={i} x={2060 + (hash(i) - 0.5) * 500 * hole} y={-ramp(t, 0.35, 1.2) * (120 + hash(i * 3) * 200) + ramp(t, 0.6, 1.4, EASE.in) * 500} width={40} height={10} fill={lit("#6a5238", l)} transform={`rotate(${hash(i * 5) * 180} ${2060} 0)`} />
                  ))}
                </g>
              ) : null}
            </g>
          ) : null}
          {beat === "stomp" ? (
            <g opacity={Math.max(0, Math.sin(t * 2.6 + 3.14))}>
              {[0, 1, 2].map((i) => (
                <circle key={i} cx={2010 + i * 30} cy={-20} r={30 + i * 14} fill="#8a7a60" opacity={0.25} />
              ))}
            </g>
          ) : null}
          {people}
        </Plane>
      </Stage>
      <LightMap cam={cam} ambient="#1c2028" lamps={lamps} />
      <Haze t={t} density={0.12} color="#4a4a5a" y={760} />
    </Frame>
  );
};

export type OutBeat = "fallout" | "shut" | "open" | "lying" | "shout" | "behind" | "steve" | "faint" | "wake" | "torch";

/**
 * Behind the shed, among the dense bushes: a pair of slanted cellar doors
 * in the ground. Jack comes out of them. The shed beyond is lit by the
 * car's high beams from the other side.
 */
export const Outside: React.FC<{ readonly beat: OutBeat }> = ({ beat }) => {
  const { t, dur } = useT();
  const HATCH_X = 300;
  const cams: Record<OutBeat, { x: number; y: number; z: [number, number] }> = {
    fallout: { x: 200, y: -260, z: [1.5, 1.6] },
    shut: { x: 260, y: -200, z: [2.4, 2.6] },
    open: { x: -600, y: -700, z: [0.5, 0.56] },
    lying: { x: 0, y: -200, z: [2.4, 2.6] },
    shout: { x: 0, y: -260, z: [2.0, 2.15] },
    behind: { x: 600, y: -300, z: [1.1, 1.2] },
    steve: { x: -1200, y: -600, z: [0.55, 0.62] },
    faint: { x: 0, y: -200, z: [2.0, 2.3] },
    wake: { x: 0, y: -260, z: [1.8, 1.9] },
    torch: { x: HATCH_X + 80, y: -60, z: [3.6, 3.9] },
  };
  const c = cams[beat];
  const cam = { x: c.x, y: c.y, zoom: keys(t, [[0, c.z[0]], [dur, c.z[1]]], EASE.drift) };
  const l: Light = { ...MOON, amb: 0.3 };
  const doorOpen = beat === "fallout" ? 1 - ramp(t, 2.5, 3.5) * 0 : beat === "shut" ? 1 - ramp(t, 0.6, 2.2) : 0;
  const people: React.ReactNode[] = [];
  const jx = beat === "fallout" ? keys(t, [[0, HATCH_X + 20], [0.6, -60]], EASE.out) : -60;
  if (beat !== "steve" && beat !== "open" && beat !== "torch") {
    let p: Pose = pose({ ...PRONE, neck: -40, lids: 0 });
    let y = 0;
    if (beat === "fallout") {
      p = pose({ ...PRONE, neck: -30, lids: 0, mouth: 0.4 });
      y = keys(t, [[0, -60], [0.6, 0]], EASE.in);
    } else if (beat === "shut") {
      // up on his knees, eyes shut, feeling for the cellar door and pushing it down
      p = pose({ ...KNEEL, lean: 20, nearUpper: lerp(150, 95, ramp(t, 0.6, 2.2)), nearFore: -10, farUpper: lerp(140, 90, ramp(t, 0.6, 2.2)), farFore: -6, lids: 0, brow: 1, neck: -6, mouth: 0.3 });
    } else if (beat === "lying") {
      p = pose({ ...SIT, nearThigh: 84, nearKnee: 14, farThigh: 70, farKnee: 50, lean: 30, neck: 30, nearUpper: 60, nearFore: 120, farUpper: 50, farFore: 120, lids: 0.6, brow: 1 });
    } else if (beat === "shout") {
      p = talk(pose({ ...SIT, nearThigh: 84, nearKnee: 14, farThigh: 70, farKnee: 40, lean: 10, neck: -6, nearUpper: 30, nearFore: 40, brow: 1, mouth: 0.6, turn: 0.4 }), t, 3, 1.2);
    } else if (beat === "behind") {
      p = pose({ ...SIT, nearThigh: 84, nearKnee: 14, farThigh: 70, farKnee: 40, lean: 0, neck: -4, nearUpper: 20, nearFore: 30, brow: 1, mouth: 0.2, turn: 1 });
    } else if (beat === "faint") {
      const f = ramp(t, 0.4, 1.6, EASE.in);
      p = pose({ ...SIT, nearThigh: 84, nearKnee: 14, farThigh: 70, farKnee: 40, lean: lerp(10, -80, f), neck: lerp(0, -20, f), lids: 1 - f, nearUpper: 20, farUpper: 20 });
    } else if (beat === "wake") {
      p = pose({ ...SIT, nearThigh: 84, nearKnee: 14, farThigh: 70, farKnee: 40, lean: -60, neck: -10, lids: lerp(0, 0.5, ramp(t, 0.8, 1.8)), nearUpper: 10, farUpper: 10 });
    }
    people.push(<Person key="j" x={beat === "shut" ? HATCH_X - 150 : jx} y={y} look={JACK_DIRTY} facing={beat === "behind" || beat === "shut" ? 1 : -1} light={l} pose={p} />);
  }
  if (beat === "wake") {
    people.push(<Person key="s" x={-300} look={STEVE} facing={1} light={l} pose={talk(idle(pose({ ...CROUCH, lean: 40, neck: 20, nearUpper: 80, nearFore: 20, brow: 1 }), t, 5, 0.6), t, 5, 1.2)} />);
    people.push(<Torch key="st" x={-200} y={-40} angle={-10} big light={l} t={t} length={900} />);
  }
  const torchK = beat === "torch" ? 0.95 * Math.exp(-t / 2.4) : 0;
  const steveX = beat === "steve" ? keys(t, [[0, -3600], [dur, -900]], EASE.linear) : 0;
  const lamps: Lamp[] = [
    { x: -1400, y: -600, d: 8, r: 2400, color: "#fff2d0", k: 0.85 },
    { x: 800, y: -2000, d: 20, r: 4000, color: "#a8b8d8", k: 0.5 },
    { x: 300, y: -200, r: 1700, color: "#a8b8d8", k: 0.65 },
  ];
  if (beat === "fallout" || beat === "shut" || beat === "lying") {
    // the car's light spilling round the corner of the shed: enough to find him on the ground
    lamps.push({ x: beat === "shut" ? HATCH_X : -60, y: -80, r: 620, color: "#c8d0e8", k: 0.55 });
  }
  if (beat === "steve") {
    lamps.push({ x: steveX, y: -300 + Math.abs(Math.sin(t * 7)) * 120, d: 8, r: 700, color: TORCH, k: 1 });
  }
  if (beat === "wake") {
    lamps.push({ x: 0, y: -100, r: 900, color: TORCH, k: 0.8 });
  }
  if (torchK > 0) {
    lamps.push({ x: HATCH_X + 200, y: -30, r: 700, color: "#ffd8a0", k: torchK });
  }
  return (
    <Frame grade={{ ...NIGHT, vignette: 1.15 }}>
      <Stage cam={cam} t={t} bg="#02030a">
        <Sky mode="night" t={t} moon={{ x: 1450, y: 170 }} clouds={0.5} />
        <SURROUND light={l} t={t} />
        <GroundStrip near={-30} far={22} color="#16180f" light={l} />
        <Plane d={8}>
          {/* the shed's side wall, lit from beyond by the high beams */}
          <g transform="translate(-1600 0)">
            <Shed light={{ ...HEAD, amb: 0.35 }} back />
          </g>
          <Glow x={-3200} y={-500} r={1400} color="#fff2d0" opacity={0.35} />
          {beat === "steve" ? (
            <g>
              <Person x={steveX} look={STEVE} facing={1} light={HEAD} pose={walk(pose({ lean: 16, nearUpper: 60, nearFore: 30, mouth: 0.5 }), (t * 2.4) % 1, 1.3)} />
              <Torch x={steveX + 70} y={-240 + Math.abs(Math.sin(t * 7)) * 50} angle={10 + Math.sin(t * 7) * 20} big light={HEAD} t={t} length={1800} />
            </g>
          ) : null}
        </Plane>
        <Plane d={beat === "behind" ? 1.2 : 3}>
          {Array.from({ length: 14 }, (_, i) => (
            <Bush key={i} x={-1400 + i * 300 + hash(i) * 80} w={520 + hash(i * 3) * 220} tone="#22301c" light={{ ...l, amb: 0.42 }} />
          ))}
        </Plane>
        <Plane d={0}>
          {/* the cellar doors: two slanted leaves of grey boards in a low frame */}
          <g transform={`translate(${HATCH_X} 0)`}>
            <path d="M0 0 L60 -120 L560 -120 L620 0 Z" fill={lit("#3a3226", l)} />
            <path d={`M60 -120 L300 -120 L300 ${-120 - doorOpen * 260} L${60 - doorOpen * 40} ${-120 + doorOpen * -200} Z`} fill={lit("#5a5244", l)} />
            <path d="M300 -120 L560 -120 L620 0 L320 0 Z" fill={lit("#5a5244", l)} />
            {[0, 1, 2, 3].map((k) => (
              <path key={k} d={`M${330 + k * 70} -118 L${350 + k * 70} -2`} stroke={lit("#2a241c", l)} strokeWidth={6} />
            ))}
            {doorOpen > 0.1 ? <path d={`M60 -120 L300 -120 L320 0 L0 0 Z`} fill="#000" opacity={doorOpen} /> : null}
          </g>
          {beat === "torch" ? (
            <g transform={`translate(${HATCH_X + 160} -14) rotate(-8)`}>
              <rect x={-40} y={-6} width={40} height={12} rx={3} fill={lit("#8a2a24", l)} />
              <circle cx={2} cy={0} r={6} fill={mix("#3a1a0a", "#fff0c8", torchK)} />
              <Pool x={120} y={10} rx={240} ry={40} color="#ffd8a0" opacity={torchK * 0.6} />
            </g>
          ) : null}
          {people}
        </Plane>
        <Plane d={-1.2}>
          {beat === "faint" || beat === "lying"
            ? [-1500, 1700].map((x, i) => <Bush key={i} x={x} w={500} tone="#0c140a" light={{ ...l, amb: 0.7 }} />)
            : null}
        </Plane>
      </Stage>
      <LightMap cam={cam} ambient="#56607c" lamps={lamps} />
      <Haze t={t} density={0.2} color="#3a4660" y={800} />
    </Frame>
  );
};

void darken;

import React from "react";
import { AbsoluteFill } from "remotion";
import { Plane, Stage } from "../../gacy/engine/camera";
import { lit, mix, type Light } from "../../gacy/engine/color";
import { EASE, hash, keys, lerp, noise, ramp } from "../../gacy/engine/time";
import { Glow } from "../../gacy/kit/light";
import { Sky } from "../../gacy/kit/sky";
import { GroundStrip, StreetLamp } from "../../gacy/kit/street";
import { Person, type Look } from "../../gacy/rig/Person";
import { blend, idle, pose, talk, walk, walkBetween, type Pose } from "../../gacy/rig/pose";
import { JACK_COLLEGE, MAYS_BAR, adult, student } from "../cast";
import { L } from "../palette";
import { Frame, useT } from "./common";

/**
 * The bar, Jack's third year of college. Shot mostly from behind the
 * counter, so the two of them face us across it; one reverse angle for the
 * bartender and the bottles.
 */

const BAR_GRADE = { vignette: 1.0, grain: 0.5, temp: 0.35 };
const COUNTER_Y = -214;
const MAYS_X = 0;
const JACK_X = 270;
const DOOR_X = -1500;

export type BarFrame = "wide" | "two" | "mays" | "jack" | "glass" | "phone" | "leave" | "door" | "alone" | "friends";
export type MaysState = "slump" | "up" | "smile" | "hand" | "talk" | "drink" | "laugh" | "serious" | "sad" | "cry" | "phone" | "rise" | "gone" | "drunk" | "turn" | "wave";
export type JackState = "away" | "walk" | "ask" | "listen" | "talk" | "smile" | "frozen" | "call";

const CAMS: Record<BarFrame, { x: number; y: number; z: [number, number] }> = {
  wide: { x: 60, y: -320, z: [1.3, 1.36] },
  two: { x: 135, y: -300, z: [2.0, 2.1] },
  mays: { x: MAYS_X - 10, y: -300, z: [3.4, 3.6] },
  jack: { x: JACK_X + 10, y: -300, z: [3.4, 3.6] },
  glass: { x: MAYS_X - 70, y: -250, z: [5.2, 5.5] },
  phone: { x: MAYS_X - 10, y: -300, z: [3.6, 3.8] },
  leave: { x: -650, y: -330, z: [1.15, 1.15] },
  door: { x: DOOR_X + 80, y: -330, z: [1.8, 1.9] },
  alone: { x: 180, y: -300, z: [1.7, 1.85] },
  friends: { x: 1000, y: -320, z: [1.35, 1.45] },
};

const maysPose = (s: MaysState, t: number): Pose => {
  const base = pose({ neck: 6, nearUpper: 14, nearFore: 34, farUpper: 12, farFore: 30 });
  switch (s) {
    case "slump":
      return pose({ lean: 30, neck: 50, nearUpper: 70, nearFore: 150, farUpper: 50, farFore: 120, lids: 1 });
    case "up":
      return blend(pose({ lean: 30, neck: 50, nearUpper: 70, nearFore: 150, farUpper: 50, farFore: 120, lids: 0.8 }), pose({ ...base, lids: 0.45 }, base), ramp(t, 0.2, 1.4, EASE.inOut));
    case "smile":
      return idle(pose({ ...base, smile: 0.7, lids: 0.4 }, base), t, 3, 0.6);
    case "hand":
      return idle(pose({ ...base, smile: 0.7, lids: 0.4, nearUpper: lerp(14, 80, ramp(t, 1.5, 2.6)), nearFore: lerp(34, 20, ramp(t, 1.5, 2.6)), turn: 0.3 }, base), t, 3, 0.5);
    case "talk":
      return talk(idle(pose({ ...base, lids: 0.35, turn: 0.25 }, base), t, 3, 0.6), t, 3, 1);
    case "drunk":
      return talk(idle(pose({ ...base, lids: 0.5, smile: 0.4, neck: 10 + noise(t * 0.7, 4) * 8, turn: 0.25 }, base), t, 3, 0.9), t, 3, 0.8);
    case "drink": {
      const up = ramp(t, 0.4, 1.2) - ramp(t, 2.6, 3.4);
      return pose({ ...base, nearUpper: lerp(14, 95, up), nearFore: lerp(34, 150, up), neck: lerp(6, -18, up), lids: 0.5 });
    }
    case "laugh":
      return idle(pose({ ...base, smile: 1, mouth: 0.4 + Math.max(0, Math.sin(t * 9)) * 0.3, neck: -10, lean: -6, turn: 0.3 }, base), t, 3, 0.9);
    case "serious":
      return idle(pose({ ...base, brow: 0.8, lids: 0.35, neck: 10, turn: 0.3 }, base), t, 3, 0.3);
    case "sad":
      return talk(idle(pose({ ...base, brow: 1, lids: 0.6, neck: 16, mouth: 0.1, turn: 0.2 }, base), t, 3, 0.4), t, 3, 0.6);
    case "cry":
      return idle(pose({ lean: 22, neck: 30, nearUpper: 100, nearFore: 160, farUpper: 50, farFore: 110, brow: 1, lids: 0.9, mouth: 0.2 + Math.max(0, Math.sin(t * 4)) * 0.2 }), t, 3, 0.8);
    case "phone":
      return idle(pose({ ...base, nearUpper: 120, nearFore: 165, smile: 0.5, lids: 0.5, neck: 8, turn: -0.2 }, base), t, 3, 0.4);
    case "rise":
      return idle(pose({ smile: 0.6, lids: 0.45, nearUpper: 20, farUpper: 10, neck: 8 }), t, 3, 0.6);
    default:
      return base;
  }
};

const jackPose = (s: JackState, t: number): Pose => {
  const base = pose({ neck: 2, nearUpper: 14, nearFore: 30, farUpper: 12, farFore: 28, turn: -0.3 });
  switch (s) {
    case "ask":
      return talk(idle(pose({ ...base, brow: 0.6, lean: 6 }, base), t, 8, 0.6), t, 8, 1);
    case "talk":
      return talk(idle(pose({ ...base, smile: 0.4 }, base), t, 8, 0.7), t, 8, 1);
    case "smile":
      return idle(pose({ ...base, smile: 0.6, brow: 0.5 }, base), t, 8, 0.5);
    case "frozen":
      return pose({ ...base, brow: 1, mouth: 0.15, turn: -0.4 }, base);
    case "call":
      return talk(pose({ ...base, turn: 0.8, brow: 0.6, nearUpper: 80, nearFore: 30 }, base), t, 8, 1);
    case "listen":
    default:
      return idle(pose({ ...base, brow: 0.3 }, base), t, 8, 0.5);
  }
};

/** The bar from behind the counter. */
export const Bar: React.FC<{
  readonly frame: BarFrame;
  readonly mays?: MaysState;
  readonly jack?: JackState;
  readonly friends?: "arrive" | "sit" | "leave" | "none";
  readonly late?: boolean;
  readonly glass?: number;
}> = ({ frame, mays = "slump", jack = "away", friends = "sit", late = false, glass = 0.5 }) => {
  const { t, dur } = useT();
  const l: Light = { ...L.bar, amb: late ? 0.32 : 0.2 };
  const back: Light = { ...l, amb: late ? 0.48 : 0.34 };
  const c = CAMS[frame];
  const cam = { x: c.x, y: c.y, zoom: keys(t, [[0, c.z[0]], [dur, c.z[1]]], EASE.drift) };
  // Mays: at his stool, or on his way out
  let mx = MAYS_X;
  let mp = maysPose(mays, t);
  let mFacing: 1 | -1 = 1;
  let mView: "front" | "3q" | "back" = "front";
  let my = 40;
  if (mays === "rise") {
    my = lerp(40, 0, ramp(t, 0.3, 1.2));
  }
  if (mays === "turn" || mays === "wave") {
    // at the door, turned back toward the bar
    mx = DOOR_X + 260;
    my = 0;
    mView = "front";
    mp =
      mays === "wave"
        ? idle(pose({ smile: 0.6, lids: 0.5, nearUpper: 150, nearFore: 150 + Math.sin(t * 7) * 18, neck: 6 }), t, 3, 0.5)
        : talk(idle(pose({ lids: 0.5, neck: 8, brow: 0.4, nearUpper: 12 }), t, 3, 0.5), t, 3, t > 1 ? 1 : 0);
  } else if (frame === "leave" || frame === "door") {
    // he weaves to the door, bumps the wall, finds the handle
    const span = frame === "leave" ? [MAYS_X - 150, DOOR_X + 300] : [DOOR_X + 420, DOOR_X + 40];
    const w = walkBetween(t, 0.2, dur - 0.4, span[0], span[1], 0.8);
    mx = w.x + noise(t * 1.1, 6) * 30;
    my = 0;
    mView = "3q";
    mFacing = -1;
    const bump = frame === "door" ? ramp(t, 1.0, 1.2) - ramp(t, 1.4, 2.0) : 0;
    mp = walk(pose({ lean: 8 + bump * 20, neck: 10, lids: 0.5, nearUpper: 20 + bump * 60, nearFore: 20 + bump * 60 }), w.phase, w.amt);
  }
  const showMays = mays !== "gone" && !(frame === "alone");
  // the glass rises with his hand when he drinks
  const sip = mays === "drink" ? ramp(t, 0.4, 1.2, EASE.inOut) - ramp(t, 2.6, 3.4, EASE.inOut) : 0;
  // Jack: walking up, or seated beside him
  let jx = JACK_X;
  let jp = jackPose(jack, t);
  let jy = 40;
  let jFacing: 1 | -1 = -1;
  let jView: "front" | "3q" = "front";
  if (jack === "walk") {
    const w = walkBetween(t, 0.1, dur - 0.3, 1300, JACK_X + 60, 1);
    jx = w.x;
    jy = 0;
    jView = "3q";
    jp = walk(pose({ neck: 4 }), w.phase, w.amt);
  }
  const showJack = jack !== "away";
  const crowd = [student(60), student(61), student(62)].map((lk) => ({ ...lk, age: 21 }));
  const friendsX = [820, 1060, 1300];
  return (
    <Frame grade={BAR_GRADE}>
      <Stage cam={cam} t={t} bg="#0e0806">
        <Plane d={2.6}>
          {/* the room behind them: panelled wall, pictures, a window on the street, the exit */}
          <rect x={-3200} y={-700} width={6400} height={700} fill={lit("#3a2418", back)} />
          <rect x={-3200} y={-260} width={6400} height={260} fill={lit("#2a1810", back)} />
          {[-2400, -400, 600, 2000].map((x, i) => (
            <g key={x}>
              <rect x={x} y={-560} width={180} height={140} fill={lit("#1a120c", back)} />
              <rect x={x + 12} y={-548} width={156} height={116} fill={lit(["#5a6a4a", "#6a4a3a", "#4a5a6a", "#7a6a4a"][i], back)} />
            </g>
          ))}
          <rect x={DOOR_X - 110} y={-430} width={220} height={430} fill={lit("#2a1a10", back)} />
          <rect x={DOOR_X - 60} y={-400} width={120} height={180} fill={mix("#0a0e18", "#3a4a6a", 0.5)} />
          <rect x={DOOR_X - 40} y={-470} width={80} height={26} fill="#2a8a4a" opacity={0.85} />
          <Glow x={DOOR_X} y={-457} r={140} color="#3aff7a" opacity={0.25} />
          <rect x={-900} y={-520} width={520} height={300} fill="#0c1220" />
          {Array.from({ length: 3 }, (_, i) => (
            <rect key={i} x={-900 + i * 175} y={-520} width={6} height={300} fill={lit("#2a1a10", back)} />
          ))}
          {/* pendant lamps */}
          {[-1800, -600, 600, 1800].map((x) => (
            <g key={x}>
              <line x1={x} y1={-800} x2={x} y2={-620} stroke="#120a06" strokeWidth={4} />
              <path d={`M${x - 50} -620 L${x + 50} -620 L${x + 30} -650 L${x - 30} -650 Z`} fill={lit("#2a3a2a", back)} />
              <Glow x={x} y={-600} r={520} color="#ffc07a" opacity={0.45} />
            </g>
          ))}
        </Plane>
        <Plane d={1.4}>
          {/* tables, and Jack's friends at one of them */}
          {[-2000, 1050].map((x) => (
            <g key={x}>
              <rect x={x - 260} y={-150} width={520} height={16} fill={lit("#4a2c1a", back)} />
              <rect x={x - 10} y={-134} width={20} height={134} fill={lit("#2a1a10", back)} />
            </g>
          ))}
          {friends !== "none"
            ? crowd.map((lk, i) => {
                let x = friendsX[i];
                let p: Pose = idle(pose({ smile: 0.6, mouth: Math.max(0, Math.sin(t * 4 + i)) * 0.25, nearUpper: 30, nearFore: 90 }), t, i + 20, 0.8);
                let f: 1 | -1 = i === 1 ? -1 : 1;
                if (friends === "arrive") {
                  const w = walkBetween(t, 0.4 + i * 0.3, dur, 1700 + i * 200, friendsX[i], 1);
                  x = w.x;
                  p = walk(pose({ smile: 0.5 }), w.phase, w.amt);
                  f = -1;
                }
                if (friends === "leave") {
                  const w = walkBetween(t, 0.3 + i * 0.4, dur, friendsX[i], DOOR_X + 200 + i * 120, 1);
                  x = w.x;
                  p = walk(pose({ smile: 0.3, nearUpper: i === 0 ? 120 : 10, nearFore: i === 0 ? 160 : 10 }), w.phase, w.amt);
                  f = -1;
                }
                return <Person key={i} x={x} look={lk} facing={f} light={back} pose={p} view="3q" />;
              })
            : null}
          {[adult(30), adult(31)].map((lk, i) => (
            <Person key={i} x={-2120 + i * 260} look={lk} facing={i ? -1 : 1} light={back} pose={idle(pose({ nearUpper: 30, nearFore: 90 }), t, i + 30, 0.5)} />
          ))}
        </Plane>
        <Plane d={0}>
          {showMays ? <Person x={mx} y={my} look={MAYS_BAR} view={mView} facing={mFacing} light={l} pose={mp} shadow={false} /> : null}
          {showJack ? <Person x={jx} y={jy} look={JACK_COLLEGE} view={jView} facing={jFacing} light={l} pose={jp} shadow={false} /> : null}
          {mays === "phone" && showMays ? <rect x={MAYS_X - 62} y={-340} width={18} height={44} rx={4} fill="#14141a" /> : null}
        </Plane>
        <Plane d={-0.2}>
          {/* the lamp over the counter, just out of frame, warming their faces */}
          <Glow x={135} y={-640} r={760} color="#ffc07a" opacity={0.22} />
        </Plane>
        <Plane d={-0.35}>
          {/* the counter, from behind: its top edge and the bartender's side */}
          <rect x={-4000} y={COUNTER_Y} width={8000} height={900} fill={lit("#3a2214", l)} />
          <rect x={-4000} y={COUNTER_Y - 16} width={8000} height={22} fill={lit("#6a3e22", l)} />
          <rect x={-4000} y={COUNTER_Y + 6} width={8000} height={6} fill="#ffd8a0" opacity={0.12} />
          {frame !== "leave" && frame !== "door" ? (
            <g>
              {/* his glass and the bottle he ordered */}
              <g transform={`translate(${sip * 46} ${-sip * 120})`}>
                <rect x={MAYS_X - 84} y={COUNTER_Y - 42} width={30} height={36} fill="#ffffff" opacity={0.1} />
                <rect x={MAYS_X - 83} y={COUNTER_Y - 6 - 32 * glass} width={28} height={32 * glass} fill={lit("#c8822a", l)} opacity={0.85} />
                <rect x={MAYS_X - 84} y={COUNTER_Y - 42} width={30} height={36} fill="none" stroke={lit("#e8e0d0", l)} strokeWidth={2} opacity={0.5} />
              </g>
              <rect x={JACK_X + 64} y={COUNTER_Y - 56} width={32} height={50} fill={lit("#c8a040", l)} opacity={0.8} />
              <rect x={JACK_X + 64} y={COUNTER_Y - 60} width={32} height={10} fill="#f0ece0" opacity={0.7} />
              {mays === "phone" ? null : <rect x={MAYS_X + 70} y={COUNTER_Y - 10} width={50} height={8} rx={2} fill="#141418" />}
            </g>
          ) : null}
        </Plane>
      </Stage>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 70% at 50% 45%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.38) 100%)" }} />
    </Frame>
  );
};

/** The reverse: across Mays's shoulder to the bartender, the bottles, the neon. */
export const BarBack: React.FC<{ readonly pour?: boolean }> = ({ pour = true }) => {
  const { t, dur } = useT();
  const l: Light = { ...L.bar, amb: 0.3 };
  const cam = { x: 80, y: -330, zoom: keys(t, [[0, 1.8], [dur, 1.9]], EASE.drift) };
  const tilt = pour ? ramp(t, 0.8, 1.6) - ramp(t, 3.2, 3.8) : 0;
  const neon = 0.93 + noise(t * 6, 3) * 0.07;
  return (
    <Frame grade={BAR_GRADE}>
      <Stage cam={cam} t={t} bg="#0e0806">
        <Plane d={1.6}>
          <rect x={-2400} y={-760} width={4800} height={760} fill={lit("#2a1810", l)} />
          <rect x={-1200} y={-620} width={2400} height={150} fill={mix("#000", "#5a6070", 0.35)} />
          {[-300, -430, -560].map((y, r) => (
            <g key={y}>
              <rect x={-1300} y={y} width={2600} height={12} fill={lit("#5a3a24", l)} />
              {r < 2
                ? Array.from({ length: 30 }, (_, i) => {
                    const hh = 70 + hash(i * 3 + r) * 40;
                    const col = ["#3a5a2a", "#6a3a1a", "#8a6a2a", "#2a3a4a", "#5a1a1a", "#c8b890"][Math.floor(hash(i * 7 + r * 3) * 6)];
                    return (
                      <g key={i}>
                        <rect x={-1270 + i * 86} y={y - hh} width={34} height={hh} rx={5} fill={lit(col, l)} />
                        <rect x={-1260 + i * 86} y={y - hh - 26} width={14} height={28} fill={lit(col, l)} />
                        <rect x={-1266 + i * 86} y={y - hh + 4} width={6} height={hh - 14} fill="#ffffff" opacity={0.14} />
                      </g>
                    );
                  })
                : null}
            </g>
          ))}
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M-900 -720 l120 0 l-60 80 Z M-840 -640 l0 60 M-880 -580 l80 0" stroke={mix("#000", "#ff5aa0", neon)} strokeWidth={8} />
            <path d="M820 -730 l18 44 l48 3 l-37 30 l13 46 l-42 -27 l-42 27 l13 -46 l-37 -30 l48 -3 Z" stroke={mix("#000", "#7ad0ff", neon)} strokeWidth={8} />
          </g>
          <Glow x={-840} y={-660} r={300} color="#ff5aa0" opacity={0.3 * neon} />
          <Glow x={838} y={-680} r={300} color="#7ad0ff" opacity={0.25 * neon} />
          <rect x={-2400} y={-180} width={4800} height={180} fill={lit("#3a2418", l)} />
        </Plane>
        <Plane d={0.7}>
          <Person
            x={120}
            look={{ ...adult(12), top: "#1a1a1e", shirt: "#e8e4dc" }}
            view="front"
            light={l}
            pose={pose({ nearUpper: lerp(40, 70, tilt), nearFore: lerp(90, 60, tilt), farUpper: 40, farFore: 95, neck: 10 })}
          />
          <g transform={`translate(30 -300) rotate(${-90 * tilt})`}>
            <rect x={-18} y={-110} width={36} height={110} rx={6} fill={lit("#6a3a1a", l)} />
            <rect x={-7} y={-150} width={14} height={42} fill={lit("#6a3a1a", l)} />
          </g>
        </Plane>
        <Plane d={0.2}>
          <rect x={-3000} y={COUNTER_Y} width={6000} height={600} fill={lit("#4a2c1a", l)} />
          <rect x={-3000} y={COUNTER_Y - 18} width={6000} height={22} fill={lit("#7a4a2a", l)} />
          <rect x={-60} y={COUNTER_Y - 80} width={46} height={64} fill="#ffffff" opacity={0.12} />
          <rect x={-58} y={COUNTER_Y - 16 - 50 * (0.15 + tilt * 0.7)} width={42} height={50 * (0.15 + tilt * 0.7)} fill={lit("#c8822a", l)} />
          {tilt > 0.6 ? <rect x={-40} y={COUNTER_Y - 220} width={4} height={160} fill={lit("#c8822a", l)} opacity={0.8} /> : null}
        </Plane>
        <Plane d={-0.9}>
          <Person x={-420} y={40} look={MAYS_BAR} view="back" light={{ ...l, amb: 0.7 }} pose={pose({ lean: 10, neck: 8, nearUpper: 40, nearFore: 90 })} />
        </Plane>
      </Stage>
    </Frame>
  );
};

/** Outside the bar at night: brick, a lit window, neon outlines, nothing written. */
export const BarFront: React.FC<{ readonly arrive?: boolean; readonly exit?: boolean }> = ({ arrive = false, exit = false }) => {
  const { t, dur } = useT();
  const l: Light = { ...L.night, amb: 0.35 };
  const cam = { x: keys(t, [[0, -150], [dur, 150]], EASE.drift), y: -480, zoom: 0.8 };
  const neon = 0.92 + noise(t * 6, 2) * 0.08;
  return (
    <Frame grade={{ vignette: 1.0, grain: 0.45, temp: 0.1 }}>
      <Stage cam={cam} t={t} bg="#0a0e1a">
        <Sky mode="night" t={t} clouds={0.5} />
        <GroundStrip near={-30} far={30} color="#2a2a30" farColor="#20222a" light={l} />
        <Plane d={2}>
          <rect x={-2600} y={-1400} width={5200} height={1400} fill={lit("#5a3428", l)} />
          {Array.from({ length: 28 }, (_, i) => (
            <rect key={i} x={-2600} y={-1400 + i * 50} width={5200} height={3} fill={lit("#3a2018", l)} opacity={0.6} />
          ))}
          <rect x={-1300} y={-760} width={1500} height={520} fill="#2a1408" />
          <rect x={-1280} y={-740} width={1460} height={480} fill="#ffb060" opacity={0.55} />
          {[-1000, -560, -120].map((x) => (
            <rect key={x} x={x} y={-740} width={8} height={480} fill="#2a1408" />
          ))}
          <rect x={500} y={-520} width={260} height={520} fill={lit("#2a1a10", l)} />
          <rect x={530} y={-490} width={200} height={200} fill="#ffb060" opacity={exit ? 0.75 : 0.4} />
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M-900 -1180 l0 220 q0 40 40 40 l120 0 q40 0 40 -40 l0 -220 Z M-700 -1120 q60 0 60 50 q0 50 -60 50" stroke={mix("#000", "#ffc040", neon)} strokeWidth={14} />
            <path d="M-300 -1150 l18 44 l48 3 l-37 30 l13 46 l-42 -27 l-42 27 l13 -46 l-37 -30 l48 -3 Z" stroke={mix("#000", "#7ad0ff", neon)} strokeWidth={12} />
          </g>
          <Glow x={-800} y={-1060} r={500} color="#ffc040" opacity={0.3 * neon} />
          <Glow x={-300} y={-1100} r={400} color="#7ad0ff" opacity={0.25 * neon} />
          <Glow x={-550} y={-500} r={900} color="#ffb060" opacity={0.25} />
        </Plane>
        <Plane d={0}>
          <StreetLamp x={-2100} t={t} light={l} />
          <rect x={-5000} y={0} width={10000} height={60} fill={lit("#5a5a60", l)} />
          {arrive
            ? [JACK_COLLEGE, student(60), student(61), student(62)].map((lk, i) => {
                const w = walkBetween(t, 0.3 + i * 0.25, dur, -2200 - i * 220, 560 - i * 60, 1);
                return <Person key={i} x={w.x} look={i ? { ...lk, age: 21 } : lk} facing={1} light={l} pose={walk(idle(pose({ smile: 0.6 }), t, i, 0.4), w.phase, w.amt)} />;
              })
            : null}
          {exit ? (
            <Person
              x={keys(t, [[0, 630], [dur, -900]], EASE.linear) + noise(t, 3) * 40}
              look={MAYS_BAR}
              facing={-1}
              light={l}
              pose={walk(pose({ lean: 8, neck: 14, nearUpper: 10 }), (t * 0.6) % 1, 0.8)}
            />
          ) : null}
        </Plane>
      </Stage>
    </Frame>
  );
};

/** The hospital room: Mays in the bed, his family around him. */
export const Hospital: React.FC<{ readonly frame?: "wide" | "monitor" | "hands" | "family" }> = ({ frame = "wide" }) => {
  const { t, dur } = useT();
  const l: Light = { ...L.hospital, amb: 0.22 };
  const cams = {
    wide: { x: -200, y: -300, z: [1.15, 1.25] },
    monitor: { x: -620, y: -500, z: [3.0, 3.2] },
    hands: { x: -270, y: -220, z: [3.0, 3.3] },
    family: { x: -150, y: -300, z: [1.6, 1.7] },
  } as const;
  const c = cams[frame];
  const cam = { x: c.x, y: c.y, zoom: keys(t, [[0, c.z[0]], [dur, c.z[1]]], EASE.drift) };
  const beat = (t * 1.0) % 1;
  const wife: Look = { ...adult(5), fem: true, hair: "bob", hairColor: "#5a4a3a", top: "#6a5a7a", age: 50 };
  const son: Look = { ...adult(8), top: "#3a4a5a", age: 20 };
  const daughter: Look = { ...adult(9), fem: true, hair: "long", hairColor: "#4a3020", top: "#8a5a4a", age: 17 };
  return (
    <Frame grade={{ vignette: 1.0, grain: 0.4, temp: -0.1 }}>
      <Stage cam={cam} t={t} bg="#c8d0d4">
        <Plane d={1.8}>
          <rect x={-2600} y={-640} width={5200} height={640} fill={lit("#b8c4c0", l)} />
          <rect x={-2600} y={-160} width={5200} height={10} fill={lit("#9aa8a4", l)} />
          {/* window with blinds, dusk outside */}
          <rect x={500} y={-560} width={600} height={360} fill="#d89a6a" />
          {Array.from({ length: 12 }, (_, i) => (
            <rect key={i} x={500} y={-560 + i * 30} width={600} height={14} fill={lit("#e8e4dc", l)} opacity={0.85} />
          ))}
          {/* monitor */}
          <rect x={-640} y={-420} width={14} height={420} fill={lit("#8a9096", l)} />
          <rect x={-760} y={-560} width={250} height={160} rx={10} fill={lit("#2a2e32", l)} />
          <rect x={-746} y={-546} width={222} height={132} fill="#06140c" />
          <path
            d={`M-740 -480 ${Array.from({ length: 22 }, (_, i) => {
              const u = i / 21;
              const p = (u - beat + 1) % 1;
              const y = p < 0.05 ? -36 : p < 0.08 ? 26 : 0;
              return `L${-740 + u * 210} ${-480 + y}`;
            }).join(" ")}`}
            stroke="#5aff9a"
            strokeWidth={3}
            fill="none"
          />
          <Glow x={-635} y={-480} r={220} color="#5aff9a" opacity={0.15} />
          {/* IV stand */}
          <rect x={-420} y={-520} width={8} height={520} fill={lit("#9aa0a6", l)} />
          <rect x={-450} y={-520} width={60} height={90} rx={12} fill="#e8f0f4" opacity={0.7} />
        </Plane>
        <Plane d={0.6}>
          <Person x={260} look={son} facing={-1} light={l} pose={idle(pose({ neck: 16, nearUpper: 10, brow: 0.8 }), t, 2, 0.3)} />
        </Plane>
        <Plane d={0}>
          <rect x={-3000} y={0} width={6000} height={600} fill={lit("#9aa4a0", l)} />
          {/* the bed: two metres of it, mattress at 0.65 m, the head end raised */}
          <rect x={-480} y={-130} width={500} height={40} fill={lit("#e8ecee", l)} />
          <rect x={-470} y={-90} width={16} height={90} fill={lit("#7a8086", l)} />
          <rect x={0} y={-90} width={16} height={90} fill={lit("#7a8086", l)} />
          <rect x={-500} y={-280} width={20} height={280} fill={lit("#9aa0a6", l)} />
          <rect x={8} y={-190} width={16} height={100} fill={lit("#9aa0a6", l)} />
          <path d="M-478 -128 L-478 -236 Q-478 -256 -452 -250 L-280 -150 L-280 -128 Z" fill={lit("#dfe4e8", l)} />
          <ellipse cx={-400} cy={-226} rx={70} ry={26} transform="rotate(-28 -400 -226)" fill={lit("#f2f4f6", l)} />
          {/* Mays on his back, head on the raised pillow, face to the ceiling */}
          <g transform="translate(-20 -142) rotate(-76)">
            <Person x={0} look={{ ...MAYS_BAR, top: "#c8d8e0", topTrim: undefined, shirt: "#c8d8e0" }} facing={1} light={l} pose={pose({ lids: 0.8, nearUpper: 8, farUpper: 6, nearFore: 10, farFore: 8 })} shadow={false} />
          </g>
          <path d={`M-300 -150 Q-150 ${-196 - Math.sin(t * 1.2) * 4} 20 -150 L20 -122 L-300 -122 Z`} fill={lit("#8aa0b8", l)} />
        </Plane>
        <Plane d={-0.3}>
          {/* the wife, on a chair at the bedside, her hand on his */}
          <rect x={-200} y={-100} width={120} height={10} fill={lit("#5a6a7a", l)} />
          <Person x={-140} look={wife} facing={-1} light={l} pose={idle(pose({ hipDrop: 84, lean: 18, neck: 16, nearUpper: 64, nearFore: 50, nearThigh: 86, nearKnee: 88, farThigh: 82, farKnee: 84, brow: 0.9 }), t, 5, 0.3)} />
        </Plane>
        <Plane d={-0.6}>
          <Person x={-760} look={daughter} facing={1} light={l} pose={idle(pose({ neck: 14, nearUpper: 100, nearFore: 150, brow: 1 }), t, 7, 0.3)} />
        </Plane>
      </Stage>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 75% at 50% 45%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.35) 100%)" }} />
    </Frame>
  );
};


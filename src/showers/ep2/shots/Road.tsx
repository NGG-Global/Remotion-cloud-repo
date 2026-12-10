import React from "react";
import { AbsoluteFill } from "remotion";
import { Plane, Stage } from "../../../gacy/engine/camera";
import { darken, lit, mix, type Light } from "../../../gacy/engine/color";
import { Haze } from "../../../gacy/engine/look";
import { EASE, clamp, hash, keys, lerp, noise, ramp } from "../../../gacy/engine/time";
import { Glow } from "../../../gacy/kit/light";
import { Sky } from "../../../gacy/kit/sky";
import { GroundStrip, Tree } from "../../../gacy/kit/street";
import { Car } from "../../../gacy/kit/vehicles";
import { Person, type Look } from "../../../gacy/rig/Person";
import { SIT, gesture, idle, pose, talk, walk, walkBetween, type Pose } from "../../../gacy/rig/pose";
import { BeamDefs, ClawTrees, Corn, Motel, Pines, Poles, Range, Road, beams } from "../../kit/land";
import { LightMap } from "../../kit/lightmap";
import { L } from "../../palette";
import { Frame, NIGHT, useT } from "../../shots/common";
import { JACK_DIRTY, JACK_TRIP, STEVE, local } from "../cast";
import { STEVE_CAR } from "./Home";

/**
 * The road: Colorado to Broken Bow and round and round Custer County.
 * Steve's car is a dark green sedan; it is in every exterior from here on.
 */

export type Tod = "day" | "dawn" | "dusk" | "night";
export const lightOf = (tod: Tod): Light =>
  tod === "day" ? L.tripDay : tod === "dusk" ? L.dusk : tod === "dawn" ? { key: "#c8b8d0", ambient: "#2a2a3a", amb: 0.3, desat: 0.3 } : { ...L.night, amb: 0.42 };
const skyOf = (tod: Tod) => (tod === "day" ? "day" : tod === "dusk" ? "dusk" : tod === "dawn" ? "predawn" : "night");

export type Leg = "rockies" | "mountainNight" | "plains" | "corn" | "gravel" | "follow";

/** The car crossing the country side-on, the camera pacing it. */
export const RoadDrive: React.FC<{ readonly leg: Leg; readonly tod?: Tod; readonly slow?: boolean }> = ({ leg, tod = "day", slow = false }) => {
  const { t, dur } = useT();
  const l = lightOf(tod);
  const speed = slow ? 500 : 1400;
  const vx = -600 + t * speed;
  const cam = { x: vx + 300, y: -520, zoom: keys(t, [[0, 0.62], [dur, 0.66]], EASE.drift) };
  const mountains = leg === "rockies" || leg === "mountainNight" || leg === "follow";
  const ground = mountains ? "#5a6a4a" : leg === "corn" ? "#7a8a40" : leg === "gravel" ? "#9a8a58" : "#a8a060";
  const heads = tod === "night" ? 1 : tod === "dusk" || tod === "dawn" ? 0.5 : 0;
  return (
    <Frame grade={tod === "night" ? NIGHT : { vignette: 0.85, temp: tod === "dusk" ? 0.6 : tod === "dawn" ? -0.2 : 0.25 }}>
      <Stage cam={cam} t={t} bg="#6a7a8a">
        <BeamDefs />
        <Sky mode={skyOf(tod)} t={t} clouds={0.5} moon={tod === "night" ? { x: 1500, y: 200 } : null} />
        <Plane d={80}>
          {mountains ? <Range x0={-30000} x1={60000} light={l} kind="rockies" h={6000} tone={tod === "night" ? "#141a26" : "#5a6a88"} seed={2} /> : <Range x0={-30000} x1={60000} light={l} kind="hills" h={600} tone="#8a8a5a" seed={9} />}
        </Plane>
        <GroundStrip near={-30} far={80} color={ground} light={l} />
        <Plane d={14}>
          {mountains ? <Pines x0={-6000} x1={50000} light={l} h={1900} seed={13} gap={700} tone={tod === "night" ? "#0c140e" : "#2a4a3a"} t={t} /> : null}
          {leg === "gravel"
            ? Array.from({ length: 14 }, (_, i) => <Tree key={i} x={-4000 + i * 4100 + hash(i) * 900} h={1100 + hash(i * 3) * 500} light={l} t={t} seed={i} kind={i % 3 ? "leafy" : "bare"} tone="#4a5a34" />)
            : null}
        </Plane>
        {leg === "corn" || leg === "plains" ? (
          <Plane d={5}>
            <Corn x0={-6000} x1={40000} light={l} t={t} h={leg === "plains" ? 200 : 420} tone={leg === "plains" ? "#a89a50" : "#6a7a3a"} seed={4} />
          </Plane>
        ) : null}
        {leg !== "gravel" ? (
          <Plane d={2}>
            <Poles x0={-4000} x1={50000} light={l} gap={2600} />
          </Plane>
        ) : null}
        <Plane d={0}>
          <Road x0={-10000} x1={60000} light={l} w={220} dirt={leg === "gravel"} />
          {heads > 0 ? beams(vx + 230, 1, heads) : null}
          {leg === "follow" ? (
            <g>
              {beams(vx + 2030, 1, heads)}
              <Car x={vx + 1800} kind="pickup" color="#6a2a24" light={l} t={t} headlights={heads} />
            </g>
          ) : null}
          <Car x={vx} kind="sedan" color={STEVE_CAR} light={l} t={t} headlights={heads} />
          {leg === "gravel" && !slow ? (
            // dust off the back wheels
            <g opacity={0.5}>
              {Array.from({ length: 8 }, (_, i) => {
                const age = ((t * 2 + i / 8) % 1);
                return <circle key={i} cx={vx - 560 - age * 700} cy={-40 - age * 120} r={60 + age * 160} fill={lit("#c8b890", l)} opacity={(1 - age) * 0.35} />;
              })}
            </g>
          ) : null}
        </Plane>
        {leg === "corn" ? (
          <Plane d={-3}>
            <g transform="translate(0 120)">
              <Corn x0={vx - 6000} x1={vx + 6000} light={{ ...l, amb: l.amb + 0.2 }} t={t} h={220} tone="#4a5a2a" seed={8} />
            </g>
          </Plane>
        ) : null}
      </Stage>
      {tod === "night" ? <LightMap cam={cam} ambient="#7a84a0" lamps={[{ x: vx + 1400, y: -100, r: 1800, color: "#fff2d0", k: 0.9, squash: 0.5 }]} /> : null}
    </Frame>
  );
};

export type InBeat = "quiet" | "steve" | "jack" | "laugh" | "think" | "look" | "asleep";

/**
 * The two of them in the front seats, seen through the windscreen, the
 * road unspooling behind them through the rear window. Jack drives.
 */
export const CarInside: React.FC<{ readonly tod?: Tod; readonly beat?: InBeat; readonly driver?: "jack" | "steve"; readonly land?: "mountains" | "plains" | "trees" }> = ({
  tod = "day",
  beat = "quiet",
  driver = "jack",
  land = "plains",
}) => {
  const { t, dur } = useT();
  const night = tod === "night";
  const outside = lightOf(tod);
  const inside: Light = night ? { key: "#7a9ab8", ambient: "#05070c", amb: 0.5, desat: 0.35 } : tod === "dawn" ? { key: "#d8c8d8", ambient: "#1a1a26", amb: 0.32, desat: 0.25 } : { ...outside, amb: outside.amb + 0.12 };
  const DRV_X = -230;
  const PAS_X = 230;
  // coverage: the two of them, or closer on whoever is talking or thinking
  const steveX = driver === "jack" ? PAS_X : DRV_X;
  const jackX = driver === "jack" ? DRV_X : PAS_X;
  const onX = beat === "steve" ? steveX : beat === "jack" || beat === "think" ? jackX : null;
  const cam =
    onX === null
      ? { x: keys(t, [[0, -20], [dur, 20]], EASE.drift), y: -330, zoom: keys(t, [[0, 1.85], [dur, 1.95]], EASE.drift) }
      : { x: onX * 0.8 + keys(t, [[0, -10], [dur, 10]], EASE.drift), y: -380, zoom: keys(t, [[0, 2.7], [dur, 2.85]], EASE.drift) };
  const bob = noise(t * 3.5, 7) * 3;
  const driverLook: Look = driver === "jack" ? JACK_TRIP : STEVE;
  const passLook: Look = driver === "jack" ? STEVE : JACK_DIRTY;
  const seat = pose({ nearUpper: 40, nearFore: 70, farUpper: 36, farFore: 74 }, SIT);
  const drv = (): Pose => {
    let p = idle(pose({ ...seat, nearUpper: 52, nearFore: 60, farUpper: 50, farFore: 62, turn: -1, brow: beat === "think" ? 0.6 : 0 }), t, 11, 0.4);
    if (beat === "jack" && driver === "jack") {
      p = talk(pose({ ...p, turn: -0.75 }), t, 11, 0.8);
    }
    if (beat === "laugh") {
      p = pose({ ...p, smile: 1, mouth: 0.3 + Math.max(0, Math.sin(t * 8)) * 0.35, neck: -6 });
    }
    if (beat === "steve" && driver === "jack") {
      p = pose({ ...p, turn: lerp(-1, -0.7, (noise(t * 0.4, 2) + 1) / 2), smile: 0.2 });
    }
    if (beat === "look") {
      p = pose({ ...p, brow: 0.7, neck: -4 });
    }
    return p;
  };
  const pas = (): Pose => {
    let p = idle(pose({ ...seat, turn: -1 }), t, 13, 0.5);
    if (beat === "steve" && driver === "jack") {
      p = talk(gesture(pose({ ...p, turn: -0.55, smile: 0.5, brow: 0.5 }), t, 13, 1.1, "far"), t, 13, 1);
    }
    if (beat === "jack") {
      p = pose({ ...p, turn: -0.6, brow: 0.3 });
    }
    if (beat === "laugh") {
      p = pose({ ...p, smile: 1, mouth: 0.4 + Math.max(0, Math.sin(t * 9 + 1)) * 0.35, neck: -8, lean: -6 });
    }
    if (beat === "think") {
      p = pose({ ...p, turn: 0.2, neck: 6 });
    }
    if (beat === "look") {
      p = pose({ ...p, brow: 0.8, neck: -4 });
    }
    if (beat === "asleep") {
      p = pose({ ...p, neck: 30, turn: -0.3, lids: 0, lean: 8, nearUpper: 20, nearFore: 60 });
    }
    return p;
  };
  // the rear window: sky, land and road falling away to a vanishing point
  const run = t * 1.6;
  const skyTop = { day: "#7a98b8", dawn: "#2a3050", dusk: "#4a3a52", night: "#05070e" }[tod];
  const skyBot = { day: "#d8d4c4", dawn: "#c89aa0", dusk: "#d88a5a", night: "#1a2234" }[tod];
  const landC = land === "mountains" ? "#3e4e5e" : land === "trees" ? "#1e2a1c" : "#8a8a50";
  const roadC = "#3a3a3c";
  const dk = night ? 0.85 : tod === "dawn" ? 0.45 : tod === "dusk" ? 0.35 : 0;
  return (
    <Frame grade={night ? { ...NIGHT, vignette: 1.1 } : { vignette: 1.0, temp: tod === "dusk" ? 0.5 : tod === "dawn" ? -0.25 : 0.25, grain: 0.45 }}>
      <AbsoluteFill style={{ backgroundColor: "#020203" }} />
      <Stage cam={{ ...cam, y: cam.y + bob }} t={t} bg="#020203">
        <Plane d={3}>
          <defs>
            <linearGradient id={`rear-${tod}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={skyTop} />
              <stop offset="1" stopColor={skyBot} />
            </linearGradient>
            <clipPath id="rear-win">
              <path d="M-900 -720 Q0 -790 900 -720 L980 -330 Q0 -300 -980 -330 Z" />
            </clipPath>
          </defs>
          <g clipPath="url(#rear-win)">
            <rect x={-1100} y={-820} width={2200} height={520} fill={`url(#rear-${tod})`} />
            {land === "mountains" ? (
              <path d="M-1100 -420 L-760 -560 L-520 -470 L-260 -610 L40 -450 L300 -580 L620 -440 L900 -540 L1100 -460 L1100 -300 L-1100 -300 Z" fill={mix(landC, "#000", dk)} />
            ) : null}
            <rect x={-1100} y={-430} width={2200} height={140} fill={mix(land === "trees" ? "#14200e" : landC, "#000", dk)} />
            {land === "trees"
              ? Array.from({ length: 16 }, (_, i) => <path key={i} d={`M${-1100 + i * 140} -430 l60 -${120 + hash(i) * 120} l60 ${120 + hash(i) * 120} Z`} fill={mix("#0e160c", "#000", dk)} />)
              : null}
            <path d="M-12 -432 L12 -432 L240 -300 L-240 -300 Z" fill={mix(roadC, "#000", dk * 0.8)} />
            {Array.from({ length: 6 }, (_, i) => {
              const u = ((i / 6 + run) % 1);
              const y = -432 + Math.pow(u, 2.2) * 132;
              const w = 1 + Math.pow(u, 2.2) * 8;
              return <rect key={i} x={-w / 2} y={y} width={w} height={w * 2.2} fill={night ? "#6a6040" : "#d8c890"} opacity={0.8} />;
            })}
            {night ? <Glow x={0} y={-380} r={240} color="#ff5a3a" opacity={0.12} /> : null}
          </g>
        </Plane>
        <Plane d={1.2}>
          {/* the cabin behind them: roof lining, rear shelf, pillars */}
          <path d="M-2000 -1600 L2000 -1600 L2000 -760 Q0 -840 -2000 -760 Z" fill={lit("#4a4642", inside)} />
          <path d="M-2000 -330 Q0 -300 2000 -330 L2000 200 L-2000 200 Z" fill={lit("#2a2624", inside)} />
          <path d="M-1500 -800 L-1080 -760 L-1180 -300 L-1600 -300 Z" fill={lit("#3a3632", inside)} />
          <path d="M1500 -800 L1080 -760 L1180 -300 L1600 -300 Z" fill={lit("#3a3632", inside)} />
        </Plane>
        <Plane d={0.25}>
          {/* seat backs and headrests */}
          {[DRV_X, PAS_X].map((x) => (
            <g key={x}>
              <rect x={x - 160} y={-250} width={320} height={300} rx={50} fill={lit("#3a3430", inside)} />
              <rect x={x - 26} y={-300} width={12} height={60} fill={lit("#2a2624", inside)} />
              <rect x={x + 14} y={-300} width={12} height={60} fill={lit("#2a2624", inside)} />
              <rect x={x - 80} y={-380} width={160} height={100} rx={36} fill={lit("#3e3834", inside)} />
            </g>
          ))}
        </Plane>
        <Plane d={0}>
          <Person x={DRV_X} y={-60} look={driverLook} view="front" facing={1} light={inside} pose={drv()} shadow={false} />
          <Person x={PAS_X} y={-60} look={passLook} view="front" facing={1} light={inside} pose={pas()} shadow={false} />
        </Plane>
        <Plane d={-0.7}>
          {/* dashboard and steering wheel, close to the lens */}
          <path d="M-2400 -170 Q0 -240 2400 -170 L2400 600 L-2400 600 Z" fill={lit("#1e1c1a", inside)} />
          <rect x={-2400} y={-190} width={4800} height={30} fill={lit("#2a2826", inside)} />
          <g transform={`translate(${DRV_X - 40} -205) rotate(${noise(t * 0.6, 3) * 6})`}>
            <ellipse cx={0} cy={0} rx={150} ry={46} fill="none" stroke={lit("#141312", inside)} strokeWidth={20} />
            <rect x={-14} y={-10} width={28} height={140} fill={lit("#141312", inside)} />
          </g>
          {night ? <Glow x={DRV_X - 60} y={-200} r={260} color="#5ac8b0" opacity={0.18} /> : null}
        </Plane>
      </Stage>
      {night ? <LightMap cam={cam} ambient="#5a6478" lamps={[{ x: DRV_X - 60, y: -200, d: -0.7, r: 900, color: "#a8d8d0", k: 0.8 }]} /> : null}
    </Frame>
  );
};

export type MotelBeat = "arrive" | "parked" | "leave" | "back";

/** The motel in Broken Bow, with Steve's car outside room five. */
export const MotelCar: React.FC<{ readonly beat: MotelBeat; readonly tod?: Tod }> = ({ beat, tod = "dusk" }) => {
  const { t, dur } = useT();
  const l: Light = tod === "night" ? { ...L.night, amb: 0.38 } : lightOf(tod);
  const cam = { x: keys(t, [[0, -300], [dur, 200]], EASE.drift), y: -520, zoom: keys(t, [[0, 0.55], [dur, 0.6]], EASE.drift) };
  const vx = beat === "arrive" || beat === "back" ? keys(t, [[0, -4500], [3.5, 300]], EASE.out) : beat === "leave" ? keys(t, [[1.0, 300], [dur, 5000]], EASE.in) : 300;
  const heads = tod === "night" ? 1 : tod === "dusk" ? 0.5 : 0;
  return (
    <Frame grade={tod === "night" ? NIGHT : { vignette: 0.9, temp: tod === "dusk" ? 0.5 : 0.25 }}>
      <Stage cam={cam} t={t} bg="#03050c">
        <BeamDefs />
        <Sky mode={skyOf(tod)} t={t} clouds={0.4} />
        <Plane d={8}>
          <Motel x={-600} light={l} t={t} />
        </Plane>
        <GroundStrip near={-20} far={8} color={tod === "day" ? "#6a6660" : "#1a1c22"} light={l} />
        <Plane d={0}>
          {heads > 0 && beat !== "parked" ? beams(vx + 230, 1, heads, 2400) : null}
          <Car x={vx} kind="sedan" color={STEVE_CAR} light={l} t={t} headlights={beat === "parked" ? 0 : heads} />
        </Plane>
      </Stage>
      {tod === "night" ? (
        <LightMap cam={cam} ambient="#2a2a3a" lamps={[{ x: -600, y: -500, d: 8, r: 3200, color: "#ffd8a0", k: 0.8 }, { x: 2600, y: -1500, d: 8, r: 1800, color: "#ff6a8a", k: 0.6 }]} />
      ) : null}
    </Frame>
  );
};

export type TownBeat = "wide" | "ask" | "shrug" | "eyeroll" | "dayoff";

/**
 * Broken Bow's main street at noon: low brick fronts, angle parking, a
 * grain elevator at the end of the street. Nobody has heard of the place.
 */
export const TownStreet: React.FC<{ readonly beat: TownBeat }> = ({ beat }) => {
  const { t, dur } = useT();
  const l: Light = { ...L.tripDay, amb: 0.08 };
  const near = beat === "ask" || beat === "shrug" || beat === "eyeroll";
  const cam = near
    ? beat === "shrug"
      ? { x: keys(t, [[0, 330], [dur, 350]], EASE.drift), y: -390, zoom: keys(t, [[0, 2.6], [dur, 2.72]], EASE.drift) }
      : beat === "eyeroll"
        ? { x: keys(t, [[0, 20], [dur, 70]], EASE.drift), y: -360, zoom: keys(t, [[0, 1.95], [dur, 2.0]], EASE.drift) }
        : { x: keys(t, [[0, 120], [dur, 180]], EASE.drift), y: -330, zoom: keys(t, [[0, 1.5], [dur, 1.6]], EASE.drift) }
    : { x: keys(t, [[0, -700], [dur, 400]], EASE.drift), y: -560, zoom: keys(t, [[0, 0.5], [dur, 0.54]], EASE.drift) };
  const carX = beat === "wide" ? keys(t, [[0, -3600], [dur, 2600]], EASE.linear) : beat === "dayoff" ? 1900 : -1200;
  const fronts = ["#8a4a3a", "#a8865a", "#6a5a4a", "#9a6a4a", "#7a4a40", "#b8a080", "#8a5a48"];
  const LOCAL = local(beat === "eyeroll" ? 3 : 1);
  const localP = (): Pose => {
    if (beat === "shrug") {
      const s = ramp(t, 0.6, 1.1) * (1 - ramp(t, 2.0, 2.5));
      return idle(pose({ nearUpper: lerp(6, 34, s), nearFore: lerp(10, 110, s), farUpper: lerp(4, 30, s), farFore: lerp(10, 110, s), brow: 0.5 + s * 0.4, neck: -s * 6, turn: -0.2 }), t, 41, 0.6);
    }
    if (beat === "eyeroll") {
      return idle(pose({ brow: -0.4, neck: -14 + Math.sin(t * 1.5) * 4, lids: 0.6, turn: 0.4 }), t, 43, 0.6);
    }
    return idle(pose({ turn: -0.3, brow: 0.3 }), t, 41, 0.6);
  };
  const leave = beat === "eyeroll" ? walkBetween(t, 1.8, dur + 1, 420, 1600, 1) : null;
  return (
    <Frame grade={{ vignette: 0.9, temp: 0.35, grain: 0.42 }}>
      <Stage cam={cam} t={t} bg="#9ab8d8">
        <Sky mode="day" t={t} clouds={0.3} />
        <Plane d={40}>
          {/* the elevator at the end of town */}
          <rect x={2400} y={-3200} width={900} height={3200} fill={lit("#c8c4b8", l)} />
          <rect x={2250} y={-3500} width={500} height={420} fill={lit("#b8b4a8", l)} />
          {[0, 1, 2].map((i) => (
            <rect key={i} x={3300 + i * 380} y={-2400} width={360} height={2400} rx={160} fill={lit("#bcb8ac", l)} />
          ))}
        </Plane>
        <GroundStrip near={-20} far={40} color="#8a8478" light={l} />
        <Plane d={6}>
          {fronts.map((c, i) => {
            const x = -4600 + i * 1350;
            const h = 760 + (i % 3) * 180;
            return (
              <g key={i}>
                <rect x={x} y={-h} width={1300} height={h} fill={lit(c, l)} />
                <rect x={x} y={-h - 40} width={1300} height={40} fill={lit(darken(c, 0.25), l)} />
                <rect x={x + 120} y={-520} width={1060} height={30} fill={lit(darken(c, 0.35), l)} />
                <rect x={x + 160} y={-470} width={560} height={300} fill={lit("#3a4a58", l)} />
                <rect x={x + 820} y={-470} width={240} height={470} fill={lit(darken(c, 0.5), l)} />
                <path d={`M${x + 140} -490 L${x + 1160} -490 L${x + 1200} -400 L${x + 100} -400 Z`} fill={lit(["#a83a2a", "#2a5a6a", "#6a6a3a"][i % 3], l)} />
                {h > 900 ? [0, 1, 2].map((w) => <rect key={w} x={x + 200 + w * 340} y={-h + 120} width={200} height={240} fill={lit("#2a3440", l)} />) : null}
              </g>
            );
          })}
        </Plane>
        <Plane d={2}>
          {[-3000, -1700, 900, 2400].map((x, i) => (
            <Car key={x} x={x} kind={i % 2 ? "pickup" : "sedan"} color={["#8a7a6a", "#6a2a24", "#3a4a6a", "#c8c0b0"][i]} light={l} />
          ))}
        </Plane>
        <Plane d={0}>
          <rect x={-8000} y={-6} width={16000} height={50} fill={lit("#b8b2a4", l)} />
          {beat === "wide" || beat === "dayoff" ? <Car x={carX} kind="sedan" color={STEVE_CAR} light={l} t={t} /> : null}
          {beat === "dayoff"
            ? [JACK_TRIP, STEVE].map((lk, i) => {
                const w = walkBetween(t, 0.3, dur, 1400 - i * 220, -400 - i * 220, 1);
                return <Person key={i} x={w.x} look={lk} facing={-1} light={l} pose={walk(idle(pose({ smile: 0.3 }), t, i + 3, 0.4), w.phase, w.amt)} />;
              })
            : null}
          {near ? (
            <g>
              <Person x={-140} look={JACK_TRIP} facing={1} light={l} pose={beat === "ask" ? talk(gesture(idle(pose({ brow: 0.4 }), t, 5, 0.5), t, 5, 0.9, "far"), t, 5, 0.9) : idle(pose({ brow: 0.3 }), t, 5, 0.5)} />
              <Person x={70} look={STEVE} facing={1} light={l} pose={idle(pose({ smile: beat === "eyeroll" ? 0 : 0.3, brow: 0.2 }), t, 7, 0.5)} />
              <Person x={leave ? leave.x : 420} look={LOCAL} facing={leave && leave.amt > 0.05 ? 1 : -1} light={l} pose={leave && leave.amt > 0.05 ? walk(localP(), leave.phase, leave.amt) : localP()} />
            </g>
          ) : null}
        </Plane>
      </Stage>
      <Haze t={t} density={0.12} color="#e8dcc0" y={700} />
    </Frame>
  );
};

void ClawTrees;
void clamp;

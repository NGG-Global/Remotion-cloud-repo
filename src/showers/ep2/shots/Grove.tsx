import React from "react";
import { Plane, Stage } from "../../../gacy/engine/camera";
import { darken, lit, mix, type Light } from "../../../gacy/engine/color";
import { Haze } from "../../../gacy/engine/look";
import { EASE, hash, keys, lerp, noise, ramp } from "../../../gacy/engine/time";
import { Glow, Pool } from "../../../gacy/kit/light";
import { Sky } from "../../../gacy/kit/sky";
import { GroundStrip, Tree } from "../../../gacy/kit/street";
import { Car } from "../../../gacy/kit/vehicles";
import { Person } from "../../../gacy/rig/Person";
import { CROUCH, CARRY, idle, pose, walk } from "../../../gacy/rig/pose";
import { BeamDefs, ClawTrees, Corn, Range, Road, beams } from "../../kit/land";
import { LightMap } from "../../kit/lightmap";
import { L } from "../../palette";
import { Frame, NIGHT, useT } from "../../shots/common";
import { JACK_TRIP, STEVE } from "../cast";
import { STEVE_CAR } from "./Home";

/**
 * The grove: a knot of old, crowded trees in the middle of flat Custer
 * County, reached at seven in the evening on a gravel road. An old track
 * leads in. By the time they are through it, it is night.
 */

export type GroveBeat = "oasis" | "approach" | "edge" | "inside" | "dusk" | "night" | "grab" | "rabbit" | "rabbitClose" | "branches" | "deadtree" | "highbeams";

const SUNSET: Light = { key: "#ffb070", ambient: "#2a1820", amb: 0.22, desat: 0.05 };
const UNDER: Light = { key: "#d88a5a", ambient: "#0e0a10", amb: 0.55, desat: 0.2 };
const DARK: Light = { ...L.night, amb: 0.55 };

/** Dense deciduous trunks with a heavy crown, for the grove itself. */
const Thicket: React.FC<{ readonly x0: number; readonly x1: number; readonly light: Light; readonly t: number; readonly seed?: number; readonly h?: number; readonly tone?: string }> = ({ x0, x1, light, t, seed = 0, h = 1500, tone = "#1e2a18" }) => (
  <g>
    {Array.from({ length: Math.ceil((x1 - x0) / 170) }, (_, i) => {
      const x = x0 + i * 170 + hash(i + seed) * 120;
      const hh = h * (0.75 + hash(i * 2.3 + seed) * 0.5);
      const w = 50 + hash(i * 5 + seed) * 60;
      return <path key={i} d={`M${x - w / 2} 0 L${x - w * 0.3} ${-hh} L${x + w * 0.3} ${-hh} L${x + w / 2} 0 Z`} fill={lit("#2a2018", light)} />;
    })}
    {Array.from({ length: Math.ceil((x1 - x0) / 200) * 2 }, (_, i) => {
      const x = x0 + (i % Math.ceil((x1 - x0) / 200)) * 200 + hash(i * 7 + seed) * 200;
      const y = -h * (i % 2 ? 0.55 + hash(i * 3 + seed) * 0.3 : 0.85 + hash(i * 3 + seed) * 0.3);
      const r = 300 + hash(i * 11 + seed) * 240;
      const sway = noise(t * 0.3 + i, seed) * 8;
      return <ellipse key={`c${i}`} cx={x + sway} cy={y} rx={r} ry={r * 0.7} fill={lit(i % 3 ? tone : darken(tone, 0.2), light)} />;
    })}
  </g>
);

/** A dead jackrabbit at the edge of the track, no mark on it. */
const Rabbit: React.FC<{ readonly x: number; readonly light: Light }> = ({ x, light }) => (
  <g transform={`translate(${x} -6)`}>
    <ellipse cx={0} cy={-26} rx={70} ry={28} fill={lit("#8a7660", light)} />
    <ellipse cx={-62} cy={-22} rx={26} ry={20} fill={lit("#8a7660", light)} />
    <path d="M-74 -30 q-60 -10 -90 6 q40 4 88 0 Z" fill={lit("#7a6650", light)} />
    <path d="M-70 -36 q-50 -30 -84 -22 q36 14 80 28 Z" fill={lit("#6a5640", light)} />
    <circle cx={-70} cy={-24} r={4} fill={lit("#1a1410", light)} />
    <path d="M40 -8 q40 10 70 0 M30 -6 q30 14 56 14" stroke={lit("#6a5640", light)} strokeWidth={12} fill="none" strokeLinecap="round" />
    <ellipse cx={66} cy={-40} rx={14} ry={12} fill={lit("#d8d0c0", light)} />
  </g>
);

/** The fallen tree: a grey trunk across the track, roots in the air at one end. */
const DeadTree: React.FC<{ readonly x: number; readonly light: Light }> = ({ x, light }) => (
  <g transform={`translate(${x} 0) scale(1 2.1)`}>
    <path d="M-1800 -40 Q0 -170 1500 -120 L1520 20 Q0 -20 -1800 40 Z" fill={lit("#6a625a", light)} />
    <path d="M-1800 -40 Q0 -170 1500 -120" stroke={lit("#8a827a", light)} strokeWidth={10} fill="none" />
    {[-1300, -700, -100, 600, 1100].map((bx, i) => (
      <path key={bx} d={`M${bx} ${-90 - i * 8} q${60 + i * 10} -260 ${-20 + i * 30} -${380 + i * 40}`} stroke={lit("#5a524a", light)} strokeWidth={26 - i * 2} fill="none" strokeLinecap="round" />
    ))}
    <g transform="translate(1500 -60)">
      {Array.from({ length: 9 }, (_, i) => (
        <path key={i} d={`M0 0 q${80 + i * 20} ${-200 + i * 50} ${160 + hash(i) * 120} ${-320 + i * 80}`} stroke={lit("#4a423a", light)} strokeWidth={22 - i * 1.5} fill="none" strokeLinecap="round" />
      ))}
    </g>
  </g>
);

/** The grove from outside, through the track, and into the dark. */
export const Grove: React.FC<{ readonly beat: GroveBeat }> = ({ beat }) => {
  const { t, dur } = useT();
  const outside = beat === "oasis" || beat === "approach" || beat === "edge";
  const night = beat === "night" || beat === "grab" || beat === "rabbit" || beat === "rabbitClose" || beat === "branches" || beat === "deadtree" || beat === "highbeams";
  const l: Light = outside ? SUNSET : beat === "inside" ? UNDER : beat === "dusk" ? { ...UNDER, amb: 0.7, key: "#a87a6a" } : DARK;
  const slow = beat === "inside" || beat === "dusk" || beat === "night" || beat === "grab";
  const vx = beat === "approach" ? keys(t, [[0, -2600], [dur, 1200]], EASE.linear) : slow ? -800 + t * 320 : beat === "edge" ? keys(t, [[0, -900], [dur, -300]], EASE.out) : 0;
  const cam =
    beat === "oasis"
      ? { x: keys(t, [[0, -800], [dur, -400]], EASE.drift), y: -900, zoom: keys(t, [[0, 0.26], [dur, 0.28]], EASE.drift) }
      : beat === "approach"
        ? { x: vx + 600, y: -620, zoom: 0.5 }
        : beat === "edge"
          ? { x: keys(t, [[0, 200], [dur, 350]], EASE.drift), y: -560, zoom: keys(t, [[0, 0.62], [dur, 0.68]], EASE.drift) }
          : beat === "rabbitClose"
            ? { x: 1500, y: -110, zoom: keys(t, [[0, 3.4], [dur, 3.7]], EASE.drift) }
            : beat === "rabbit"
              ? { x: 900, y: -330, zoom: keys(t, [[0, 1.1], [dur, 1.2]], EASE.drift) }
              : beat === "deadtree" || beat === "branches" || beat === "highbeams"
                ? { x: keys(t, [[0, 600], [dur, 700]], EASE.drift), y: -420, zoom: keys(t, [[0, 0.8], [dur, 0.86]], EASE.drift) }
                : { x: vx + 300, y: -520, zoom: keys(t, [[0, 0.72], [dur, 0.76]], EASE.drift) };
  const parked = beat === "rabbit" || beat === "rabbitClose" || beat === "branches" || beat === "deadtree" || beat === "highbeams";
  const carX = parked ? (beat === "rabbit" || beat === "rabbitClose" ? -300 : -500) : vx;
  const heads = night ? (beat === "highbeams" ? lerp(1, 1.5, ramp(t, 0.6, 1.4)) : 1) : beat === "dusk" ? 0.8 : 0;
  const reach = beat === "grab" ? 1.3 : beat === "night" ? 0.8 : 0.4;
  const jackOut = beat === "branches" || beat === "highbeams";
  const carry = (t * 0.4) % 1;
  return (
    <Frame grade={outside ? { vignette: 0.95, temp: 0.75, grain: 0.42 } : night ? { ...NIGHT, vignette: 1.15 } : { vignette: 1.1, temp: 0.5, grain: 0.48 }}>
      <Stage cam={cam} t={t} bg="#02030a">
        <BeamDefs />
        <Sky mode={outside ? "dusk" : beat === "inside" || beat === "dusk" ? "dusk" : "night"} t={t} clouds={0.45} moon={night ? { x: 1500, y: 160 } : null} />
        {outside ? (
          <>
            <Plane d={200}>
              <circle cx={-3000} cy={-1300} r={700} fill="#ffd8a0" opacity={0.9} />
              <Glow x={-3000} y={-1300} r={6000} color="#ff9a5a" opacity={0.4} />
            </Plane>
            <Plane d={80}>
              <Range x0={-40000} x1={40000} light={l} kind="hills" h={400} tone="#6a5a4a" seed={5} />
            </Plane>
            <GroundStrip near={-30} far={80} color="#b0904a" farColor="#8a7040" light={l} />
            <Plane d={beat === "oasis" ? 24 : 18}>
              {/* the grove: a dark island in gold */}
              <Thicket x0={-1600} x1={3600} light={{ ...l, amb: 0.55 }} t={t} h={1700} seed={2} tone="#1a2414" />
            </Plane>
            <Plane d={6}>
              <Corn x0={-16000} x1={16000} light={l} t={t} h={180} tone="#b8a050" seed={31} />
            </Plane>
            <Plane d={0}>
              <Road x0={-12000} x1={12000} light={l} dirt w={220} />
              {beat === "edge" ? (
                // the old track: two ruts going in under the trees
                <g>
                  <path d="M200 -4 Q900 -40 1500 -120 L1700 -120 Q1100 -30 500 -4 Z" fill={lit("#6a5a40", l)} />
                  <Thicket x0={1200} x1={6000} light={{ ...l, amb: 0.6 }} t={t} h={1500} seed={9} tone="#16200f" />
                </g>
              ) : null}
              <Car x={beat === "oasis" ? keys(t, [[0, -3000], [dur, -1600]], EASE.linear) : beat === "edge" ? vx : vx} kind="sedan" color={STEVE_CAR} light={l} t={t} />
              {beat === "approach" ? (
                <g opacity={0.45}>
                  {Array.from({ length: 8 }, (_, i) => {
                    const age = (t * 2 + i / 8) % 1;
                    return <circle key={i} cx={vx - 560 - age * 700} cy={-40 - age * 120} r={60 + age * 160} fill={lit("#d8b880", l)} opacity={(1 - age) * 0.35} />;
                  })}
                </g>
              ) : null}
            </Plane>
          </>
        ) : (
          <>
            <Plane d={12}>
              <Thicket x0={-6000} x1={12000} light={{ ...l, amb: Math.min(0.95, l.amb + 0.25) }} t={t} h={2200} seed={4} tone={night ? "#05080a" : "#121a0e"} />
            </Plane>
            {beat === "inside" || beat === "dusk" ? (
              <Plane d={8}>
                {/* the last shafts of sun through the crowns */}
                {[-1200, 400, 1900, 3400].map((x, i) => (
                  <path key={x} d={`M${x} -2400 L${x + 260} -2400 L${x + 900} 0 L${x + 500} 0 Z`} fill="#ffb060" opacity={(beat === "dusk" ? 0.05 : 0.14) * (0.6 + 0.4 * hash(i))} style={{ mixBlendMode: "screen" }} />
                ))}
              </Plane>
            ) : null}
            <GroundStrip near={-20} far={12} color={night ? "#0a0a0a" : "#2a2016"} light={l} />
            <Plane d={4}>
              <ClawTrees x0={-6000} x1={9000} light={{ ...l, amb: Math.min(0.95, l.amb + 0.2) }} h={2000} seed={6} reach={reach} t={t} tone={night ? "#0a0c0e" : "#1a1410"} gap={420} />
            </Plane>
            <Plane d={0}>
              <Road x0={-8000} x1={9000} light={l} dirt w={200} />
              {beat === "rabbit" || beat === "rabbitClose" ? <Rabbit x={1500} light={{ key: "#fff2d0", ambient: "#05060a", amb: 0.25, desat: 0.2 }} /> : null}
              {beat === "deadtree" || beat === "branches" || beat === "highbeams" ? <DeadTree x={1900} light={{ key: "#fff2d0", ambient: "#05060a", amb: 0.35, desat: 0.3 }} /> : null}
              {beat === "branches" ? (
                <g transform={`translate(${lerp(700, 300, carry < 0.5 ? carry * 2 : 2 - carry * 2)} -160)`}>
                  {[0, 1, 2, 3].map((k) => (
                    <path key={k} d={`M-180 ${k * 10} L200 ${-30 + k * 16} M-40 ${k * 6} l-60 -70 M80 ${-10 + k * 8} l50 -60`} stroke={lit("#4a3a2a", { key: "#fff2d0", ambient: "#05060a", amb: 0.3 })} strokeWidth={8} fill="none" />
                  ))}
                </g>
              ) : null}
              {heads > 0 && beat !== "rabbitClose" ? beams(carX + 230, 1, Math.min(1, heads), beat === "highbeams" ? 3600 : 2600) : null}
              <Car x={carX} kind="sedan" color={STEVE_CAR} light={l} t={t} headlights={Math.min(1, heads)} />
              {jackOut ? (
                <g>
                  <Person x={beat === "branches" ? lerp(760, 360, carry < 0.5 ? carry * 2 : 2 - carry * 2) : 420} look={JACK_TRIP} facing={beat === "branches" ? (carry < 0.5 ? -1 : 1) : 1} light={{ ...l, amb: 0.35 }} pose={beat === "branches" ? walk(CARRY, (t * 0.8) % 1, 1) : idle(pose({ brow: 0.8, neck: -4 }), t, 3, 0.6)} />
                  <Person x={beat === "branches" ? 1000 : 680} look={STEVE} facing={1} light={{ ...l, amb: 0.35 }} pose={beat === "branches" ? idle(pose({ lean: 30 }, CROUCH), t, 5, 0.5) : idle(pose({ brow: 0.7, turn: 0.3 }), t, 5, 0.6)} />
                </g>
              ) : null}
            </Plane>
            <Plane d={-2.5}>
              <ClawTrees x0={cam.x - 5000} x1={cam.x + 5000} light={{ ...l, amb: 0.92 }} h={2600} gap={800} seed={11} reach={reach * 1.2} t={t} tone="#020304" />
            </Plane>
          </>
        )}
      </Stage>
      {night ? (
        <LightMap
          cam={cam}
          ambient="#5a6480"
          lamps={[
            { x: carX + 1500, y: -150, r: beat === "highbeams" ? 2600 : 1800, color: "#fff2d0", k: Math.min(1, heads), squash: 0.6 },
            { x: carX, y: -200, r: 900, color: "#a8b4d8", k: 0.5 },
          ]}
        />
      ) : null}
      {outside ? <Haze t={t} density={0.2} color="#ffb070" y={640} /> : <Haze t={t} density={night ? 0.22 : 0.15} color={night ? "#2a3446" : "#5a3a2a"} y={760} />}
    </Frame>
  );
};

void Tree;
void Pool;
void mix;

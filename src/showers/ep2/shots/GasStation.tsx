import React from "react";
import { Plane, Stage } from "../../../gacy/engine/camera";
import { darken, lit, type Light } from "../../../gacy/engine/color";
import { Haze } from "../../../gacy/engine/look";
import { EASE, hash, keys, lerp, ramp } from "../../../gacy/engine/time";
import { Glow } from "../../../gacy/kit/light";
import { Sky } from "../../../gacy/kit/sky";
import { GroundStrip } from "../../../gacy/kit/street";
import { Car } from "../../../gacy/kit/vehicles";
import { Person } from "../../../gacy/rig/Person";
import { gesture, idle, pose, talk, walk, walkBetween, type Pose } from "../../../gacy/rig/pose";
import { Corn, Poles, Range } from "../../kit/land";
import { LightMap } from "../../kit/lightmap";

import { Frame, useT } from "../../shots/common";
import { GAS_LADY, JACK_TRIP, STEVE } from "../cast";
import { STEVE_CAR } from "./Home";

/**
 * A gas station on the edge of Broken Bow, late afternoon. The one person
 * in town who seemed to know something about the place.
 */

const OUT: Light = { key: "#ffe0b0", ambient: "#4a3a2a", amb: 0.1, desat: 0.1 };
const IN: Light = { key: "#f0ead8", ambient: "#2a2a28", amb: 0.2, desat: 0.2 };

export type GasExtBeat = "arrive" | "window" | "walkout";

/** The forecourt: a canopy, two pumps, the store, the plains behind. */
export const GasExt: React.FC<{ readonly beat: GasExtBeat }> = ({ beat }) => {
  const { t, dur } = useT();
  const l = OUT;
  const cam =
    beat === "window"
      ? { x: keys(t, [[0, 1500], [dur, 1560]], EASE.drift), y: -400, zoom: keys(t, [[0, 1.3], [dur, 1.42]], EASE.drift) }
      : { x: keys(t, [[0, 300], [dur, 600]], EASE.drift), y: -560, zoom: keys(t, [[0, 0.56], [dur, 0.6]], EASE.drift) };
  const carX = beat === "arrive" ? keys(t, [[0, -4200], [3.0, -300]], EASE.out) : -300;
  const lady = beat === "window";
  return (
    <Frame grade={{ vignette: 0.9, temp: 0.5, grain: 0.42 }}>
      <Stage cam={cam} t={t} bg="#9ab0c8">
        <Sky mode="day" t={t} clouds={0.35} />
        <Plane d={60}>
          <Range x0={-30000} x1={30000} light={l} kind="hills" h={500} tone="#9a9a6a" seed={3} />
        </Plane>
        <GroundStrip near={-30} far={60} color="#a89a60" light={l} />
        <Plane d={14}>
          <Corn x0={-12000} x1={12000} light={l} t={t} h={220} tone="#a8984a" seed={12} />
          <Poles x0={-8000} x1={12000} light={l} gap={2600} />
        </Plane>
        <Plane d={4}>
          {/* the store */}
          <rect x={700} y={-820} width={1900} height={820} fill={lit("#d8d0bc", l)} />
          <rect x={680} y={-860} width={1940} height={60} fill={lit("#a83a2a", l)} />
          <rect x={820} y={-620} width={1100} height={480} fill={lit("#3a4a58", l)} />
          {[1100, 1380, 1660].map((x) => (
            <rect key={x} x={x} y={-620} width={14} height={480} fill={lit("#d8d0bc", l)} />
          ))}
          <rect x={2040} y={-640} width={300} height={640} fill={lit("#4a5a68", l)} />
          {/* the price sign: blank panels, no numbers */}
          <rect x={-2600} y={-2000} width={30} height={2000} fill={lit("#5a5a5a", l)} />
          <rect x={-2860} y={-2300} width={560} height={420} fill={lit("#e8e0cc", l)} />
          <rect x={-2860} y={-2300} width={560} height={90} fill={lit("#a83a2a", l)} />
          {[0, 1, 2].map((i) => (
            <rect key={i} x={-2800} y={-2180 + i * 100} width={440} height={70} fill={lit("#2a2a2a", l)} />
          ))}
          {lady ? (
            // her shape behind the glass, at the register
            <g opacity={0.85}>
              <Person x={1500} y={-140} s={0.9} look={GAS_LADY} facing={-1} light={{ ...l, amb: 0.45 }} pose={idle(pose({ smile: 0.8 }), t, 50, 0.6)} />
            </g>
          ) : null}
          <rect x={820} y={-620} width={1100} height={480} fill="#c8e0f0" opacity={0.18} />
        </Plane>
        <Plane d={1.5}>
          {/* canopy and pump islands */}
          <rect x={-1400} y={-1250} width={2400} height={130} fill={lit("#e8e4d8", l)} />
          <rect x={-1400} y={-1150} width={2400} height={30} fill={lit("#a83a2a", l)} />
          {[-900, 500].map((x) => (
            <g key={x}>
              <rect x={x - 30} y={-1120} width={60} height={1120} fill={lit("#c8c4b8", l)} />
              <rect x={x - 200} y={-40} width={400} height={40} fill={lit("#a8a49a", l)} />
              <rect x={x + 60} y={-420} width={130} height={380} rx={10} fill={lit("#c83a2a", l)} />
              <rect x={x + 80} y={-390} width={90} height={80} fill={lit("#2a2a2a", l)} />
              <path d={`M${x + 190} -300 q60 40 20 220`} stroke={lit("#1a1a1a", l)} strokeWidth={8} fill="none" />
            </g>
          ))}
        </Plane>
        <Plane d={0}>
          <Car x={carX} kind="sedan" color={STEVE_CAR} light={l} t={t} />
          {beat === "walkout"
            ? [JACK_TRIP, STEVE].map((lk, i) => {
                const w = walkBetween(t, 0.2 + i * 0.3, dur, 1700 + i * 200, 200 + i * 150, 1);
                return <Person key={i} x={w.x} look={lk} facing={-1} light={l} pose={walk(idle(pose({ neck: 10, brow: 0.5 }), t, i + 7, 0.3), w.phase, w.amt)} />;
              })
            : null}
        </Plane>
      </Stage>
      <Haze t={t} density={0.15} color="#f0dcb0" y={680} />
    </Frame>
  );
};

export type GasSpot = "wide" | "lady" | "steve" | "jack" | "two" | "plate";
export type LadyMood = "smile" | "talk" | "puzzled" | "serious" | "speak" | "forced" | "leave";

/** Inside: the counter side-on, the woman behind it, Steve paying, Jack at his shoulder. */
export const GasInside: React.FC<{ readonly spot: GasSpot; readonly mood?: LadyMood; readonly jackTalks?: boolean }> = ({ spot, mood = "smile", jackTalks = false }) => {
  const { t, dur } = useT();
  const l = IN;
  const LADY_X = 560;
  const STEVE_X = 20;
  const JACK_X = -260;
  const cams: Record<GasSpot, { x: number; y: number; z: [number, number] }> = {
    wide: { x: 100, y: -380, z: [1.05, 1.12] },
    lady: { x: LADY_X - 60, y: -310, z: [3.3, 3.5] },
    steve: { x: STEVE_X + 20, y: -330, z: [3.2, 3.4] },
    jack: { x: JACK_X + 20, y: -330, z: [3.2, 3.4] },
    two: { x: (STEVE_X + JACK_X) / 2, y: -320, z: [2.1, 2.2] },
    plate: { x: 320, y: -360, z: [1.7, 1.8] },
  };
  const c = cams[spot];
  const cam = { x: c.x, y: c.y, zoom: keys(t, [[0, c.z[0]], [dur, c.z[1]]], EASE.drift) };
  const ladyPose = (): Pose => {
    const base = pose({ nearUpper: 20, nearFore: 60, farUpper: 16, farFore: 64 });
    switch (mood) {
      case "smile":
        return idle(pose({ ...base, smile: 1, brow: -0.2 }), t, 50, 0.6);
      case "talk":
        return talk(gesture(idle(pose({ ...base, smile: 0.9 }), t, 50, 0.6), t, 50, 0.9, "far"), t, 50, 1);
      case "puzzled":
        return idle(pose({ ...base, smile: 0.3, brow: 0.5, neck: 6, turn: 0.1 }), t, 50, 0.5);
      case "serious":
        return idle(pose({ ...base, smile: 0, brow: 0.9, lids: 0.6, neck: 2, turn: 0.2 }), t, 50, 0.25);
      case "speak":
        return talk(idle(pose({ ...base, smile: 0, brow: 0.9, lids: 0.55, turn: 0.2 }), t, 50, 0.2), t, 50, 0.7);
      case "forced":
        return talk(idle(pose({ ...base, smile: lerp(0, 0.7, ramp(t, 0.4, 1.4)), brow: 0.3, lids: 0.7 }), t, 50, 0.5), t, 50, 0.6);
      default:
        return base;
    }
  };
  const leaving = mood === "leave" ? walkBetween(t, 0.8, dur + 0.5, LADY_X, LADY_X + 900, 1) : null;
  const steveP = spot === "plate" ? idle(pose({ smile: 0.6, turn: 0.2 }), t, 5, 0.5) : mood === "smile" || mood === "talk" ? talk(idle(pose({ smile: 0.7, nearUpper: 30, nearFore: 50 }), t, 5, 0.5), t, 5, mood === "smile" ? 0.8 : 0.2) : idle(pose({ brow: mood === "serious" || mood === "speak" ? 0.6 : 0.2, smile: 0 }), t, 5, 0.4);
  const jackP = jackTalks ? talk(gesture(idle(pose({ brow: 0.3 }), t, 3, 0.5), t, 3, 1, "far"), t, 3, 1) : idle(pose({ brow: mood === "serious" || mood === "speak" ? 0.8 : 0.1, smile: mood === "smile" ? 0.4 : 0 }), t, 3, 0.4);
  return (
    <Frame grade={{ vignette: 1.0, temp: 0.2, grain: 0.46 }}>
      <Stage cam={cam} t={t} bg="#2a2a28">
        <Plane d={3}>
          <rect x={-3000} y={-1500} width={6000} height={1500} fill={lit("#c8c4b0", l)} />
          {/* window onto the forecourt */}
          <rect x={-2400} y={-1100} width={1500} height={700} fill="#e8dcc0" />
          <rect x={-2400} y={-500} width={1500} height={100} fill="#b8a870" />
          <rect x={-1900} y={-900} width={60} height={420} fill="#e8e4d8" />
          <rect x={-2100} y={-640} width={120} height={140} rx={8} fill="#c83a2a" />
          <rect x={-1500} y={-640} width={560} height={150} rx={30} fill={STEVE_CAR} opacity={0.85} />
          {[-2000, -1500, -1000].map((x) => (
            <rect key={x} x={x} y={-1100} width={16} height={700} fill={lit("#8a8478", l)} />
          ))}
          {/* shelves of bright boxes */}
          {[0, 1, 2, 3].map((r) =>
            Array.from({ length: 14 }, (_, i) => (
              <rect key={`${r}-${i}`} x={-700 + i * 110} y={-1180 + r * 230} width={90} height={150 - hash(i + r * 9) * 50} fill={lit(["#c83a2a", "#e8b030", "#3a6aa8", "#5a9a4a", "#e8e0d0"][(i + r * 3) % 5], l)} />
            )),
          )}
          {[0, 1, 2, 3, 4].map((r) => (
            <rect key={r} x={-720} y={-1030 + r * 230} width={1560} height={16} fill={lit("#8a8478", l)} />
          ))}
          {/* the door to the back */}
          <rect x={1300} y={-860} width={360} height={860} fill={lit("#7a6a58", l)} />
          <circle cx={1360} cy={-430} r={14} fill={lit("#c8b070", l)} />
          <rect x={-3000} y={0} width={6000} height={900} fill={lit("#9a9488", l)} />
          {Array.from({ length: 30 }, (_, i) => (
            <rect key={i} x={-3000 + i * 200} y={0} width={4} height={900} fill={lit("#8a847a", l)} />
          ))}
        </Plane>
        <Plane d={0.8}>
          {mood === "leave" && leaving ? (
            <Person x={leaving.x} look={GAS_LADY} facing={1} light={l} pose={walk(idle(pose({ smile: 0.3, neck: 8 }), t, 50, 0.5), leaving.phase, leaving.amt)} />
          ) : (
            <Person x={LADY_X} look={GAS_LADY} facing={-1} light={l} pose={spot === "plate" ? idle(pose({ smile: 0.9, turn: 0.9, neck: -4 }), t, 50, 0.6) : ladyPose()} />
          )}
        </Plane>
        <Plane d={0.3}>
          {/* counter, register, a rack of gum */}
          <rect x={180} y={-190} width={720} height={190} fill={lit("#8a5a3a", l)} />
          <rect x={160} y={-210} width={760} height={26} fill={lit("#d8d0c0", l)} />
          <rect x={230} y={-330} width={170} height={120} rx={10} fill={lit("#4a4a4e", l)} />
          <rect x={248} y={-318} width={130} height={44} fill={lit("#2a3a2a", l)} />
          <rect x={700} y={-290} width={180} height={80} fill={lit("#c8b090", l)} />
          {[0, 1, 2].map((i) => (
            <rect key={i} x={710 + i * 56} y={-280} width={44} height={64} fill={lit(["#e84a6a", "#4ac8a8", "#f0d040"][i], l)} />
          ))}
        </Plane>
        <Plane d={0}>
          <Person x={STEVE_X} look={STEVE} facing={1} light={l} pose={steveP} />
          <Person x={JACK_X} look={JACK_TRIP} facing={1} light={l} pose={jackP} />
        </Plane>
      </Stage>
      <LightMap
        cam={cam}
        ambient="#b8b0a0"
        lamps={[
          { x: 300, y: -1200, d: 3, r: 2200, color: "#fff8e8", k: 0.9 },
          { x: -1650, y: -750, d: 3, r: 1600, color: "#ffe8c0", k: 1 },
        ]}
      />
    </Frame>
  );
};

void darken;
void Glow;

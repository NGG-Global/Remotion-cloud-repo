import React from "react";
import { Plane, Stage } from "../../../gacy/engine/camera";
import { darken, lit, mix, type Light } from "../../../gacy/engine/color";
import { Haze } from "../../../gacy/engine/look";
import { EASE, hash, keys, lerp, noise, ramp } from "../../../gacy/engine/time";
import { Glow } from "../../../gacy/kit/light";
import { Sky } from "../../../gacy/kit/sky";
import { GroundStrip } from "../../../gacy/kit/street";
import { Car } from "../../../gacy/kit/vehicles";
import { Person, type Look } from "../../../gacy/rig/Person";
import { CARRY, SIT, gesture, idle, pose, talk, walk, walkBetween, type Pose } from "../../../gacy/rig/pose";
import { Pines, Range } from "../../kit/land";
import { LightMap } from "../../kit/lightmap";
import { Glass, SideChair } from "../../kit/rooms";
import { L } from "../../palette";
import { Frame, useT } from "../../shots/common";
import { JACK_TRIP, STEVE, local } from "../cast";
import { STEVE_CAR } from "./Home";

/**
 * Colorado: the Front Range, a month in a cabin near Estes Park, and the
 * locals' bar where the evening that started all this began.
 */

export type VistaBeat = "lookout" | "hike" | "kid";

/** The mountains in clean summer light. Two small figures on a ridge, or a meadow walk. */
export const Vista: React.FC<{ readonly beat: VistaBeat }> = ({ beat }) => {
  const { t, dur } = useT();
  const l: Light = { ...L.tripDay, amb: 0.06 };
  const cam =
    beat === "hike"
      ? { x: keys(t, [[0, -600], [dur, 600]], EASE.drift), y: -700, zoom: keys(t, [[0, 0.5], [dur, 0.54]], EASE.drift) }
      : { x: keys(t, [[0, 200], [dur, -200]], EASE.drift), y: keys(t, [[0, -900], [dur, -1000]], EASE.drift), zoom: keys(t, [[0, 0.42], [dur, 0.45]], EASE.drift) };
  return (
    <Frame grade={{ vignette: 0.8, temp: beat === "kid" ? 0.5 : 0.2, grain: 0.4 }}>
      <Stage cam={cam} t={t} bg="#7a98b8">
        <Sky mode="day" t={t} clouds={0.55} />
        <Plane d={120}>
          <Range x0={-40000} x1={40000} light={l} kind="rockies" h={9000} tone="#6a7a98" seed={4} />
          {/* snow caps */}
          {Array.from({ length: 9 }, (_, i) => (
            <path key={i} d={`M${-16000 + i * 4000} ${-6800 - hash(i) * 1600} l${-700} 1300 l500 -200 l400 300 l500 -300 Z`} fill={lit("#e8ecf0", l)} opacity={0.75} />
          ))}
        </Plane>
        <Plane d={50}>
          <Range x0={-30000} x1={30000} light={l} kind="rockies" h={4200} tone="#4a5a6a" seed={7} />
        </Plane>
        <GroundStrip near={-30} far={50} color="#7a8a5a" farColor="#5a6a4a" light={l} />
        <Plane d={16}>
          <Pines x0={-12000} x1={12000} light={l} h={2000} seed={5} gap={420} tone="#2a4a3a" t={t} />
        </Plane>
        <Plane d={0}>
          {beat === "lookout" ? (
            <g>
              <path d="M-3000 0 Q-1200 -260 0 -300 Q1200 -260 3000 0 Z" fill={lit("#8a7a64", l)} />
              <Person x={-120} y={-296} look={JACK_TRIP} facing={1} light={l} pose={idle(pose({ neck: -6, turn: 0.6, nearUpper: 8, nearFore: 30 }), t, 3, 0.5)} />
              <Person x={120} y={-296} look={STEVE} facing={1} light={l} pose={idle(pose({ nearUpper: 100, nearFore: 10, turn: 0.4, smile: 0.6 }), t, 5, 0.5)} />
            </g>
          ) : null}
          {beat === "hike"
            ? [JACK_TRIP, STEVE].map((lk, i) => {
                const w = walkBetween(t, 0, dur, -1300 - i * 300, 1300 - i * 300, 1);
                return <Person key={i} x={w.x} look={lk} facing={1} light={l} pose={walk(idle(pose({ smile: 0.5, lean: 4 }), t, i + 2, 0.4), w.phase, 1)} />;
              })
            : null}
          {beat === "kid" ? (
            // Littleton, years ago: a boy on a back step looking at the same mountains
            <g>
              <rect x={-900} y={-560} width={900} height={560} fill={lit("#c8b090", l)} />
              <path d="M-980 -560 L-450 -820 L80 -560 Z" fill={lit("#6a4a3a", l)} />
              <rect x={-300} y={-380} width={160} height={380} fill={lit("#5a3a2a", l)} />
              <rect x={-320} y={-30} width={260} height={30} fill={lit("#9a8a74", l)} />
              <Person x={-230} y={-30} look={{ ...JACK_TRIP, build: "child", age: 10, top: "#6a7a8a", sleeves: "short" }} facing={1} light={l} pose={idle(pose({ neck: -10, turn: 0.4 }, SIT), t, 9, 0.5)} />
            </g>
          ) : null}
        </Plane>
      </Stage>
      <Haze t={t} density={0.2} color="#c8d4e0" y={560} />
    </Frame>
  );
};

export type CabinBeat = "day" | "porch" | "load" | "dusk";

/** The rented cabin: logs, a tin roof, a porch, pines all round, the car on the gravel. */
export const Cabin: React.FC<{ readonly beat: CabinBeat }> = ({ beat }) => {
  const { t, dur } = useT();
  const dusk = beat === "dusk" || beat === "porch";
  const l: Light = dusk ? { ...L.dusk, amb: 0.28 } : { ...L.tripDay, amb: 0.1 };
  const cam =
    beat === "porch"
      ? { x: keys(t, [[0, -80], [dur, 0]], EASE.drift), y: -380, zoom: keys(t, [[0, 1.35], [dur, 1.45]], EASE.drift) }
      : { x: keys(t, [[0, -300], [dur, 150]], EASE.drift), y: -560, zoom: keys(t, [[0, 0.62], [dur, 0.67]], EASE.drift) };
  const log = (y: number, i: number) => <rect key={i} x={-900} y={y} width={1800} height={58} rx={28} fill={lit(i % 2 ? "#7a5234" : "#6e4a2e", l)} />;
  const window = dusk ? "#ffcf80" : "#2a3440";
  const loadW = beat === "load" ? (t * 0.35) % 1 : 0;
  return (
    <Frame grade={{ vignette: 0.95, temp: dusk ? 0.6 : 0.3, grain: 0.42 }}>
      <Stage cam={cam} t={t} bg="#7a98b8">
        <Sky mode={dusk ? "dusk" : "day"} t={t} clouds={0.5} />
        <Plane d={60}>
          <Range x0={-30000} x1={30000} light={l} kind="rockies" h={5200} tone={dusk ? "#3a3048" : "#5a6a88"} seed={11} />
        </Plane>
        <GroundStrip near={-30} far={60} color="#5a6a3e" light={l} />
        <Plane d={12}>
          <Pines x0={-9000} x1={9000} light={l} h={2200} seed={8} gap={380} tone={dusk ? "#1a2a22" : "#2a4a3a"} t={t} />
        </Plane>
        <Plane d={2}>
          {/* the cabin */}
          {Array.from({ length: 11 }, (_, i) => log(-60 - i * 56, i))}
          <path d="M-1020 -640 L0 -1080 L1020 -640 Z" fill={lit("#5a5a5e", l)} />
          <path d="M-1020 -640 L1020 -640 L1020 -610 L-1020 -610 Z" fill={lit("#3a3a3e", l)} />
          <rect x={-560} y={-470} width={260} height={220} fill={lit("#3a2a1e", l)} />
          <rect x={-545} y={-455} width={230} height={190} fill={dusk ? window : lit(window, l)} />
          <rect x={280} y={-470} width={260} height={220} fill={lit("#3a2a1e", l)} />
          <rect x={295} y={-455} width={230} height={190} fill={dusk ? window : lit(window, l)} />
          <rect x={-90} y={-500} width={180} height={500} fill={lit("#4a2e1c", l)} />
          <rect x={700} y={-1000} width={120} height={300} fill={lit("#6a5a50", l)} />
          {dusk ? <Glow x={-430} y={-360} r={420} color="#ffb060" opacity={0.3} /> : null}
          {dusk ? <Glow x={410} y={-360} r={420} color="#ffb060" opacity={0.3} /> : null}
          {/* porch */}
          <rect x={-1100} y={-40} width={2200} height={40} fill={lit("#5a4030", l)} />
          {[-1080, -400, 400, 1060].map((x) => (
            <rect key={x} x={x} y={-640} width={28} height={600} fill={lit("#5a3e2a", l)} />
          ))}
          {/* chimney smoke at dusk */}
          {dusk
            ? Array.from({ length: 6 }, (_, i) => {
                const a = (t * 0.15 + i / 6) % 1;
                return <circle key={i} cx={760 + a * 300 + noise(t + i, i) * 40} cy={-1050 - a * 700} r={50 + a * 120} fill="#c8c0c8" opacity={0.18 * (1 - a)} />;
              })
            : null}
        </Plane>
        <Plane d={0}>
          <Car x={1700} kind="sedan" color={STEVE_CAR} light={l} t={t} facing={-1} />
          {beat === "load" ? (
            <g>
              <Person x={lerp(400, 1100, loadW < 0.5 ? loadW * 2 : 2 - loadW * 2)} look={STEVE} facing={loadW < 0.5 ? 1 : -1} light={l} pose={walk(loadW < 0.5 ? CARRY : pose({}), (t * 0.8) % 1, 1)} />
              <Person x={1050} look={JACK_TRIP} facing={1} light={l} pose={idle(pose({ lean: 30, neck: 20, nearUpper: 70, nearFore: 40 }), t, 4, 0.4)} />
            </g>
          ) : null}
          {beat === "porch" ? (
            <g>
              <Person x={-300} y={-40} look={JACK_TRIP} facing={1} light={l} pose={talk(idle(pose({ nearUpper: 30, nearFore: 80, smile: 0.5, turn: 0.2 }, SIT), t, 4, 0.5), t, 4, 0.8)} />
              <Person x={60} y={-40} look={STEVE} facing={-1} light={l} pose={idle(pose({ nearUpper: 36, nearFore: 90, smile: lerp(0.2, 1, ramp(t, 1, 2.5)), brow: 0.4, turn: 0.2 }, SIT), t, 6, 0.5)} />
              <rect x={-80} y={-150} width={40} height={64} rx={6} fill={lit("#6a3a1a", l)} />
            </g>
          ) : null}
        </Plane>
      </Stage>
    </Frame>
  );
};

export type BarSpot = "wide" | "table" | "pay" | "ask" | "invite" | "dayoff";

/**
 * A wood-panelled bar: neon beer sign with no letters, a pool table lamp,
 * Jack and Steve at a table, the locals at the counter. `plains` is the
 * Broken Bow bar on the day off: same build, flatter light, nobody else.
 */
export const LocalsBar: React.FC<{ readonly spot: BarSpot }> = ({ spot }) => {
  const { t, dur } = useT();
  const plains = spot === "dayoff";
  const l: Light = plains ? { key: "#f0e0c0", ambient: "#3a3028", amb: 0.2, desat: 0.15 } : { ...L.bar, amb: 0.18 };
  const cams: Record<BarSpot, { x: number; y: number; z: [number, number] }> = {
    wide: { x: -150, y: -380, z: [1.0, 1.06] },
    table: { x: -680, y: -300, z: [2.1, 2.25] },
    pay: { x: 420, y: -340, z: [1.6, 1.7] },
    ask: { x: 60, y: -330, z: [1.5, 1.6] },
    invite: { x: 340, y: -330, z: [1.9, 2.0] },
    dayoff: { x: -300, y: -330, z: [1.3, 1.38] },
  };
  const c = cams[spot];
  const cam = { x: c.x, y: c.y, zoom: keys(t, [[0, c.z[0]], [dur, c.z[1]]], EASE.drift) };
  const locals: Look[] = [local(0), local(1), local(2), local(4)];
  const standing = spot === "pay" || spot === "ask" || spot === "invite";
  const sit = pose({ nearUpper: 30, nearFore: 80, farUpper: 26, farFore: 86 }, SIT);
  const localPose = (i: number): Pose => {
    if (spot === "pay") {
      return i === 1 ? idle(pose({ nearUpper: 50, nearFore: 40, lean: 10 }), t, 30 + i, 0.6) : talk(idle(pose({ smile: 0.6, turn: 0.3 }), t, 30 + i, 0.7), t, 30 + i, i === 0 ? 0.8 : 0);
    }
    if (spot === "invite" || spot === "ask") {
      return i === 0 ? talk(gesture(idle(pose({ smile: 0.9, turn: -0.4 }), t, 30, 0.6), t, 30, 1.1, "far"), t, 30, 1) : idle(pose({ smile: 0.6, turn: -0.3 }), t, 30 + i, 0.6);
    }
    return talk(idle(pose({ lean: 6, nearUpper: 44, nearFore: 66, smile: 0.5, turn: i % 2 ? -0.2 : 0.3 }), t, 30 + i, 0.6), t, 30 + i, i === 2 ? 0.9 : 0.15);
  };
  const jackP = spot === "ask" ? talk(idle(pose({ ...sit, turn: 0.4, brow: 0.3 }), t, 3, 0.5), t, 3, 0.9) : idle(pose({ ...sit, smile: 0.4, turn: 0.2 }), t, 3, 0.5);
  const steveP = spot === "table" ? talk(gesture(idle(pose({ ...sit, smile: 0.8 }), t, 5, 0.5), t, 5, 1, "near"), t, 5, 0.9) : idle(pose({ ...sit, smile: spot === "invite" ? 0.9 : 0.4, turn: 0.3 }), t, 5, 0.5);
  const wall = plains ? "#8a7a64" : "#6a4628";
  return (
    <Frame grade={{ vignette: 1.0, temp: plains ? 0.25 : 0.4, grain: 0.48 }}>
      <Stage cam={cam} t={t} handheld={2} bg="#140c08">
        <Plane d={3}>
          <rect x={-4000} y={-1600} width={8000} height={1600} fill={lit(wall, l)} />
          {Array.from({ length: 40 }, (_, i) => (
            <rect key={i} x={-4000 + i * 200} y={-1600} width={8} height={1600} fill={lit(darken(wall, 0.35), l)} />
          ))}
          <rect x={-4000} y={-520} width={8000} height={26} fill={lit(darken(wall, 0.3), l)} />
          {/* neon beer sign: a bottle and a ring, no lettering */}
          {!plains ? (
            <g>
              <rect x={-1500} y={-1100} width={480} height={300} rx={20} fill="#140a10" />
              <circle cx={-1260} cy={-950} r={110} fill="none" stroke="#ff4a6a" strokeWidth={14} />
              <path d="M-1270 -1040 L-1250 -1040 L-1240 -990 L-1220 -960 L-1220 -860 L-1300 -860 L-1300 -960 L-1280 -990 Z" fill="none" stroke="#5ad0ff" strokeWidth={10} />
              <Glow x={-1260} y={-950} r={500} color="#ff4a6a" opacity={0.35} />
            </g>
          ) : (
            <rect x={-1500} y={-1100} width={600} height={360} fill={lit("#c8d8e0", l)} />
          )}
          {/* antlers over the counter, a mirror */}
          {!plains ? <path d="M700 -1150 q-80 -120 -40 -220 M700 -1150 q80 -120 40 -220 M690 -1260 l-60 -40 M710 -1260 l60 -40" stroke={lit("#d8c8a8", l)} strokeWidth={16} fill="none" /> : null}
          <rect x={200} y={-1000} width={1700} height={380} fill={lit("#2a2a2e", l)} />
          {Array.from({ length: 14 }, (_, i) => (
            <rect key={i} x={240 + i * 115} y={-870 - hash(i) * 70} width={50} height={160 + hash(i) * 70} rx={8} fill={lit(["#5a3a1a", "#2a5a3a", "#8a6a2a", "#3a2a1a"][i % 4], l)} />
          ))}
          <rect x={-4000} y={0} width={8000} height={900} fill={lit("#3a2618", l)} />
        </Plane>
        <Plane d={1.2}>
          {/* the counter, side-on; locals on stools or standing to go */}
          <rect x={150} y={-220} width={2200} height={220} fill={lit("#4a2c1a", l)} />
          <rect x={130} y={-240} width={2240} height={30} rx={10} fill={lit("#6a3e22", l)} />
          {plains
            ? null
            : locals.map((lk, i) => (
                <Person key={i} x={standing ? 300 + i * 300 - (spot === "invite" || spot === "ask" ? 900 : 0) : 400 + i * 400} y={0} look={lk} facing={standing && (spot === "invite" || spot === "ask") ? -1 : -1} light={l} pose={localPose(i)} />
              ))}
          {spot === "pay" ? <rect x={540} y={-280} width={90} height={40} fill={lit("#a8c890", l)} transform="rotate(-8 585 -260)" /> : null}
        </Plane>
        <Plane d={0}>
          {/* Jack and Steve's table */}
          <SideChair x={-1010} light={l} facing={1} tone="#4a2e1a" />
          <SideChair x={-350} light={l} facing={-1} tone="#4a2e1a" />
          <Person x={-1000} look={JACK_TRIP} facing={1} light={l} pose={jackP} />
          <Person x={-360} look={STEVE} facing={-1} light={l} pose={steveP} />
          <rect x={-900} y={-170} width={440} height={20} fill={lit("#5a3a22", l)} />
          <rect x={-700} y={-150} width={40} height={150} fill={lit("#3a2414", l)} />
          <Glass x={-820} y={-170} light={l} fill={0.7} tone="#d8a040" />
          <Glass x={-540} y={-170} light={l} fill={0.4} tone="#d8a040" />
          {/* the lamp over the table */}
          <path d="M-680 -1600 L-680 -660" stroke={lit("#1a1a1a", l)} strokeWidth={6} />
          <path d="M-810 -600 L-550 -600 L-610 -660 L-750 -660 Z" fill={lit("#2a4a3a", l)} />
          <Glow x={-680} y={-580} r={380} color="#ffd090" opacity={0.4} />
        </Plane>
      </Stage>
      <LightMap
        cam={cam}
        ambient={plains ? "#b8aa98" : "#8a6a58"}
        lamps={[
          { x: -680, y: -400, r: 1400, color: "#ffd8a0", k: 1 },
          { x: 900, y: -700, d: 1.2, r: 1800, color: "#ffc080", k: 0.8 },
          { x: -1260, y: -950, d: 3, r: 900, color: "#ff6a8a", k: plains ? 0 : 0.7 },
        ]}
      />
    </Frame>
  );
};

void mix;

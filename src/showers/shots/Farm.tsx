import React from "react";
import { Plane, Stage } from "../../gacy/engine/camera";
import { lit, mix, type Light } from "../../gacy/engine/color";
import { Haze } from "../../gacy/engine/look";
import { EASE, clamp, hash, keys, lerp, noise, ramp } from "../../gacy/engine/time";
import { Glow } from "../../gacy/kit/light";
import { Sky } from "../../gacy/kit/sky";
import { GroundStrip } from "../../gacy/kit/street";
import { Person } from "../../gacy/rig/Person";
import { CROUCH, STAND, gesture, idle, pose, walk, walkBetween } from "../../gacy/rig/pose";
import { FRIENDS, GRANDSON, KNOCKER, YOUNG_MAYS } from "../cast";
import { tube } from "../fx";
import { BeamDefs, ClawTrees, Coop, Pines, Silo, beams } from "../kit/land";
import { LightMap } from "../kit/lightmap";
import { L } from "../palette";
import { Van } from "./Trip";
import { Frame, NIGHT, useT } from "./common";

/**
 * The clearing: a lit chicken house with nobody in it, a grain silo, and a
 * cellar door at the silo's foot.
 */

const NL: Light = { ...L.night, amb: 0.4 };
const COOP_X = -1600;
const SILO_X = 2600;

export type ClearingBeat = "arrive" | "parked" | "approach" | "noCars" | "saw" | "toSilo" | "hatch" | "wide" | "silo" | "coop" | "escape";

/** The clearing at night, through one of several camera set-ups. */
export const Clearing: React.FC<{ readonly beat: ClearingBeat }> = ({ beat }) => {
  const { t, dur } = useT();
  const wide = beat === "arrive" || beat === "wide" || beat === "noCars";
  const cam =
    beat === "escape"
      ? { x: keys(t, [[0, SILO_X - 300], [dur, 500]], EASE.inOut), y: -480, zoom: 0.62 }
      : beat === "silo"
      ? { x: SILO_X, y: keys(t, [[0, -900], [dur, -1500]], EASE.inOut), zoom: 0.5 }
      : beat === "coop"
        ? { x: keys(t, [[0, COOP_X - 900], [dur, COOP_X + 600]], EASE.drift), y: -520, zoom: 0.62 }
        : beat === "hatch"
      ? { x: keys(t, [[0, SILO_X + 300], [dur, SILO_X + 500]], EASE.drift), y: -360, zoom: keys(t, [[0, 1.1], [dur, 1.25]], EASE.drift) }
      : beat === "toSilo"
        ? { x: keys(t, [[0, 600], [dur, 1800]], EASE.drift), y: -600, zoom: 0.55 }
        : beat === "saw"
          ? { x: COOP_X + 400, y: -500, zoom: keys(t, [[0, 0.9], [dur, 1.05]], EASE.drift) }
          : wide
            ? { x: keys(t, [[0, -400], [dur, 300]], EASE.drift), y: -700, zoom: keys(t, [[0, 0.32], [dur, 0.36]], EASE.drift) }
            : beat === "approach"
              ? { x: keys(t, [[0, 100], [dur, COOP_X + 1300]], EASE.inOut), y: -360, zoom: 0.95 }
              : { x: keys(t, [[0, 200], [dur, 400]], EASE.drift), y: -380, zoom: keys(t, [[0, 0.9], [dur, 0.98]], EASE.drift) };
  const vx = beat === "arrive" ? keys(t, [[0, -6500], [4.5, 0]], EASE.out) : beat === "escape" ? keys(t, [[0, 0], [dur - 0.5, 0], [dur, 200]], EASE.in) : 0;
  const crew = [YOUNG_MAYS, KNOCKER, GRANDSON, FRIENDS[3], FRIENDS[4], FRIENDS[5]];
  const people = beat === "arrive" || beat === "wide" || beat === "noCars" || beat === "silo" || beat === "coop"
    ? null
    : crew.map((f, i) => {
        let x = 500 + i * 160;
        let p = idle(pose({ turn: 0.4, neck: -4, brow: 0.5 }), t, i + 5, 0.7);
        let facing: 1 | -1 = -1;
        if (beat === "parked") {
          const w = walkBetween(t, 0.5 + i * 0.3, 2.5 + i * 0.3, 300 + i * 60, -200 + i * 170, 1);
          x = w.x;
          p = walk(idle(STAND, t, i, 0.5), w.phase, w.amt);
          facing = w.facing;
        }
        if (beat === "approach") {
          const w = walkBetween(t, 0.2 + i * 0.2, dur, -100 + i * 170, COOP_X + 900 + i * 150, 1);
          x = w.x;
          p = walk(idle(pose({ neck: -2 }), t, i, 0.5), w.phase, w.amt);
          facing = w.facing;
        }
        if (beat === "saw") {
          x = COOP_X + 900 + i * 160;
          p = i === 3 ? pose({ nearUpper: 95, nearFore: 5, brow: 1, mouth: 0.4 }) : idle(pose({ turn: -0.6, brow: 0.6 }), t, i + 5, 0.6);
          facing = -1;
        }
        if (beat === "toSilo") {
          const w = walkBetween(t, i * 0.25, dur, COOP_X + 900 + i * 150, SILO_X - 300 + i * 120, 1);
          x = w.x;
          p = walk(idle(STAND, t, i, 0.5), w.phase, w.amt);
          facing = w.facing;
        }
        if (beat === "escape") {
          if (i === 0) {
            // Mays, last out, running for the van
            x = keys(t, [[0, SILO_X + 100], [dur - 0.4, 260]], EASE.linear);
            p = walk(pose({ lean: 20, neck: -4, brow: 1 }), (t * 2.4) % 1, 1.3);
            facing = -1;
          } else {
            x = -260 + i * 120;
            facing = 1;
            p = idle(pose({ nearUpper: 70, nearFore: 60, brow: 1, mouth: 0.3 }), t, i + 5, 0.9);
          }
          return <Person key={i} x={x} look={i === 0 ? { ...f, top: f.shirt, jacket: false, topTrim: undefined } : f} facing={facing} light={NL} pose={p} />;
        }
        if (beat === "hatch") {
          x = SILO_X + 100 + i * 140;
          facing = i < 3 ? 1 : -1;
          p = i === 0 ? gesture(pose({ lean: 20, neck: 20 }, CROUCH), t, 0, 0.5, "near") : idle(pose({ lean: 8, neck: 14, brow: 0.8, turn: 0.3 }), t, i + 5, 0.5);
        }
        return <Person key={i} x={x} look={f} facing={facing} light={NL} pose={p} />;
      });
  return (
    <Frame grade={NIGHT}>
      <Stage cam={cam} t={t} bg="#02030a">
        <BeamDefs />
        <Sky mode="night" t={t} moon={{ x: 300, y: 150 }} clouds={0.6} />
        <Plane d={30}>
          <Pines x0={-20000} x1={20000} light={NL} h={2600} seed={40} tone="#16201e" gap={300} t={t} />
        </Plane>
        <GroundStrip near={-30} far={30} color="#14181a" farColor="#1a2022" light={NL} />
        <Plane d={6}>
          <Coop x={COOP_X} light={NL} t={t} figureAt={beat === "saw" ? (noise(t * 0.5, 3) > 0 ? COOP_X + 900 : null) : null} />
          <Silo x={SILO_X} light={NL} />
        </Plane>
        <Plane d={0}>
          {beat === "arrive" ? beams(vx, 1, 1, 2600) : null}
          {beat === "escape" ? beams(vx, 1, 1, 2600) : null}
          <Van x={vx} light={NL} t={t} rolling={beat === "arrive" || (beat === "escape" && t > dur - 0.5) ? 1 : 0} heads={beat === "arrive" || beat === "escape" ? 1 : 0.3} />
          {people}
        </Plane>
        <Plane d={-4}>
          <ClawTrees x0={-9000} x1={-4500} light={{ ...NL, amb: 0.9 }} h={2600} seed={12} t={t} reach={0.4} tone="#030405" />
          <ClawTrees x0={5200} x1={9000} light={{ ...NL, amb: 0.9 }} h={2600} seed={13} t={t} reach={0.4} tone="#030405" />
        </Plane>
      </Stage>
      <LightMap
        cam={cam}
        ambient="#7a84a0"
        lamps={[
          { x: SILO_X, y: -1500, d: 6, r: 2600, color: "#b8c8e8", k: 0.5 },
          { x: COOP_X, y: -300, d: 6, r: 3400, color: "#c8f0c8", k: 0.9 * tube(t, 1) },
          { x: COOP_X, y: 0, d: 6, r: 3000, color: "#a8d8a8", k: 0.6, squash: 0.25 },
        ]}
      />
      <Haze t={t} density={0.3} color="#3a4a5a" y={760} />
    </Frame>
  );
};

/** At the half-open sliding door: the friends' backs against the flood of tube light. */
export const CoopDoor: React.FC = () => {
  const { t, dur } = useT();
  const cam = { x: 150, y: -330, zoom: keys(t, [[0, 1.5], [dur, 1.75]], EASE.drift) };
  const l: Light = { ...L.night, amb: 0.6 };
  const gap = 360 + ramp(t, 0.5, 2.5) * 80;
  return (
    <Frame grade={NIGHT}>
      <Stage cam={cam} t={t} bg="#02030a">
        <Plane d={1}>
          <rect x={-3000} y={-1200} width={6000} height={1200} fill={lit("#5a5448", l)} />
          {Array.from({ length: 60 }, (_, i) => (
            <rect key={i} x={-3000 + i * 100} y={-1200} width={6} height={1200} fill={lit("#3a362e", l)} />
          ))}
          <rect x={0} y={-560} width={gap} height={560} fill="#e8f8e8" />
          <Glow x={gap / 2} y={-300} r={900} color="#d8f8d8" opacity={0.45} />
          <rect x={gap} y={-600} width={900} height={600} fill={lit("#6a6458", l)} />
          <rect x={-40} y={-620} width={1400} height={30} fill={lit("#3a3a3a", l)} />
        </Plane>
        <Plane d={0}>
          {[YOUNG_MAYS, KNOCKER, GRANDSON].map((f, i) => (
            <Person key={i} x={-300 + i * 230} look={f} view="back" facing={1} light={{ key: "#d8f8d8", ambient: "#000000", amb: 0.92 }} mode="silhouette" silhouette="#05070a" pose={idle(pose({ lean: 10, neck: 6 }), t, i + 9, 0.5)} />
          ))}
        </Plane>
      </Stage>
      <LightMap cam={cam} ambient="#3a4252" lamps={[{ x: 180, y: -300, d: 1, r: 1600, color: "#e0ffe0", k: 1 }]} />
    </Frame>
  );
};

/**
 * Inside the chicken house: one long empty hall under rows of tubes, drawn
 * in one-point perspective. No doors anywhere.
 */
export const CoopHall: React.FC<{ readonly people?: number; readonly pan?: boolean }> = ({ people = 0, pan = false }) => {
  const { t, dur } = useT();
  const F = 900;
  const camZ = keys(t, [[0, 0], [dur, pan ? 3 : 1.6]], EASE.drift);
  const camX = pan ? keys(t, [[0, -2.5], [dur, 2.5]], EASE.inOut) : 0;
  const W = 7;
  const H = 3;
  const Y0 = 1.7;
  const P = (x: number, y: number, z: number) => {
    const dz = Math.max(0.1, z - camZ);
    return [960 + ((x - camX) * F) / dz, 540 - ((y - Y0) * F) / dz] as const;
  };
  const quad = (a: readonly number[][]) => a.map(([x, y, z], i) => { const [sx, sy] = P(x, y, z); return `${i ? "L" : "M"}${sx.toFixed(1)} ${sy.toFixed(1)}`; }).join(" ") + " Z";
  const far = 60;
  const slices: React.ReactNode[] = [];
  for (let z = far; z > camZ + 0.5; z -= 3) {
    const z0 = Math.max(camZ + 0.5, z - 3);
    const k = 0.94 + noise(t * 30 + z, 3) * 0.06 * tube(t, z);
    const fade = clamp(1.2 - z / far);
    const wall = mix("#2a2e2a", "#b8c4b4", fade * k);
    const floor = mix("#1a1c1a", "#8a8c80", fade * k);
    slices.push(
      <g key={z}>
        <path d={quad([[-W, 0, z0], [W, 0, z0], [W, 0, z], [-W, 0, z]])} fill={floor} />
        <path d={quad([[-W, 0, z0], [-W, H, z0], [-W, H, z], [-W, 0, z]])} fill={wall} />
        <path d={quad([[W, 0, z0], [W, H, z0], [W, H, z], [W, 0, z]])} fill={wall} />
        <path d={quad([[-W, H, z0], [W, H, z0], [W, H, z], [-W, H, z]])} fill={mix("#1a1e1a", "#9aa498", fade)} />
        {[-3.5, 0, 3.5].map((x) => (
          <path key={x} d={quad([[x - 0.12, H - 0.02, z0 + 0.4], [x + 0.12, H - 0.02, z0 + 0.4], [x + 0.12, H - 0.02, z0 + 2.4], [x - 0.12, H - 0.02, z0 + 2.4]])} fill={mix("#3a3e3a", "#f4fff4", fade * 0.6 + 0.4)} />
        ))}
        <path d={quad([[-W, 0, z], [-W, H, z], [-W, H, z + 0.08], [-W, 0, z + 0.08]])} fill={mix("#1a1c1a", "#7a8478", fade)} />
        <path d={quad([[W, 0, z], [W, H, z], [W, H, z + 0.08], [W, 0, z + 0.08]])} fill={mix("#1a1c1a", "#7a8478", fade)} />
      </g>,
    );
  }
  const figs = Array.from({ length: people }, (_, i) => {
    const fz = camZ + 5 + i * 1.3 + ramp(t, 0, dur) * 2;
    const [sx, sy] = P(-1.5 + i * 0.6, 0, fz);
    const k = F / (fz - camZ) / 200;
    return (
      <g key={i} transform={`translate(${sx} ${sy}) scale(${k})`}>
        <Person x={0} look={[YOUNG_MAYS, KNOCKER, GRANDSON, FRIENDS[3]][i % 4]} view="back" light={{ key: "#e0f0e0", ambient: "#2a302a", amb: 0.25 }} pose={walk(idle(pose({ turn: i % 2 ? 0.4 : -0.4, neck: -4 }), t, i, 0.5), (t * 0.5 + i * 0.3) % 1, 0.6)} shadow={false} />
      </g>
    );
  }).reverse();
  return (
    <Frame grade={{ vignette: 1, grain: 0.45, temp: -0.2 }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, background: "#0c0e0c" }}>
        {slices}
        {figs}
      </svg>
    </Frame>
  );
};

/** The cellar hatch at the silo's foot, close: shut, then open on a stair and a smell you can almost see. */
export const Hatch: React.FC<{ readonly open?: number; readonly fumes?: number }> = ({ open = 0, fumes = 0 }) => {
  const { t, dur } = useT();
  const cam = { x: 2600 + 520, y: -150, zoom: keys(t, [[0, 2.4], [dur, 2.8]], EASE.drift) };
  const u = open === 1 ? 1 : open > 0 ? ramp(t, 0.4, 2.2, EASE.inOut) : 0;
  // the doors under a flashlight: brighter than the clearing around them
  const HL: Light = { ...L.night, amb: 0.22 };
  return (
    <Frame grade={NIGHT}>
      <Stage cam={cam} t={t} bg="#02030a">
        <Plane d={0}>
          <rect x={-2000} y={-3000} width={9000} height={3000} fill={lit("#5a5a56", HL)} />
          <Silo x={2600} light={HL} hatch={u} hatchGlow={u * (0.5 + noise(t * 9, 2) * 0.2)} />
          <rect x={-2000} y={0} width={9000} height={600} fill={lit("#2a2c26", HL)} />
          {/* the flashlight's pool on the doors */}
          <Glow x={3140 + noise(t * 0.7, 5) * 24} y={-80} r={460} color="#fff0d0" opacity={0.22} />
          {fumes > 0
            ? Array.from({ length: 7 }, (_, i) => {
                const life = (t * 0.25 + i / 7) % 1;
                return (
                  <ellipse
                    key={i}
                    cx={3170 + noise(t * 0.5 + i, i) * 80 + life * 60}
                    cy={-90 - life * 420}
                    rx={60 + life * 220}
                    ry={30 + life * 90}
                    fill="#8a9a5a"
                    opacity={Math.sin(life * Math.PI) * 0.16 * fumes}
                  />
                );
              })
            : null}
        </Plane>
      </Stage>
      {/* a flashlight from one of them, just out of frame, held on the door */}
      <LightMap
        cam={cam}
        ambient="#6a7490"
        lamps={[
          { x: 3150, y: -60, r: 800, color: "#e0e89a", k: u },
          { x: 3000, y: -300, r: 1100, color: "#c8d4f0", k: 0.8 },
          { x: 3130 + noise(t * 0.7, 5) * 30, y: -40 + noise(t * 0.6, 6) * 16, r: 520, color: "#fff2d8", k: 0.9, squash: 0.6 },
        ]}
      />
    </Frame>
  );
};

/**
 * Down: a cut-away of the ground at the silo's foot. The stair drops from
 * the hatch to a corridor that runs off under the trees, a bulb here and
 * there along it; the friends go down one after another.
 */
export const Cutaway: React.FC<{ readonly walkers?: number; readonly long?: boolean }> = ({ walkers = 6, long = false }) => {
  const { t, dur } = useT();
  const cam = long
    ? { x: keys(t, [[0, 2000], [dur, 5500]], EASE.inOut), y: -100, zoom: 0.4 }
    : { x: keys(t, [[0, 1600], [dur, 2400]], EASE.drift), y: 200, zoom: keys(t, [[0, 0.55], [dur, 0.6]], EASE.drift) };
  const depth = 900;
  const tunnelY = depth;
  const bulbs = [1500, 2300, 2800, 4200, 4700, 6100, 7600, 8000, 9500];
  const crew = [YOUNG_MAYS, KNOCKER, GRANDSON, FRIENDS[3], FRIENDS[4], FRIENDS[5]];
  return (
    <Frame grade={NIGHT}>
      <Stage cam={cam} t={t} bg="#02030a">
        <Sky mode="night" t={t} />
        <Plane d={0}>
          {/* earth */}
          <rect x={-4000} y={0} width={20000} height={3000} fill="#2a2016" />
          {Array.from({ length: 40 }, (_, i) => (
            <ellipse key={i} cx={-3000 + hash(i) * 18000} cy={200 + hash(i * 2) * 1600} rx={40 + hash(i * 3) * 90} ry={20 + hash(i * 4) * 40} fill="#241c14" />
          ))}
          {/* roots from the trees above */}
          {Array.from({ length: 14 }, (_, i) => (
            <path key={`r${i}`} d={`M${3500 + i * 800} 0 q${-80 + hash(i) * 160} 200 ${-40 + hash(i * 2) * 80} ${300 + hash(i * 3) * 300}`} stroke="#2e2418" strokeWidth={16} fill="none" />
          ))}
          <ClawTrees x0={3200} x1={14000} light={NL} h={2400} seed={22} t={t} reach={0.5} tone="#0a0c0e" />
          <Silo x={1100} light={NL} hatch={1} hatchGlow={0.6} />
          {/* shaft and stair */}
          <rect x={1600} y={0} width={420} height={tunnelY} fill="#0c0a08" />
          {Array.from({ length: 12 }, (_, i) => (
            <rect key={`s${i}`} x={1640 + i * 30} y={i * (tunnelY / 12)} width={380 - i * 30} height={14} fill="#3a3428" />
          ))}
          {/* the corridor */}
          <path d={`M1600 ${tunnelY} L16000 ${tunnelY + 120} L16000 ${tunnelY + 120 - 440} L2020 ${tunnelY - 400} L2020 ${tunnelY - 440} L1600 ${tunnelY - 440} Z`} fill="#141210" />
          <path d={`M1600 ${tunnelY} L16000 ${tunnelY + 120}`} stroke="#3a3428" strokeWidth={20} />
          <path d={`M2020 ${tunnelY - 400} L16000 ${tunnelY - 320}`} stroke="#4a4a40" strokeWidth={14} />
          {bulbs.map((bx, i) => {
            const by = tunnelY - 400 + (bx - 2020) * (80 / 14000) + 60;
            const on = 0.85 + noise(t * 6 + i, i) * 0.15;
            return (
              <g key={bx}>
                <line x1={bx} y1={by - 60} x2={bx} y2={by} stroke="#0a0a0a" strokeWidth={4} />
                <circle cx={bx} cy={by + 10} r={14} fill={mix("#4a4a3a", "#fff8d0", on)} />
                <Glow x={bx} y={by + 80} r={360} color="#d8e08a" opacity={0.35 * on} />
              </g>
            );
          })}
          {crew.slice(0, walkers).map((f, i) => {
            const s = clamp((t - i * 0.7) / Math.max(1, dur - 2));
            const onStair = s < 0.35;
            const x = onStair ? lerp(1700, 1980, s / 0.35) : lerp(2100, long ? 9000 : 3400, (s - 0.35) / 0.65);
            const y = onStair ? lerp(-10, tunnelY, s / 0.35) : tunnelY + ((x - 1600) * 120) / 14400;
            return <Person key={i} x={x} y={y} s={0.95} look={f} facing={1} light={{ key: "#d8e08a", ambient: "#020202", amb: 0.55 }} mode="silhouette" silhouette="#06060a" pose={walk(STAND, (t * 0.7 + i * 0.37) % 1, 1)} shadow={false} />;
          })}
        </Plane>
      </Stage>
      <Haze t={t} density={0.2} color="#3a4a5a" y={500} />
    </Frame>
  );
};


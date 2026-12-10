import React from "react";
import { Plane, Stage } from "../../gacy/engine/camera";
import { darken, lit, mix, type Light } from "../../gacy/engine/color";
import { Haze } from "../../gacy/engine/look";
import { EASE, clamp, hash, keys, lerp, noise, ramp } from "../../gacy/engine/time";
import { Glow } from "../../gacy/kit/light";
import { Sky } from "../../gacy/kit/sky";
import { GroundStrip, Tree } from "../../gacy/kit/street";
import { Person, type Look } from "../../gacy/rig/Person";
import { CARRY, SIT, STAND, gesture, idle, pose, talk, walk } from "../../gacy/rig/pose";
import { FRIENDS, GRANDSON, YOUNG_MAYS, adult } from "../cast";
import { BeamDefs, ClawTrees, Corn, Eyes, Motel, Palm, Payphone, Pines, Poles, Range, Road, beams } from "../kit/land";
import { LightMap } from "../kit/lightmap";
import { Walls } from "../kit/rooms";
import { L } from "../palette";
import { Frame, NIGHT, TALE, useT } from "./common";

/**
 * Mays' story, part one: six friends, a van, a summer, and the wrong road.
 */

type Tod = "day" | "dusk" | "night";
const lightOf = (tod: Tod): Light => (tod === "day" ? L.tripDay : tod === "dusk" ? L.dusk : { ...L.night, amb: 0.42 });

/** The van: a seventies camper, cream over teal, gear lashed to the roof. Faces right. */
export const Van: React.FC<{ readonly x: number; readonly light: Light; readonly t: number; readonly rolling?: number; readonly heads?: number; readonly crew?: boolean; readonly gear?: boolean }> = ({
  x,
  light,
  t,
  rolling = 0,
  heads = 0,
  crew = false,
  gear = true,
}) => {
  const c = (h: string) => lit(h, light);
  const spin = (t * rolling * 400) % 360;
  const bump = rolling > 0 ? noise(t * 6, 3) * 3 * rolling : 0;
  return (
    <g transform={`translate(${x} ${bump})`}>
      <rect x={-470} y={-400} width={900} height={250} rx={40} fill={c("#e8dcc0")} />
      <rect x={-470} y={-160} width={940} height={110} rx={20} fill={c("#3a8a8a")} />
      <path d="M430 -400 Q500 -390 510 -300 L520 -150 L430 -150 Z" fill={c("#e8dcc0")} />
      <rect x={-470} y={-190} width={990} height={30} fill={c("#c8a050")} />
      {[-400, -180, 40].map((wx) => (
        <rect key={wx} x={wx} y={-370} width={190} height={130} rx={14} fill={c("#2a3a46")} />
      ))}
      <path d="M260 -370 L420 -370 Q480 -365 490 -300 L495 -240 L260 -240 Z" fill={c("#2a3a46")} />
      {crew
        ? [-310, -90, 340].map((hx, i) => (
            <g key={hx} fill={c("#14181c")}>
              <circle cx={hx} cy={-300} r={34} />
              <rect x={hx - 34} y={-270} width={68} height={40} rx={12} />
              {i === 2 ? <circle cx={hx + 60} cy={-290} r={4} fill="none" /> : null}
            </g>
          ))
        : null}
      <rect x={-470} y={-60} width={990} height={14} fill={c("#2a2a2a")} />
      <rect x={490} y={-120} width={40} height={50} rx={8} fill={heads > 0 ? mix(c("#8a8a80"), "#fff6d0", heads) : c("#c8c0a0")} />
      {heads > 0 ? <Glow x={520} y={-95} r={180} color="#fff2c0" opacity={0.6 * heads} /> : null}
      <rect x={-480} y={-130} width={22} height={40} fill={heads > 0 ? "#ff3a2a" : c("#a02a20")} />
      {[-300, 290].map((wx) => (
        <g key={wx} transform={`translate(${wx} -40) rotate(${spin})`}>
          <circle r={70} fill={c("#1a1a1a")} />
          <circle r={34} fill={c("#9a9a9a")} />
          <rect x={-4} y={-34} width={8} height={68} fill={c("#6a6a6a")} />
        </g>
      ))}
      {gear ? (
        <g>
          <rect x={-420} y={-430} width={800} height={14} fill={c("#3a3a3a")} />
          <rect x={-380} y={-500} width={260} height={70} rx={26} fill={c("#c84a2a")} />
          <rect x={-100} y={-490} width={180} height={60} rx={10} fill={c("#3a6aa0")} />
          <rect x={100} y={-520} width={240} height={90} rx={30} fill={c("#6a7a3a")} />
        </g>
      ) : null}
    </g>
  );
};

/** Six friends and the van, the summer after college. `load` has them packing the roof. */
export const VanCrew: React.FC<{ readonly beat: "grad" | "load" }> = ({ beat }) => {
  const { t, dur } = useT();
  const cam = { x: keys(t, [[0, -150], [dur, 150]], EASE.drift), y: -380, zoom: keys(t, [[0, 0.85], [dur, 0.95]], EASE.drift) };
  const l = L.tripDay;
  const toss = beat === "grad" ? ramp(t, 0.6, 2.2) : 0;
  return (
    <Frame grade={{ vignette: 0.8, temp: 0.35 }}>
      <Stage cam={cam} t={t} bg="#8aa0b8">
        <Sky mode="day" t={t} clouds={0.5} />
        <Plane d={20}>
          {/* a brick college hall */}
          <rect x={-6000} y={-2200} width={12000} height={2200} fill={lit("#8a4a3a", l)} />
          {Array.from({ length: 20 }, (_, i) => (
            <rect key={i} x={-5800 + i * 600} y={-1800} width={260} height={420} fill={lit("#2a3440", l)} />
          ))}
          {Array.from({ length: 20 }, (_, i) => (
            <rect key={`b${i}`} x={-5800 + i * 600} y={-1000} width={260} height={420} fill={lit("#2a3440", l)} />
          ))}
          <path d="M-6000 -2200 L0 -2900 L6000 -2200 Z" fill={lit("#3a3a3e", l)} />
        </Plane>
        <GroundStrip near={-20} far={20} color="#6a9a4a" light={l} />
        <Plane d={6}>
          {[-3000, 2600, 4200].map((x, i) => (
            <Tree key={x} x={x} h={1700} light={l} t={t} seed={i + 3} tone="#4a7040" />
          ))}
        </Plane>
        <Plane d={1}>
          <Van x={700} light={l} t={t} gear={beat === "load" ? t > 3 : true} />
        </Plane>
        <Plane d={0}>
          {FRIENDS.map((f, i) => {
            const x = -1300 + i * 330;
            const p =
              beat === "grad"
                ? pose({ nearUpper: lerp(10, 165, toss * (i % 2 ? 1 : 0.6)), nearFore: lerp(20, 10, toss), smile: 1, mouth: 0.4 })
                : i === 1 || i === 4
                  ? walk(CARRY, (t * 0.7 + i * 0.3) % 1, 1)
                  : talk(idle(pose({ smile: 0.7 }), t, i + 10, 0.8), t, i, 0.6);
            return <Person key={i} x={beat === "load" && (i === 1 || i === 4) ? x + Math.sin(t * 0.8 + i) * 300 : x} look={f} facing={i % 2 ? -1 : 1} light={l} pose={idle(p, t, i, 0.5)} />;
          })}
          {beat === "grad"
            ? [0, 2, 4].map((i) => {
                const u = clamp(toss * 1.2 - i * 0.05);
                const cx = -1300 + i * 330 + (i - 2) * 120 * u;
                const cy = -380 - Math.sin(u * Math.PI) * 700 - u * 200;
                return <rect key={i} x={cx - 40} y={cy} width={80} height={12} fill="#1a1a1e" transform={`rotate(${u * 400 * (i % 2 ? 1 : -1)} ${cx} ${cy})`} />;
              })
            : null}
        </Plane>
      </Stage>
    </Frame>
  );
};

export type Leg = "poconos" | "florida" | "orleans" | "california" | "washington" | "rockies" | "plains" | "corn" | "crossroads";

/** The van crossing a piece of the country, side-on, the camera pacing it. */
export const RoadLeg: React.FC<{ readonly leg: Leg; readonly tod?: Tod; readonly stopped?: boolean }> = ({ leg, tod = "day", stopped = false }) => {
  const { t, dur } = useT();
  const l = lightOf(tod);
  const speed = stopped ? 0 : 1400;
  const vx = stopped ? 0 : -600 + t * speed;
  const cam = { x: stopped ? keys(t, [[0, -200], [dur, 200]], EASE.drift) : vx + 300, y: -520, zoom: stopped ? 0.55 : 0.62 };
  const sky = tod === "day" ? (leg === "washington" ? "overcast" : "day") : tod === "dusk" ? "dusk" : "night";
  const ground = { poconos: "#5a8a4a", florida: "#d8c890", orleans: "#4a6a4a", california: "#c8a870", washington: "#3a5a44", rockies: "#7a8a6a", plains: "#a8a060", corn: "#7a8a40", crossroads: "#a89a60" }[leg];
  return (
    <Frame grade={tod === "night" ? NIGHT : { vignette: 0.85, temp: tod === "dusk" ? 0.6 : 0.25 }}>
      <Stage cam={cam} t={t} bg="#6a7a8a">
        <BeamDefs />
        <Sky mode={sky} t={t} clouds={leg === "washington" ? 0.95 : 0.5} moon={tod === "night" ? { x: 1500, y: 200 } : null} />
        <Plane d={80}>
          {leg === "rockies" ? <Range x0={-30000} x1={60000} light={l} kind="rockies" h={6000} tone="#5a6a88" seed={2} /> : null}
          {leg === "california" ? <rect x={-30000} y={-900} width={90000} height={900} fill={lit("#3a6a9a", l)} /> : null}
          {leg === "poconos" || leg === "washington" ? <Range x0={-30000} x1={60000} light={l} kind="hills" h={3600} tone={leg === "washington" ? "#2a3a3a" : "#4a6a4a"} seed={6} /> : null}
          {leg === "plains" || leg === "corn" || leg === "crossroads" ? <Range x0={-30000} x1={60000} light={l} kind="hills" h={600} tone="#8a8a5a" seed={9} /> : null}
        </Plane>
        {leg === "florida" ? (
          <Plane d={40}>
            <rect x={-30000} y={-260} width={90000} height={260} fill={lit("#3a8aaa", l)} />
          </Plane>
        ) : null}
        <GroundStrip near={-30} far={80} color={ground} light={l} />
        <Plane d={14}>
          {leg === "poconos" || leg === "washington" ? <Pines x0={-6000} x1={50000} light={l} h={2400} seed={3} gap={leg === "washington" ? 300 : 700} tone={leg === "washington" ? "#1e3a2e" : "#3a5a34"} t={t} /> : null}
          {leg === "florida" ? Array.from({ length: 16 }, (_, i) => <Palm key={i} x={-4000 + i * 3200} light={l} h={1600} t={t} seed={i} />) : null}
          {leg === "orleans"
            ? Array.from({ length: 20 }, (_, i) => (
                <g key={i}>
                  <Tree x={-4000 + i * 2600} h={1600} light={l} t={t} seed={i} tone="#3a4a3a" />
                  {Array.from({ length: 6 }, (_, k) => (
                    <path key={k} d={`M${-4400 + i * 2600 + k * 140} -1200 q10 300 -10 ${500 + hash(i + k) * 300}`} stroke={lit("#7a8a6a", l)} strokeWidth={10} fill="none" />
                  ))}
                </g>
              ))
            : null}
          {leg === "california" ? Array.from({ length: 10 }, (_, i) => <Palm key={i} x={-3000 + i * 5000} light={l} h={2000} t={t} seed={i + 9} />) : null}
          {leg === "rockies" ? <Pines x0={-6000} x1={50000} light={l} h={1800} seed={13} gap={900} tone="#2a4a3a" t={t} /> : null}
          {leg === "crossroads" ? (
            <g>
              <rect x={1400} y={-2400} width={500} height={2400} fill={lit("#8a8a86", l)} />
              <rect x={1300} y={-2700} width={700} height={320} fill={lit("#7a7a76", l)} />
              <rect x={1950} y={-1800} width={320} height={1800} fill={lit("#9a9a96", l)} />
            </g>
          ) : null}
        </Plane>
        {leg === "corn" || leg === "plains" || leg === "crossroads" ? (
          <Plane d={5}>
            <Corn x0={-6000} x1={40000} light={l} t={t} h={leg === "plains" ? 200 : 420} tone={leg === "plains" ? "#a89a50" : "#6a7a3a"} seed={4} />
          </Plane>
        ) : null}
        <Plane d={2}>
          <Poles x0={-4000} x1={50000} light={l} gap={2600} />
        </Plane>
        <Plane d={0}>
          <Road x0={-10000} x1={60000} light={l} w={220} dirt={leg === "crossroads"} />
          {leg === "crossroads" ? <rect x={-200} y={-4} width={400} height={900} fill={lit("#5a4a38", l)} /> : null}
          {tod === "night" ? beams(vx, 1, 1) : null}
          <Van x={vx} light={l} t={t} rolling={stopped ? 0 : 1} heads={tod === "night" ? 1 : tod === "dusk" ? 0.4 : 0} crew />
        </Plane>
        {leg === "corn" ? (
          <Plane d={-3}>
            <g transform="translate(0 120)">
              <Corn x0={vx - 6000} x1={vx + 6000} light={{ ...l, amb: l.amb + 0.2 }} t={t} h={220} tone="#4a5a2a" seed={8} />
            </g>
          </Plane>
        ) : null}
      </Stage>
      {leg === "washington" ? <Haze t={t} density={0.4} color="#9aa8b0" y={700} /> : null}
    </Frame>
  );
};

/** Inside the van: the friends on the bench seats, the country going by in the windows. */
export const VanInside: React.FC<{ readonly tod?: Tod; readonly beat?: "laugh" | "money" | "directions" | "point" | "quiet" }> = ({ tod = "day", beat = "laugh" }) => {
  const { t, dur } = useT();
  const l = lightOf(tod);
  const night = tod === "night";
  const inside: Light = night ? { key: "#8aa0d0", ambient: "#0a0c14", amb: 0.32, desat: 0.3 } : { ...l, amb: 0.35 };
  const cam = { x: keys(t, [[0, -100], [dur, 100]], EASE.drift), y: -260, zoom: keys(t, [[0, 1.5], [dur, 1.62]], EASE.drift) };
  const run = t * 2200;
  const bob = noise(t * 4, 5) * 3;
  const seats = [
    { x: -900, look: FRIENDS[3] },
    { x: -560, look: FRIENDS[4] },
    { x: -220, look: GRANDSON },
    { x: 200, look: FRIENDS[1] },
    { x: 540, look: FRIENDS[5] },
  ];
  const poseOf = (i: number) => {
    const base = pose({ lean: 4, nearUpper: 20, nearFore: 50 }, SIT);
    if (beat === "laugh") {
      return idle(pose({ ...base, smile: 1, mouth: 0.3 + Math.abs(Math.sin(t * 5 + i)) * 0.4, lean: -4 + Math.sin(t * 4 + i) * 6 }), t, i, 0.8);
    }
    if (beat === "money" && i === 2) {
      return pose({ ...base, nearUpper: 70, nearFore: 60, farUpper: 60, farFore: 70, neck: 14, smile: 0.6 });
    }
    if (beat === "directions" && i === 2) {
      return talk(gesture(pose({ ...base, brow: 0.6 }), t, 2, 1, "near"), t, 2, 1);
    }
    if (beat === "point" && i === 2) {
      return talk(pose({ ...base, nearUpper: 95, nearFore: 5, lean: 10, brow: 0.9 }), t, 2, 1);
    }
    return idle(pose({ ...base, brow: night ? 0.7 : 0, turn: night ? -0.3 : 0.2 }), t, i + 4, 0.5);
  };
  return (
    <Frame grade={night ? NIGHT : { vignette: 0.95, temp: tod === "dusk" ? 0.55 : 0.3 }}>
      <Stage cam={{ ...cam, y: cam.y + bob }} t={t} bg={night ? "#02030a" : "#8aa0b8"}>
        <Sky mode={tod === "day" ? "day" : tod} t={t} clouds={0.6} />
        <Plane d={40}>
          <g transform={`translate(${-run * 0.05} 0)`}>
            <Range x0={-20000} x1={60000} light={l} kind="hills" h={1400} tone={night ? "#0a0e14" : "#8a8a5a"} seed={17} />
          </g>
        </Plane>
        <Plane d={6}>
          <g transform={`translate(${-(run * 0.5) % 2600} 0)`}>
            {night ? <ClawTrees x0={-3000} x1={9000} light={l} h={1600} seed={5} t={t} reach={0.6} tone="#06080a" /> : <Corn x0={-3000} x1={9000} light={l} t={t} h={300} seed={6} />}
          </g>
        </Plane>
        <Plane d={0}>
          {/* the van's far wall with its windows, and its floor */}
          <path d="M-2600 -1400 L2600 -1400 L2600 400 L-2600 400 Z M-1200 -560 L-560 -560 L-560 -330 L-1200 -330 Z M-420 -560 L220 -560 L220 -330 L-420 -330 Z M360 -560 L1000 -560 L1000 -330 L360 -330 Z" fill={lit("#6a5a48", inside)} fillRule="evenodd" />
          <rect x={-2600} y={-700} width={5200} height={140} fill={lit("#5a4a3a", inside)} />
          <rect x={-1400} y={-140} width={2600} height={60} rx={20} fill={lit("#8a5a3a", inside)} />
          <rect x={-1400} y={-80} width={2600} height={500} fill={lit("#3a2e26", inside)} />
          {seats.map((s, i) => (
            <Person key={i} x={s.x} y={-50} look={s.look} facing={i < 3 ? 1 : -1} light={inside} pose={poseOf(i)} />
          ))}
          {beat === "money" ? (
            <g transform="translate(-150 -260)">
              {[0, 1, 2, 3].map((k) => (
                <rect key={k} x={k * 18} y={-k * 4} width={70} height={34} fill={lit("#8ab07a", inside)} stroke={lit("#4a6a3a", inside)} strokeWidth={2} transform={`rotate(${k * 9 - 12})`} />
              ))}
            </g>
          ) : null}
          {beat === "directions" ? <rect x={-100} y={-300} width={110} height={80} fill={lit("#e8e0c8", inside)} transform="rotate(-10 -45 -260)" /> : null}
        </Plane>
      </Stage>
      {night ? <LightMap cam={cam} ambient="#7a84a0" lamps={[{ x: 1300, y: -300, r: 1800, color: "#a8b4d8", k: 0.9 }]} /> : null}
    </Frame>
  );
};

/** The motel at night: the van pulls in, or the grandson has an idea in the parking lot. */
export const MotelLot: React.FC<{ readonly beat: "arrive" | "idea" | "leave" }> = ({ beat }) => {
  const { t, dur } = useT();
  const l: Light = { ...L.night, amb: 0.38 };
  const cam = beat === "idea" ? { x: keys(t, [[0, -950], [dur, -750]], EASE.drift), y: -360, zoom: keys(t, [[0, 1.3], [dur, 1.4]], EASE.drift) } : { x: keys(t, [[0, -300], [dur, 200]], EASE.drift), y: -520, zoom: keys(t, [[0, 0.55], [dur, 0.6]], EASE.drift) };
  const vx = beat === "arrive" ? keys(t, [[0, -4500], [3.5, 300]], EASE.out) : beat === "leave" ? keys(t, [[1.5, 300], [dur, 5000]], EASE.in) : 300;
  return (
    <Frame grade={NIGHT}>
      <Stage cam={cam} t={t} bg="#03050c">
        <BeamDefs />
        <Sky mode={beat === "leave" ? "dusk" : "night"} t={t} />
        <Plane d={8}>
          <Motel x={-600} light={l} t={t} />
        </Plane>
        <GroundStrip near={-20} far={8} color="#1a1c22" light={l} />
        <Plane d={0}>
          {beams(vx, 1, beat === "idea" ? 0 : 1, 2400)}
          <Van x={vx} light={l} t={t} rolling={beat === "idea" ? 0 : 1} heads={beat === "idea" ? 0 : 1} />
          {beat === "idea"
            ? [GRANDSON, YOUNG_MAYS, FRIENDS[3], FRIENDS[1]].map((f, i) => (
                <Person
                  key={i}
                  x={-1300 + i * 260}
                  look={f}
                  facing={i ? -1 : 1}
                  light={l}
                  pose={i === 0 ? talk(gesture(pose({ smile: 0.8, brow: 0.6 }), t, 1, 1.2, "near"), t, 1, 1) : idle(pose({ turn: 0.3, brow: 0.3 }, STAND), t, i + 20, 0.6)}
                />
              ))
            : null}
        </Plane>
      </Stage>
      <LightMap cam={cam} ambient="#2a2a3a" lamps={[{ x: -600, y: -500, d: 8, r: 3200, color: "#ffd8a0", k: 0.8 }, { x: 2600, y: -1500, d: 8, r: 1800, color: "#ff6a8a", k: 0.6 }]} />
    </Frame>
  );
};

/** The grandson at the payphone; nobody picks up. */
export const PhoneCall: React.FC<{ readonly hangUp?: boolean }> = ({ hangUp = false }) => {
  const { t, dur } = useT();
  const l: Light = { ...L.night, amb: 0.35 };
  const cam = { x: -60, y: -330, zoom: keys(t, [[0, 2.0], [dur, 2.3]], EASE.drift) };
  const down = hangUp ? ramp(t, 1.4, 2.0) : 0;
  return (
    <Frame grade={NIGHT}>
      <Stage cam={cam} t={t} bg="#03050c">
        <Plane d={6}>
          <Motel x={0} light={l} t={t} />
        </Plane>
        <GroundStrip near={-10} far={6} color="#1a1c22" light={l} />
        <Plane d={0}>
          <Payphone x={60} light={l} />
          <Person x={-120} look={GRANDSON} facing={1} light={{ ...l, amb: 0.25 }} pose={idle(pose({ nearUpper: lerp(40, 10, down), nearFore: lerp(150, 20, down), neck: 6, brow: 0.6, mouth: hangUp ? 0 : 0.2, turn: hangUp ? lerp(0, -0.6, down) : 0 }), t, 2, 0.5)} />
        </Plane>
      </Stage>
      <LightMap cam={cam} ambient="#2a2e40" lamps={[{ x: 60, y: -400, r: 700, color: "#e8f0ff", k: 1 }]} />
    </Frame>
  );
};

/** What the grandson promised: the warm kitchen, the grandparents, a big supper. Imagined. */
export const Supper: React.FC = () => {
  const { t, dur } = useT();
  const l: Light = { key: "#ffd8a0", ambient: "#3a2010", amb: 0.15 };
  const cam = { x: keys(t, [[0, -50], [dur, 250]], EASE.drift), y: -250, zoom: keys(t, [[0, 1.65], [dur, 1.8]], EASE.drift) };
  const GRANNY: Look = { ...adult(5), fem: true, hair: "bob", hairColor: "#d8d8d8", top: "#8a4a5a", skirt: "#5a3a4a", glasses: true, age: 70 };
  const GRANDPA: Look = { ...adult(2), hair: "receding", hairColor: "#d0d0d0", mustache: true, top: "#5a6a8a", age: 72 };
  return (
    <Frame grade={TALE}>
      <Stage cam={cam} t={t} bg="#2a1a10">
        <Plane d={3}>
          <Walls x0={-4000} x1={4000} h={700} wall="#d8b88a" floor="#6a4a30" light={l} />
          <rect x={-1500} y={-560} width={500} height={360} fill="#1a2440" />
          <rect x={-1260} y={-560} width={16} height={360} fill={lit("#8a6a4a", l)} />
          {Array.from({ length: 8 }, (_, i) => (
            <rect key={i} x={600 + i * 110} y={-520} width={70} height={90} rx={8} fill={lit(["#c86a3a", "#8a8a3a", "#3a6a8a"][i % 3], l)} />
          ))}
        </Plane>
        <Plane d={1}>
          {[FRIENDS[3], FRIENDS[4], FRIENDS[1]].map((f, i) => (
            <Person key={i} x={-500 + i * 380} look={f} facing={1} light={l} pose={idle(pose({ smile: 1, lean: 8, nearUpper: 40, nearFore: 80 }, SIT), t, i + 30, 0.7)} />
          ))}
          <Person x={900} look={GRANDPA} facing={-1} light={l} pose={talk(idle(pose({ smile: 1, nearUpper: 40, nearFore: 80 }, SIT), t, 33, 0.6), t, 33, 0.7)} />
        </Plane>
        <Plane d={0.5}>
          <rect x={-900} y={-150} width={2100} height={18} fill={lit("#f0e8d8", l)} />
          <rect x={-860} y={-132} width={2020} height={60} fill={lit("#e0d4c0", l)} />
          <ellipse cx={150} cy={-180} rx={120} ry={46} fill={lit("#b86a2a", l)} />
          <ellipse cx={-400} cy={-165} rx={80} ry={22} fill={lit("#d8a040", l)} />
          <ellipse cx={650} cy={-165} rx={80} ry={22} fill={lit("#8a3a2a", l)} />
          {[-650, -200, 400, 900].map((x) => (
            <rect key={x} x={x} y={-195} width={26} height={45} fill="#ffffff" opacity={0.5} />
          ))}
        </Plane>
        <Plane d={-0.6}>
          <Person x={1300} look={GRANNY} facing={-1} light={l} pose={walk(CARRY, (t * 0.5) % 1, 0.3)} />
          <ellipse cx={1240} cy={-330} rx={110} ry={40} fill={lit("#c88a3a", l)} />
        </Plane>
      </Stage>
      <LightMap cam={cam} ambient="#7a5a40" lamps={[{ x: 150, y: -700, d: 0.5, r: 2200, color: "#ffe0a8", k: 1 }]} />
    </Frame>
  );
};

/**
 * Lost: fields seen from straight above, dirt roads between them, and the
 * van's little path turning, turning, turning.
 */
export const FieldMaze: React.FC<{ readonly night?: boolean; readonly car?: string }> = ({ night = false, car }) => {
  const { t, dur } = useT();
  const N = 9;
  const cell = 340;
  // the route: a wandering walk on the road grid
  const route: [number, number][] = [[0, 4]];
  for (let i = 0; i < 14; i++) {
    const [x, y] = route[route.length - 1];
    const r = hash(i * 7.3 + (night ? 50 : 0));
    const next: [number, number] = r < 0.45 ? [x + 1, y] : r < 0.7 ? [x, y - 1] : [x, y + 1];
    route.push([Math.min(N, next[0]), Math.max(0, Math.min(N, next[1]))]);
  }
  const u = ramp(t, 0.2, dur - 0.2, EASE.linear) * (route.length - 1);
  const k = Math.floor(u);
  const f = u - k;
  const a = route[Math.min(k, route.length - 1)];
  const b = route[Math.min(k + 1, route.length - 1)];
  const vx = lerp(a[0], b[0], f) * cell;
  const vy = lerp(a[1], b[1], f) * cell;
  const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  const z = 1.25 + ramp(t, 0, dur) * 0.15;
  const fieldC = (i: number, j: number) => ["#8a9a3a", "#b8a85a", "#6a7a2a", "#a89a4a", "#7a8a3a"][Math.floor(hash(i * 13 + j * 7) * 5)];
  const dark = night ? 0.82 : 0;
  return (
    <Frame grade={night ? NIGHT : { vignette: 1, temp: 0.5 }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, background: "#1a1a10" }}>
        <defs>
          <radialGradient id="maze-beam" cx="0" cy="0.5" r="1">
            <stop offset="0" stopColor="#fff6d0" stopOpacity={0.8} />
            <stop offset="1" stopColor="#fff6d0" stopOpacity={0} />
          </radialGradient>
        </defs>
        <g transform={`translate(960 540) scale(${z}) rotate(${-8 + noise(t * 0.2, 2) * 4}) translate(${-vx} ${-vy})`}>
          {Array.from({ length: N + 4 }, (_, i) =>
            Array.from({ length: N + 4 }, (_, j) => {
              const x = (i - 2) * cell;
              const y = (j - 2) * cell;
              const c = mix(fieldC(i, j), "#04060a", dark);
              return (
                <g key={`${i}-${j}`}>
                  <rect x={x + 14} y={y + 14} width={cell - 28} height={cell - 28} fill={c} />
                  {Array.from({ length: 9 }, (_, r) =>
                    hash(i + j * 3) > 0.5 ? (
                      <rect key={r} x={x + 20 + r * 34} y={y + 16} width={8} height={cell - 32} fill={darken(c, 0.25)} />
                    ) : (
                      <rect key={r} x={x + 16} y={y + 20 + r * 34} width={cell - 32} height={8} fill={darken(c, 0.25)} />
                    ),
                  )}
                </g>
              );
            }),
          )}
          {/* the path so far */}
          <path d={route.slice(0, k + 1).map(([x, y], i) => `${i ? "L" : "M"}${x * cell} ${y * cell}`).join(" ") + ` L${vx} ${vy}`} stroke={night ? "#ffd890" : "#c8402a"} strokeWidth={6} fill="none" opacity={0.7} strokeDasharray="14 10" />
          <g transform={`translate(${vx} ${vy}) rotate(${ang})`}>
            {night ? <path d="M20 0 L260 -110 L260 110 Z" fill="url(#maze-beam)" /> : null}
            <rect x={-30} y={-15} width={60} height={30} rx={6} fill={car ?? "#e8dcc0"} />
            <rect x={-30} y={-15} width={60} height={9} fill={car ? darken(car, 0.3) : "#3a8a8a"} />
          </g>
        </g>
      </svg>
    </Frame>
  );
};

/** Lost on a dirt road at dusk: everyone out of the van, looking at corn in every direction. */
export const LostStop: React.FC = () => {
  const { t, dur } = useT();
  const l = L.dusk;
  const cam = { x: keys(t, [[0, -200], [dur, 100]], EASE.drift), y: -330, zoom: keys(t, [[0, 0.85], [dur, 0.95]], EASE.drift) };
  return (
    <Frame grade={{ vignette: 1, temp: 0.6 }}>
      <Stage cam={cam} t={t} bg="#4a3a4a">
        <Sky mode="dusk" t={t} clouds={0.8} />
        <GroundStrip near={-20} far={60} color="#5a5030" light={l} />
        <Plane d={6}>
          <Corn x0={-9000} x1={9000} light={l} t={t} h={440} seed={21} />
        </Plane>
        <Plane d={1}>
          <Van x={700} light={l} t={t} heads={0.5} />
        </Plane>
        <Plane d={0}>
          <Road x0={-8000} x1={8000} light={l} dirt w={300} />
          {[YOUNG_MAYS, GRANDSON, FRIENDS[3], FRIENDS[4]].map((f, i) => (
            <Person key={i} x={-900 + i * 330} look={f} facing={i % 2 ? -1 : 1} light={l} pose={idle(pose({ turn: [0.8, -0.6, 0.2, -0.9][i], neck: -4, nearUpper: i === 1 ? 20 : 8, nearFore: i === 1 ? 140 : 20, brow: 0.6 }), t, i + 70, 0.8)} />
          ))}
        </Plane>
        <Plane d={-3}>
          <Corn x0={-9000} x1={-1500} light={{ ...l, amb: 0.5 }} t={t} h={600} seed={22} tone="#3a4020" />
          <Corn x0={2200} x1={9000} light={{ ...l, amb: 0.5 }} t={t} h={600} seed={23} tone="#3a4020" />
        </Plane>
      </Stage>
    </Frame>
  );
};

/**
 * The forest road, from inside: the headlights carve a short tunnel out of
 * the dark, trees rush at the windscreen, branches reach over, and later
 * there are eyes out past the light.
 */
export const HeadlightRoad: React.FC<{ readonly reach?: number; readonly eyes?: number }> = ({ reach = 0.3, eyes = 0 }) => {
  const { t } = useT();
  const speed = 6;
  const F = 900;
  const trees: React.ReactNode[] = [];
  const S = 40;
  for (let i = S - 1; i >= 0; i--) {
    const side = i % 2 ? 1 : -1;
    const z = ((i * 1.7 - t * speed) % (S * 1.7) + S * 1.7) % (S * 1.7) + 1.2;
    const k = F / z;
    const x = 960 + side * (2.6 + hash(i) * 1.6) * k;
    const yb = 620 + 1.4 * k;
    const h = (6 + hash(i * 3) * 4) * k;
    const lightK = clamp(1.6 / (1 + z * z * 0.035)) ;
    const c = mix("#000000", "#4a4234", lightK);
    const w = 0.55 * k;
    const br = reach * (0.5 + hash(i * 5) * 0.5);
    trees.push(
      <g key={i}>
        <path d={`M${x - w / 2} ${yb} L${x - w * 0.3} ${yb - h} L${x + w * 0.3} ${yb - h} L${x + w / 2} ${yb} Z`} fill={c} />
        {[0.45, 0.6, 0.75].map((u, j) => (
          <path
            key={j}
            d={`M${x} ${yb - h * u} q${-side * 1.2 * k * (0.5 + br)} ${-0.6 * k} ${-side * 2.4 * k * (0.4 + br)} ${(0.2 + br * 1.2) * k + noise(t * 0.8 + i + j, j) * 8}`}
            stroke={c}
            strokeWidth={Math.max(1, 0.08 * k * (1 - j * 0.2))}
            fill="none"
            strokeLinecap="round"
          />
        ))}
      </g>,
    );
  }
  const eyeNodes = Array.from({ length: Math.round(eyes * 14) }, (_, i) => {
    const side = i % 2 ? 1 : -1;
    const ex = 960 + side * (180 + hash(i * 9) * 760);
    const ey = 380 + hash(i * 4) * 260;
    const blink = noise(t * 0.7 + i, i) > 0.75 ? 0.1 : 1;
    const on = ramp(t, i * 0.25, i * 0.25 + 0.4) * blink;
    const r = 2 + hash(i * 2) * 3;
    return (
      <g key={i} opacity={on}>
        <circle cx={ex - r * 3} cy={ey} r={r} fill="#ff3020" />
        <circle cx={ex + r * 3} cy={ey} r={r} fill="#ff3020" />
        <circle cx={ex} cy={ey} r={r * 8} fill="#ff2010" opacity={0.15} />
      </g>
    );
  });
  const shakeY = noise(t * 8, 3) * 4;
  return (
    <Frame grade={{ ...NIGHT, vignette: 1.2 }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, background: "#010103" }}>
        <defs>
          <radialGradient id="hl-pool" cx="0.5" cy="0.9" r="0.7">
            <stop offset="0" stopColor="#e8e0c0" stopOpacity={0.55} />
            <stop offset="1" stopColor="#e8e0c0" stopOpacity={0} />
          </radialGradient>
        </defs>
        <g transform={`translate(0 ${shakeY})`}>
          <path d="M960 600 L1900 1080 L20 1080 Z" fill="#2a2418" />
          <path d="M960 600 L1300 1080 L620 1080 Z" fill="#3a3224" />
          <ellipse cx={960} cy={980} rx={900} ry={420} fill="url(#hl-pool)" />
          {eyeNodes}
          {trees}
        </g>
        {/* the dash and the windscreen pillars */}
        <path d="M0 1080 L0 860 Q960 800 1920 860 L1920 1080 Z" fill="#050506" />
        <path d="M0 0 L180 0 L40 860 L0 860 Z M1920 0 L1740 0 L1880 860 L1920 860 Z" fill="#040405" />
        <circle cx={520} cy={950} r={60} fill="none" stroke="#0e0e10" strokeWidth={18} />
        <rect x={680} y={890} width={120} height={14} fill="#3a2a10" opacity={0.6} />
      </svg>
    </Frame>
  );
};

/** The van seen from the side in the forest: claw trees lean in, eyes open behind it. */
export const ForestPass: React.FC<{ readonly reach?: number; readonly eyes?: number }> = ({ reach = 0.6, eyes = 0 }) => {
  const { t, dur } = useT();
  const l: Light = { ...L.night, amb: 0.5 };
  const vx = -1200 + t * 700;
  const cam = { x: vx + 200, y: -520, zoom: keys(t, [[0, 0.75], [dur, 0.82]], EASE.drift) };
  return (
    <Frame grade={NIGHT}>
      <Stage cam={cam} t={t} bg="#010204">
        <BeamDefs />
        <Sky mode="night" t={t} />
        <Plane d={10}>
          <ClawTrees x0={-6000} x1={16000} light={l} h={2400} seed={2} reach={reach} t={t} tone="#0e1418" />
          {Array.from({ length: Math.round(eyes * 16) }, (_, i) => (
            <Eyes key={i} x={-3000 + hash(i * 3) * 14000} y={-200 - hash(i * 5) * 900} k={ramp(t, i * 0.2, i * 0.2 + 0.5) * (noise(t + i, i) > 0.8 ? 0.1 : 1)} gap={28} r={6} />
          ))}
        </Plane>
        <GroundStrip near={-20} far={10} color="#08090a" light={l} />
        <Plane d={0}>
          <Road x0={-10000} x1={20000} light={l} dirt w={240} />
          {beams(vx, 1, 1, 2800)}
          <Van x={vx} light={l} t={t} rolling={0.6} heads={1} />
        </Plane>
        <Plane d={-2.5}>
          <ClawTrees x0={vx - 5000} x1={vx + 6000} light={{ ...l, amb: 0.9 }} h={2800} gap={900} seed={7} reach={reach * 1.3} t={t} tone="#020304" />
        </Plane>
      </Stage>
      <Haze t={t} density={0.25} color="#2a3446" y={760} />
    </Frame>
  );
};

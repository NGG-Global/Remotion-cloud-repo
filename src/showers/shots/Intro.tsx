import React from "react";
import { Plane, Stage } from "../../gacy/engine/camera";
import { darken, lit, mix, type Light } from "../../gacy/engine/color";
import { Haze } from "../../gacy/engine/look";
import { EASE, hash, keys, noise, ramp } from "../../gacy/engine/time";
import { Glow } from "../../gacy/kit/light";
import { Sky } from "../../gacy/kit/sky";
import { GroundStrip, StreetLamp } from "../../gacy/kit/street";
import { Car } from "../../gacy/kit/vehicles";
import { Person, type Look } from "../../gacy/rig/Person";
import { gesture, idle, pose, SIT, STAND, talk } from "../../gacy/rig/pose";
import { JACK_KID, JACK_NOW, adult, kid } from "../cast";
import { candle } from "../fx";
import { Asylum, Campfire, Eyes, Pines, Poles, Range, Road, TallHouse } from "../kit/land";
import { LightMap } from "../kit/lightmap";
import { Bottle, CafTable, Glass, KidBed, LaptopDesk, SideChair, Walls } from "../kit/rooms";
import { L } from "../palette";
import { FLOOR_SIT, Frame, NIGHT, TALE, floorY, useT } from "./common";

/**
 * 0:00 – 2:56. The legends, the people who pass them on, and the narrator
 * who used to invent them.
 */

const NIGHT_L: Light = { ...L.moon, amb: 0.38 };

/** A row of small houses, gables and a few lit windows. */
const HouseRow: React.FC<{ readonly x0: number; readonly n: number; readonly light: Light; readonly t: number; readonly seed?: number; readonly gap?: number }> = ({
  x0,
  n,
  light,
  t,
  seed = 0,
  gap = 1300,
}) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const x = x0 + i * gap + hash(i + seed) * 300;
      const w = 800 + hash(i * 2.3 + seed) * 300;
      const h = 520 + hash(i * 4.1 + seed) * 160;
      const wall = lit(["#5a5a64", "#6a5a50", "#4a5260", "#605a5a"][i % 4], light);
      const on = hash(i * 7.7 + seed) > 0.55 ? candle(t, i + seed) : 0;
      return (
        <g key={i}>
          <rect x={x} y={-h} width={w} height={h} fill={wall} />
          <path d={`M${x - 60} ${-h} L${x + w / 2} ${-h - w * 0.42} L${x + w + 60} ${-h} Z`} fill={lit("#2a2a30", light)} />
          {[0.2, 0.62].map((u, k) => (
            <rect key={k} x={x + w * u} y={-h * 0.7} width={w * 0.18} height={h * 0.32} fill={on && k === 0 ? mix(darken(wall, 0.5), "#f0c070", on) : lit("#1a1c22", light)} />
          ))}
          {on ? <Glow x={x + w * 0.29} y={-h * 0.55} r={300} color="#ffc070" opacity={0.25} /> : null}
        </g>
      );
    })}
  </g>
);

/** The town at night from the hill: the asylum, the woods and the road all in one frame. */
export const TownNight: React.FC<{ readonly from?: number; readonly to?: number; readonly zoom?: readonly [number, number]; readonly y?: number }> = ({
  from = -600,
  to = 400,
  zoom = [0.42, 0.48],
  y = -700,
}) => {
  const { t, dur } = useT();
  const cam = { x: keys(t, [[0, from], [dur, to]], EASE.drift), y, zoom: keys(t, [[0, zoom[0]], [dur, zoom[1]]], EASE.drift) };
  const l = NIGHT_L;
  return (
    <Frame grade={NIGHT}>
      <Stage cam={cam} t={t} bg="#03050a">
        <Sky mode="night" t={t} moon={{ x: 1450, y: 200 }} clouds={0.5} />
        <Plane d={90}>
          <Range x0={-30000} x1={30000} light={l} kind="hills" h={4200} tone="#26304a" seed={3} />
        </Plane>
        <Plane d={55}>
          <Asylum x={-5200} light={l} t={t} lit={0.5} />
          <Pines x0={5600} x1={26000} light={l} h={2200} seed={4} tone="#1c2a2c" t={t} />
          <TallHouse x={3600} light={l} t={t} litFloor={10} />
        </Plane>
        <GroundStrip near={-30} far={90} color="#0e1218" farColor="#141a24" light={l} />
        <Plane d={22}>
          <HouseRow x0={-14000} n={22} light={l} t={t} seed={2} />
          <Road x0={-20000} x1={20000} light={l} />
        </Plane>
        <Plane d={10}>
          <HouseRow x0={-9000} n={14} light={l} t={t} seed={9} gap={1500} />
          <StreetLamp x={-2000} light={l} t={t} on={0.9} />
          <StreetLamp x={2600} light={l} t={t} on={0.9} />
        </Plane>
        <Plane d={-4}>
          <path d="M-9000 200 Q-3000 -420 1200 -260 Q5000 -120 9000 -520 L9000 2000 L-9000 2000 Z" fill="#05070a" />
          <Pines x0={4200} x1={9000} light={{ ...l, amb: 0.95 }} h={1400} seed={8} tone="#05070a" />
        </Plane>
      </Stage>
      <Haze t={t} density={0.2} color="#3a4a6a" y={720} />
    </Frame>
  );
};

/** The asylum on its rise; one window lights on the beat. */
export const AsylumShot: React.FC<{ readonly empty?: boolean }> = ({ empty = false }) => {
  const { t, dur } = useT();
  const cam = { x: keys(t, [[0, -200], [dur, 100]], EASE.drift), y: -900, zoom: keys(t, [[0, 0.3], [dur, 0.36]], EASE.drift) };
  const l = NIGHT_L;
  return (
    <Frame grade={NIGHT}>
      <Stage cam={cam} t={t} bg="#03050a">
        <Sky mode="night" t={t} moon={{ x: 1300, y: 180 }} clouds={0.7} />
        <Plane d={40}>
          <Range x0={-20000} x1={20000} light={l} kind="hills" h={1800} tone="#161c28" seed={5} />
        </Plane>
        <GroundStrip near={-30} far={40} color="#0c1016" farColor="#121822" light={l} />
        <Plane d={14}>
          <path d="M-9000 0 Q0 -700 9000 0 Z" fill={lit("#1a2028", l)} />
          <g transform="translate(0 -560)">
            <Asylum x={0} light={l} t={t} lit={empty ? 0 : ramp(t, 1.2, 2.4)} />
          </g>
        </Plane>
        <Plane d={-3}>
          <path d="M-6000 0 L6000 0 L6000 900 L-6000 900 Z" fill="#06080c" />
          {[-2400, -1500, 2100].map((x, i) => (
            <path key={x} d={`M${x} 0 L${x + 30} -2200 M${x + 10} -1300 l-400 -300 M${x + 20} -1700 l300 -260 M${x} -900 l320 -160`} stroke="#04060a" strokeWidth={40 - i * 8} fill="none" strokeLinecap="round" />
          ))}
        </Plane>
      </Stage>
      <Haze t={t} density={0.45} color="#3a4a6a" y={760} />
    </Frame>
  );
};

/** Pines at night, then a pair of eyes in them. */
export const WoodsEyes: React.FC<{ readonly eyesAt?: number | null; readonly color?: string; readonly push?: number }> = ({ eyesAt = 1.2, color = "#ff2a18", push = 0.18 }) => {
  const { t, dur } = useT();
  const cam = { x: 0, y: -420, zoom: keys(t, [[0, 0.62], [dur, 0.62 + push]], EASE.drift) };
  const l = { ...NIGHT_L, amb: 0.5 };
  const blink = eyesAt === null ? 0 : ramp(t, eyesAt, eyesAt + 0.5) * (noise(t * 0.9, 3) > 0.85 ? 0.1 : 1);
  return (
    <Frame grade={NIGHT}>
      <Stage cam={cam} t={t} bg="#020306">
        <Sky mode="night" t={t} />
        <Plane d={20}>
          <Pines x0={-9000} x1={9000} light={l} h={2600} seed={1} tone="#22302e" gap={240} t={t} />
        </Plane>
        <GroundStrip near={-20} far={20} color="#06080a" light={l} />
        <Plane d={7}>
          <Pines x0={-7000} x1={7000} light={l} h={2400} seed={2} tone="#162220" gap={420} t={t} />
          <Eyes x={180} y={-560} k={blink} color={color} gap={34} r={8} />
        </Plane>
        <Plane d={1}>
          <Pines x0={-5000} x1={-900} light={l} h={2600} seed={3} tone="#0a100e" gap={600} t={t} />
          <Pines x0={1300} x1={5000} light={l} h={2600} seed={4} tone="#0a100e" gap={600} t={t} />
        </Plane>
      </Stage>
      <Haze t={t} density={0.3} color="#2a3446" y={700} />
    </Frame>
  );
};

const GHOST: Look = { fem: true, build: "slim", skin: "#dfe6ea", hair: "long", hairColor: "#c8d0d4", top: "#e4eaee", shirt: "#e4eaee", skirt: "#e4eaee", pants: "#e4eaee", shoes: "#c8d0d4", coat: 120 };

/** A lone road under one street lamp; something pale stands on the line. */
export const GhostRoad: React.FC<{ readonly ghost?: boolean }> = ({ ghost = true }) => {
  const { t, dur } = useT();
  const cam = { x: keys(t, [[0, 200], [dur, -100]], EASE.drift), y: -330, zoom: keys(t, [[0, 0.5], [dur, 0.58]], EASE.drift) };
  const l = { ...NIGHT_L, amb: 0.42 };
  const lampOn = 0.85 + (noise(t * 6, 2) > 0.7 ? -0.5 : 0);
  return (
    <Frame grade={NIGHT}>
      <Stage cam={cam} t={t} bg="#020306">
        <Sky mode="night" t={t} clouds={0.6} />
        <Plane d={30}>
          <Pines x0={-16000} x1={16000} light={l} h={2000} seed={6} tone="#1a2624" />
        </Plane>
        <GroundStrip near={-20} far={30} color="#0a0c10" light={l} />
        <Plane d={8}>
          <Road x0={-12000} x1={12000} light={l} w={260} />
          <StreetLamp x={-500} light={l} t={t} on={lampOn} />
          <Glow x={-300} y={-40} r={900} color="#e8d8a0" opacity={0.25 * lampOn} />
          {ghost ? (
            <g opacity={0.55 + noise(t * 0.8, 1) * 0.1}>
              <Glow x={300} y={-200} r={360} color="#c8e0ff" opacity={0.3} />
              <Person x={300} look={GHOST} view="front" pose={idle(pose({ nearUpper: 2, farUpper: 2, nearFore: 2, farFore: 2, neck: 8 }), t, 4, 0.2)} light={{ key: "#e8f0ff", ambient: "#8aa0c0", amb: 0.2 }} shadow={false} />
            </g>
          ) : null}
        </Plane>
        <Plane d={-2}>
          <rect x={-6000} y={60} width={12000} height={900} fill="#040508" />
        </Plane>
      </Stage>
      <Haze t={t} density={0.5} color="#2a3446" y={640} />
    </Frame>
  );
};

/**
 * The chain of people a legend passes through: each figure leans to the
 * next one's ear, and a little light travels down the line.
 */
export const WhisperChain: React.FC<{ readonly looks?: readonly Look[]; readonly speed?: number; readonly day?: boolean }> = ({ looks, speed = 1.1, day = false }) => {
  const { t, dur } = useT();
  const people = looks ?? [adult(1), adult(2), adult(3), adult(4), adult(5), adult(6)];
  const cam = { x: keys(t, [[0, -500], [dur, 700]], EASE.drift), y: -320, zoom: keys(t, [[0, 1.55], [dur, 1.7]], EASE.drift) };
  const base: Light = day ? L.hallDay : { key: "#ffcf8a", ambient: "#0a0808", amb: 0.62, desat: 0.2 };
  return (
    <Frame grade={day ? { vignette: 0.9 } : { vignette: 1.1, grain: 0.5 }}>
      <Stage cam={cam} t={t} bg={day ? "#2a2c30" : "#030303"}>
        {day ? (
          <Plane d={8}>
            <Walls x0={-12000} x1={12000} h={900} wall="#b8b4a6" floor="#6a6a64" light={base} />
          </Plane>
        ) : null}
        {people.map((look, i) => {
          const d = i * 2.6;
          const hit = ramp(t, i * speed, i * speed + 0.4) * (1 - ramp(t, i * speed + 2.2, i * speed + 3.2));
          const l: Light = day ? base : { ...base, amb: 0.62 - hit * 0.45 };
          const x = -700 + i * 520;
          const speaking = t > i * speed - 0.6 && t < i * speed + 1.4;
          const listening = t > (i - 1) * speed - 0.6 && t < (i - 1) * speed + 1.4;
          const p = pose({ lean: speaking ? 14 : listening ? 4 : 0, neck: speaking ? 10 : 0, turn: listening ? 0.2 : -0.1, nearUpper: speaking ? 50 : 6, nearFore: speaking ? 110 : 10 });
          return (
            <Plane key={i} d={d}>
              {!day && hit > 0 ? <Glow x={x + 60} y={-300} r={520} color="#ffb060" opacity={0.45 * hit} /> : null}
              <Person x={x} look={look} facing={-1} pose={idle(p, t, i + 3, 0.6)} light={l} shadow={false} />
            </Plane>
          );
        }).reverse()}
      </Stage>
    </Frame>
  );
};

/** The thirteen-storey house; the camera climbs it and does not reach the top in time. */
export const TallHouseShot: React.FC<{ readonly climb?: number }> = ({ climb = 1 }) => {
  const { t, dur } = useT();
  const cam = { x: 0, y: keys(t, [[0, -900], [dur, -900 - 2600 * climb]], EASE.inOut), zoom: 0.48 };
  const l = { ...NIGHT_L, amb: 0.5 };
  const floor = Math.min(12, Math.floor(ramp(t, 0, dur) * 13));
  return (
    <Frame grade={NIGHT}>
      <Stage cam={cam} t={t} bg="#03040a">
        <Sky mode="night" t={t} moon={{ x: 300, y: 260 }} clouds={0.8} />
        <GroundStrip near={-20} far={40} color="#0a0c10" light={l} />
        <Plane d={6}>
          <TallHouse x={0} light={l} t={t} litFloor={floor} />
          <Pines x0={-5000} x1={-1100} light={l} h={2200} seed={11} tone="#0a0e10" />
          <Pines x0={1200} x1={5000} light={l} h={2000} seed={12} tone="#0a0e10" />
        </Plane>
      </Stage>
      <Haze t={t} density={0.55} color="#3a3a5a" y={820} />
    </Frame>
  );
};

/** Kids in sleeping bags on a living-room floor; one has the flashlight under his chin. */
export const Sleepover: React.FC<{ readonly teller?: Look; readonly swear?: boolean; readonly acting?: boolean; readonly frame?: "wide" | "teller" }> = ({
  teller = kid(2),
  swear = false,
  acting = false,
  frame = "wide",
}) => {
  const { t, dur } = useT();
  const cam =
    frame === "wide"
      ? { x: keys(t, [[0, -60], [dur, 90]], EASE.drift), y: -190, zoom: keys(t, [[0, 1.75], [dur, 1.9]], EASE.drift) }
      : { x: -300, y: -200, zoom: keys(t, [[0, 3.3], [dur, 3.6]], EASE.drift) };
  const l: Light = { key: "#ffe0a8", ambient: "#0c0e16", amb: 0.32, desat: 0.15 };
  const shiver = acting ? noise(t * 18, 2) * 4 : 0;
  const tellerPose = swear
    ? pose({ nearUpper: 150, nearFore: 20, farUpper: 40, farFore: 100, neck: 6, brow: 1 }, FLOOR_SIT)
    : talk(pose({ nearUpper: 40, nearFore: 120, farUpper: 30, farFore: 60, lean: 10 + shiver, neck: 6, brow: acting ? 1 : 0.4, mouth: 0.4 }, FLOOR_SIT), t, 2, acting ? 1 : 0.7);
  const kids = [
    { x: 380, d: 0.6, look: kid(5), f: -1 as const },
    { x: 760, d: -0.2, look: kid(7), f: -1 as const },
    { x: 60, d: -0.9, look: kid(8), f: -1 as const },
  ];
  const bag = (x: number, c: string, f: 1 | -1) => <rect x={f > 0 ? x - 40 : x - 250} y={-90} width={290} height={100} rx={46} fill={lit(c, l)} />;
  const flash = candle(t, 6);
  return (
    <>
      <Frame grade={{ vignette: 1.1, grain: 0.45 }}>
        <Stage cam={cam} t={t} handheld={4} bg="#040406">
          <Plane d={3}>
            <Walls x0={-4000} x1={4000} h={620} wall="#6a6478" floor="#4a3a32" light={l} />
            <rect x={-2400} y={-500} width={460} height={320} fill={lit("#1a2030", l)} />
            <rect x={1300} y={-300} width={1200} height={260} rx={40} fill={lit("#5a3a3a", l)} />
          </Plane>
          {kids.map((k, i) => (
            <Plane key={i} d={k.d}>
              <Person x={k.x} y={floorY("child")} look={k.look} facing={k.f} light={l} pose={idle(pose({ lean: 16, neck: 6, nearUpper: 30, nearFore: 90, farUpper: 26, farFore: 96, brow: 1, mouth: 0.2 }, FLOOR_SIT), t, i + 20, 0.5)} shadow={false} />
              {bag(k.x, ["#3a5a8a", "#8a3a3a", "#3a7a5a"][i], k.f)}
            </Plane>
          ))}
          <Plane d={0}>
            <Person x={-330} y={floorY("child")} look={teller} light={l} pose={tellerPose} shadow={false} />
            {bag(-330, "#7a6a2a", 1)}
            <g transform={`translate(${-300} ${-150 + floorY("child")})`}>
              <rect x={-10} y={-30} width={22} height={70} rx={6} fill={lit("#3a3a3a", l)} transform="rotate(-20)" />
            </g>
          </Plane>
        </Stage>
        <LightMap
          cam={cam}
          ambient="#3a3644"
          lamps={[
            { x: -310, y: -180 + floorY("child"), r: 760 * flash, color: "#ffe2b0", k: 1 },
            { x: 300, y: -120, r: 1300, color: "#a08870", k: 0.8 },
          ]}
        />
      </Frame>
    </>
  );
};

/** A parent on the edge of a bed, telling it to a child; the hall light through the door. */
export const Bedside: React.FC = () => {
  const { t, dur } = useT();
  const cam = { x: keys(t, [[0, -100], [dur, 50]], EASE.drift), y: -330, zoom: keys(t, [[0, 1.4], [dur, 1.55]], EASE.drift) };
  const l: Light = { key: "#ffd8a0", ambient: "#0a0c16", amb: 0.32, desat: 0.15 };
  return (
    <Frame grade={{ vignette: 1.0 }}>
      <Stage cam={cam} t={t} bg="#040406">
        <Plane d={2}>
          <Walls x0={-3000} x1={3000} h={620} wall="#3a4a6a" floor="#3a2e26" light={l} />
          <rect x={-1500} y={-470} width={220} height={470} fill="#d8b070" opacity={0.75} />
          <rect x={-1290} y={-470} width={30} height={470} fill={lit("#4a3a2a", l)} />
          <rect x={900} y={-520} width={380} height={300} fill={lit("#0c1424", l)} />
          <circle cx={1180} cy={-450} r={18} fill="#e8eef8" />
        </Plane>
        <Plane d={0}>
          <KidBed x={200} light={l} t={t} />
          <Person x={-310} look={adult(3)} facing={1} light={l} pose={talk(idle(pose({ lean: 12, neck: 10, nearUpper: 40, nearFore: 80, farUpper: 20, farFore: 60 }, pose({ hipDrop: 150 }, STAND)), t, 31, 0.5), t, 31, 0.6)} />
          <rect x={-470} y={-210} width={340} height={60} fill={lit("#6a4a30", l)} />
        </Plane>
      </Stage>
      <LightMap cam={cam} ambient="#3a3a4c" lamps={[{ x: -1400, y: -200, d: 2, r: 1700, color: "#e0b880", k: 1 }, { x: 0, y: -300, r: 1300, color: "#c8a070", k: 0.9 }]} />
    </Frame>
  );
};

/** Kids around a fire in the woods; one tells, the circle listens. */
export const CampfireCircle: React.FC<{ readonly teller?: Look; readonly ring?: readonly Look[]; readonly frame?: "wide" | "close" }> = ({ teller = kid(4), ring, frame = "wide" }) => {
  const { t, dur } = useT();
  const people = ring ?? [kid(9), kid(10), kid(11), kid(12)];
  const cam =
    frame === "wide"
      ? { x: keys(t, [[0, -100], [dur, 200]], EASE.drift), y: -240, zoom: keys(t, [[0, 1.3], [dur, 1.45]], EASE.drift) }
      : { x: -520, y: -160, zoom: keys(t, [[0, 2.8], [dur, 3.1]], EASE.drift) };
  const fl = 1 + noise(t * 4, 3) * 0.08;
  const l: Light = { ...L.campfire, amb: 0.3 };
  return (
    <Frame grade={{ vignette: 1.1, grain: 0.5 }}>
      <Stage cam={cam} t={t} handheld={3} bg="#020203">
        <Sky mode="night" t={t} />
        <Plane d={14}>
          <Pines x0={-9000} x1={9000} light={{ ...l, amb: 0.9 }} h={2400} seed={21} tone="#0e1210" t={t} />
        </Plane>
        <GroundStrip near={-10} far={14} color="#1a1410" light={l} />
        <Plane d={1.4}>
          {people.slice(0, 2).map((p, i) => (
            <Person key={i} x={-100 + i * 700} y={floorY(p.build)} look={p} facing={i ? -1 : 1} light={l} pose={idle(pose({ lean: 10, nearUpper: 30, nearFore: 100, farUpper: 24, farFore: 104, brow: 0.8 }, FLOOR_SIT), t, i + 40, 0.5)} shadow={false} />
          ))}
        </Plane>
        <Plane d={0.6}>
          <Campfire x={200} t={t} light={l} s={0.9} />
        </Plane>
        <Plane d={0}>
          <Person x={-560} y={floorY(teller.build)} look={teller} facing={1} light={l} pose={talk(gesture(pose({ lean: 14, neck: 4, brow: 0.6, mouth: 0.4 }, FLOOR_SIT), t, 9, 0.9, "near"), t, 9, 0.8)} shadow={false} />
          {people.slice(2).map((p, i) => (
            <Person key={i} x={900 + i * 300} y={floorY(p.build)} look={p} facing={-1} light={l} pose={idle(pose({ lean: 12, nearUpper: 30, nearFore: 100, brow: 1 }, FLOOR_SIT), t, i + 50, 0.5)} shadow={false} />
          ))}
        </Plane>
      </Stage>
      <LightMap cam={cam} ambient="#3e2c2c" lamps={[{ x: 200, y: -150, d: 0.6, r: 2500 * fl, color: "#ffb070", k: 1 }]} />
    </Frame>
  );
};

/** The narrator, now: a dark room, the laptop, his face in its light. */
export const Laptop: React.FC<{ readonly frame?: "wide" | "medium" | "close"; readonly mood?: "plain" | "smirk" | "grave"; readonly drink?: boolean }> = ({ frame = "medium", mood = "plain", drink = false }) => {
  const { t, dur } = useT();
  const at = { wide: { x: 150, y: -260, z: 1.5 }, medium: { x: 140, y: -250, z: 2.7 }, close: { x: 70, y: -285, z: 4.8 } }[frame];
  const cam = { x: at.x, y: at.y, zoom: keys(t, [[0, at.z], [dur, at.z * 1.07]], EASE.drift) };
  const l: Light = { ...L.laptop, amb: 0.4 };
  const typing = noise(t * 0.5, 3) > 0.1 ? 1 : 0;
  const jp = idle(
    pose(
      {
        lean: 10,
        neck: mood === "grave" ? 10 : 4,
        nearUpper: 46,
        nearFore: 84 + typing * Math.sin(t * 22) * 4,
        farUpper: 42,
        farFore: 88 + typing * Math.cos(t * 19) * 4,
        smile: mood === "smirk" ? 0.6 : 0,
        brow: mood === "grave" ? 0.6 : 0,
      },
      pose({}, pose({ hipDrop: 84, nearThigh: 86, nearKnee: 88, farThigh: 82, farKnee: 84 })),
    ),
    t,
    7,
    0.5,
  );
  return (
    <Frame grade={{ vignette: 1.15, grain: 0.45, temp: -0.4 }}>
      <Stage cam={cam} t={t} handheld={2} bg="#020304">
        <Plane d={2.5}>
          <Walls x0={-3000} x1={3000} h={640} wall="#2a3038" floor="#1a1a1e" light={l} />
          <rect x={-1500} y={-560} width={600} height={400} fill="#0a1424" />
          <rect x={-1500} y={-370} width={600} height={10} fill={lit("#2a3038", l)} />
          <rect x={-1210} y={-560} width={10} height={400} fill={lit("#2a3038", l)} />
          {Array.from({ length: 6 }, (_, i) => (
            <rect key={i} x={-1480 + i * 95} y={-240 - hash(i) * 70} width={60} height={80 + hash(i) * 70} fill="#141e30" />
          ))}
        </Plane>
        <Plane d={0}>
          <SideChair x={-10} light={l} facing={1} tone="#1a1a1e" />
          <Person x={0} look={JACK_NOW} facing={1} light={l} pose={jp} shadow={false} />
          <LaptopDesk x={360} light={l} t={t} />
          {drink ? (
            <g>
              <Bottle x={660} y={-150} light={l} tone="#4a2a12" />
              <Glass x={150} y={-150} light={l} fill={0.35} />
            </g>
          ) : null}
        </Plane>
      </Stage>
      <LightMap cam={cam} ambient="#38415a" lamps={[{ x: 330, y: -260, r: 1100, color: "#b8d0ff", k: 1 }, { x: -1200, y: -360, d: 2.5, r: 800, color: "#5a6a8a", k: 0.7 }]} />
    </Frame>
  );
};

/** A kid's bed at night: a blanket tent, lit from inside by a flashlight. */
export const BlanketTent: React.FC<{ readonly off?: number | null }> = ({ off = null }) => {
  const { t, dur } = useT();
  const cam = { x: 120, y: -320, zoom: keys(t, [[0, 1.6], [dur, 1.9]], EASE.drift) };
  const l: Light = { key: "#8aa0c8", ambient: "#030408", amb: 0.75, desat: 0.3 };
  const on = off === null ? 1 : 1 - ramp(t, off, off + 0.15);
  const fl = candle(t, 8) * on;
  return (
    <Frame grade={{ vignette: 1.2, grain: 0.5 }}>
      <Stage cam={cam} t={t} bg="#020204">
        <Plane d={2}>
          <Walls x0={-3000} x1={3000} h={620} wall="#2a3044" floor="#1e1a18" light={l} />
          <rect x={-1200} y={-540} width={380} height={300} fill="#0c1428" />
          <circle cx={-900} cy={-480} r={20} fill="#d8e0f0" opacity={0.8} />
        </Plane>
        <Plane d={0}>
          <rect x={-300} y={-220} width={900} height={70} fill={lit("#4a3424", l)} />
          <rect x={-320} y={-430} width={30} height={430} fill={lit("#3a2a1e", l)} />
          <rect x={580} y={-320} width={30} height={320} fill={lit("#3a2a1e", l)} />
          <path d={`M-280 -200 Q-260 -560 150 -580 Q560 -560 580 -200 Z`} fill={mix(lit("#3a4a7a", l), "#ffb860", 0.75 * fl)} />
          <path d={`M-280 -200 Q-260 -560 150 -580 Q560 -560 580 -200 Z`} fill="none" stroke={mix("#000", "#ffd090", 0.5 * fl)} strokeWidth={6} />
          {/* the shadow of the kid inside, hunched over a book */}
          <g opacity={0.55 * fl} fill="#5a2a10">
            <circle cx={120} cy={-420} r={64} />
            <path d="M40 -370 Q120 -330 220 -360 L260 -200 L0 -200 Z" />
            <rect x={200} y={-330} width={140} height={90} rx={8} transform="rotate(-14 270 -285)" />
          </g>
          {Array.from({ length: 6 }, (_, i) => (
            <path key={i} d={`M${-200 + i * 130} -230 q${10 + i * 3} -160 ${40 + i * 10} -320`} stroke={mix("#000", "#c8783a", 0.5 * fl)} strokeWidth={6} fill="none" opacity={0.5} />
          ))}
        </Plane>
      </Stage>
      <Haze t={t} density={0.15} color="#ffb860" y={560} />
    </Frame>
  );
};

// ------------------------------------------------------------- the tales he made up

/** A pizzeria after closing, seen from the street: chairs up, and someone behind the counter who should not be. */
export const Pizzeria: React.FC = () => {
  const { t, dur } = useT();
  const cam = { x: keys(t, [[0, -300], [dur, 100]], EASE.drift), y: -560, zoom: keys(t, [[0, 0.62], [dur, 0.74]], EASE.drift) };
  const l: Light = { key: "#c8d0ff", ambient: "#120a14", amb: 0.4 };
  const inside: Light = { key: "#ffe2a8", ambient: "#1a0e10", amb: 0.25 };
  const sign = 0.75 + (noise(t * 5, 3) > 0.55 ? 0.25 : 0);
  return (
    <Frame grade={TALE}>
      <Stage cam={cam} t={t} bg="#0a0608">
        <Sky mode="night" t={t} />
        <Plane d={0.5}>
          <rect x={-4000} y={-2600} width={8000} height={2600} fill={lit("#4a2a26", l)} />
          {Array.from({ length: 16 }, (_, i) => (
            <rect key={i} x={-4000} y={-2600 + i * 160} width={8000} height={6} fill={lit("#3a201c", l)} />
          ))}
          {[-2800, 2000].map((x) => (
            <rect key={x} x={x} y={-2300} width={700} height={500} fill={lit("#141018", l)} />
          ))}
          {/* the shop window: everything inside it is lit by the oven */}
          <rect x={-1500} y={-1250} width={3000} height={1050} fill={lit("#3a2618", inside)} />
          <rect x={-1500} y={-560} width={3000} height={30} fill={lit("#6a4a30", inside)} />
          <rect x={-1500} y={-530} width={3000} height={330} fill={lit("#4a3020", inside)} />
          <path d={`M-200 -560 L-200 -760 Q0 -900 200 -760 L200 -560 Z`} fill={mix(lit("#3a2a20", inside), "#ff7a30", 0.55 + noise(t * 3, 1) * 0.1)} />
          {[-1100, -700, 900].map((x) => (
            <g key={x} fill={lit("#2a1a14", inside)}>
              <rect x={x - 130} y={-330} width={260} height={14} />
              <path d={`M${x - 110} -330 l0 -140 l60 0 l0 140 Z M${x + 50} -330 l0 -140 l60 0 l0 140 Z`} />
            </g>
          ))}
          <g>
            <rect x={540} y={-930} width={130} height={380} rx={40} fill="#0c0808" />
            <circle cx={605} cy={-960} r={64} fill="#0c0808" />
            <Eyes x={605} y={-965} k={ramp(t, 1.0, 1.6)} color="#ffd040" gap={32} r={8} />
          </g>
          <rect x={-1500} y={-1250} width={3000} height={1050} fill="#c8d8ff" opacity={0.06} />
          <rect x={-1540} y={-1290} width={3080} height={40} fill={lit("#2a1a18", l)} />
          <rect x={-60} y={-1250} width={30} height={1050} fill={lit("#2a1a18", l)} />
          <rect x={-1540} y={-200} width={3080} height={200} fill={lit("#3a2420", l)} />
          {/* awning */}
          <path d="M-1700 -1290 L1700 -1290 L1900 -1560 L-1900 -1560 Z" fill={lit("#8a2a1e", l)} />
          {Array.from({ length: 13 }, (_, i) => (
            <path key={i} d={`M${-1700 + i * 280} -1290 L${-1700 + i * 280 + 140} -1290 L${-1900 + i * 292 + 146} -1560 L${-1900 + i * 292} -1560 Z`} fill={lit("#e8e0d0", l)} opacity={0.9} />
          ))}
          {/* a blank lightbox over the awning, its tubes failing */}
          <rect x={-900} y={-1900} width={1800} height={280} rx={30} fill={mix("#1a0a0a", "#ff5a3a", 0.5 * sign)} />
          <Glow x={0} y={-1760} r={1100} color="#ff4a3a" opacity={0.3 * sign} />
        </Plane>
        <Plane d={-2}>
          <rect x={-6000} y={0} width={12000} height={600} fill={lit("#1a1618", l)} />
        </Plane>
      </Stage>
    </Frame>
  );
};

/** The Pine Barrens: the cousin's flashlight up, something with wings crossing the moon. */
export const JerseyDevil: React.FC = () => {
  const { t, dur } = useT();
  const cam = { x: 0, y: -500, zoom: keys(t, [[0, 0.55], [dur, 0.62]], EASE.drift) };
  const l: Light = { ...L.moon, amb: 0.5 };
  const u = ramp(t, 0.4, dur - 0.2, EASE.linear);
  const wx = -1600 + u * 3600;
  const flap = Math.sin(t * 7) * 0.6;
  return (
    <Frame grade={TALE}>
      <Stage cam={cam} t={t} bg="#05060a">
        <Sky mode="night" t={t} moon={{ x: 1060, y: 190 }} />
        <Plane d={8}>
          <g transform={`translate(${wx} ${-1350 + Math.sin(t * 2) * 50}) scale(2.2)`} fill="#020203">
            <ellipse cx={0} cy={0} rx={150} ry={60} />
            <path d={`M-40 -10 L-420 ${-220 * (1 - flap)} L-300 ${-60 * (1 - flap)} L-200 ${-120 * (1 - flap)} L-120 20 Z`} />
            <path d={`M40 -10 L420 ${-220 * (1 - flap)} L300 ${-60 * (1 - flap)} L200 ${-120 * (1 - flap)} L120 20 Z`} />
            <path d="M130 -20 l90 -50 l30 30 l-60 40 Z" />
            <path d="M-140 10 q-160 40 -260 -20 l-10 20 q120 70 260 20 Z" />
          </g>
          <Pines x0={-8000} x1={8000} light={l} h={900} seed={31} tone="#141c18" gap={300} t={t} />
        </Plane>
        <GroundStrip near={-10} far={8} color="#0a0c0c" light={l} />
        <Plane d={0}>
          <Person x={-700} look={kid(14)} facing={1} view="back" light={l} pose={pose({ nearUpper: 130, nearFore: 10, neck: -30 })} />
        </Plane>
      </Stage>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, mixBlendMode: "screen" }}>
        <defs>
          <linearGradient id="jd-beam" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#fff2c0" stopOpacity={0.7} />
            <stop offset="1" stopColor="#fff2c0" stopOpacity={0} />
          </linearGradient>
        </defs>
        <path d={`M560 640 L${1300 + Math.sin(t) * 80} 40 L${1600 + Math.sin(t) * 80} 160 Z`} fill="url(#jd-beam)" />
      </svg>
    </Frame>
  );
};

/** Colorado: grandfather with a lantern, and a tall shape among the trees that is not a tree. */
export const WildMan: React.FC = () => {
  const { t, dur } = useT();
  const cam = { x: keys(t, [[0, -300], [dur, 200]], EASE.drift), y: -500, zoom: keys(t, [[0, 0.7], [dur, 0.82]], EASE.drift) };
  const l: Light = { key: "#d8e0f0", ambient: "#0a0c14", amb: 0.5, desat: 0.3 };
  const GRANDPA: Look = { ...adult(2), hair: "receding", hairColor: "#c8c8c8", mustache: true, top: "#6a3a2a", age: 70 };
  const step = ramp(t, 1.4, 2.6);
  return (
    <Frame grade={TALE}>
      <Stage cam={cam} t={t} bg="#0a0c14">
        <Sky mode="night" t={t} moon={{ x: 400, y: 220 }} clouds={0.4} />
        <Plane d={60}>
          <Range x0={-30000} x1={30000} light={l} kind="rockies" h={5000} tone="#2a3448" seed={7} />
        </Plane>
        <GroundStrip near={-10} far={60} color="#c8d0dc" farColor="#a8b0c0" light={l} />
        <Plane d={9}>
          <Pines x0={-9000} x1={9000} light={l} h={2400} seed={41} tone="#142018" gap={380} t={t} />
          <g transform={`translate(${900 + step * 120} 0)`} fill="#0c0c0c">
            <path d="M-110 0 L-120 -380 Q-160 -700 -60 -800 Q0 -860 60 -800 Q160 -700 120 -380 L110 0 L40 0 L20 -300 L-20 -300 L-40 0 Z" />
            <path d="M-120 -700 Q-220 -500 -180 -300 M120 -700 Q220 -500 180 -300" stroke="#0c0c0c" strokeWidth={50} fill="none" />
            <Eyes x={0} y={-790} k={ramp(t, 1.0, 1.4)} color="#e8d080" gap={24} r={5} />
          </g>
        </Plane>
        <Plane d={0}>
          <Person x={-600} look={GRANDPA} facing={1} light={l} pose={pose({ nearUpper: 50, nearFore: 50, lean: -6, brow: 1, mouth: 0.6 })} />
          <circle cx={-470} cy={-250} r={26} fill="#ffcf70" />
          <Glow x={-470} y={-250} r={700} color="#ffb860" opacity={0.5} />
        </Plane>
      </Stage>
    </Frame>
  );
};

/** The cafeteria: the kid with the story at the end of the table, and the table leaning in. */
export const Cafeteria: React.FC<{ readonly frame?: "wide" | "close"; readonly smirk?: boolean; readonly group?: number }> = ({ frame = "wide", smirk = false, group = 0 }) => {
  const { t, dur } = useT();
  const cam =
    frame === "wide"
      ? { x: keys(t, [[0, -330], [dur, -180]], EASE.drift), y: -230, zoom: keys(t, [[0, 1.5], [dur, 1.62]], EASE.drift) }
      : { x: -640, y: -250, zoom: keys(t, [[0, 3.7], [dur, 4.0]], EASE.drift) };
  const l = L.schoolDay;
  const g = group * 5;
  const back = [kid(20 + g), kid(21 + g), kid(22 + g), kid(23 + g)];
  const lean = (i: number) => idle(pose({ lean: 10, neck: 4, turn: 0.35, nearUpper: 30, nearFore: 80, farUpper: 26, farFore: 86, brow: 0.9, mouth: 0.25, gaze: -0.4 }, SIT), t, i + 60 + g, 0.5);
  const jack = smirk
    ? idle(pose({ smile: 0.85, neck: -3, turn: -0.35, gaze: -0.5, nearUpper: 30, nearFore: 70 }, SIT), t, 3, 0.4)
    : talk(gesture(pose({ lean: 10, brow: 0.8, mouth: 0.3 }, SIT), t, 3 + g, 1, "near"), t, 3 + g, 0.9);
  return (
    <Frame grade={{ vignette: 0.85 }}>
      <Stage cam={cam} t={t} handheld={3} bg="#2a2a2a">
        <Plane d={5}>
          <Walls x0={-6000} x1={6000} h={760} wall="#c8bca0" floor="#8a8478" light={l} />
          {Array.from({ length: 6 }, (_, i) => (
            <g key={i}>
              <rect x={-5400 + i * 1900} y={-700} width={1000} height={420} fill="#b8d0e0" />
              <rect x={-5400 + i * 1900 + 495} y={-700} width={10} height={420} fill={lit("#8a8a80", l)} />
            </g>
          ))}
          <rect x={-6000} y={-250} width={12000} height={220} fill={lit("#5a7a8a", l)} />
        </Plane>
        <Plane d={1.6}>
          <CafTable x={600} light={l} w={1600} />
          {[kid(40 + g), kid(41 + g)].map((p, i) => (
            <Person key={i} x={260 + i * 600} look={p} facing={i ? -1 : 1} light={l} pose={idle(pose({ lean: 12, nearUpper: 30, nearFore: 80 }, SIT), t, i + 90, 0.6)} />
          ))}
        </Plane>
        <Plane d={0.7}>
          {back.map((p, i) => (
            <Person key={i} x={-260 + i * 300} look={p} facing={-1} light={l} pose={lean(i)} />
          ))}
          <rect x={-420} y={-96} width={1200} height={20} fill={lit("#6a6a6a", l)} />
        </Plane>
        <Plane d={0.35}>
          <CafTable x={100} light={l} w={1300} />
          <Person x={-640} look={JACK_KID} facing={1} light={l} pose={jack} />
          <rect x={-720} y={-96} width={170} height={16} fill={lit("#6a6a6a", l)} />
        </Plane>
      </Stage>
    </Frame>
  );
};

/**
 * The legends spreading: a dark country seen from far above, towns as
 * lights, and threads of warmer light running out from one of them.
 */
export const Spread: React.FC = () => {
  const { t, dur } = useT();
  const towns = Array.from({ length: 46 }, (_, i) => ({ x: 120 + hash(i * 3.1) * 1680, y: 120 + hash(i * 5.7) * 840, r: 2 + hash(i) * 5 }));
  const src = towns[7];
  const order = [...towns].map((p, i) => ({ ...p, i, d: Math.hypot(p.x - src.x, p.y - src.y) })).sort((a, b) => a.d - b.d);
  const u = ramp(t, 0.3, dur - 0.5, EASE.inOut);
  const z = 1 + ramp(t, 0, dur) * 0.08;
  return (
    <Frame grade={{ vignette: 1.2, grain: 0.5 }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, background: "#04060a" }}>
        <g transform={`translate(960 540) scale(${z}) translate(-960 -540)`}>
          {Array.from({ length: 30 }, (_, i) => (
            <path key={i} d={`M${hash(i) * 1920} ${hash(i * 2) * 1080} q${(hash(i * 3) - 0.5) * 600} ${(hash(i * 4) - 0.5) * 300} ${(hash(i * 5) - 0.5) * 900} ${(hash(i * 6) - 0.5) * 500}`} stroke="#0e1420" strokeWidth={3} fill="none" />
          ))}
          {towns.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r={p.r} fill="#3a4a6a" />
          ))}
          {order.slice(1).map((p, k) => {
            const reach = Math.max(0, Math.min(1, u * order.length * 0.55 - k * 0.5));
            if (reach <= 0) {
              return null;
            }
            const from = order[Math.max(0, Math.floor(k * 0.6))];
            return (
              <g key={p.i}>
                <path d={`M${from.x} ${from.y} L${from.x + (p.x - from.x) * reach} ${from.y + (p.y - from.y) * reach}`} stroke="#ffb060" strokeWidth={1.6} opacity={0.5} />
                {reach >= 1 ? <circle cx={p.x} cy={p.y} r={p.r * 2.2} fill="#ffc070" opacity={0.85} /> : null}
                {reach >= 1 ? <circle cx={p.x} cy={p.y} r={p.r * 7} fill="#ff9a40" opacity={0.12} /> : null}
              </g>
            );
          })}
          <circle cx={src.x} cy={src.y} r={9} fill="#ffe0a0" />
          <circle cx={src.x} cy={src.y} r={40} fill="#ffb060" opacity={0.2} />
        </g>
      </svg>
    </Frame>
  );
};

/** On the road again: the family car loaded to the roof. */
export const MovingCar: React.FC<{ readonly dusk?: boolean }> = ({ dusk = false }) => {
  const { t, dur } = useT();
  const cam = { x: keys(t, [[0, 0], [dur, 2400]], EASE.linear), y: -360, zoom: 0.62 };
  const l = dusk ? L.dusk : L.tripDay;
  const x = keys(t, [[0, -200], [dur, 2500]], EASE.linear);
  return (
    <Frame grade={{ vignette: 0.9, temp: dusk ? 0.4 : 0.2 }}>
      <Stage cam={cam} t={t} bg="#6a7a8a">
        <Sky mode={dusk ? "dusk" : "day"} t={t} clouds={0.6} />
        <Plane d={70}>
          <Range x0={-20000} x1={40000} light={l} kind="hills" h={2600} tone={dusk ? "#4a3a4a" : "#6a7a6a"} seed={9} />
        </Plane>
        <GroundStrip near={-20} far={70} color={dusk ? "#4a4030" : "#7a8a4a"} farColor={dusk ? "#5a4a3a" : "#8a9a5a"} light={l} />
        <Plane d={10}>
          <Pines x0={-8000} x1={30000} light={l} h={1400} seed={50} gap={900} tone="#3a5a3a" />
        </Plane>
        <Plane d={3}>
          <Poles x0={-6000} x1={20000} light={l} />
        </Plane>
        <Plane d={0}>
          <Road x0={-10000} x1={30000} light={l} w={200} />
          <g transform={`translate(${x} 0)`}>
            <rect x={-260} y={-330} width={420} height={60} fill={lit("#8a7a5a", l)} />
            <rect x={-220} y={-390} width={180} height={60} fill={lit("#a08a6a", l)} />
            <rect x={-20} y={-380} width={160} height={50} fill={lit("#6a5a4a", l)} />
            <path d="M-260 -332 L180 -332" stroke={lit("#2a2a2a", l)} strokeWidth={4} />
          </g>
          <CarAt x={x} light={l} />
        </Plane>
      </Stage>
    </Frame>
  );
};

const CarAt: React.FC<{ readonly x: number; readonly light: Light }> = ({ x, light }) => <Car x={x} kind="sedan" color="#7a4a3a" light={light} />;

/** A story for small children: the boy on the hill who cried wolf. */
export const WolfHill: React.FC = () => {
  const { t, dur } = useT();
  const cam = { x: keys(t, [[0, -100], [dur, 250]], EASE.drift), y: -800, zoom: keys(t, [[0, 0.66], [dur, 0.72]], EASE.drift) };
  const l: Light = { key: "#ffe8c0", ambient: "#4a3a3a", amb: 0.15 };
  return (
    <Frame grade={TALE}>
      <Stage cam={cam} t={t} bg="#c8b890">
        <Sky mode="day" t={t} clouds={0.5} />
        <Plane d={40}>
          <Range x0={-20000} x1={20000} light={l} kind="hills" h={2400} tone="#8a9a6a" seed={12} />
          <HouseRow x0={-5000} n={6} light={l} t={0} seed={60} gap={900} />
        </Plane>
        <GroundStrip near={-20} far={40} color="#7a8a4a" light={l} />
        <Plane d={2}>
          <path d="M-5000 0 Q0 -900 5000 0 Z" fill={lit("#8a9a5a", l)} />
          {Array.from({ length: 7 }, (_, i) => (
            <g key={i} transform={`translate(${-1400 + i * 420 + hash(i) * 120} ${-500 + Math.abs(i - 3) * 90})`}>
              <ellipse cx={0} cy={0} rx={70} ry={44} fill="#f0ece0" />
              <circle cx={64} cy={-14} r={22} fill="#2a2420" />
              <rect x={-40} y={30} width={10} height={40} fill="#2a2420" />
              <rect x={30} y={30} width={10} height={40} fill="#2a2420" />
            </g>
          ))}
          <g transform="translate(200 -880)">
            <Person x={0} look={kid(30)} facing={1} light={l} pose={pose({ nearUpper: 120, nearFore: 120, farUpper: 110, farFore: 125, neck: -16, mouth: 1, lean: -6 })} />
          </g>
        </Plane>
      </Stage>
    </Frame>
  );
};

/** Darkness, and a pair of yellow eyes that are not imagined. */
export const WolfEyes: React.FC = () => {
  const { t, dur } = useT();
  const cam = { x: 0, y: -400, zoom: keys(t, [[0, 0.9], [dur, 1.3]], EASE.in) };
  const l: Light = { ...L.moon, amb: 0.85 };
  return (
    <Frame grade={{ vignette: 1.3, grain: 0.55 }}>
      <Stage cam={cam} t={t} bg="#010102">
        <Plane d={6}>
          <Pines x0={-6000} x1={6000} light={l} h={2600} seed={70} gap={360} tone="#06080a" />
        </Plane>
        <Plane d={2}>
          <path d="M-260 -260 Q-200 -460 0 -470 Q200 -460 260 -260 L200 -120 L-200 -120 Z" fill="#030304" opacity={ramp(t, 1.2, 3)} />
          <Eyes x={0} y={-380} k={ramp(t, 0.6, 1.4)} color="#e8c040" gap={120} r={16} />
        </Plane>
      </Stage>
    </Frame>
  );
};


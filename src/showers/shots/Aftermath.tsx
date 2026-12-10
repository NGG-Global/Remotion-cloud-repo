import React from "react";
import { AbsoluteFill } from "remotion";
import { Plane, Stage } from "../../gacy/engine/camera";
import { darken, lit, mix, type Light } from "../../gacy/engine/color";
import { EASE, clamp, hash, keys, noise, ramp } from "../../gacy/engine/time";
import { CityBlock } from "../../gacy/kit/buildings";
import { Glow } from "../../gacy/kit/light";
import { Sky } from "../../gacy/kit/sky";
import { GroundStrip, StreetLamp, Tree } from "../../gacy/kit/street";
import { Person, type Look } from "../../gacy/rig/Person";
import { gesture, idle, pose, talk, walk, walkBetween } from "../../gacy/rig/pose";
import { CHILD, JACK_COLLEGE, YOUNG_MAYS, adult, student } from "../cast";
import { shake } from "../fx";
import { L } from "../palette";
import { Frame, TALE, useT } from "./common";

/**
 * What the bulb showed, the hand on the wall, the shower heads; then the
 * years after: Milwaukee in snow, a campus, a party.
 */

const BULB = { x: 120, y: -560, d: 1.6 };

// ------------------------------------------------------------- the children

export type KidsFrame = "reveal" | "count" | "gowns" | "hair" | "veil" | "unwashed" | "still" | "stare" | "eyes" | "howl" | "advance" | "wall";

const KCAMS: Record<KidsFrame, { x: number; y: number; z: [number, number] }> = {
  reveal: { x: 120, y: -220, z: [1.5, 1.7] },
  count: { x: 60, y: -260, z: [1.0, 1.08] },
  gowns: { x: 40, y: -120, z: [2.6, 2.8] },
  hair: { x: 250, y: -170, z: [2.4, 2.6] },
  veil: { x: -420, y: -170, z: [2.7, 2.9] },
  stare: { x: 30, y: -240, z: [1.9, 2.2] },
  unwashed: { x: -190, y: -150, z: [2.8, 3.0] },
  still: { x: 100, y: -230, z: [1.5, 1.8] },
  eyes: { x: 300, y: -240, z: [1.6, 1.7] },
  howl: { x: 100, y: -230, z: [1.6, 1.65] },
  advance: { x: 100, y: -210, z: [1.4, 1.7] },
  wall: { x: 130, y: -400, z: [1.8, 2.0] },
};

type Kid = { x: number; d: number; i: number; veil: boolean };
const ROWS: Kid[] = [
  ...[-700, -480, -260, -40, 180, 400, 620, 840, 1060].map((x, j) => ({ x, d: 2.6, i: j + 20, veil: j % 3 === 1 })),
  ...[-560, -330, -110, 120, 340, 560, 780, 1000].map((x, j) => ({ x, d: 1.4, i: j + 10, veil: j % 3 === 0 })),
  ...[-420, -190, 30, 250, 470, 700].map((x, j) => ({ x, d: 0.4, i: j, veil: j === 3 || j === 0 })),
];

/** A child as the bulb finds them: nightgown, stains, hair, and two points of light. */
const LitKid: React.FC<{ readonly k: Kid; readonly warm: number; readonly t: number; readonly still: boolean; readonly step: number }> = ({ k, warm, t, still, step }) => {
  const look: Look = CHILD(k.i);
  const light: Light = { key: "#ffb070", ambient: "#000000", amb: clamp(1 - warm * 0.9, 0.12, 1), desat: 0.45 };
  const p = pose({ nearUpper: 3 + hash(k.i) * 4, farUpper: 2 + hash(k.i * 2) * 4, neck: 4 + hash(k.i * 3) * 8 });
  const body = step > 0 ? walk(p, (t * 0.5 + hash(k.i)) % 1, 0.35 * step) : still ? p : p;
  const hair = lit(look.hairColor ?? "#1c1814", light);
  const stain = lit("#2a2018", light);
  const sway = still ? 0 : noise(t * 0.3, k.i) * 3;
  return (
    <g>
      <Person x={k.x} look={look} view="front" facing={1} light={light} pose={body} shadow={false} />
      {/* stains on the gown, and a torn hem */}
      <g opacity={0.6}>
        {[0, 1, 2, 3].map((j) => (
          <ellipse key={j} cx={k.x - 22 + hash(k.i * 5 + j) * 44} cy={-190 + hash(k.i * 7 + j) * 150} rx={6 + hash(j + k.i) * 10} ry={8 + hash(j * 3 + k.i) * 14} fill={stain} />
        ))}
        <path d={`M${k.x - 30} -18 l8 -14 l7 12 l9 -18 l6 16 l10 -12 l8 16`} stroke={stain} strokeWidth={4} fill="none" />
      </g>
      {/* hair to the waist or lower, over the face */}
      {k.veil ? (
        <path
          d={`M${k.x - 32 + sway} -262 Q${k.x} -278 ${k.x + 32 + sway} -262 L${k.x + 38 + sway} -70 q-10 12 -18 0 q-10 14 -20 0 q-10 12 -20 0 q-10 14 -18 0 Z`}
          fill={hair}
        />
      ) : null}
      {/* where the light doesn't reach, only the eyes */}
      <g opacity={warm < 0.25 ? 1 : clamp(1 - (warm - 0.25) * 3)}>
        <circle cx={k.x - 9} cy={-224} r={2.6} fill="#ffb060" opacity={k.veil ? 0.55 : 0.9} />
        <circle cx={k.x + 9} cy={-224} r={2.6} fill="#ffb060" opacity={k.veil ? 0.55 : 0.9} />
      </g>
    </g>
  );
};

/** The room under the one bulb that came back. */
export const Children: React.FC<{ readonly frame: KidsFrame }> = ({ frame }) => {
  const { t, dur } = useT();
  const c = KCAMS[frame];
  const jolt = frame === "howl" ? shake(t, 2.2, 18, 2.0, 4) : { x: 0, y: 0 };
  const cam = { x: c.x + jolt.x, y: c.y + jolt.y, zoom: keys(t, [[0, c.z[0]], [dur, c.z[1]]], EASE.drift) };
  const bulbK = frame === "eyes" ? 0.6 : 1;
  const step = frame === "advance" ? ramp(t, 0.3, 1.2) : 0;
  const adv = frame === "advance" ? ramp(t, 0.3, dur, EASE.inOut) * 0.55 : 0;
  const still = frame !== "advance";
  const wall: Light = { key: "#ffb070", ambient: "#000000", amb: 0.45, desat: 0.4 };
  const kids = [...ROWS].sort((a, b) => b.d - a.d);
  return (
    <Frame grade={{ vignette: 1.25, grain: 0.55, temp: 0.25 }}>
      <Stage cam={cam} t={t} bg="#000">
        <Plane d={3.4}>
          {/* back wall: poured concrete, the pipe, shower heads near the bulb */}
          <rect x={-3000} y={-760} width={6000} height={760} fill={lit("#4a463e", wall)} />
          {Array.from({ length: 14 }, (_, i) => (
            <path key={i} d={`M${-2800 + i * 420 + hash(i) * 120} -700 q${12 - hash(i * 2) * 24} 340 6 700 l40 0 q-18 -360 -10 -700 Z`} fill={lit("#2a261e", wall)} opacity={0.5} />
          ))}
          <rect x={-3000} y={-480} width={6000} height={22} fill={lit("#5a4a36", wall)} />
          {[-760, -380, 0, 380, 760].map((x, i) => (
            <g key={x}>
              <rect x={x - 8} y={-460} width={16} height={46} fill={lit("#6a5a44", wall)} />
              <ellipse cx={x} cy={-412} rx={30} ry={10} fill={lit("#8a8478", wall)} />
              <path d={`M${x} -405 q-4 200 2 405`} stroke={lit("#1e1a14", wall)} strokeWidth={16} opacity={0.5} fill="none" />
              {frame === "wall" ? <ellipse cx={x} cy={-400 + ((t * 0.8 + hash(i)) % 1) * 380} rx={4} ry={7} fill="#1a120c" /> : null}
            </g>
          ))}
        </Plane>
        <Plane d={BULB.d}>
          <line x1={BULB.x} y1={-900} x2={BULB.x} y2={BULB.y - 20} stroke="#0a0a08" strokeWidth={4} />
          <circle cx={BULB.x} cy={BULB.y} r={16} fill={mix("#3a2010", "#fff0c8", bulbK)} />
          <Glow x={BULB.x} y={BULB.y} r={700} color="#ffb070" opacity={0.35 * bulbK} />
        </Plane>
        <Plane d={0}>
          {/* wet floor */}
          <rect x={-4000} y={0} width={8000} height={900} fill={lit("#2a2620", wall)} />
          <ellipse cx={BULB.x} cy={60} rx={900} ry={60} fill="#ffb070" opacity={0.08 * bulbK} />
          <rect x={BULB.x - 10} y={20} width={20} height={300} fill="#ffcf90" opacity={0.08 * bulbK} />
        </Plane>
        {kids.map((k, j) => {
          const d = k.d - adv;
          const dx = (k.x - BULB.x) / 600;
          const dd = (k.d - BULB.d) * 1.3;
          const warm = bulbK * clamp(1.5 / (1 + dx * dx + dd * dd));
          return (
            <Plane key={j} d={d}>
              <LitKid k={k} warm={warm} t={t} still={still} step={step} />
            </Plane>
          );
        })}
      </Stage>
      {/* the light falls away to nothing at the edges */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 55% 60% at 52% 45%, rgba(0,0,0,0) 35%, rgba(0,0,0,0.45) 72%, rgba(0,0,0,0.85) 100%)" }} />
    </Frame>
  );
};

// ------------------------------------------------------------- the wall

export type HandBeat = "feel" | "grab" | "pull" | "reveal" | "drip" | "sleeve" | "row";

/**
 * The wall of the room, seen side-on: a pipe that juts thirty centimetres
 * out of the concrete and turns down into a shower head. A hand finds it
 * in the dark.
 */
export const WallHand: React.FC<{ readonly beat: HandBeat }> = ({ beat }) => {
  const { t, dur } = useT();
  const l: Light = { key: "#ffb070", ambient: "#000000", amb: 0.42, desat: 0.4 };
  const cams: Record<HandBeat, { x: number; y: number; z: [number, number] }> = {
    feel: { x: 60, y: -430, z: [3.6, 3.8] },
    grab: { x: 20, y: -430, z: [4.2, 4.4] },
    pull: { x: 20, y: -430, z: [4.0, 3.6] },
    reveal: { x: 110, y: -330, z: [2.0, 1.8] },
    drip: { x: 0, y: -300, z: [3.0, 3.3] },
    sleeve: { x: 200, y: -360, z: [2.6, 2.8] },
    row: { x: 700, y: -380, z: [1.35, 1.45] },
  };
  const c = cams[beat];
  const pullK = beat === "pull" ? Math.max(0, Math.sin(t * 6)) * ramp(t, 0.2, 0.6) * (1 - ramp(t, dur - 0.6, dur)) : 0;
  const cam = { x: c.x + pullK * 6, y: c.y, zoom: keys(t, [[0, c.z[0]], [dur, c.z[1]]], beat === "pull" ? EASE.inOut : EASE.drift) };
  const WALL = -100;
  // the hand: sweeping the wall, then closing on the pipe
  const handX = beat === "feel" ? WALL + 30 + Math.abs(Math.sin(t * 1.4)) * 60 : WALL + 72;
  const handY = beat === "feel" ? -470 + Math.sin(t * 0.9) * 50 : -446;
  const closed = beat !== "feel";
  const sleeve = YOUNG_MAYS.shirt ?? "#e8e2d4";
  const skin = YOUNG_MAYS.skin ?? "#dcae88";
  const heads = beat === "row" ? [0, 520, 1040, 1560] : [0];
  const drip = (i: number) => (t * 0.85 + hash(i * 3)) % 1;
  return (
    <Frame grade={{ vignette: 1.25, grain: 0.55, temp: 0.2 }}>
      <Stage cam={cam} t={t} bg="#000">
        <Plane d={beat === "row" ? 1.6 : 0.8}>
          {beat === "row" ? (
            // the far wall face-on, the row of heads along it
            <g>
              <rect x={-1000} y={-760} width={3600} height={760} fill={lit("#4a463e", l)} />
              <rect x={-1000} y={-480} width={3600} height={22} fill={lit("#5a4a36", l)} />
              {heads.map((x, i) => (
                <g key={x}>
                  <rect x={x - 8} y={-460} width={16} height={46} fill={lit("#6a5a44", l)} />
                  <ellipse cx={x} cy={-412} rx={30} ry={10} fill={lit("#8a8478", l)} />
                  <path d={`M${x} -405 q-4 200 2 405`} stroke={lit("#1e1a14", l)} strokeWidth={16} opacity={0.55} fill="none" />
                  <ellipse cx={x} cy={-400 + drip(i) * 400} rx={4} ry={7} fill="#160e08" opacity={1 - drip(i) * 0.5} />
                </g>
              ))}
              <line x1={780} y1={-900} x2={780} y2={-600} stroke="#0a0a08" strokeWidth={4} />
              <circle cx={780} cy={-588} r={14} fill="#fff0c8" />
              <Glow x={780} y={-588} r={600} color="#ffb070" opacity={0.35} />
            </g>
          ) : null}
        </Plane>
        {beat !== "row" ? (
          <Plane d={0.8}>
            <Glow x={420} y={-430} r={1300} color="#ffb070" opacity={0.32} />
          </Plane>
        ) : null}
        <Plane d={0}>
          <rect x={-4000} y={0} width={8000} height={600} fill={lit("#24201a", l)} />
          {beat !== "row" ? (
            <g>
              {/* the wall, edge-on at the left */}
              <rect x={-3000} y={-1400} width={3000 + WALL} height={1400} fill={lit("#4e4a42", { ...l, amb: 0.6 })} />
              {Array.from({ length: 12 }, (_, i) => (
                <rect key={i} x={WALL - 6} y={-1400 + i * 120 + hash(i) * 40} width={6} height={30 + hash(i * 2) * 50} fill={lit("#2a261e", l)} />
              ))}
              {/* pipe out of the wall, down into the head */}
              <rect x={WALL} y={-458} width={70} height={20} rx={4} fill={lit("#6a5a44", l)} />
              <rect x={WALL + 52} y={-450} width={18} height={42} fill={lit("#6a5a44", l)} />
              <path d={`M${WALL + 44} -410 L${WALL + 78} -410 L${WALL + 98} -382 L${WALL + 24} -382 Z`} fill={lit("#8a8478", l)} />
              <ellipse cx={WALL + 61} cy={-382} rx={38} ry={6} fill={lit("#3a362e", l)} />
              {/* what drips from it is too dark to name */}
              {[0, 1, 2].map((i) => (
                <g key={i} opacity={1 - drip(i) * 0.4}>
                  <ellipse cx={WALL + 52 + i * 9} cy={-376 + drip(i) * 376} rx={5.5} ry={10} fill="#140c08" />
                  <circle cx={WALL + 55 + i * 9} cy={-380 + drip(i) * 376} r={1.8} fill="#ffd8a0" opacity={0.7} />
                </g>
              ))}
              <ellipse cx={WALL + 62} cy={2} rx={60} ry={8} fill="#100a06" opacity={0.8} />
            </g>
          ) : null}
          {beat === "reveal" || beat === "sleeve" ? (
            <Person
              x={WALL + 330}
              look={{ ...YOUNG_MAYS, top: sleeve, jacket: false, topTrim: undefined }}
              facing={1}
              light={l}
              pose={pose({ farUpper: -82, farFore: -6, neck: beat === "sleeve" ? 24 : -2, turn: beat === "sleeve" ? -0.5 : 0, brow: 1 })}
            />
          ) : null}
          {beat === "sleeve" ? (
            // dark spots on the shoulder of his shirt, where it fell on him before
            <g fill="#140c08" opacity={0.75}>
              <ellipse cx={WALL + 318} cy={-292} rx={9} ry={12} />
              <ellipse cx={WALL + 336} cy={-268} rx={6} ry={9} />
              <ellipse cx={WALL + 308} cy={-246} rx={5} ry={8} />
              <path d={`M${WALL + 318} -282 q2 30 -2 52`} stroke="#140c08" strokeWidth={4} fill="none" />
            </g>
          ) : null}
          {beat === "feel" || beat === "grab" || beat === "pull" ? (
            <g transform={`translate(${handX - pullK * 4} ${handY})`}>
              <rect x={30} y={-26} width={600} height={60} rx={26} fill={lit(sleeve, l)} />
              <ellipse cx={20} cy={4} rx={40} ry={30} fill={lit(skin, l)} />
              {closed
                ? [0, 1, 2, 3].map((k) => <rect key={k} x={-24} y={-20 + k * 11} width={30} height={10} rx={5} fill={lit(darken(skin, 0.08), l)} />)
                : [0, 1, 2, 3].map((k) => <rect key={k} x={-46} y={-22 + k * 12} width={50} height={10} rx={5} fill={lit(darken(skin, 0.05), l)} />)}
            </g>
          ) : null}
        </Plane>
      </Stage>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 65% at 55% 45%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.45) 80%, rgba(0,0,0,0.85) 100%)" }} />
    </Frame>
  );
};

// ------------------------------------------------------------- after

/** Milwaukee in winter: brick, sodium light, snow. */
export const SnowCity: React.FC = () => {
  const { t, dur } = useT();
  const l: Light = { ...L.snowNight, amb: 0.35 };
  const cam = { x: keys(t, [[0, -300], [dur, 300]], EASE.drift), y: -700, zoom: 0.55 };
  return (
    <Frame grade={{ vignette: 0.9, grain: 0.45, temp: -0.2 }}>
      <Stage cam={cam} t={t} bg="#141a2a">
        <Sky mode="night" t={t} clouds={0.8} />
        <Plane d={14}>
          <CityBlock x0={-9000} x1={9000} light={{ ...l, amb: 0.55 }} lit={0.45} seed={5} />
        </Plane>
        <GroundStrip near={-30} far={30} color="#cfd6e0" farColor="#a8b2c2" light={l} />
        <Plane d={3}>
          <CityBlock x0={-6000} x1={6000} light={l} lit={0.6} seed={9} />
          {[-2600, -600, 1400, 3400].map((x) => (
            <StreetLamp key={x} x={x} t={t} light={l} />
          ))}
          <rect x={-8000} y={-40} width={16000} height={40} fill="#e8eef6" />
        </Plane>
        <Plane d={0}>
          <rect x={-6000} y={0} width={12000} height={900} fill={lit("#d8dee8", l)} />
          {[-600, 900].map((x, i) => (
            <Person key={x} x={x + t * 60 * (i ? -1 : 1)} look={{ ...adult(i + 2), top: i ? "#3a3e4a" : "#5a3a2a" }} facing={i ? -1 : 1} light={l} pose={walk(pose({ neck: 10, nearUpper: 10, farUpper: 10 }), (t * 0.7 + i * 0.4) % 1, 1)} />
          ))}
        </Plane>
      </Stage>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 140 }, (_, i) => {
          const sp = 40 + hash(i) * 70;
          const x = (hash(i * 3.1) * 2100 + Math.sin(t * 0.8 + i) * 30 - t * 20) % 2000;
          const y = (hash(i * 7.3) * 1100 + t * sp) % 1100;
          return <circle key={i} cx={x} cy={y} r={1.5 + hash(i * 5) * 2.5} fill="#ffffff" opacity={0.55 + hash(i * 9) * 0.4} />;
        })}
      </svg>
    </Frame>
  );
};

/** A college quad in autumn: brick hall, a clock tower, leaves, students. */
export const Campus: React.FC<{ readonly jack?: boolean }> = ({ jack = true }) => {
  const { t, dur } = useT();
  const l: Light = { ...L.tripDay, amb: 0.08 };
  const cam = { x: keys(t, [[0, -200], [dur, 200]], EASE.drift), y: -620, zoom: 0.6 };
  return (
    <Frame grade={TALE}>
      <Stage cam={cam} t={t} bg="#9ab8d8">
        <Sky mode="day" t={t} clouds={0.5} />
        <Plane d={10}>
          <rect x={-3000} y={-1500} width={6000} height={1500} fill={lit("#8a4a36", l)} />
          {Array.from({ length: 3 }, (_, f) =>
            Array.from({ length: 10 }, (_, c) => (
              <rect key={`${f}-${c}`} x={-2700 + c * 560} y={-1350 + f * 430} width={220} height={300} fill={lit("#e8e4d8", l)} />
            )),
          )}
          {Array.from({ length: 3 }, (_, f) =>
            Array.from({ length: 10 }, (_, c) => (
              <rect key={`g${f}-${c}`} x={-2690 + c * 560} y={-1340 + f * 430} width={200} height={280} fill={lit("#3a4a5a", l)} />
            )),
          )}
          <path d="M-3100 -1500 L0 -1900 L3100 -1500 Z" fill={lit("#4a3a34", l)} />
          {/* the tower and its clock */}
          <rect x={-260} y={-2800} width={520} height={1300} fill={lit("#8a4a36", l)} />
          <path d="M-300 -2800 L0 -3300 L300 -2800 Z" fill={lit("#3e4a44", l)} />
          <circle cx={0} cy={-2450} r={150} fill={lit("#f0ece0", l)} />
          <line x1={0} y1={-2450} x2={0} y2={-2550} stroke="#2a2a2a" strokeWidth={14} />
          <line x1={0} y1={-2450} x2={70} y2={-2450} stroke="#2a2a2a" strokeWidth={14} />
          <rect x={-200} y={-520} width={400} height={520} fill={lit("#4a3226", l)} />
        </Plane>
        <GroundStrip near={-30} far={30} color="#5a7a3a" farColor="#6a8a4a" light={l} />
        <Plane d={3}>
          {[-3200, -1600, 1700, 3300].map((x, i) => (
            <Tree key={x} x={x} h={1500} t={t} kind="leafy" tone={["#c8742a", "#b8502a", "#d8a03a", "#a8562a"][i]} light={l} seed={i + 3} />
          ))}
        </Plane>
        <Plane d={0}>
          <rect x={-6000} y={0} width={12000} height={60} fill={lit("#b8b0a0", l)} />
          {[0, 1, 2, 3].map((i) => {
            const w = walkBetween(t, 0, dur, -1800 + i * 500, 1600 - i * 300, 1);
            return <Person key={i} x={i % 2 ? -w.x + 600 : w.x} look={student(i + 30)} facing={i % 2 ? -1 : 1} light={l} pose={walk(idle(pose({}), t, i, 0.4), w.phase + i * 0.25, 1)} />;
          })}
          {jack ? (
            <Person x={keys(t, [[0, -900], [dur, 300]], EASE.linear)} look={JACK_COLLEGE} facing={1} light={l} pose={walk(pose({ smile: 0.5, nearUpper: 30, nearFore: 80 }), (t * 0.75) % 1, 1)} />
          ) : null}
        </Plane>
      </Stage>
    </Frame>
  );
};

/** A dorm-room party: string lights, a crowd, Jack in the middle of a story. */
export const Party: React.FC = () => {
  const { t, dur } = useT();
  const l: Light = { key: "#ffc890", ambient: "#2a1a30", amb: 0.35, desat: 0.1 };
  const cam = { x: 0, y: -300, zoom: keys(t, [[0, 1.2], [dur, 1.3]], EASE.drift) };
  const crowd = [student(40), student(41), student(42), student(43), student(44)].map((lk) => ({ ...lk, age: 21 }));
  return (
    <Frame grade={{ vignette: 0.9, grain: 0.45, temp: 0.3 }}>
      <Stage cam={cam} t={t} bg="#1a1420">
        <Plane d={1.6}>
          <rect x={-2400} y={-640} width={4800} height={640} fill={lit("#5a4a6a", l)} />
          <path d={`M-2000 -560 ${Array.from({ length: 16 }, (_, i) => `Q${-1875 + i * 250} -500 ${-1750 + i * 250} -560`).join(" ")}`} stroke="#1a1418" strokeWidth={3} fill="none" />
          {Array.from({ length: 16 }, (_, i) => (
            <g key={i}>
              <circle cx={-1875 + i * 250} cy={-532} r={9} fill={["#ffd080", "#ff8aa0", "#8ad0ff", "#a0ff9a"][i % 4]} />
              <Glow x={-1875 + i * 250} y={-532} r={90} color={["#ffd080", "#ff8aa0", "#8ad0ff", "#a0ff9a"][i % 4]} opacity={0.35 * (0.9 + noise(t * 2, i) * 0.1)} />
            </g>
          ))}
          <rect x={-1500} y={-440} width={360} height={260} fill={lit("#2a3a5a", l)} />
          <rect x={900} y={-470} width={420} height={300} fill={lit("#6a2a2a", l)} />
        </Plane>
        <Plane d={0}>
          <rect x={-3000} y={0} width={6000} height={600} fill={lit("#4a3a2e", l)} />
          {crowd.map((lk, i) => {
            const x = [-820, -480, 420, 720, 1000][i];
            return <Person key={i} x={x} look={lk} facing={x < 0 ? 1 : -1} light={l} pose={idle(pose({ smile: 0.8, mouth: 0.3 * Math.max(0, Math.sin(t * 5 + i)), nearUpper: 40, nearFore: 100 }), t, i + 4, 0.8)} />;
          })}
          <Person x={-60} look={JACK_COLLEGE} facing={1} light={l} pose={gesture(talk(idle(pose({ smile: 0.8 }), t, 2, 0.6), t, 2, 1), t, 2, 1, "far")} />
        </Plane>
      </Stage>
    </Frame>
  );
};

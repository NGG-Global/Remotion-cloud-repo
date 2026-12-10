import React from "react";
import { Plane, Stage } from "../../gacy/engine/camera";
import { darken, lit, type Light } from "../../gacy/engine/color";
import { EASE, hash, keys, noise, ramp } from "../../gacy/engine/time";
import { Fluorescent } from "../../gacy/kit/archive";
import { Sky } from "../../gacy/kit/sky";
import { GroundStrip, Tree } from "../../gacy/kit/street";
import { Person, type Look } from "../../gacy/rig/Person";
import { ARMS_FOLDED, CARRY, SIT, STAND, gesture, idle, pose, talk, walk, walkBetween } from "../../gacy/rig/pose";
import { JACK_KID, JACK_TEEN, adult, kid, student } from "../cast";
import { Palm, Pines, Range, Road } from "../kit/land";
import { Lockers, Walls } from "../kit/rooms";
import { L } from "../palette";
import { Frame, useT } from "./common";

/**
 * Growing up on the move, and the school corridors: where Jack hears his
 * own stories come back to him, where the costumes come out on the 31st,
 * and where everyone argues about Mays' story afterwards.
 */

const HOUSE_TONES = ["#c8b89a", "#9ab0b8", "#b8a0a0"];

/** Moving day outside another house: the truck, the boxes, the kid on the curb. */
export const MovingDay: React.FC<{ readonly variant?: 0 | 1 | 2 }> = ({ variant = 0 }) => {
  const { t, dur } = useT();
  const cam = { x: keys(t, [[0, -200], [dur, 200]], EASE.drift), y: -420, zoom: keys(t, [[0, 0.72], [dur, 0.8]], EASE.drift) };
  const l: Light = variant === 2 ? { key: "#e8eef8", ambient: "#5a6070", amb: 0.2, desat: 0.25 } : L.tripDay;
  const dad = walkBetween(t, 0.5, dur - 0.5, -300, 1500, 1);
  const wall = HOUSE_TONES[variant];
  return (
    <Frame grade={{ vignette: 0.8, temp: variant === 1 ? 0.5 : 0.1 }}>
      <Stage cam={cam} t={t} bg="#8aa0b8">
        <Sky mode={variant === 2 ? "winterDay" : "day"} t={t} clouds={0.6} />
        <Plane d={50}>
          {variant === 1 ? <Range x0={-20000} x1={20000} light={l} kind="mesa" h={2600} tone="#b8805a" seed={3} /> : <Range x0={-20000} x1={20000} light={l} kind="hills" h={2200} tone={variant === 2 ? "#a8b4c0" : "#7a9070"} seed={4} />}
        </Plane>
        <GroundStrip near={-20} far={50} color={variant === 2 ? "#e8ecf0" : variant === 1 ? "#c8a878" : "#7a9a5a"} light={l} />
        <Plane d={4}>
          {/* the house */}
          <rect x={-1800} y={-700} width={1900} height={700} fill={lit(wall, l)} />
          <path d="M-1900 -700 L-850 -1150 L200 -700 Z" fill={lit("#5a4a44", l)} />
          {[-1600, -1150, -400].map((x) => (
            <rect key={x} x={x} y={-560} width={260} height={220} fill={lit("#3a4a5a", l)} />
          ))}
          <rect x={-760} y={-420} width={180} height={420} fill={lit("#6a4a3a", l)} />
          {variant === 1 ? <Palm x={900} light={l} t={t} seed={2} /> : variant === 2 ? <Pines x0={600} x1={3000} light={l} h={1400} seed={8} tone="#2a4038" /> : <Tree x={900} h={1500} light={l} t={t} seed={3} tone="#4a6a40" />}
        </Plane>
        <Plane d={1.5}>
          <Road x0={-8000} x1={8000} light={l} w={300} />
          {/* box truck */}
          <g transform="translate(1100 0)">
            <rect x={0} y={-720} width={1300} height={640} fill={lit("#e8e4dc", l)} />
            <rect x={0} y={-720} width={1300} height={40} fill={lit("#c86a3a", l)} />
            <rect x={1300} y={-480} width={360} height={400} rx={20} fill={lit("#e8e4dc", l)} />
            <rect x={1380} y={-440} width={220} height={150} fill={lit("#3a4a5a", l)} />
            <rect x={-10} y={-700} width={20} height={620} fill={lit("#8a8a8a", l)} />
            {[200, 1450].map((x) => (
              <g key={x}>
                <circle cx={x} cy={-70} r={80} fill={lit("#1a1a1a", l)} />
                <circle cx={x} cy={-70} r={36} fill={lit("#8a8a8a", l)} />
              </g>
            ))}
            {[0, 1, 2, 3].map((i) => (
              <rect key={i} x={60 + (i % 2) * 170} y={-240 - Math.floor(i / 2) * 150} width={160} height={150} fill={lit(darken("#b8946a", (i % 3) * 0.1), l)} />
            ))}
          </g>
          <Person x={dad.x} look={adult(variant + 1)} facing={dad.facing} light={l} pose={walk(CARRY, dad.phase, dad.amt)} />
          <rect x={dad.x + dad.facing * 40 - 90} y={-330} width={180} height={150} fill={lit("#b8946a", l)} />
          <Person x={-1200} look={adult(variant + 5)} facing={1} light={l} pose={idle(pose({ nearUpper: 20, nearFore: 110 }, STAND), t, 4, 0.6)} />
        </Plane>
        <Plane d={0}>
          <rect x={-560} y={-90} width={200} height={90} fill={lit("#b8946a", l)} />
          <Person x={-450} y={-90 + 96} look={JACK_KID} facing={1} light={l} pose={idle(pose({ lean: 22, neck: 10, nearUpper: 30, nearFore: 120, farUpper: 26, farFore: 124 }, SIT), t, 9, 0.4)} />
        </Plane>
      </Stage>
    </Frame>
  );
};

/** The back seat on the road out: landscape running past the window. */
export const BackSeat: React.FC<{ readonly wave?: boolean; readonly dusk?: boolean; readonly who?: Look }> = ({ wave = false, dusk = false, who = JACK_KID }) => {
  const { t, dur } = useT();
  const cam = { x: 50, y: -330, zoom: keys(t, [[0, 1.8], [dur, 1.92]], EASE.drift) };
  const l: Light = dusk ? L.dusk : L.tripDay;
  const inside: Light = { ...l, amb: 0.4 };
  const run = t * 1800;
  const bob = noise(t * 3, 2) * 3;
  return (
    <Frame grade={{ vignette: 1, temp: dusk ? 0.5 : 0.2 }}>
      <Stage cam={{ ...cam, y: cam.y + bob }} t={t} bg="#8aa0b8">
        <Sky mode={dusk ? "dusk" : "day"} t={t} clouds={0.7} />
        <Plane d={60}>
          <g transform={`translate(${-run * 0.05} 0)`}>
            <Range x0={-20000} x1={40000} light={l} kind="hills" h={2400} tone={dusk ? "#5a4a5a" : "#6a8a6a"} seed={14} />
          </g>
        </Plane>
        <GroundStrip near={-10} far={60} color={dusk ? "#4a4030" : "#7a8a4a"} light={l} />
        <Plane d={12}>
          <g transform={`translate(${-(run * 0.4) % 4000} 0)`}>
            <Pines x0={-4000} x1={12000} light={l} h={1500} seed={15} gap={700} tone="#3a5a3a" />
          </g>
        </Plane>
        <Plane d={3}>
          <g transform={`translate(${-(run * 1.0) % 1800} 0)`}>
            {Array.from({ length: 6 }, (_, i) => (
              <path key={i} d={`M${-1800 + i * 1800} 0 L${-1800 + i * 1800} -1500 M${-1960 + i * 1800} -1400 L${-1640 + i * 1800} -1400`} stroke={lit("#3a2e24", l)} strokeWidth={26} />
            ))}
          </g>
          {wave ? <Person x={-200 - t * 700} look={kid(70)} facing={-1} light={l} pose={pose({ nearUpper: 150, nearFore: 30 + Math.sin(t * 9) * 26 })} /> : null}
        </Plane>
        <Plane d={0}>
          {/* the car's inside, as a frame around the side window */}
          <path d="M-3000 -1600 L3000 -1600 L3000 800 L-3000 800 Z M-900 -600 L80 -600 Q200 -600 200 -480 L200 -230 L-900 -230 Z" fill={lit("#4a3e36", inside)} fillRule="evenodd" />
          <rect x={-900} y={-236} width={1100} height={14} fill={lit("#2a221e", inside)} />
          <rect x={-3000} y={-200} width={6000} height={70} rx={20} fill={lit("#6a5446", inside)} />
          <Person
            x={330}
            y={-104}
            look={who}
            facing={-1}
            light={inside}
            pose={wave ? pose({ nearUpper: 140, nearFore: 40 + Math.sin(t * 9) * 26, turn: 0.3, neck: 4 }, SIT) : idle(pose({ lean: -2, neck: 6, turn: 0.2, nearUpper: 10, nearFore: 40, lids: 0.3 }, SIT), t, 3, 0.4)}
          />
        </Plane>
      </Stage>
    </Frame>
  );
};

export type HallVariant = "overhear" | "asked" | "costumes" | "theories" | "empty";

const COSTUMES: readonly Look[] = [
  { ...student(3), top: "#141414", coat: 120, topTrim: "#8a1a1a", jacket: true },
  { ...student(4), top: "#e8e4dc", shirt: "#e8e4dc", pants: "#e8e4dc", coat: 124, hair: "none" },
  { ...student(5), top: "#d86a1a", shirt: "#1a1a1a" },
  { ...student(6), top: "#2a1a3a", coat: 118, hair: "long", hairColor: "#141414" },
  { ...student(7), top: "#3a6a3a", topTrim: "#1a1a1a", jacket: true },
];

/** The corridor: lockers, tubes, kids in knots. */
export const Hallway: React.FC<{ readonly variant: HallVariant }> = ({ variant }) => {
  const { t, dur } = useT();
  const l = L.hallDay;
  const young = variant === "overhear" || variant === "asked";
  const crowd = (i: number) => (variant === "costumes" ? COSTUMES[i % COSTUMES.length] : young ? kid(80 + i) : student(60 + i));
  const jackLook = young ? JACK_KID : JACK_TEEN;
  const jw = walkBetween(t, 0.3, dur - 1.2, -2200, 600, young ? 0.8 : 1);
  const cam =
    variant === "asked"
      ? { x: 300, y: -280, zoom: keys(t, [[0, 2.4], [dur, 2.7]], EASE.drift) }
      : variant === "overhear"
        ? { x: jw.x + 300, y: -300, zoom: 1.5 }
        : { x: keys(t, [[0, -600], [dur, 600]], EASE.drift), y: -320, zoom: keys(t, [[0, 1.1], [dur, 1.2]], EASE.drift) };
  const groups = [
    { x: -1500, d: 0.8 },
    { x: 100, d: 0.6 },
    { x: 1500, d: 1.0 },
    { x: 2600, d: 0.5 },
  ];
  return (
    <Frame grade={{ vignette: 0.8, grain: 0.35 }}>
      <Stage cam={cam} t={t} handheld={2} bg="#3a3a3a">
        <Plane d={2}>
          <Walls x0={-6000} x1={6000} h={760} wall="#c8c0a8" floor="#8a8a80" light={l} base="#6a6a60" />
          <Lockers x0={-5800} x1={5800} light={l} tone={["#3a5a7a", "#7a3a34", "#3a6a5a"][variant.length % 3]} deco={variant === "costumes"} />
          {Array.from({ length: 6 }, (_, i) => (
            <Fluorescent key={i} x={-5000 + i * 2000} y={-740} w={500} on={1} light={l} />
          ))}
        </Plane>
        {variant !== "empty"
          ? groups.map((g, gi) => (
              <Plane key={gi} d={g.d}>
                {[0, 1].map((k) => {
                  const i = gi * 2 + k;
                  const whisper = variant === "overhear" && gi === 1;
                  const p = whisper
                    ? pose({ lean: k ? 4 : 14, neck: k ? 0 : 10, nearUpper: k ? 4 : 50, nearFore: k ? 10 : 110, brow: 0.8, mouth: k ? 0 : 0.4 })
                    : variant === "theories"
                      ? gesture(talk(pose({ brow: 0.5 }), t, i, 1), t, i, 0.9, "near")
                      : talk(idle(pose({ smile: hash(i) > 0.5 ? 0.6 : 0 }), t, i + 30, 0.8), t, i, 0.5);
                  return <Person key={k} x={g.x + (k ? 170 : -170)} look={crowd(i)} facing={k ? -1 : 1} light={l} pose={idle(p, t, i + 40, 0.5)} />;
                })}
              </Plane>
            ))
          : null}
        {variant === "costumes" ? (
          <Plane d={1.6}>
            <Person x={-400} look={{ ...adult(4), top: "#5a5a6a", jacket: true, glasses: true }} facing={1} light={l} pose={idle(pose({ neck: -10, gaze: 0.8, brow: -0.6 }, ARMS_FOLDED), t, 77, 0.4)} />
          </Plane>
        ) : null}
        <Plane d={0}>
          {variant === "overhear" ? (
            <Person x={jw.x} look={jackLook} facing={1} light={l} pose={walk(idle(pose({ smile: ramp(t, 3.5, 5), turn: ramp(t, 2.5, 4) * -0.5 }), t, 3, 0.5), jw.phase, jw.amt)} />
          ) : variant === "asked" ? (
            <>
              <Person x={0} look={jackLook} facing={1} light={l} pose={talk(idle(pose({ brow: 0.8, neck: 4, nearUpper: 10, nearFore: 30 }), t, 3, 0.4), t, 3, 0.6)} />
              <Person x={560} look={kid(90)} facing={-1} light={l} pose={idle(pose({ brow: 1, mouth: 0.2, lean: 4, nearUpper: 20, nearFore: 90 }), t, 90, 0.5)} />
            </>
          ) : null}
        </Plane>
      </Stage>
    </Frame>
  );
};

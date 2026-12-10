import React from "react";
import { AbsoluteFill } from "remotion";
import { Plane, Stage } from "../../../gacy/engine/camera";
import { darken, lit, mix, type Light } from "../../../gacy/engine/color";
import { EASE, clamp, hash, keys, lerp, noise, ramp } from "../../../gacy/engine/time";
import { Glow } from "../../../gacy/kit/light";
import { Sky } from "../../../gacy/kit/sky";
import { GroundStrip, Tree } from "../../../gacy/kit/street";
import { Car } from "../../../gacy/kit/vehicles";
import { Person } from "../../../gacy/rig/Person";
import { CARRY, idle, pose, talk, walk, walkBetween } from "../../../gacy/rig/pose";
import { student } from "../../cast";
import { L } from "../../palette";
import { Frame, TALE, useT } from "../../shots/common";
import { JACK_NOW } from "../../cast";
import { JACK_GOWN, JACK_TRIP, STEVE } from "../cast";

/**
 * Before the trip: the degree, the money, Steve and the car. Daylight and
 * an easy grade, so the dark later has something to fall from.
 */

export const STEVE_CAR = "#3e5a4a";

/** The brick hall behind the campus shots. */
const Hall: React.FC<{ readonly l: Light }> = ({ l }) => (
  <g>
    <rect x={-3000} y={-1500} width={6000} height={1500} fill={lit("#8a4a36", l)} />
    {Array.from({ length: 3 }, (_, f) =>
      Array.from({ length: 10 }, (_, c) => (
        <g key={`${f}-${c}`}>
          <rect x={-2700 + c * 560} y={-1350 + f * 430} width={220} height={300} fill={lit("#e8e4d8", l)} />
          <rect x={-2690 + c * 560} y={-1340 + f * 430} width={200} height={280} fill={lit("#3a4a5a", l)} />
        </g>
      )),
    )}
    <path d="M-3100 -1500 L0 -1900 L3100 -1500 Z" fill={lit("#4a3a34", l)} />
    <rect x={-200} y={-520} width={400} height={520} fill={lit("#4a3226", l)} />
  </g>
);

/** Graduation: a row of gowns, caps in the air, Jack among them. */
export const Graduation: React.FC = () => {
  const { t, dur } = useT();
  const l: Light = { ...L.tripDay, amb: 0.08 };
  const cam = { x: keys(t, [[0, -120], [dur, 120]], EASE.drift), y: -480, zoom: keys(t, [[0, 0.78], [dur, 0.86]], EASE.drift) };
  const toss = ramp(t, 0.8, 2.4);
  const gowns = [-1400, -1050, -700, -350, 0, 350, 700, 1050, 1400];
  return (
    <Frame grade={TALE}>
      <Stage cam={cam} t={t} bg="#9ab8d8">
        <Sky mode="day" t={t} clouds={0.45} />
        <Plane d={12}>
          <Hall l={l} />
        </Plane>
        <GroundStrip near={-30} far={30} color="#5a7a3a" farColor="#6a8a4a" light={l} />
        <Plane d={3}>
          {[-3000, 3100].map((x, i) => (
            <Tree key={x} x={x} h={1500} t={t} tone="#4a7040" light={l} seed={i + 7} />
          ))}
        </Plane>
        <Plane d={0}>
          {gowns.map((x, i) => {
            const me = i === 4;
            const look = me ? JACK_GOWN : { ...student(i + 40), top: "#1e2430", shirt: "#1e2430", coat: 112, age: 22 };
            const arm = toss * (i % 3 === 1 ? 0.7 : 1);
            const p = idle(pose({ nearUpper: lerp(8, 160, arm), nearFore: lerp(16, 8, arm), smile: 1, mouth: 0.3 + arm * 0.3, neck: -arm * 10 }), t, i + 60, 0.6);
            return <Person key={i} x={x} look={look} facing={i % 2 ? -1 : 1} light={l} pose={p} />;
          })}
          {gowns.map((x, i) => {
            const u = clamp(toss * 1.15 - (i % 3) * 0.06);
            const cx = x + (hash(i) - 0.5) * 300 * u;
            const cy = -420 - Math.sin(u * Math.PI * 0.9) * 820 - u * 120;
            return (
              <g key={`c${i}`} transform={`translate(${cx} ${cy}) rotate(${u * 380 * (i % 2 ? 1 : -1)})`}>
                <rect x={-46} y={-6} width={92} height={12} fill={lit("#14161c", l)} />
                <rect x={-20} y={6} width={40} height={18} fill={lit("#1e2026", l)} />
                <path d={`M40 0 q10 20 4 40`} stroke={lit("#d8b040", l)} strokeWidth={4} fill="none" />
              </g>
            );
          })}
        </Plane>
      </Stage>
    </Frame>
  );
};

export type LoadBeat = "money" | "meet" | "load" | "leave" | "part";

/**
 * A street outside Jack's building: the money in an envelope, Steve's car
 * at the kerb, bags going into the back, and at the end of it all, the two
 * of them going their own ways.
 */
export const CarLoad: React.FC<{ readonly beat: LoadBeat }> = ({ beat }) => {
  const { t, dur } = useT();
  const l: Light = beat === "part" ? { ...L.dawn, amb: 0.2 } : { ...L.tripDay, amb: 0.1 };
  const close = beat === "money";
  const cam = close
    ? { x: -120, y: -250, zoom: keys(t, [[0, 2.5], [dur, 2.7]], EASE.drift) }
    : { x: keys(t, [[0, -200], [dur, 100]], EASE.drift), y: -430, zoom: keys(t, [[0, 0.95], [dur, 1.02]], EASE.drift) };
  const carX = beat === "leave" ? keys(t, [[0.8, 500], [dur, 5200]], EASE.in) : beat === "part" ? keys(t, [[1.2, 500], [dur, 4200]], EASE.in) : 500;
  const rolling = (beat === "leave" && t > 0.8) || (beat === "part" && t > 1.2);
  // Steve walks up and they shake hands; or they ferry bags into the car.
  const steve = (() => {
    if (beat === "meet") {
      const w = walkBetween(t, 0, 2.4, -1500, -420, 1);
      const shake = ramp(t, 2.4, 2.9) * (1 - ramp(t, 4.2, 4.6));
      return { x: w.x, facing: 1 as const, p: walk(idle(pose({ smile: 0.9, nearUpper: lerp(6, 62, shake), nearFore: lerp(10, 24, shake) }), t, 3, 0.5), w.phase, w.amt) };
    }
    if (beat === "load") {
      const ph = (t * 0.32) % 1;
      const x = ph < 0.5 ? lerp(-900, 120, ph * 2) : lerp(120, -900, (ph - 0.5) * 2);
      return { x, facing: (ph < 0.5 ? 1 : -1) as 1 | -1, p: walk(ph < 0.5 ? CARRY : pose({}), (t * 0.75) % 1, 1) };
    }
    return { x: -420, facing: 1 as const, p: talk(idle(pose({ smile: 0.8 }), t, 3, 0.7), t, 3, 0.6) };
  })();
  const jack = (() => {
    if (beat === "meet") {
      const shake = ramp(t, 2.4, 2.9) * (1 - ramp(t, 4.2, 4.6));
      return { x: -140, facing: -1 as const, p: idle(pose({ smile: 1, nearUpper: lerp(6, 62, shake), nearFore: lerp(10, 24, shake) }), t, 5, 0.6) };
    }
    if (beat === "load") {
      return { x: -60, facing: 1 as const, p: idle(pose({ lean: 26, neck: 20, nearUpper: 70, nearFore: 40, farUpper: 64, farFore: 46 }), t, 5, 0.4) };
    }
    if (beat === "part") {
      const w = walkBetween(t, 0.4, dur, -300, -2200, 1);
      return { x: w.x, facing: -1 as const, p: walk(idle(pose({ nearUpper: 8, nearFore: 34 }), t, 5, 0.4), w.phase, w.amt) };
    }
    return { x: -160, facing: -1 as const, p: idle(pose({ smile: 0.6 }), t, 5, 0.5) };
  })();
  if (close) {
    // the money: an envelope opened on a kitchen table, bills fanned out
    const fan = ramp(t, 0.3, 1.6);
    return (
      <Frame grade={{ vignette: 1.0, temp: 0.3, grain: 0.45 }}>
        <Stage cam={cam} t={t} bg="#2a2018">
          <Plane d={2}>
            <rect x={-2000} y={-1400} width={4000} height={1400} fill={lit("#c8b898", l)} />
            <rect x={-800} y={-900} width={520} height={420} fill={lit("#8ab0d0", l)} />
            <rect x={-560} y={-900} width={16} height={420} fill={lit("#e8e0d0", l)} />
          </Plane>
          <Plane d={0}>
            <Person x={-380} look={JACK_TRIP} facing={1} light={l} pose={idle(pose({ lean: 18, neck: 18, nearUpper: 60, nearFore: 50, farUpper: 52, farFore: 60, smile: 0.7 }), t, 5, 0.4)} />
            <rect x={-1200} y={-150} width={2600} height={30} fill={lit("#8a5a3a", l)} />
            <rect x={-1200} y={-120} width={2600} height={500} fill={lit("#5a3a24", l)} />
            <rect x={-160} y={-196} width={240} height={46} rx={4} fill={lit("#e8dcc0", l)} />
            {Array.from({ length: 7 }, (_, k) => (
              <rect
                key={k}
                x={-40 + k * 26 * fan}
                y={-210 - k * 3 * fan}
                width={150}
                height={64}
                rx={4}
                fill={lit(k % 2 ? "#a8c890" : "#98b880", l)}
                stroke={lit("#5a7a4a", l)}
                strokeWidth={2}
                transform={`rotate(${(k - 3) * 7 * fan} ${30 + k * 26 * fan} -180)`}
              />
            ))}
          </Plane>
        </Stage>
      </Frame>
    );
  }
  return (
    <Frame grade={beat === "part" ? { vignette: 1.0, temp: -0.1, grain: 0.45 } : { vignette: 0.9, temp: 0.3 }}>
      <Stage cam={cam} t={t} bg="#9ab8d8">
        <Sky mode={beat === "part" ? "overcast" : "day"} t={t} clouds={0.5} />
        <Plane d={9}>
          {/* a row of brick walk-ups */}
          {Array.from({ length: 8 }, (_, i) => {
            const x = -4200 + i * 1150;
            const tone = ["#8a4a3a", "#7a5a4a", "#9a5a44", "#6a4a40"][i % 4];
            return (
              <g key={i}>
                <rect x={x} y={-1500 - (i % 3) * 120} width={1100} height={1500 + (i % 3) * 120} fill={lit(tone, l)} />
                {Array.from({ length: 3 }, (_, f) =>
                  [0, 1, 2].map((c) => <rect key={`${f}${c}`} x={x + 120 + c * 330} y={-1300 + f * 400} width={180} height={250} fill={lit("#2a3440", l)} />),
                )}
                <rect x={x + 420} y={-380} width={240} height={380} fill={lit(darken(tone, 0.4), l)} />
              </g>
            );
          })}
        </Plane>
        <GroundStrip near={-20} far={9} color="#8a8680" light={l} />
        <Plane d={1.5}>
          <rect x={-8000} y={-20} width={16000} height={40} fill={lit("#b8b4a8", l)} />
        </Plane>
        <Plane d={0}>
          <Car x={carX} kind="sedan" color={STEVE_CAR} light={l} t={t} />
          {beat === "load" ? (
            <g>
              <rect x={-60} y={-250} width={170} height={110} rx={10} fill={lit("#a83a2a", l)} />
              <rect x={-30} y={-280} width={110} height={30} rx={8} fill={lit("#6a2a20", l)} />
            </g>
          ) : null}
          {beat !== "leave" ? <Person x={jack.x} look={JACK_TRIP} facing={jack.facing} light={l} pose={jack.p} /> : null}
          {beat !== "leave" && beat !== "part" ? <Person x={steve.x} look={STEVE} facing={steve.facing} light={l} pose={steve.p} /> : null}
          {rolling ? null : null}
        </Plane>
      </Stage>
    </Frame>
  );
};

export type CapBeat = "pour" | "raise";

/**
 * The narrator's nightcap, close: a bottle tipping over a glass by the
 * laptop, or the glass lifted into the screen's light. Cheers.
 */
export const Nightcap: React.FC<{ readonly beat: CapBeat }> = ({ beat }) => {
  const { t, dur } = useT();
  const l: Light = { ...L.laptop, amb: 0.35 };
  const zoom = keys(t, [[0, 1], [dur, 1.08]], EASE.drift);
  const tip = beat === "pour" ? ramp(t, 0.2, 1.0) * (1 - ramp(t, dur - 0.9, dur - 0.2)) : 0;
  const lift = beat === "raise" ? ramp(t, 0.15, 1.1, EASE.out) : 0;
  const level = beat === "pour" ? lerp(0.2, 0.65, ramp(t, 0.9, dur - 0.6)) : 0.6;
  const glassX = 900;
  const glassY = lerp(760, 470, lift);
  const sway = noise(t * 0.8, 4) * 6;
  const skin = JACK_NOW.skin ?? "#e8c2a2";
  const sleeve = JACK_NOW.top ?? "#56606e";
  return (
    <Frame grade={{ vignette: 1.2, grain: 0.48, temp: -0.35 }}>
      <AbsoluteFill style={{ backgroundColor: "#030406" }} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(960 540) scale(${zoom}) translate(-960 -540)`}>
          {/* the laptop's lid edge at the right, throwing its blue light */}
          <path d="M1500 1080 L1610 300 L1660 300 L1560 1080 Z" fill={lit("#8a8c90", l)} />
          <path d="M1505 1080 L1612 306" stroke="#cfe0ff" strokeWidth={6} opacity={0.8} />
          <circle cx={1500} cy={640} r={700} fill="#7aa0e8" opacity={0.12} style={{ mixBlendMode: "screen" }} />
          {/* the desk */}
          <rect x={0} y={790} width={1920} height={290} fill={lit("#3a2a20", l)} />
          <rect x={0} y={790} width={1920} height={10} fill={lit("#5a4030", l)} />
          {/* the glass: heavy-bottomed tumbler */}
          <g transform={`translate(${glassX + sway * lift} ${glassY})`}>
            <rect x={-80} y={-170} width={160} height={200} rx={8} fill="#ffffff" opacity={0.08} />
            <rect x={-74} y={30 - 190 * level} width={148} height={190 * level} fill={lit("#b8782a", l)} opacity={0.85} />
            <rect x={-74} y={30 - 190 * level} width={148} height={8} fill="#e0b060" opacity={0.5} />
            <rect x={-80} y={-170} width={160} height={200} rx={8} fill="none" stroke="#c8d8ff" strokeWidth={4} opacity={0.5} />
            <rect x={-80} y={14} width={160} height={16} fill="#ffffff" opacity={0.12} />
            <rect x={-60} y={-160} width={10} height={170} fill="#ffffff" opacity={0.18} />
          </g>
          {beat === "raise" ? (
            // the hand around the glass, sleeve running out of frame bottom-left
            <g transform={`translate(${glassX - 70 + sway * lift} ${glassY - 60})`}>
              <path d={`M-40 60 L-700 ${700 - lift * 120} L-560 ${820 - lift * 120} L20 160 Z`} fill={lit(sleeve, l)} />
              <ellipse cx={-10} cy={60} rx={70} ry={90} fill={lit(skin, l)} />
              {[0, 1, 2, 3].map((k) => (
                <rect key={k} x={-10} y={-10 + k * 38} width={150} height={30} rx={15} fill={lit(darken(skin, 0.06), l)} />
              ))}
              <rect x={-20} y={-60} width={40} height={70} rx={18} fill={lit(darken(skin, 0.1), l)} />
            </g>
          ) : null}
          {beat === "pour" ? (
            <g transform={`translate(${glassX + 80} ${glassY - 240}) rotate(${-lerp(20, 112, tip)})`}>
              <rect x={-60} y={-40} width={120} height={360} rx={18} fill={lit("#3a1e0a", l)} />
              <rect x={-24} y={-150} width={48} height={120} fill={lit("#3a1e0a", l)} />
              <rect x={-44} y={0} width={14} height={300} fill="#ffffff" opacity={0.12} />
              <rect x={-50} y={80} width={100} height={130} fill={lit("#c8b898", l)} opacity={0.7} />
            </g>
          ) : null}
          {beat === "pour" && tip > 0.85 ? (
            <path d={`M${glassX - 40} ${glassY - 250} q ${noise(t * 10, 3) * 6} 140 0 ${250 - 190 * level + 30}`} stroke={lit("#c8882a", l)} strokeWidth={14} fill="none" opacity={0.85} />
          ) : null}
          <Glow x={glassX} y={glassY - 60} r={260} color="#ffcf80" opacity={0.08} />
        </g>
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 70% at 55% 50%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.5) 80%, rgba(0,0,0,0.9) 100%)" }} />
    </Frame>
  );
};

void mix;

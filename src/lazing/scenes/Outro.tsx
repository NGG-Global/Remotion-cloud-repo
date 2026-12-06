import React from "react";
import { AbsoluteFill } from "remotion";
import { Sparkle } from "../../majesty/graphics";
import { inOut, kick, lerp, pop, ramp, rise } from "../../majesty/motion";
import { FACE } from "../../majesty/theme";
import { AlarmClock, DayTile, mix, STARS, Sun } from "../graphics";
import { Hammock } from "../Hammock";
import { BEAT, CUE, SCENE } from "../lyrics";
import { HUE } from "../theme";
import { WEEK } from "./Intro";

const SKY = ["#f9c951", "#f39a5a", "#d9583f", HUE.plum, HUE.night];

const sky = (p: number): string => {
  const x = Math.min(0.9999, Math.max(0, p)) * (SKY.length - 1);
  const i = Math.floor(x);
  return mix(SKY[i], SKY[i + 1], x - i);
};

/** The week is counted off two beats at a time over the first half of the solo. */
const tileAt = (i: number) => CUE.solo + 0.9 + i * BEAT * 2;

/**
 * The guitar outro: nothing left to sing, so the film does what the song is
 * about. The word stays in its hammock, the week is crossed off above it, and
 * the afternoon runs out — sun down, moon up — until the last chord, when the
 * calendar turns over to Monday and the alarm goes off.
 */
export const Outro: React.FC<{ t: number }> = ({ t }) => {
  const day = ramp(t, CUE.solo, CUE.final - 1.2);
  const dusk = ramp(day, 0.55, 1);
  const monday = t >= CUE.final;
  const jolt = kick(t, CUE.final, 0.25);
  const sway = 70 * Math.sin((t - CUE.solo) * (Math.PI / (BEAT * 4)));
  const beat = kick(CUE.solo + ((t - CUE.solo) % (BEAT * 2)), CUE.solo, 0.3);

  return (
    <AbsoluteFill style={{ background: sky(day), overflow: "hidden" }}>
      {STARS.map(([x, y, size, phase], i) => (
        <Sparkle
          key={i}
          x={x}
          y={y + 220}
          size={size}
          color={HUE.cream}
          scale={
            ramp(day, 0.72 + i * 0.015, 0.9 + i * 0.008) *
            (0.6 + 0.4 * Math.sin(t * 5 + phase))
          }
          rotate={t * 25}
        />
      ))}
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0 }}
      >
        <g
          transform={`translate(${lerp(960, 1010, day)} ${lerp(330, 1200, inOut(ramp(day, 0.05, 0.82)))})`}
        >
          <Sun
            r={150}
            turn={t * 16}
            color={mix(HUE.tomato, "#ffd27a", ramp(day, 0.3, 0.7))}
            pulse={beat}
          />
        </g>
        <g
          transform={`translate(1792 ${lerp(960, 140, inOut(ramp(day, 0.74, 1)))})`}
          opacity={ramp(day, 0.74, 0.8)}
        >
          <circle r={84} fill={HUE.cream} />
          <circle cx={30} cy={-20} r={70} fill={sky(day)} />
        </g>
        <rect
          x={0}
          y={900}
          width={1920}
          height={180}
          fill={mix(HUE.grass, "#121834", dusk)}
        />
        <rect x={0} y={894} width={1920} height={10} fill={HUE.ink} />
      </svg>

      <Hammock
        id="outro-hammock"
        t={t}
        sag={930 - 150 * jolt}
        sway={sway}
        word={1}
        shade={dusk}
        zFrom={monday ? undefined : CUE.solo + 0.4}
      />

      {WEEK.map((d, i) => {
        const at = tileAt(i);
        const isSunday = i === 6;
        const gone = isSunday
          ? 0
          : ramp(t, CUE.final - 0.9 + i * 0.05, CUE.final - 0.6 + i * 0.05);
        const centre = isSunday
          ? inOut(ramp(t, CUE.final - 0.9, CUE.final - 0.25))
          : 0;
        return (
          <div
            key={d.label}
            style={{
              position: "absolute",
              left: lerp(336 + i * 182, 880, centre),
              top: 44 + 520 * gone * gone + 20 * centre,
              opacity: 1 - gone,
              transformOrigin: "50% 100%",
              transform: `scale(${pop(t, at, 0.2, 2.6) * (1 + 0.35 * centre) * (1 + 0.1 * (isSunday ? beat * rise(t, at, 0.3) : 0))}) rotate(${(i % 2 === 0 ? -3 : 3) * (1 - centre) + 14 * (isSunday ? jolt * Math.sin(t * 60) : 0)}deg)`,
            }}
          >
            <DayTile
              label={d.label}
              color={isSunday && monday ? HUE.steel : d.color}
              size={156}
              next={isSunday && monday ? "MON" : undefined}
              torn={ramp(t, CUE.final, CUE.final + 0.4)}
            />
            {!isSunday && (
              <svg
                width={156}
                height={156}
                viewBox="0 0 156 156"
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  overflow: "visible",
                }}
              >
                <path
                  d="M24 52 L132 140 M132 52 L24 140"
                  fill="none"
                  stroke={HUE.tomato}
                  strokeWidth={15}
                  strokeLinecap="round"
                  pathLength={1}
                  strokeDasharray={1}
                  strokeDashoffset={1 - rise(t, at + BEAT, 0.25)}
                  opacity={t >= at + BEAT ? 1 : 0}
                />
              </svg>
            )}
          </div>
        );
      })}

      {monday && (
        <svg
          width={300}
          height={300}
          viewBox="-150 -160 300 300"
          style={{
            position: "absolute",
            left: 1150,
            top: 40,
            overflow: "visible",
            transform: `scale(${pop(t, CUE.final + 0.05, 0.16, 3)})`,
          }}
        >
          <AlarmClock
            r={88}
            ring={1 - ramp(t, CUE.final + 0.5, CUE.final + 0.9)}
            t={t}
          />
        </svg>
      )}

      <div
        style={{
          position: "absolute",
          left: 0,
          width: 1920,
          top: 968,
          textAlign: "center",
          fontFamily: FACE.serif,
          fontStyle: "italic",
          fontWeight: 400,
          fontSize: 42,
          letterSpacing: 1,
          color: HUE.cream,
          opacity: 0.9 * rise(t, CUE.solo + 8, 0.8),
        }}
      >
        Lazing on a Sunday Afternoon — Queen, 1975
      </div>

      <AbsoluteFill
        style={{
          background: HUE.black,
          opacity: ramp(t, SCENE.end - 0.5, SCENE.end - 0.05),
        }}
      />
    </AbsoluteFill>
  );
};

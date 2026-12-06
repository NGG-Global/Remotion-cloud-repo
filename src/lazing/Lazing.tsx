import React from "react";
import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Grain } from "../majesty/graphics";
import { rise } from "../majesty/motion";
import { registerLazingFonts } from "./fonts";
import { LEAD, SCENE } from "./lyrics";
import { Back } from "./scenes/Back";
import { Friday } from "./scenes/Friday";
import { Intro } from "./scenes/Intro";
import { Laze } from "./scenes/Laze";
import { London } from "./scenes/London";
import { Monday } from "./scenes/Monday";
import { Outro } from "./scenes/Outro";
import { Saturday } from "./scenes/Saturday";
import { Sunday } from "./scenes/Sunday";
import { Thursday } from "./scenes/Thursday";
import { Tuesday } from "./scenes/Tuesday";
import { Wednesday } from "./scenes/Wednesday";
import { HUE, LAZING_FPS } from "./theme";

registerLazingFonts();

export const LAZING_DURATION = Math.round((SCENE.end - LEAD) * LAZING_FPS);

/** The licensed recording is supplied locally and is not kept in the repository. */
export const LAZING_AUDIO = "lazing/lazing.mp3";

/**
 * Two frames of encoder delay (MP3 decode plus AAC priming, measured on the
 * first film) on top of the silence that opens the file.
 */
const AUDIO_TRIM_FRAMES = Math.round(LEAD * LAZING_FPS) + 2;

const Settle: React.FC<{
  t: number;
  at: number;
  children: React.ReactNode;
}> = ({ t, at, children }) => (
  <AbsoluteFill
    style={{ transform: `scale(${1.04 - 0.04 * rise(t, at, 0.3)})` }}
  >
    {children}
  </AbsoluteFill>
);

/**
 * "Lazing on a Sunday Afternoon" as kinetic typography: the song is a week,
 * so the film is a week planner — one sheet per day, each word placed on the
 * frame it is sung on. `t` throughout is time in the source file.
 */
export const Lazing: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps + LEAD;
  const scenes: [number, number, React.FC<{ t: number }>][] = [
    [SCENE.intro, SCENE.mon, Intro],
    [SCENE.mon, SCENE.tue, Monday],
    [SCENE.tue, SCENE.back, Tuesday],
    [SCENE.back, SCENE.laze, Back],
    [SCENE.laze, SCENE.wed, Laze],
    [SCENE.wed, SCENE.thu, Wednesday],
    [SCENE.thu, SCENE.london, Thursday],
    [SCENE.london, SCENE.fri, London],
    [SCENE.fri, SCENE.sat, Friday],
    [SCENE.sat, SCENE.sun, Saturday],
    [SCENE.sun, SCENE.outro, Sunday],
    [SCENE.outro, SCENE.end, Outro],
  ];

  return (
    <AbsoluteFill style={{ background: HUE.black }}>
      <Audio src={staticFile(LAZING_AUDIO)} trimBefore={AUDIO_TRIM_FRAMES} />
      {scenes.map(([from, to, Scene], i) =>
        t >= from && t < to ? (
          <Settle key={i} t={t} at={from}>
            <Scene t={t} />
          </Settle>
        ) : null,
      )}
      <Grain />
    </AbsoluteFill>
  );
};

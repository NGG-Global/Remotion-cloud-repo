import React from "react";
import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { registerMajestyFonts } from "./fonts";
import { Grain } from "./graphics";
import { CUE, SCENE } from "./lyrics";
import { rise } from "./motion";
import { Bubble } from "./scenes/Bubble";
import { Changes } from "./scenes/Changes";
import { Coin } from "./scenes/Coin";
import { Finale } from "./scenes/Finale";
import { Love } from "./scenes/Love";
import { Royal } from "./scenes/Royal";
import { Someday } from "./scenes/Someday";
import { Wine, WINE_FLOOD_END } from "./scenes/Wine";
import { FACE, INK, MAJESTY_FPS } from "./theme";

registerMajestyFonts();

export const HER_MAJESTY_DURATION = Math.round(SCENE.total * MAJESTY_FPS);

/** The licensed recording is supplied locally and is not kept in the repository. */
export const HER_MAJESTY_AUDIO = "majesty/her-majesty.mp3";

/**
 * The cues in `lyrics.ts` were timed against the decoded recording. Measured by
 * cross-correlating a finished render against the source, the encoded track
 * lands 66 ms late (MP3 decoder delay plus AAC priming), which is two frames.
 * Trimming two frames of the opening silence puts the vocal back on the cues,
 * and the final cut back on the last note.
 */
const AUDIO_LEAD_FRAMES = 2;

/** Each scene arrives a touch oversized and settles, so a cut lands like a press. */
const Settle: React.FC<{
  t: number;
  at: number;
  children: React.ReactNode;
}> = ({ t, at, children }) => (
  <AbsoluteFill
    style={{ transform: `scale(${1.045 - 0.045 * rise(t, at, 0.3)})` }}
  >
    {children}
  </AbsoluteFill>
);

/**
 * "Her Majesty" as kinetic typography: one scene per sung line, every word
 * placed on the frame it is sung, and the frame cut dead where the recording is.
 */
export const HerMajesty: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const within = (from: number, to: number) => t >= from && t < to;

  return (
    <AbsoluteFill style={{ background: INK.black }}>
      <Audio
        src={staticFile(HER_MAJESTY_AUDIO)}
        trimBefore={AUDIO_LEAD_FRAMES}
      />

      {within(SCENE.l1, SCENE.l2) && <Royal t={t} cue={CUE.l1} mode="intro" />}
      {within(SCENE.l2, SCENE.l3) && (
        <Settle t={t} at={SCENE.l2}>
          <Bubble t={t} />
        </Settle>
      )}
      {within(SCENE.l3, SCENE.l4) && <Coin t={t} />}
      {within(SCENE.l4, SCENE.l5) && (
        <Settle t={t} at={SCENE.l4}>
          <Changes t={t} />
        </Settle>
      )}
      {within(SCENE.l5, WINE_FLOOD_END) && (
        <Settle t={t} at={SCENE.l5}>
          <Love t={t} />
        </Settle>
      )}
      {within(SCENE.l6, SCENE.l7) && <Wine t={t} />}
      {within(SCENE.l7, SCENE.l8) && <Royal t={t} cue={CUE.l7} mode="tipsy" />}
      {within(SCENE.l8, SCENE.l9) && (
        <Settle t={t} at={SCENE.l8}>
          <Someday t={t} />
        </Settle>
      )}
      {within(SCENE.l9, SCENE.end) && <Finale t={t} />}

      {t < SCENE.end && <Grain />}

      {t >= SCENE.end && (
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            fontFamily: FACE.serif,
            fontStyle: "italic",
            fontWeight: 400,
            fontSize: 38,
            letterSpacing: 1,
            color: INK.paper,
            opacity: 0.75 * rise(t, SCENE.end + 0.45, 0.4),
          }}
        >
          Her Majesty — The Beatles, 1969
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

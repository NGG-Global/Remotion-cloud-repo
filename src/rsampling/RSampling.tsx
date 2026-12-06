import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, staticFile } from "remotion";
import "../fonts";
import { seconds } from "../theme";
import { Chrome } from "./Chrome";
import { Backdrop } from "./kit";
import { Bernoulli } from "./scenes/Bernoulli";
import { Intro } from "./scenes/Intro";
import { Normal } from "./scenes/Normal";
import { Sample } from "./scenes/Sample";
import { Seq } from "./scenes/Seq";
import { Strings } from "./scenes/Strings";
import { Uniform } from "./scenes/Uniform";
import { lin, useT } from "./time";

/** Length of the narration track, in seconds. */
export const R_SAMPLING_SECONDS = 567.95;

export const R_SAMPLING_DURATION = seconds(R_SAMPLING_SECONDS);

/** The narration stops mid-sentence, so the picture leaves with it. */
const FadeOut: React.FC = () => {
  const t = useT();
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#000",
        opacity: lin(t, R_SAMPLING_SECONDS - 0.9, R_SAMPLING_SECONDS - 0.05),
      }}
    />
  );
};

/**
 * Week 3 of "Programming foundations in psychology", part one: generating and
 * sampling data in R.
 *
 * Cut to the narration in `public/audio/r-sampling-narration.mp3`. Every cue
 * is a second of that track.
 */
export const RSampling: React.FC = () => (
  // Ligatures off: the code face would otherwise draw `<-` as an arrow, and a
  // student has to see the two characters they are going to type.
  <AbsoluteFill style={{ fontVariantLigatures: "none" }}>
    <Audio src={staticFile("audio/r-sampling-narration.mp3")} />
    <Backdrop />
    <Intro />
    <Seq />
    <Sample />
    <Strings />
    <Normal />
    <Uniform />
    <Bernoulli />
    <Chrome />
    <FadeOut />
  </AbsoluteFill>
);

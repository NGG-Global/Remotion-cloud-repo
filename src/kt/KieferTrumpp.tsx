import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import "../fonts";
import { ClockProvider } from "./engine/scene";
import { clamp } from "./engine/time";
import { C, FPS } from "./theme";
import { END_HOLD, SCENES, TOTAL_SECONDS } from "./timeline";

export const KT_DURATION = Math.ceil((TOTAL_SECONDS + END_HOLD) * FPS);

/** Cross-dissolve length between scenes, seconds. */
const XF = 0.5;

/**
 * "How the brain grounds abstract concepts" – an explainer of Kiefer &
 * Trumpp (2026), Cortex 204, 46–65.
 *
 * One narration track drives one timeline (timeline.ts). Only the scenes
 * live at the current frame are mounted, so a long film costs no more per
 * frame than a short one.
 */
export const KieferTrumpp: React.FC = () => {
  const frame = useCurrentFrame();
  const now = frame / FPS;
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <Audio src={staticFile("audio/kt-narration.mp3")} />
      {SCENES.map((sc, i) => {
        const end = i + 1 < SCENES.length ? SCENES[i + 1].at : TOTAL_SECONDS + END_HOLD;
        const xIn = i === 0 ? 0 : (sc.xf ?? XF);
        const nextXf = i + 1 < SCENES.length ? (SCENES[i + 1].xf ?? XF) : 0;
        if (now < sc.at - xIn / 2 || now >= end + nextXf / 2) return null;
        const a = xIn > 0 ? clamp((now - (sc.at - xIn / 2)) / xIn) : 1;
        const S = sc.C;
        return (
          <AbsoluteFill key={sc.id} style={{ opacity: a }}>
            <ClockProvider value={{ now, start: sc.at, end }}>
              <S />
            </ClockProvider>
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};

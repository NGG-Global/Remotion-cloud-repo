import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { ShotClockProvider, ShotFrame } from "../../gacy/engine/shot";
import { FPS, SHOTS, TOTAL_FRAMES, shotEnd } from "./timeline";

export const SHOWERS_EP2_DURATION = TOTAL_FRAMES;
export const SHOWERS_EP2_FPS = FPS;

const f = (s: number) => Math.round(s * FPS);

/**
 * "The Showers", part two: Jack goes looking for the place, and finds it.
 * Same engine and house rules as part one: one narration track, one
 * timeline (./timeline.ts), every cut in a pause of the voice, no
 * on-screen text.
 */
export const ShowersEp2: React.FC<{ readonly muted?: boolean }> = ({ muted = false }) => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    {muted ? null : <Audio src={staticFile("audio/showers-ep2-narration.mp3")} />}
    {SHOTS.map((shot, i) => {
      const lead = shot.enter?.kind === "dissolve" ? shot.enter.s / 2 : 0;
      const next = SHOTS[i + 1];
      const tail = next?.enter?.kind === "dissolve" ? next.enter.s / 2 : 0;
      const start = f(shot.at - lead);
      const end = Math.min(TOTAL_FRAMES, f(shotEnd(i) + tail));
      const C = shot.C;
      return (
        <Sequence key={shot.id} name={shot.id} from={start} durationInFrames={Math.max(1, end - start)}>
          <ShotClockProvider lead={lead} len={shotEnd(i) - shot.at}>
            <ShotFrame enter={shot.enter ?? { kind: "cut" }} exit={shot.exit ?? { kind: "cut" }}>
              <C />
            </ShotFrame>
          </ShotClockProvider>
        </Sequence>
      );
    })}
  </AbsoluteFill>
);

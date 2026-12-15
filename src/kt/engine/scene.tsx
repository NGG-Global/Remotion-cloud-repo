import React, { createContext, useContext } from "react";
import { AbsoluteFill } from "remotion";
import { C, H, W } from "../theme";

/**
 * Every scene reads absolute narration time. `now` is seconds into the MP3,
 * `start`/`end` are the scene's own bounds, so cues can be copied straight
 * from the transcript.
 */
export type Clock = { now: number; start: number; end: number };

const ClockCtx = createContext<Clock>({ now: 0, start: 0, end: 1 });

export const ClockProvider: React.FC<{ value: Clock; children: React.ReactNode }> = ({ value, children }) => (
  <ClockCtx.Provider value={value}>{children}</ClockCtx.Provider>
);

export const useClock = (): Clock => useContext(ClockCtx);

/** Full-frame stage: one SVG for drawing, HTML above it for text. */
export const Stage: React.FC<{
  children?: React.ReactNode;
  svg?: React.ReactNode;
  bg?: string;
}> = ({ children, svg, bg = C.bg }) => (
  <AbsoluteFill style={{ backgroundColor: bg, overflow: "hidden" }}>
    {svg !== undefined && (
      <svg
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        style={{ position: "absolute", left: 0, top: 0 }}
      >
        {svg}
      </svg>
    )}
    {children}
  </AbsoluteFill>
);

import type React from "react";
import { PART_A } from "./parts/partA";
import { PART_B } from "./parts/partB";
import { PART_C } from "./parts/partC";
import { PART_D } from "./parts/partD";
import { PART_E } from "./parts/partE";

export type SceneDef = {
  id: string;
  /** Narration second at which the scene takes over. */
  at: number;
  C: React.FC;
  /** Cross-dissolve into this scene, seconds (default 0.5). */
  xf?: number;
};

/** Length of the narration MP3. */
export const TOTAL_SECONDS = 2468.55;

/** Silent hold on the closing card after the narration ends, seconds. */
export const END_HOLD = 5;

/**
 * The whole film, in narration order. Each part lives in its own file so
 * chapters can be built independently.
 */
export const SCENES: SceneDef[] = [...PART_A, ...PART_B, ...PART_C, ...PART_D, ...PART_E].sort((a, b) => a.at - b.at);

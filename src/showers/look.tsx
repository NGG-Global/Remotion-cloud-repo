import React from "react";
import { AbsoluteFill } from "remotion";
import { Finish } from "../gacy/engine/look";
import { BENCH } from "./bench";

/**
 * The house finish for this film: heavier vignette and grain than the Gacy
 * cut, and an optional colour veil per story layer.
 */
export const Grade: React.FC<{
  readonly veil?: string;
  readonly veilAmt?: number;
  readonly vignette?: number;
  readonly grain?: number;
  readonly temp?: number;
  readonly lift?: number;
}> = ({ veil, veilAmt = 0, vignette = 0.85, grain = 0.42, temp = 0, lift = 0 }) => (
  <>
    {veil && veilAmt > 0 ? (
      <AbsoluteFill style={{ backgroundColor: veil, opacity: veilAmt, mixBlendMode: "soft-light", pointerEvents: "none" }} />
    ) : null}
    {lift > 0 ? <AbsoluteFill style={{ backgroundColor: "#000", opacity: lift, pointerEvents: "none" }} /> : null}
    <Finish grain={BENCH.noGrain ? 0 : grain} vignette={vignette} temp={temp} />
  </>
);

import React from "react";
import { AbsoluteFill } from "remotion";
import { planeScale, toScreen, type Cam } from "../../gacy/engine/camera";
import { BENCH } from "../bench";

/**
 * Darkness with holes in it.
 *
 * The scene is drawn fairly bright, then multiplied by a light map: an
 * ambient colour (what the dark is made of) plus a soft pool around every
 * light source, added together with a screen blend. Where no light falls,
 * the picture sinks to the ambient. That is what turns a lit set into a
 * room lit by twenty candles.
 *
 * Lamps are given in world coordinates on a plane at depth `d`, so pools
 * follow the camera and grow as it pushes in.
 */

export type Lamp = {
  readonly x: number;
  readonly y: number;
  readonly d?: number;
  /** Radius in world units on that plane. */
  readonly r: number;
  readonly color?: string;
  /** Brightness 0–1 (flicker goes here). */
  readonly k?: number;
  /** Vertical squash, for pools on a floor. */
  readonly squash?: number;
};

export const LightMap: React.FC<{
  readonly cam: Cam;
  readonly ambient: string;
  readonly lamps: readonly Lamp[];
  readonly amount?: number;
}> = ({ cam, ambient, lamps, amount = 1 }) => {
  if (amount <= 0 || BENCH.noLightmap) {
    return null;
  }
  return (
    <AbsoluteFill style={{ mixBlendMode: "multiply", isolation: "isolate", opacity: amount, pointerEvents: "none" }}>
      <AbsoluteFill style={{ backgroundColor: ambient }} />
      {lamps.map((l, i) => {
        const k = l.k ?? 1;
        if (k <= 0.01) {
          return null;
        }
        const s = planeScale(cam, l.d ?? 0);
        if (s <= 0) {
          return null;
        }
        const p = toScreen(cam, l.x, l.y, l.d ?? 0);
        const r = l.r * s;
        if (p.x + r < -50 || p.x - r > 1970 || p.y + r < -50 || p.y - r > 1130) {
          return null;
        }
        const c = l.color ?? "#ffb070";
        const ry = r * (l.squash ?? 1);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: p.x - r,
              top: p.y - ry,
              width: r * 2,
              height: ry * 2,
              borderRadius: "50%",
              background: `radial-gradient(closest-side, ${c} 0%, ${c} 18%, ${c}99 45%, ${c}33 72%, ${c}00 100%)`,
              opacity: Math.min(1, k),
              mixBlendMode: "screen",
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

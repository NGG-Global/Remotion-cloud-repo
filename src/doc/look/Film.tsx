import React, { useMemo } from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { hash } from "../theme";

/**
 * Fine monochrome grain baked once into a tile (public/doc/grain.png). The
 * tile is re-positioned by a hash of the frame number so the grain crawls the
 * way film grain does, without re-rasterising the noise every frame.
 *
 * The tile is the same fractal noise the grain used to be drawn from (an SVG
 * feTurbulence, seed 7), baked into white and black speckles with their own
 * alpha and composited with normal blending. The earlier `overlay` blend
 * forced the whole frame through an extra compositing pass and cost about a
 * third of every frame's render time. The speckles are weighted so the grain
 * keeps the overlay's strength in this film's dark and middle tones (within
 * half a level of 255) without lifting the blacks.
 */
const GRAIN = staticFile("doc/grain.png");
/** Strongest speckle in the tile, as a fraction of the old overlay grain's. */
const GRAIN_GAIN = 0.2633;
/** Plain white at this fraction of the flicker matches soft-light white at b ≈ 0.2. */
const SOFT_LIGHT_MATCH = 0.3;

type FilmProps = {
  /** Grain strength, 0-1. */
  readonly grain?: number;
  /** Vignette strength, 0-1. */
  readonly vignette?: number;
  /** Gaslight flicker amplitude, 0-1. Subtle at 0.3. */
  readonly flicker?: number;
  /** Occasional hairline scratches and dust, for archival material. */
  readonly scratches?: boolean;
};

/**
 * Photographic finish laid over a scene: grain, a vignette to hold the eye
 * centre-frame, a slow gaslight flicker, and optional scratches.
 */
export const Film: React.FC<FilmProps> = ({
  grain = 0.09,
  vignette = 0.75,
  flicker = 0,
  scratches = false,
}) => {
  const frame = useCurrentFrame();

  const jitterX = Math.floor(hash(frame) * 256);
  const jitterY = Math.floor(hash(frame + 1000) * 256);

  const flick = useMemo(() => {
    if (flicker <= 0) return 0;
    const slow = Math.sin(frame * 0.21) * 0.5 + Math.sin(frame * 0.53) * 0.3;
    const fast = (hash(frame) - 0.5) * 0.6;
    return (slow + fast) * 0.06 * flicker;
  }, [frame, flicker]);

  const scratchLines = useMemo(() => {
    if (!scratches) return [];
    const lines: { x: number; o: number; w: number }[] = [];
    for (let i = 0; i < 3; i++) {
      // Each scratch lives for a handful of frames then jumps elsewhere.
      const life = 5 + Math.floor(hash(i * 77) * 9);
      const slot = Math.floor(frame / life);
      const visible = hash(slot * 13 + i * 101) > 0.72;
      if (!visible) continue;
      lines.push({
        x: hash(slot * 31 + i * 7) * 1920,
        o: 0.08 + hash(slot * 3 + i) * 0.12,
        w: hash(slot + i * 5) > 0.5 ? 1 : 2,
      });
    }
    return lines;
  }, [frame, scratches]);

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {flicker > 0 ? (
        // Normal blending only: a blend mode on a full-frame layer forces the
        // whole picture through an extra compositing pass. Black at opacity a
        // is exactly what `multiply` with black gave. White is scaled by
        // SOFT_LIGHT_MATCH to stand in for the `soft-light` it replaces,
        // which brightens about 0.3 as much as plain white does in this
        // film's shadows and lower mid-tones.
        <AbsoluteFill
          style={{
            backgroundColor: flick > 0 ? "#ffffff" : "#000000",
            opacity: flick > 0 ? flick * SOFT_LIGHT_MATCH : -flick,
          }}
        />
      ) : null}

      <AbsoluteFill
        style={{
          background: `radial-gradient(80% 70% at 50% 48%, transparent 45%, rgba(0,0,0,${0.9 * vignette}) 100%)`,
        }}
      />

      {scratchLines.map((l, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: l.x,
            width: l.w,
            background: "rgba(255,255,255,1)",
            opacity: l.o,
          }}
        />
      ))}

      {/* Preload through <Img> so no frame is captured before the tile exists. */}
      <Img
        src={GRAIN}
        style={{ position: "absolute", width: 1, height: 1, opacity: 0 }}
      />
      <AbsoluteFill
        style={{
          // The tile is loaded through the <Img> above, which holds the render
          // until it has arrived, so this reference never paints early.
          // eslint-disable-next-line @remotion/no-background-image
          backgroundImage: `url(${GRAIN})`,
          backgroundRepeat: "repeat",
          backgroundPosition: `${jitterX}px ${jitterY}px`,
          opacity: grain * GRAIN_GAIN,
        }}
      />
    </AbsoluteFill>
  );
};

import React, { useLayoutEffect, useRef } from "react";
import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { TRACK_SECONDS } from "./audio";
import { createRenderer, type Director, type Renderer } from "./renderer";

/** Delivery format: 720p. 60 fps, because the stutters in the track run at 10-16 Hz. */
export const FILM_FORMAT = { width: 1280, height: 720, fps: 60 } as const;
export const FILM_DURATION = Math.ceil(TRACK_SECONDS * FILM_FORMAT.fps);

/**
 * A film drawn by shaders from the analysed track, with the track under it.
 * The director decides what each frame is.
 */
export const Film: React.FC<{ director: Director }> = ({ director }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const canvas = useRef<HTMLCanvasElement>(null);
  const renderer = useRef<Renderer | null>(null);

  useLayoutEffect(() => {
    if (!canvas.current) return;
    if (!renderer.current) {
      renderer.current = createRenderer(canvas.current, director);
    }
    renderer.current.render(frame / fps);
  }, [frame, fps, director]);

  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <canvas
        ref={canvas}
        width={width}
        height={height}
        style={{ width, height, display: "block" }}
      />
      <Audio src={staticFile("audio/gbb21-elimination.mp3")} />
    </AbsoluteFill>
  );
};

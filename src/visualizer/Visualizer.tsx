import React, { useLayoutEffect, useRef } from "react";
import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { TRACK_SECONDS } from "./audio";
import { createRenderer, type Renderer } from "./renderer";

/** Delivery format: 720p. 60 fps, because the stutters in the track run at 10-16 Hz. */
export const VISUALIZER_FORMAT = { width: 1280, height: 720, fps: 60 } as const;
export const VISUALIZER_DURATION = Math.ceil(
  TRACK_SECONDS * VISUALIZER_FORMAT.fps,
);

/**
 * An audio-reactive film for "GBB21 Elimination". No footage and no type: every
 * frame is drawn by shaders from the analysed track.
 */
export const Visualizer: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const canvas = useRef<HTMLCanvasElement>(null);
  const renderer = useRef<Renderer | null>(null);

  useLayoutEffect(() => {
    if (!canvas.current) return;
    if (!renderer.current) renderer.current = createRenderer(canvas.current);
    renderer.current.render(frame / fps);
  }, [frame, fps]);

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

import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { useStaticJson } from "./useStaticJson";

/** `cutout.json`, as written by `npm run cutout` (tools/ml/segment.py). */
type CutoutMeta = {
  readonly width: number;
  readonly height: number;
  readonly bbox: readonly [number, number, number, number] | null;
};

type ParallaxStillProps = {
  /** Folder under `public/` holding plate.png, subject.png and cutout.json. */
  readonly dir: string;
  /** Zoom added to the plate over the move: 0.06 is a 6% push. */
  readonly push?: number;
  /** Horizontal camera travel over the move, as a fraction of frame width. Negative travels left. */
  readonly drift?: number;
  /**
   * How much more the subject moves than the plate. 1 is flat (an ordinary
   * Ken Burns); 1.5-2 reads as a figure standing well forward of the scene.
   * Above that the painted-out area behind the subject starts to show.
   */
  readonly depth?: number;
  /** Image-space point (0-1) held centre frame. Defaults to the subject's centre. */
  readonly focus?: readonly [number, number];
  /** Frames to wait before the move starts. */
  readonly delay?: number;
  /** Frames the move takes; defaults to the rest of the sequence. */
  readonly duration?: number;
  /** CSS filter for both layers, so the grade stays matched. */
  readonly filter?: string;
  /**
   * Rendered between the plate and the subject, in frame coordinates: a
   * title the subject stands in front of, a date, haze.
   */
  readonly children?: React.ReactNode;
};

/**
 * 2.5D parallax on a still: the plate and the subject SAM 2 cut out of it,
 * moved at different rates so the subject separates from the scene.
 *
 * At the start of the move both layers coincide exactly, so the first frame
 * is the untouched photograph; the separation grows with the move. Both
 * layers share one transform apart from the parallax term, so they cannot
 * drift out of register.
 */
export const ParallaxStill: React.FC<ParallaxStillProps> = ({
  dir,
  push = 0.07,
  drift = 0.025,
  depth = 1.7,
  focus,
  delay = 0,
  duration,
  filter,
  children,
}) => {
  const meta = useStaticJson<CutoutMeta>(`${dir}/cutout.json`);
  const frame = useCurrentFrame();
  const { width: W, height: H, durationInFrames } = useVideoConfig();
  if (!meta) {
    return null;
  }

  const span = Math.max(1, duration ?? durationInFrames - delay);
  const t = interpolate(frame, [delay, delay + span], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.42, 0, 0.58, 1),
  });

  const { width: iw, height: ih, bbox } = meta;
  const [fx, fy] =
    focus ??
    (bbox
      ? [(bbox[0] + bbox[2]) / 2 / iw, (bbox[1] + bbox[3]) / 2 / ih]
      : ([0.5, 0.5] as const));

  // Smallest scale that covers the frame, with room for the plate's travel.
  const cover = Math.max(W / iw, H / ih) * (1 + Math.abs(drift) + 0.01);

  const place = (zoom: number, pan: number) => {
    const s = cover * zoom;
    const x = W / 2 - fx * iw * s - pan;
    const y = H / 2 - fy * ih * s;
    return { s, x, y };
  };

  const plate = place(1 + push * t, drift * W * t);
  // Hold the plate over the frame; the subject takes the same correction so
  // the two stay registered.
  const cx = Math.min(0, Math.max(W - iw * plate.s, plate.x)) - plate.x;
  const cy = Math.min(0, Math.max(H - ih * plate.s, plate.y)) - plate.y;
  const subject = place(1 + push * depth * t, drift * depth * W * t);

  const layer = (src: string, p: { s: number; x: number; y: number }) => (
    <Img
      src={staticFile(`${dir}/${src}`)}
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: iw,
        height: ih,
        maxWidth: "none",
        transformOrigin: "0 0",
        transform: `translate(${p.x + cx}px, ${p.y + cy}px) scale(${p.s})`,
        filter,
      }}
    />
  );

  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#000" }}>
      {layer("plate.png", plate)}
      {children ? <AbsoluteFill>{children}</AbsoluteFill> : null}
      {layer("subject.png", subject)}
    </AbsoluteFill>
  );
};

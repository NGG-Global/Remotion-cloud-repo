import React from "react";
import {
  AbsoluteFill,
  OffthreadVideo,
  staticFile,
  useVideoConfig,
} from "remotion";

type TransparentVideoProps = {
  /** File under `public/`: a VP9 WebM with alpha, as `npm run track` and `npm run mc:render` write. */
  readonly src: string;
  /** Frames of the clip to skip. */
  readonly trimBefore?: number;
  readonly style?: React.CSSProperties;
};

/**
 * A clip with an alpha channel, composited over whatever is beneath it.
 *
 * `transparent` makes Remotion extract the frames as PNG rather than JPEG, so
 * the alpha survives; without it the clear areas render black. That costs
 * some render time, so leave it to clips that actually carry alpha.
 */
export const TransparentVideo: React.FC<TransparentVideoProps> = ({
  src,
  trimBefore,
  style,
}) => (
  // Its own AbsoluteFill: an overlay must not take part in its parent's flex
  // layout, or a full-height sibling pushes it out of frame.
  <AbsoluteFill>
    <OffthreadVideo
      src={staticFile(src)}
      transparent
      muted
      trimBefore={trimBefore}
      style={{ width: "100%", height: "100%", objectFit: "cover", ...style }}
    />
  </AbsoluteFill>
);

type SubjectInFrontProps = {
  /** The original footage, under `public/`. */
  readonly footage: string;
  /** The matte `npm run track` wrote for that footage. */
  readonly matte: string;
  /** The --from the matte was tracked from, in seconds into the footage. */
  readonly fromSeconds?: number;
  readonly muted?: boolean;
  /** Placed between the footage and the subject: type the subject walks in front of. */
  readonly children?: React.ReactNode;
};

/**
 * Footage with something slotted behind its subject: the footage, then the
 * children, then the subject again on top, cut out by its SAM 2 matte.
 * Both clips start at the same source frame, so they stay in register.
 */
export const SubjectInFront: React.FC<SubjectInFrontProps> = ({
  footage,
  matte,
  fromSeconds = 0,
  muted = true,
  children,
}) => {
  const { fps } = useVideoConfig();
  const trim = Math.round(fromSeconds * fps);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill>
        <OffthreadVideo
          src={staticFile(footage)}
          muted={muted}
          trimBefore={trim > 0 ? trim : undefined}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </AbsoluteFill>
      {children ? <AbsoluteFill>{children}</AbsoluteFill> : null}
      <TransparentVideo src={matte} />
    </AbsoluteFill>
  );
};

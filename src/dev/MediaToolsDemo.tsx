import { Audio } from "@remotion/media";
import React from "react";
import {
  AbsoluteFill,
  Img,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { fontFamily, uiFontFamily } from "../fonts";
import { SubjectInFront, TransparentVideo } from "../media/AlphaVideo";
import { ParallaxStill } from "../media/Parallax";
import { WordCaptions } from "../media/WordCaptions";
import { seconds } from "../theme";

/**
 * Development-only reel: one section per prep tool, each built from that
 * tool's output in public/. It is the reference for wiring the tools into a
 * real episode, and a quick way to see that all three still work. Not part of
 * any delivered video. See docs/ML_TOOLS.md.
 */

const CUTOUT = "ml-demo/cutouts/dorset-street-1902";

const SECTIONS = {
  parallax: { from: 0, len: seconds(7) },
  motionCanvas: { from: seconds(7), len: seconds(5.2) },
  tracked: { from: seconds(12.2), len: seconds(3) },
  captions: { from: seconds(15.2), len: seconds(12) },
};

export const MEDIA_TOOLS_DEMO_DURATION =
  SECTIONS.captions.from + SECTIONS.captions.len;

/** Which tool made the section, top left. */
const Tag: React.FC<{ text: string }> = ({ text }) => (
  <div
    style={{
      position: "absolute",
      left: 56,
      top: 48,
      fontFamily: uiFontFamily,
      fontSize: 26,
      fontWeight: 500,
      letterSpacing: "0.04em",
      color: "rgba(247,243,236,0.85)",
      background: "rgba(12,10,8,0.55)",
      padding: "8px 16px",
      borderRadius: 6,
    }}
  >
    {text}
  </div>
);

const FadeIn: React.FC<{ children: React.ReactNode; frames?: number }> = ({
  children,
  frames = 12,
}) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, frames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>;
};

/** The street name, set behind the woman SAM 2 cut out of the photograph. */
const StreetTitle: React.FC = () => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [15, 40], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        position: "absolute",
        left: 500,
        top: 430,
        width: 1000,
        direction: "rtl",
        textAlign: "center",
        fontFamily,
        color: "#f7f3ec",
        opacity,
        textShadow: "0 4px 30px rgba(0,0,0,0.55)",
      }}
    >
      <div style={{ fontSize: 176, fontWeight: 700, lineHeight: 1 }}>
        רחוב דורסט
      </div>
      <div style={{ fontSize: 56, fontWeight: 400, marginTop: 18 }}>
        לונדון, 1902
      </div>
    </div>
  );
};

export const MediaToolsDemo: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0c0a08" }}>
      <Sequence
        name="SAM 2: parallax still"
        from={SECTIONS.parallax.from}
        durationInFrames={SECTIONS.parallax.len}
      >
        <ParallaxStill
          dir={CUTOUT}
          push={0.08}
          drift={0.02}
          depth={1.8}
          filter="sepia(0.25) contrast(1.05)"
        >
          <StreetTitle />
        </ParallaxStill>
        <Tag text="SAM 2 · cut-out + 2.5D parallax, title between the layers" />
      </Sequence>

      <Sequence
        name="Motion Canvas: timeline"
        from={SECTIONS.motionCanvas.from}
        durationInFrames={SECTIONS.motionCanvas.len}
      >
        <FadeIn>
          <AbsoluteFill>
            <Img
              src={staticFile("archive/dorset-street-1902.jpg")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                filter: "brightness(0.32) blur(6px)",
              }}
            />
          </AbsoluteFill>
          <TransparentVideo src="motion-canvas/timeline-1888.webm" />
        </FadeIn>
        <Tag text="Motion Canvas · rendered headless, alpha over a Remotion plate" />
      </Sequence>

      <Sequence
        name="SAM 2: tracked matte"
        from={SECTIONS.tracked.from}
        durationInFrames={SECTIONS.tracked.len}
      >
        <SubjectInFront
          footage="ml-demo/footage/dorset-push.mp4"
          matte="ml-demo/footage/dorset-push.matte.webm"
        >
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 260,
              textAlign: "center",
              fontFamily: uiFontFamily,
              fontSize: 380,
              fontWeight: 800,
              letterSpacing: "-0.02em",
              color: "rgba(232,161,136,0.92)",
            }}
          >
            1902
          </div>
        </SubjectInFront>
        <Tag text="SAM 2 · subject tracked through footage, type behind her" />
      </Sequence>

      <Sequence
        name="WhisperX: captions"
        from={SECTIONS.captions.from}
        durationInFrames={SECTIONS.captions.len}
      >
        <ParallaxStill
          dir={CUTOUT}
          push={0.05}
          drift={-0.015}
          depth={1.5}
          filter="brightness(0.42) sepia(0.3)"
        />
        <Audio src={staticFile("audio/jack-narration.mp3")} />
        <WordCaptions src="audio/jack-narration.words.json" />
        <Tag text="WhisperX · word timings force-aligned to the script" />
      </Sequence>
    </AbsoluteFill>
  );
};

import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { C } from "../theme";

/** The workshop stage: near-black with a faint lift in the middle. */
export const StageBg: React.FC<{ readonly tint?: string }> = ({ tint }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse 70% 60% at 50% 45%, ${tint ?? C.stageLift} 0%, ${C.stage} 75%)`,
    }}
  />
);

/** Film grain from a tiled noise plate, re-seeded every frame. */
export const Grain: React.FC<{ readonly opacity?: number }> = ({ opacity = 0.07 }) => {
  const f = useCurrentFrame();
  const x = (f * 73) % 256;
  const y = (f * 151) % 256;
  const tile = staticFile("gacy/grain.png");
  return (
    <AbsoluteFill style={{ opacity, mixBlendMode: "overlay", pointerEvents: "none" }}>
      {/* Preload through <Img> so no frame is captured before the tile exists. */}
      <Img src={tile} style={{ position: "absolute", width: 1, height: 1, opacity: 0 }} />
      <div
        style={{
          position: "absolute",
          inset: -256,
          // Loaded through the <Img> above, which holds the render until it arrives.
          // eslint-disable-next-line @remotion/no-background-image
          backgroundImage: `url(${tile})`,
          backgroundRepeat: "repeat",
          transform: `translate(${x}px, ${y}px)`,
        }}
      />
    </AbsoluteFill>
  );
};

export const Vignette: React.FC<{ readonly strength?: number }> = ({ strength = 0.55 }) => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      background: `radial-gradient(ellipse 85% 80% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,${strength}) 100%)`,
    }}
  />
);

/** Plain black, for darkness that has to be total. */
export const Black: React.FC<{ readonly opacity: number }> = ({ opacity }) =>
  opacity <= 0 ? null : <AbsoluteFill style={{ background: "#000", opacity }} />;

/** A window-like card: a screenshot or panel sitting on the stage. */
export const Card: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  readonly radius?: number;
  readonly children?: React.ReactNode;
  readonly style?: React.CSSProperties;
}> = ({ x, y, w, h, radius = 10, children, style }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      height: h,
      borderRadius: radius,
      overflow: "hidden",
      boxShadow: "0 30px 80px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.08)",
      ...style,
    }}
  >
    {children}
  </div>
);

export const Pic: React.FC<{
  readonly src: string;
  readonly style?: React.CSSProperties;
}> = ({ src, style }) => (
  <Img src={staticFile(src)} style={{ maxWidth: "none", position: "absolute", left: 0, top: 0, ...style }} />
);

import React from "react";
import type { CalculateMetadataFunction } from "remotion";
import { Escrow, type EscrowProps } from "./Escrow";
import { FRAME } from "./look";
import { Mixer, type MixerProps } from "./Mixer";
import { Network, type NetworkProps } from "./Network";
import { Overlay, type OverlayProps } from "./Overlay";
import { Reveal, type RevealProps } from "./Reveal";
import { Tor, type TorProps } from "./Tor";

/**
 * One explanatory documentary shot. A production's timeline
 * renders each graphic shot through this composition with its own props, so
 * every shot is a separate, cacheable render of an exact length.
 */
export type GraphicProps =
  | { scene: "network"; seconds: number; params: NetworkProps }
  | { scene: "tor"; seconds: number; params: TorProps }
  | { scene: "escrow"; seconds: number; params: EscrowProps }
  | { scene: "mixer"; seconds: number; params: MixerProps }
  | { scene: "reveal"; seconds: number; params: RevealProps }
  | { scene: "overlay"; seconds: number; params: OverlayProps };

export const docGraphicDefaults: GraphicProps = {
  scene: "network",
  seconds: 8,
  params: {
    events: [
      { type: "emerge", count: 160, at: 0.2, dur: 3 },
      { type: "link", at: 2, dur: 2 },
      { type: "hub", id: "a", x: 0.5, y: 0.5, r: 0.3, at: 4 },
      { type: "join", hub: "a", count: 120, at: 4.5, dur: 3 },
    ],
  },
};

export const calculateGraphicMetadata: CalculateMetadataFunction<
  GraphicProps
> = ({ props }) => ({
  durationInFrames: Math.max(1, Math.round(props.seconds * FRAME.FPS)),
});

export const DocGraphic: React.FC<GraphicProps> = (props) => {
  switch (props.scene) {
    case "network":
      return <Network {...props.params} />;
    case "tor":
      return <Tor {...props.params} />;
    case "escrow":
      return <Escrow {...props.params} />;
    case "mixer":
      return <Mixer {...props.params} />;
    case "reveal":
      return <Reveal {...props.params} />;
    case "overlay":
      return <Overlay {...props.params} />;
  }
};

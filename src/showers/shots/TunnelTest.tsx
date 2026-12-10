import React from "react";
import { AbsoluteFill } from "remotion";
import { useShot } from "../../gacy/engine/shot";
import { EASE, keys } from "../../gacy/engine/time";
import { STAND, walk } from "../../gacy/rig/pose";
import { FRIENDS } from "../cast";
import { Tunnel, rib } from "../kit/tunnel";
import { Grade } from "../look";

export const TunnelWalk: React.FC = () => {
  const { t } = useShot();
  const z = keys(t, [[0, 0], [12, 8]], EASE.linear);
  const r = rib(z + 1.5);
  const cam = { x: r.cx, y: 1.55, z };
  const figures = FRIENDS.slice(1, 4).map((look, i) => {
    const fz = z + 2.2 + i * 1.1;
    return { z: fz, x: (i - 1) * 0.3, look, pose: walk(STAND, (t * 0.75 + i * 0.3) % 1) };
  });
  return (
    <AbsoluteFill>
      <Tunnel cam={cam} t={t} figures={figures} door={{ z: 30 }} />
      <Grade />
    </AbsoluteFill>
  );
};

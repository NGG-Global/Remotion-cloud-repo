import React from "react";
import { AbsoluteFill } from "remotion";
import { useShot } from "../../gacy/engine/shot";
import { pose, SIT, type Pose } from "../../gacy/rig/pose";
import { Grade } from "../look";

/**
 * Small helpers shared by every scene file.
 *
 * Most shots in this film are one set seen through a camera move, so a
 * scene file exports a handful of parameterised set components and the
 * timeline binds them to the voice with `mk`.
 */

/** Binds props to a component so the timeline can hold it as a shot. */
export const mk = <P extends object>(C: React.FC<P>, p: P, name?: string): React.FC => {
  const S: React.FC = () => <C {...p} />;
  S.displayName = name ?? C.displayName ?? C.name;
  return S;
};

export type GradeProps = React.ComponentProps<typeof Grade>;

/** Picture plus the house finish. */
export const Frame: React.FC<{ readonly grade?: GradeProps; readonly children: React.ReactNode }> = ({ grade, children }) => (
  <AbsoluteFill>
    {children}
    <Grade {...grade} />
  </AbsoluteFill>
);

export const useT = () => useShot();

/** Sitting on the floor, legs out in front (hide them with a sleeping bag or a blanket). */
export const FLOOR_SIT: Pose = pose({ nearThigh: 84, nearKnee: 14, farThigh: 80, farKnee: 22, lean: 8, neck: 4 }, SIT);

/** Pixel offset that puts a FLOOR_SIT person's seat on the floor, per build. */
export const floorY = (build?: string) => (build === "child" ? 58 : 84);

/** A storybook cast for imagined scenes: warm paper veil and a lift. */
export const TALE: GradeProps = { veil: "#d8a060", veilAmt: 0.55, vignette: 1, grain: 0.6, temp: 0.4 };
/** Mays' story, at night. */
export const NIGHT: GradeProps = { veil: "#3a4a7a", veilAmt: 0.18, vignette: 0.85, grain: 0.45, temp: -0.25 };

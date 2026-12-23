import React from "react";
import { Composition } from "remotion";
import * as A from "./allegory";
import * as B from "./allegory2";
import * as K from "./book";
import * as M from "./maps";

/** Animated passages of the Beria documentary. Footage and stills are cut in FFmpeg (productions/beria). */
const S: [string, React.FC, number][] = [
  ["Shelf", K.Shelf, 9],
  ["CutPage", K.CutPage, 8.2],
  ["BeringPage", K.BeringPage, 7.5],
  ["OldPage", K.OldPage, 8.2],
  ["CloseBook", K.CloseBook, 6.4],
  ["MapBirth", M.MapBirth, 16],
  ["MapCamps", M.MapCamps, 7],
  ["MapAmnesty", () => <M.MapCamps reprise />, 10],
  ["MapDeport", M.MapDeport, 12],
  ["Windows", A.Windows, 7.2],
  ["Door", A.Door, 7],
  ["DoorShut", () => <A.Door shut />, 8],
  ["Network", A.Network, 18.4],
  ["Drawers", A.Drawers, 8.6],
  ["Tree", A.Tree, 6.3],
  ["Boundary", A.Boundary, 11.6],
  ["Ledger", A.Ledger, 21.5],
  ["Count", B.Count, 8.4],
  ["Family", B.Family, 12.2],
  ["Doors", B.Doors, 14.4],
  ["Table", B.Table, 15.6],
  ["Machine", B.Machine, 12.2],
  ["Signature", B.Signature, 6],
];
export const BeriaRoot: React.FC = () => (
  <>
    {S.map(([id, component, sec]) => (
      <Composition
        key={id}
        id={id}
        component={component}
        width={1280}
        height={720}
        fps={24}
        durationInFrames={Math.round(sec * 24)}
        calculateMetadata={({ props }) => {
          const s = (props as { sec?: number }).sec;
          return s ? { durationInFrames: Math.round(s * 24) } : {};
        }}
      />
    ))}
  </>
);

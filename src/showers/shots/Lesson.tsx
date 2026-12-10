import React from "react";
import { Plane, Stage, type Cam } from "../../gacy/engine/camera";
import { type Light } from "../../gacy/engine/color";
import { Haze } from "../../gacy/engine/look";
import { EASE, clamp, lerp, noise, ramp } from "../../gacy/engine/time";
import { Person } from "../../gacy/rig/Person";
import { SIT, STAND, WRITE_SEATED, blend, gesture, idle, pose, talk, walk, walkBetween, type Pose } from "../../gacy/rig/pose";
import { ANNIE, JACK_TEEN, MAYS, MAYS_SWEATER } from "../cast";
import { BackWall, CLASS, ClassFloor, seatLook as seatLookFor, FloorCandles, Pumpkin, Row, Stool, TeacherDesk, candleLight, lessonLamps, type ClassMode, type SeatState } from "../kit/classroom";
import { LightMap } from "../kit/lightmap";
import { L } from "../palette";
import { Frame, useT } from "./common";

/**
 * Mays' classroom in all its states: an ordinary day, the week of
 * Halloween, the candlelit lesson, and the lights coming back on.
 *
 * Students face right, toward the front of the room; Mays faces them.
 * Annie sits in the middle row (row 1, seat 2), Jack in the front row
 * nearest the camera (row 2, seat 2).
 */

export type MaysAt = "chair" | "chairStill" | "desk" | "walk" | "onDesk" | "board" | "glare" | "none";
export type Beat = "none" | "enter" | "leave" | "annieHand" | "annieDown" | "cheer" | "rapt" | "annieKnees" | "clown" | "bored" | "laugh" | "grin" | "theories";
export type ClassFrame = "wide" | "mays" | "annie" | "jack" | "rows" | "pumpkin" | "desk" | "deskClose" | "deskTight" | "windows" | "door" | "board" | "floor";

const SEAT_ANNIE = { row: 1, col: 2 } as const;
const SEAT_JACK = { row: 2, col: 2 } as const;
const MAYS_DESK_X = 1520;

const lightFor = (mode: ClassMode, t: number, dusk: boolean): Light => {
  if (mode === "candle") {
    return candleLight({ ...L.candle, amb: 0.18 }, t);
  }
  if (dusk) {
    return { key: "#ffb87a", ambient: "#2a2030", amb: 0.3, desat: 0.1 };
  }
  return mode === "after" ? L.fluoroClass : L.schoolDay;
};

/** Seat overrides for a beat, per row. */
const seatsFor = (beat: Beat, t: number, row: number, mode: ClassMode): Record<number, SeatState> => {
  const out: Record<number, SeatState> = {};
  const all = (f: (c: number) => Pose) => {
    for (let c = 0; c < CLASS.rows[row].xs.length; c++) {
      out[c] = { pose: f(c) };
    }
  };
  const seed = (c: number) => row * 10 + c;
  if (beat === "laugh" || beat === "grin") {
    all((c) => idle(pose({ smile: 1, mouth: beat === "laugh" ? 0.5 + Math.abs(Math.sin(t * 6 + c)) * 0.3 : 0, lean: -4 + Math.sin(t * 5 + c) * 4, turn: 0.4 }, SIT), t, seed(c), 0.8));
  }
  if (beat === "clown") {
    all((c) => idle(pose({ smile: 1, mouth: 0.6 + Math.abs(Math.sin(t * 7 + c)) * 0.3, lean: -8 + Math.sin(t * 6 + c) * 6, turn: 0.1 }, SIT), t, seed(c), 0.8));
  }
  if (beat === "bored") {
    all((c) => idle(pose({ lean: c % 2 ? -6 : 14, neck: -8, nearUpper: 30, nearFore: 140, lids: 0.45, turn: 0.4 }, SIT), t, seed(c), 0.4));
  }
  if (beat === "cheer") {
    all((c) => idle(pose({ smile: 1, mouth: 0.3, nearUpper: 70 + Math.sin(t * 5 + c) * 20, nearFore: 60, lean: 4 }, SIT), t, seed(c), 0.8));
  }
  if (beat === "rapt") {
    all((c) => idle(pose({ lean: 20, neck: 8, brow: 1, mouth: 0.15, nearUpper: 28, nearFore: 96, turn: 0.5 }, SIT), t, seed(c), 0.3));
  }
  if (beat === "theories") {
    all((c) => talk(idle(pose({ turn: c % 2 ? -0.3 : 0.6, nearUpper: 30, nearFore: 70, brow: 0.6 }, SIT), t, seed(c), 0.8), t, seed(c), 0.6));
  }
  if (beat === "leave" && row === 0) {
    out[1] = { empty: true };
    out[3] = { empty: true };
  }
  if (beat === "enter" && mode === "candle") {
    [1, 3].forEach((c) => {
      if (c < CLASS.rows[row].xs.length) {
        out[c] = { empty: true };
      }
    });
  }
  if (row === SEAT_ANNIE.row) {
    const base = out[SEAT_ANNIE.col]?.pose ?? idle(pose({ lean: 10, neck: 2, turn: 0.5 }, SIT), t, 12, 0.5);
    let p = base;
    if (beat === "annieHand") {
      const up = ramp(t, 0.3, 0.9, EASE.out);
      p = pose({ ...base, nearUpper: lerp(28, 168, up), nearFore: lerp(60, 8, up), brow: 0.9, mouth: 0.1 });
    }
    if (beat === "annieDown") {
      const down = ramp(t, 0.2, 1.0, EASE.inOut);
      p = pose({ ...base, nearUpper: lerp(168, 24, down), nearFore: lerp(8, 60, down), brow: 0.7, turn: lerp(0.5, -0.6, ramp(t, 1.2, 2.2)), neck: 6, smile: 0.2 });
    }
    if (beat === "annieKnees") {
      p = idle(pose({ hipDrop: 84, lean: 2, neck: 12, nearThigh: 140, nearKnee: 150, farThigh: 136, farKnee: 146, nearUpper: 48, nearFore: 96, farUpper: 44, farFore: 100, brow: 1, mouth: 0.2, turn: 0.4 }), t, 12, 0.25);
    }
    out[SEAT_ANNIE.col] = { ...out[SEAT_ANNIE.col], pose: p, look: ANNIE };
  }
  if (row === SEAT_JACK.row) {
    const base = out[SEAT_JACK.col]?.pose ?? idle(pose({ lean: 10, neck: 2, turn: 0.5 }, SIT), t, 22, 0.5);
    let p = base;
    if (beat === "grin") {
      p = idle(pose({ smile: 1, turn: -0.4, gaze: -0.5, lean: 2 }, SIT), t, 22, 0.5);
    }
    if (beat === "clown") {
      p = gesture(talk(pose({ smile: 0.8, nearUpper: 90 + Math.sin(t * 4) * 30, nearFore: 60, farUpper: 60, farFore: 90, turn: -0.2 }, STAND), t, 22, 1), t, 22, 1, "far");
    }
    out[SEAT_JACK.col] = { ...out[SEAT_JACK.col], pose: p, look: JACK_TEEN };
  }
  return out;
};

const FRAMES: Record<ClassFrame, { a: Cam; b: Cam }> = {
  wide: { a: { x: -200, y: -330, zoom: 0.9 }, b: { x: 250, y: -330, zoom: 1.02 } },
  mays: { a: { x: CLASS.chairX - 90, y: -230, zoom: 3.0 }, b: { x: CLASS.chairX - 90, y: -230, zoom: 3.35 } },
  annie: { a: { x: -230, y: -240, zoom: 3.2 }, b: { x: -230, y: -240, zoom: 3.5 } },
  jack: { a: { x: -470, y: -250, zoom: 2.4 }, b: { x: -470, y: -250, zoom: 2.6 } },
  rows: { a: { x: -900, y: -260, zoom: 1.45 }, b: { x: -500, y: -260, zoom: 1.6 } },
  pumpkin: { a: { x: CLASS.stoolX, y: -220, zoom: 3.0 }, b: { x: CLASS.stoolX, y: -215, zoom: 4.4 } },
  desk: { a: { x: MAYS_DESK_X - 60, y: -300, zoom: 2.0 }, b: { x: MAYS_DESK_X - 60, y: -300, zoom: 2.2 } },
  deskClose: { a: { x: MAYS_DESK_X + 170, y: -320, zoom: 3.4 }, b: { x: MAYS_DESK_X + 180, y: -325, zoom: 3.6 } },
  deskTight: { a: { x: MAYS_DESK_X + 190, y: -330, zoom: 4.2 }, b: { x: MAYS_DESK_X + 205, y: -345, zoom: 5.4 } },
  windows: { a: { x: -2300, y: -380, zoom: 1.5 }, b: { x: -1500, y: -380, zoom: 1.6 } },
  door: { a: { x: CLASS.doorX, y: -300, zoom: 1.4 }, b: { x: CLASS.doorX, y: -300, zoom: 1.75 } },
  board: { a: { x: 150, y: -380, zoom: 1.4 }, b: { x: 350, y: -380, zoom: 1.5 } },
  floor: { a: { x: CLASS.chairX - 60, y: -70, zoom: 3.4 }, b: { x: CLASS.chairX + 60, y: -80, zoom: 3.8 } },
};

/** The classroom, at a moment, through a camera. */
export const ClassSet: React.FC<{
  readonly cam: Cam;
  readonly t: number;
  readonly mode: ClassMode;
  readonly beat?: Beat;
  readonly mays?: MaysAt;
  readonly maysLook?: typeof MAYS;
  readonly dusk?: boolean;
  readonly floorOut?: number;
  readonly door?: number;
  readonly lean?: number;
  readonly empty?: boolean;
}> = ({ cam, t, mode, beat = "none", mays = "none", maysLook = MAYS, dusk = false, floorOut = 0, door = 0, lean = 0.5, empty = false }) => {
  const light = lightFor(mode, t, dusk);
  const candle = mode === "candle";
  const talkPose = gesture(talk(idle(pose({ lean: 18, neck: 8, turn: -0.2, nearUpper: 30, nearFore: 70 }, SIT), t, 3, 0.5), t, 3, 0.9), t, 3, 0.8, "far");
  // Mays, by where he is
  let maysNode: React.ReactNode = null;
  let deskMays: React.ReactNode = null;
  if (mays === "chair") {
    maysNode = <Person x={CLASS.chairX} pose={talkPose} look={maysLook} facing={-1} light={light} />;
  } else if (mays === "chairStill") {
    maysNode = <Person x={CLASS.chairX} pose={idle(pose({ lean: 24, neck: 16, turn: -0.1, nearUpper: 34, nearFore: 96, farUpper: 30, farFore: 100, brow: 0.8, lids: 0.3, mouth: 0 }, SIT), t, 3, 0.3)} look={maysLook} facing={-1} light={light} />;
  } else if (mays === "walk") {
    const w = walkBetween(t, 0.4, 4.2, MAYS_DESK_X, CLASS.chairX, 1);
    const sit = ramp(t, 4.2, 5.2, EASE.inOut);
    const p = blend(walk(idle(STAND, t, 3, 0.4), w.phase, w.amt), pose({ lean: 10, neck: 6 }, SIT), sit);
    maysNode = <Person x={w.x} pose={p} look={maysLook} facing={-1} light={light} />;
  } else if (mays === "desk") {
    const p = dusk ? idle(pose({ neck: 20 }, WRITE_SEATED), t, 5, 0.3) : idle(pose({ lean: 8, neck: 4, nearUpper: 30, nearFore: 100, farUpper: 24, farFore: 104, turn: -0.4 }, SIT), t, 5, 0.4);
    deskMays = <Person x={MAYS_DESK_X + 220} pose={p} look={maysLook} facing={-1} light={light} />;
  } else if (mays === "onDesk") {
    deskMays = <Person x={MAYS_DESK_X + 180} y={-62} pose={talk(gesture(idle(pose({ lean: 6, smile: 0.7, nearThigh: 70, nearKnee: 70 }, SIT), t, 6, 0.6), t, 6, 1, "far"), t, 6, 1)} look={maysLook} facing={-1} light={light} />;
  } else if (mays === "glare") {
    deskMays = <Person x={1300} pose={idle(pose({ nearUpper: 12, nearFore: 118, farUpper: 6, farFore: 122, brow: -0.8, neck: -4 }), t, 8, 0.5)} look={maysLook} facing={-1} light={light} />;
  } else if (mays === "board") {
    deskMays = <Person x={420} pose={talk(gesture(idle(pose({ farUpper: 120 + Math.sin(t * 2) * 20, farFore: 30, turn: -0.3, brow: 0.6 }), t, 8, 0.8), t, 8, 1, "near"), t, 8, 1)} look={maysLook} facing={-1} light={light} />;
  }
  const rowNode = (row: 0 | 1 | 2) =>
    empty ? (
      <Row row={row} t={t} light={light} mode={mode} lean={lean} seats={Object.fromEntries(CLASS.rows[row].xs.map((_, c) => [c, { empty: true }]))} />
    ) : (
      <Row row={row} t={t} light={light} mode={mode} lean={lean} seats={seatsFor(beat, t, row, mode)} />
    );
  // students coming in through the door
  const leavers =
    beat === "leave"
      ? [0, 1].map((i) => {
          const w = walkBetween(t, 0.2 + i * 0.7, 3.6 + i * 0.7, -900 + i * 500, 1180, 1);
          return <Person key={`l${i}`} x={w.x} look={i ? seatLookFor(0, 1) : seatLookFor(0, 3)} facing={1} light={light} pose={walk(idle(pose({ neck: -8, lean: 4 }), t, i + 90, 0.5), w.phase, w.amt)} opacity={1 - ramp(t, 3.4 + i * 0.7, 3.9 + i * 0.7)} />;
        })
      : null;
  const comers =
    beat === "enter"
      ? [0, 1, 2].map((i) => {
          const w = walkBetween(t, 0.2 + i * 1.1, 4.0 + i * 1.1, 1300, -300 - i * 500, 1);
          return <Person key={i} x={w.x} look={i === 1 ? JACK_TEEN : ANNIE} facing={-1} light={light} pose={walk(idle(pose({ turn: 0.4, neck: -4, brow: 0.6 }), t, i + 80, 0.5), w.phase, w.amt)} opacity={i === 2 ? 0 : 1} />;
        })
      : null;
  return (
    <>
      <Stage cam={cam} t={t} handheld={candle ? 6 : 3} bg="#050302">
        <Plane d={2.4}>
          <BackWall mode={mode} light={light} t={t} door={door} />
          <ClassFloor light={light} />
          {deskMays && mays !== "onDesk" ? deskMays : null}
          <TeacherDesk x={MAYS_DESK_X} light={light} t={t} candles={candle} />
          {mays === "onDesk" ? deskMays : null}
        </Plane>
        {rowNode(0)}
        <Plane d={0.6}>
          {comers}
          {leavers}
        </Plane>
        <Plane d={CLASS.chairD}>
          {candle ? <FloorCandles x={CLASS.chairX} t={t} light={light} out={floorOut} outAt={0} /> : null}
          {candle || mays === "chair" || mays === "walk" ? (
            <>
              <rect x={CLASS.chairX - 50} y={-96} width={110} height={12} fill="#2a1a10" />
              <rect x={CLASS.chairX + 44} y={-230} width={12} height={140} fill="#2a1a10" />
            </>
          ) : null}
          {maysNode}
        </Plane>
        {rowNode(1)}
        <Plane d={CLASS.stoolD}>
          {candle ? (
            <>
              <Stool x={CLASS.stoolX} light={light} />
              <Pumpkin x={CLASS.stoolX} y={-170} t={t} light={light} />
            </>
          ) : null}
        </Plane>
        {rowNode(2)}
      </Stage>
      {candle ? <LightMap cam={cam} ambient="#2a160c" lamps={lessonLamps(t, { floorOut })} /> : null}
      {dusk ? <LightMap cam={cam} ambient="#4a3a48" lamps={[{ x: MAYS_DESK_X + 200, y: -300, d: 2.4, r: 1400, color: "#ffc890", k: 1 }, { x: -1900, y: -400, d: 2.4, r: 1600, color: "#ff9a6a", k: 0.8 }]} /> : null}
    </>
  );
};

/** One shot in the classroom. */
export const ClassShot: React.FC<{
  readonly mode: ClassMode;
  readonly frame?: ClassFrame;
  readonly beat?: Beat;
  readonly mays?: MaysAt;
  readonly sweater?: boolean;
  readonly dusk?: boolean;
  readonly door?: number;
  readonly lean?: number;
  readonly floorOut?: number;
  readonly empty?: boolean;
  /** 0 = locked, 1 = the frame's full move. */
  readonly move?: number;
  readonly lightsOn?: number | null;
  readonly who?: typeof MAYS;
}> = ({ who, mode, frame = "wide", beat = "none", mays = "none", sweater = false, dusk = false, door = 0, lean, floorOut = 0, empty = false, move = 1, lightsOn = null }) => {
  const { t, dur } = useT();
  const F = FRAMES[frame];
  const u = clamp(t / Math.max(1, dur)) * move;
  const cam: Cam = { x: lerp(F.a.x, F.b.x, EASE.drift(u)), y: lerp(F.a.y, F.b.y, EASE.drift(u)), zoom: lerp(F.a.zoom, F.b.zoom, EASE.drift(u)) };
  const candle = mode === "candle";
  // the bell: tubes stutter on over the candles
  const on = lightsOn === null ? 0 : ramp(t, lightsOn, lightsOn + 0.6) * (noise(t * 20, 4) > 0.2 || t > lightsOn + 0.8 ? 1 : 0.3);
  return (
    <Frame grade={candle ? { vignette: 1.05, grain: 0.45, temp: 0.3 } : dusk ? { vignette: 1, temp: 0.4 } : { vignette: 0.75, grain: 0.35 }}>
      <ClassSet cam={cam} t={t} mode={on > 0.5 ? "after" : mode} beat={beat} mays={mays} maysLook={who ?? (sweater ? MAYS_SWEATER : MAYS)} dusk={dusk} door={door} lean={lean} floorOut={floorOut} empty={empty} />
      {candle ? <Haze t={t} density={0.12} color="#ff9a50" y={500} /> : null}
    </Frame>
  );
};

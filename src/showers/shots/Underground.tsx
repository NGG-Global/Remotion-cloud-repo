import React from "react";
import { AbsoluteFill } from "remotion";
import { Plane, Stage } from "../../gacy/engine/camera";
import { darken, lit, mix, type Light } from "../../gacy/engine/color";
import { EASE, clamp, hash, keys, lerp, noise, ramp } from "../../gacy/engine/time";
import { Sky } from "../../gacy/kit/sky";
import { Person, type Look } from "../../gacy/rig/Person";
import { CROUCH, KNEEL, STAND, blend, idle, pose, talk, walk, type Pose } from "../../gacy/rig/pose";
import { CHILD, FRIENDS, FRIEND_C, KNOCKER, YOUNG_MAYS } from "../cast";
import { badBulb, shake, spike } from "../fx";
import { BULBS, Tunnel, rib, type Bulb, type Figure } from "../kit/tunnel";
import { L, RED_DOOR } from "../palette";
import { Frame, TALE, useT } from "./common";

/**
 * Under the silo: the crooked corridor, the red door, the knock, the
 * falling sheet, the threshold, and the dark room beyond it.
 *
 * The violence is implied: the sheet falls, the camera jolts, a hand goes
 * to a forehead. Nothing more.
 */

const DOOR_Z = 40;
/** The friend stands here at the door. */
const AT_DOOR = DOOR_Z - 0.7;
/** The bulb that hangs between him and everyone else. */
const BETWEEN_Z = 37.0;
/** A weaker bulb right by the door: it keeps him lit after the other one goes. */
const DOOR_BULB_Z = DOOR_Z - 0.9;
/** Where the group waits. */
const GROUP_Z = 34.2;
const LOW: [number, number, number][] = [[11, 14.5, 0.62]];
const UNDER = { vignette: 1.15, grain: 0.5, temp: 0.1 };

const doorBulbs = (popAt: number | null, t: number, doorOn = 0.8): Bulb[] => [
  ...BULBS.filter((b) => b.z < DOOR_Z - 5),
  { z: BETWEEN_Z, seed: 99, on: popAt === null ? 1 : t < popAt ? 1 : 0 },
  { z: DOOR_BULB_Z, seed: 51, on: doorOn },
];

const groupLooks: readonly Look[] = [YOUNG_MAYS, FRIEND_C, FRIENDS[2], FRIENDS[4], FRIENDS[5]];

type Glimpse = { readonly z: number; readonly x: number; readonly at: number; readonly len: number };

// ------------------------------------------------------------- the walk

/** The group walking down the corridor ahead of the camera. */
export const TunnelFollow: React.FC<{
  readonly z0?: number;
  readonly speed?: number;
  readonly flicker?: number;
  readonly roll?: number;
  readonly side?: number;
  readonly camY?: number;
  readonly glimpse?: Glimpse | null;
  readonly door?: boolean;
  readonly n?: number;
  readonly lead?: number;
}> = ({ z0 = 0, speed = 0.75, flicker = 1, roll = 0, side = 0, camY = 1.55, glimpse = null, door = false, n = 4, lead = 1.9 }) => {
  const { t } = useT();
  const z = z0 + t * speed;
  const r = rib(z + 1.5, LOW);
  const lowHereCam = rib(z + 0.3, LOW).h < 1.8;
  const cam = {
    x: r.cx + side,
    y: (lowHereCam ? Math.min(camY, 1.12) : camY) + noise(t * 1.3, 4) * 0.03,
    z,
    roll: roll * Math.sin(t * 0.3) + noise(t * 0.4, 2) * roll,
  };
  const group = [YOUNG_MAYS, KNOCKER, FRIEND_C, FRIENDS[2], FRIENDS[4], FRIENDS[5]].slice(0, n);
  const figures: Figure[] = group.map((look, i) => {
    const fz = z + lead + i * 0.95;
    const lowHere = rib(fz, LOW).h < 1.75;
    const base = lowHere ? pose({ lean: 34, neck: -18 }, CROUCH) : pose({ neck: -4 });
    return { z: fz, x: (i % 2 ? 0.24 : -0.24) * (1 + i * 0.1), look, pose: walk(base, (t * speed * 0.66 + i * 0.31) % 1, lowHere ? 0.5 : 1) };
  });
  if (glimpse && t > glimpse.at && t < glimpse.at + glimpse.len) {
    figures.push({ z: glimpse.z, x: glimpse.x, look: CHILD(3), pose: pose({ nearUpper: 2, farUpper: 2 }), view: "front", mode: "silhouette", opacity: 0.9 });
  }
  return (
    <Frame grade={UNDER}>
      <Tunnel cam={cam} t={t} figures={figures} low={LOW} flicker={flicker} door={door ? { z: DOOR_Z } : null} bulbs={door ? doorBulbs(null, t) : BULBS} />
    </Frame>
  );
};

/** The tunnel with no one in it but the camera: the "forever" stretch, and the glimpses. */
export const TunnelEmpty: React.FC<{ readonly z0?: number; readonly speed?: number; readonly flicker?: number; readonly glimpse?: Glimpse | null }> = ({
  z0 = 16,
  speed = 0.5,
  flicker = 1,
  glimpse = null,
}) => {
  const { t } = useT();
  const z = z0 + t * speed;
  const cam = { x: rib(z + 1.2, LOW).cx, y: 1.5 + noise(t, 5) * 0.03, z };
  const figures: Figure[] = [];
  if (glimpse && t > glimpse.at && t < glimpse.at + glimpse.len) {
    figures.push({ z: glimpse.z, x: glimpse.x, look: CHILD(5), pose: pose({ nearUpper: 2, farUpper: 2 }), view: "front", mode: "silhouette", opacity: 0.85 });
  }
  return (
    <Frame grade={UNDER}>
      <Tunnel cam={cam} t={t} figures={figures} low={LOW} flicker={flicker} />
    </Frame>
  );
};

/** The door at the end: a slow push from behind the group. */
export const DoorReveal: React.FC<{ readonly from?: number; readonly to?: number; readonly group?: boolean; readonly flicker?: number }> = ({
  from = 27,
  to = 31,
  group = true,
  flicker = 0.6,
}) => {
  const { t, dur } = useT();
  const z = keys(t, [[0, from], [dur, to]], EASE.drift);
  const r = rib(z + 2, LOW);
  const cam = { x: r.cx, y: 1.5, z };
  const figures: Figure[] = group
    ? [YOUNG_MAYS, KNOCKER, FRIEND_C].map((look, i) => ({
        z: z + 1.8 + i * 0.5,
        x: [-0.5, 0.52, -0.58][i],
        look,
        pose: idle(pose({ neck: -2 }), t, i + 3, 0.4),
      }))
    : [];
  return (
    <Frame grade={UNDER}>
      <Tunnel cam={cam} t={t} figures={figures} low={LOW} flicker={flicker} door={{ z: DOOR_Z }} bulbs={doorBulbs(null, t)} />
    </Frame>
  );
};

// ------------------------------------------------------------- at the door

export type DoorBeat = "approach" | "turn" | "joke" | "knock" | "ask" | "wait" | "shrug" | "alone" | "panel" | "hit" | "cut" | "faint" | "fall" | "rush" | "dark" | "slam";

const CAMS: Record<DoorBeat, { z: [number, number]; f: number; y?: number; x?: number }> = {
  approach: { z: [32.6, 33.2], f: 980 },
  turn: { z: [35.0, 35.2], f: 1100 },
  joke: { z: [36.9, 37.05], f: 1250 },
  knock: { z: [37.2, 37.4], f: 1100, x: -0.15 },
  ask: { z: [37.4, 37.8], f: 1150, x: -0.12 },
  wait: { z: [32.4, 32.5], f: 980 },
  shrug: { z: [35.6, 35.8], f: 1100 },
  alone: { z: [32.4, 32.7], f: 1000 },
  panel: { z: [35.4, 35.7], f: 1150, y: 1.45 },
  hit: { z: [37.3, 37.35], f: 1400 },
  cut: { z: [37.3, 37.45], f: 1400 },
  faint: { z: [36.0, 36.1], f: 1100 },
  fall: { z: [36.0, 36.3], f: 1000 },
  rush: { z: [33.0, 38.1], f: 900 },
  dark: { z: [38.4, 39.0], f: 900 },
  slam: { z: [35.6, 35.5], f: 1000 },
};

/** Looking down the tunnel at the door: the friend, the knock, the sheet, the fall. */
export const DoorScene: React.FC<{ readonly beat: DoorBeat }> = ({ beat }) => {
  const { t, dur } = useT();
  const spec = CAMS[beat];
  const camZ = keys(t, [[0, spec.z[0]], [dur, spec.z[1]]], beat === "rush" ? EASE.inOut : EASE.drift);
  const r = rib(camZ + 2, LOW);
  const jolt = beat === "hit" ? shake(t, 0.25, 0.07, 0.9, 3) : beat === "fall" ? shake(t, 1.15, 0.03, 0.6, 4) : beat === "slam" ? shake(t, 1.0, 0.04, 0.5, 8) : { x: 0, y: 0 };
  const bob = beat === "rush" ? Math.abs(Math.sin(t * 8.5)) * 0.07 : 0;
  const cam = { x: r.cx + (spec.x ?? 0) + jolt.x, y: (spec.y ?? 1.55) + jolt.y + bob, z: camZ, f: spec.f };

  // --- the friend
  let kz = AT_DOOR;
  let kp: Pose = idle(pose({ neck: 2 }), t, 5, 0.5);
  let kview: "back" | "front" | "3q" = "back";
  let kfacing: 1 | -1 = 1;
  let kOpacity = 1;
  const standOff = AT_DOOR - 0.8;
  if (beat === "approach") {
    const u = ramp(t, 0.4, dur - 0.4, EASE.inOut);
    kz = lerp(GROUP_Z + 0.9, AT_DOOR, u);
    // slow, careful steps; a glance up at the bulb halfway
    kp = walk(idle(pose({ neck: lerp(-2, -22, ramp(t, 3.5, 4.5) - ramp(t, 6, 7)), lean: 6 }), t, 5, 0.4), (kz * 0.8) % 1, u < 0.999 ? 0.55 : 0);
  } else if (beat === "turn") {
    kview = t < 0.6 ? "back" : t < 1.1 ? "3q" : "front";
    kfacing = -1;
    kp = idle(pose({ smile: ramp(t, 1.6, 2.6) * 0.4, neck: 2 }), t, 5, 0.5);
  } else if (beat === "joke") {
    kview = "front";
    kp = talk(idle(pose({ smile: 0.55, neck: 2, brow: 0.3, nearUpper: 20, nearFore: lerp(30, 80, ramp(t, 3.5, 4.3)) }), t, 5, 0.5), t, 5, t < dur - 0.6 ? 0.9 : 0);
  } else if (beat === "knock") {
    const reach = ramp(t, 0.1, 0.9, EASE.inOut);
    kp = pose({ lean: 8, neck: 6, nearUpper: lerp(10, 95, reach), nearFore: lerp(15, 70, reach) });
  } else if (beat === "ask") {
    kp = idle(pose({ lean: 14, neck: 14, nearUpper: 20, farUpper: 10 }), t, 5, 0.3);
  } else if (beat === "wait") {
    kp = idle(pose({ neck: 4 }), t, 5, 0.25);
  } else if (beat === "shrug") {
    const sh = ramp(t, 0.3, 0.7) - ramp(t, 1.1, 1.5);
    const u = ramp(t, 1.6, dur, EASE.inOut);
    kview = t < 1.5 ? "back" : t < 1.9 ? "3q" : "front";
    kfacing = -1;
    kz = lerp(AT_DOOR, AT_DOOR - 0.9, u);
    kp = walk(pose({ nearUpper: 15 + sh * 25, farUpper: 15 + sh * 25, nearFore: 20 + sh * 70, farFore: 20 + sh * 70, neck: -sh * 8 }), (u * 1.6) % 1, u > 0.01 && u < 0.999 ? 0.7 : 0);
  } else if (beat === "alone") {
    // he too has his hands over his eyes; he lowers them in the next shot
    kz = standOff;
    kview = "front";
    kp = idle(pose({ nearUpper: 150, nearFore: 155, farUpper: 140, farFore: 150, neck: 8 }), t, 5, 0.3);
  } else if (beat === "panel") {
    kz = standOff;
    kview = "front";
    const lower = ramp(t, 0.4, 1.6, EASE.inOut);
    kp = idle(
      pose({ nearUpper: lerp(150, 12, lower), nearFore: lerp(155, 20, lower), farUpper: lerp(140, 10, lower), farFore: lerp(150, 16, lower), neck: lerp(8, -6, ramp(t, 4.4, 5.4)) }),
      t,
      5,
      0.3,
    );
  } else if (beat === "hit" || beat === "cut") {
    kz = standOff;
    kview = "front";
    const reel = beat === "hit" ? ramp(t, 0.22, 0.7, EASE.out) : 1;
    const hand = beat === "hit" ? ramp(t, 0.8, 1.6) : 1 - ramp(t, 0.8, 1.8) * 0.85;
    kp = pose({
      neck: lerp(0, -14, reel) + (beat === "cut" ? noise(t * 0.8, 3) * 6 : 0),
      lean: lerp(0, -8, reel),
      nearUpper: lerp(12, 145, hand),
      nearFore: lerp(20, 160, hand),
      farUpper: 18,
      brow: 1,
      mouth: 0.4 * reel,
      lids: beat === "cut" ? 0.35 + ramp(t, 1.5, 2.8) * 0.35 : 0,
    });
  } else if (beat === "faint") {
    kz = standOff;
    kview = "front";
    const sway = noise(t * 0.9, 7) * 8;
    kp = pose({ neck: 10 + ramp(t, 0.8, 2.2) * 18, lean: sway - ramp(t, 1.2, 2.6) * 6, lids: 0.7 + ramp(t, 0.5, 1.4) * 0.3, nearUpper: 10, farUpper: 8, hipDrop: ramp(t, 1.4, 2.8) * 18 });
  } else if (beat === "fall") {
    const u = ramp(t, 0.5, 1.6, EASE.in);
    kz = lerp(standOff, DOOR_Z + 0.2, u);
    kview = "front";
    kp = blend(pose({ neck: 26, lids: 1, hipDrop: 18 }), pose({ hipDrop: 60, lean: -40, neck: -30, nearUpper: 50, farUpper: 60, lids: 1 }), u);
    kOpacity = 1 - ramp(t, 1.4, 2.2);
  }

  const figures: Figure[] = [];
  const showFriend = beat !== "rush" && beat !== "dark" && beat !== "slam" && kOpacity > 0.01;
  if (showFriend) {
    figures.push({ z: kz, x: 0.06, look: KNOCKER, pose: kp, view: kview, facing: kfacing, opacity: kOpacity });
  }
  // the group, from behind, in the wide shots
  if (beat === "approach" || beat === "wait" || beat === "alone") {
    groupLooks.slice(0, 2).forEach((look, i) => {
      const cover = beat === "alone" ? 1 - ramp(t, 0.6, 2.2) : 0;
      figures.push({
        z: camZ + 2.1 + i * 0.6,
        x: [-0.52, 0.55, -0.62][i],
        look,
        view: "back",
        pose: idle(
          pose({ nearUpper: lerp(10, 150, cover), nearFore: lerp(20, 155, cover), farUpper: lerp(8, 140, cover), farFore: lerp(15, 150, cover), neck: -2 }),
          t,
          i + 7,
          0.4,
        ),
      });
    });
  }
  if (beat === "slam") {
    const u = ramp(t, 0, dur, EASE.linear);
    figures.push({
      z: lerp(DOOR_Z + 0.5, 36.9, u),
      x: 0.05,
      look: { ...YOUNG_MAYS, top: YOUNG_MAYS.shirt, jacket: false, topTrim: undefined },
      view: "front",
      pose: walk(pose({ lean: 18, neck: -4, brow: 1, mouth: 0.4 }), (t * 2.6) % 1, 1.3),
    });
  }
  if (beat === "rush") {
    [YOUNG_MAYS, FRIEND_C].forEach((look, i) => {
      const fz = camZ + 1.4 + i * 0.7 + ramp(t, 0, dur) * 0.6;
      figures.push({ z: Math.min(fz, DOOR_Z - 0.2), x: i ? 0.3 : -0.2, look, view: "back", pose: walk(pose({ lean: 22, neck: -8 }), (t * 2.2 + i * 0.5) % 1, 1.2) });
    });
  }

  // the bulb between them is gone from the "alone" shot on
  const after = ["alone", "panel", "hit", "cut", "faint", "fall", "rush", "dark", "slam"].includes(beat);
  const doorOn = beat === "hit" || beat === "cut" ? 0.75 : 0.85;
  const bulbs = doorBulbs(after ? -1 : null, t, doorOn);

  // the sheet: loosens, swings, drops
  let panelU = 0;
  if (beat === "panel") {
    const creak = t > 2.0 && t < 5.4 ? 0.025 + Math.max(0, Math.sin(t * 5)) * 0.02 * ramp(t, 2, 3) : 0;
    panelU = Math.max(creak, ramp(t, 5.4, dur, EASE.in) * 0.42);
  } else if (beat === "hit") {
    panelU = lerp(0.42, 1, ramp(t, 0, 0.5, EASE.in));
  } else if (beat === "cut" || beat === "faint" || beat === "fall" || beat === "rush" || beat === "dark" || beat === "slam") {
    panelU = 1;
  }
  const doorOpen =
    beat === "fall" ? ramp(t, 1.0, 1.9, EASE.out) : beat === "rush" || beat === "dark" ? 1 : beat === "slam" ? 1 - ramp(t, 0.6, 1.0, EASE.in) : 0;

  return (
    <Frame grade={UNDER}>
      <Tunnel
        cam={cam}
        t={t}
        figures={figures}
        low={LOW}
        flicker={beat === "wait" ? 0.35 : beat === "approach" ? 1.2 : 0.8}
        door={{ z: DOOR_Z, open: doorOpen }}
        bulbs={bulbs}
        fallingPanel={panelU > 0 ? { z: standOff + 0.15, u: panelU } : null}
        overlay={(P) => {
          if (beat === "cut" && showFriend) {
            // a thin dark line from the brow: implied, not dwelt on
            const R = rib(kz, LOW);
            const p = P(R.cx + 0.06, 1.68, kz);
            const k = clamp((t - 0.6) / 2.0);
            const s = cam.f / (kz - camZ) / 200;
            return (
              <path
                d={`M${p.x - 6 * s} ${p.y} q${3 * s} ${8 * s * k} ${-1 * s} ${22 * s * k}`}
                stroke="#2a0606"
                strokeWidth={2.2 * s}
                fill="none"
                strokeLinecap="round"
                opacity={0.75 * k}
              />
            );
          }
          if (beat === "dark") {
            // a few dying filaments far inside, barely there
            const R = rib(DOOR_Z, LOW);
            const a = P(R.cx - 0.46, 1.98, DOOR_Z);
            const b = P(R.cx + 0.46, 0, DOOR_Z);
            return (
              <g>
                <clipPath id="door-hole">
                  <rect x={a.x} y={a.y} width={b.x - a.x} height={b.y - a.y} />
                </clipPath>
                <g clipPath="url(#door-hole)">
                  {Array.from({ length: 12 }, (_, i) => {
                    const q = P(R.cx + (hash(i * 3.3) - 0.5) * 6, 2.6, DOOR_Z + 2 + hash(i * 1.7) * 9);
                    return <circle key={i} cx={q.x} cy={q.y} r={3.2} fill="#ff9a50" opacity={0.45 + hash(i) * 0.4} />;
                  })}
                </g>
              </g>
            );
          }
          return null;
        }}
      />
    </Frame>
  );
};

/** From the door, looking back at the group: the bulb between them flares and blows. */
export const BulbPop: React.FC<{ readonly popAt?: number }> = ({ popAt = 1.3 }) => {
  const { t } = useT();
  const camZ = DOOR_Z - 0.35;
  const sh = shake(t, popAt, 0.035, 0.7, 6);
  const cam = { x: rib(camZ - 2, LOW).cx + 0.25 + sh.x, y: 1.55 + sh.y, z: camZ, f: 880 };
  // he has just started back toward them
  const u = ramp(t, 0, popAt + 0.2, EASE.out);
  const kz = lerp(AT_DOOR - 0.25, AT_DOOR - 0.85, u);
  const cover = ramp(t, popAt + 0.05, popAt + 0.35);
  const covered = pose({ nearUpper: 150, nearFore: 155, farUpper: 140, farFore: 150, neck: 8 });
  const figures: Figure[] = [
    {
      z: kz,
      x: -0.12,
      look: KNOCKER,
      view: "back",
      pose: blend(walk(pose({ nearUpper: 10, farUpper: 10 }), (u * 1.2) % 1, u < 0.99 ? 0.7 : 0), covered, cover),
    },
  ];
  groupLooks.slice(0, 4).forEach((look, i) => {
    figures.push({
      z: GROUP_Z - [0, 0.4, 0.7, 1.1][i],
      x: [-0.35, 0.3, 0.0, 0.45][i],
      look,
      view: "front",
      pose: idle(blend(pose({ brow: 0.6 }), covered, cover), t, i + 7, 0.4),
    });
  });
  const flare = ramp(t, popAt - 0.4, popAt);
  const flash = spike(t, popAt, 0.04, 0.5);
  const bulbs: Bulb[] = [...BULBS.filter((b) => b.z < DOOR_Z - 5), { z: BETWEEN_Z, seed: 99, on: t < popAt ? 1 : 0 }, { z: DOOR_BULB_Z, seed: 51, on: 0.8 }];
  return (
    <Frame grade={UNDER}>
      <Tunnel
        cam={cam}
        t={t}
        dir={-1}
        figures={figures}
        low={LOW}
        bulbs={bulbs}
        flicker={0.6}
        overlay={(P) => {
          const R0 = rib(BETWEEN_Z, LOW);
          // looking back, the tunnel is mirrored about the camera
          const lx = -R0.cx;
          const lz = 2 * camZ - BETWEEN_Z;
          const bulb = P(lx, R0.h - 0.3, lz);
          const s = cam.f / (camZ - BETWEEN_Z);
          return (
            <g>
              {t < popAt ? <circle cx={bulb.x} cy={bulb.y} r={(0.06 + flare * 0.25) * s} fill="#fffbe0" opacity={0.35 + flare * 0.6} style={{ mixBlendMode: "screen" }} /> : null}
              {Array.from({ length: 22 }, (_, i) => {
                const life = t - popAt;
                if (life < 0 || life > 1.1) {
                  return null;
                }
                const ang = hash(i * 3.1) * Math.PI * 2;
                const v = 0.8 + hash(i) * 1.4;
                const p = P(lx + Math.cos(ang) * v * life * 0.6, R0.h - 0.3 + Math.sin(ang) * v * life * 0.4 - life * life * 2.4, lz + Math.sin(ang * 1.7) * 0.3);
                return <circle key={i} cx={p.x} cy={p.y} r={2.4} fill="#fff0b0" opacity={1 - life / 1.1} />;
              })}
            </g>
          );
        }}
      />
      {flash > 0 ? <AbsoluteFill style={{ backgroundColor: "#fff6d8", opacity: flash * 0.5 }} /> : null}
    </Frame>
  );
};

// ------------------------------------------------------------- the door itself

/** The red door, close and flat: panels, the brass knocker, a hand that lifts it. Or the same door on a sunny porch. */
export const DoorDetail: React.FC<{ readonly knock?: boolean; readonly porch?: boolean; readonly pull?: boolean }> = ({ knock = false, porch = false, pull = false }) => {
  const { t, dur } = useT();
  const l: Light = porch ? { key: "#fff4e0", ambient: "#5a4a3a", amb: 0.12 } : { ...L.bulb, amb: 0.36 };
  const zoom = porch
    ? keys(t, [[0, 0.95], [dur, 1.05]], EASE.drift)
    : pull
      ? keys(t, [[0, 2.4], [dur, 1.3]], EASE.inOut)
      : keys(t, [[0, 2.2], [dur, 2.55]], EASE.drift);
  const cam = porch ? { x: 0, y: -520, zoom } : { x: knock ? 60 : 30, y: knock ? -520 : -560, zoom };
  // the knocker swings out and drops: three knocks
  const kt = t - 0.7;
  const swing = knock && kt > 0 && kt < 2.4 ? Math.max(0, Math.sin((kt / 0.8) * Math.PI * 2)) : 0;
  const bump = knock && kt > 0 && kt < 2.4 && swing < 0.04 ? 2 : 0;
  const skin = KNOCKER.skin ?? "#e8c0a0";
  return (
    <Frame grade={porch ? TALE : UNDER}>
      <Stage cam={{ ...cam, y: cam.y + bump }} t={t} bg={porch ? "#9ab8d8" : "#060604"}>
        {porch ? <Sky mode="day" t={t} clouds={0.4} /> : null}
        <Plane d={0}>
          {porch ? (
            <g>
              <rect x={-2600} y={-1500} width={5200} height={1500} fill={lit("#e8e0d0", l)} />
              {Array.from({ length: 22 }, (_, i) => (
                <rect key={i} x={-2600} y={-1500 + i * 70} width={5200} height={4} fill={lit("#c8c0b0", l)} />
              ))}
              {[-1, 1].map((s) => (
                <g key={s}>
                  <rect x={s * 900 - 200} y={-900} width={400} height={500} fill={lit("#3a4a5a", l)} />
                  <rect x={s * 900 - 190} y={-890} width={185} height={235} fill={lit("#5a7088", l)} />
                  <rect x={s * 900 + 5} y={-890} width={185} height={235} fill={lit("#5a7088", l)} />
                  <rect x={s * 900 - 230} y={-930} width={460} height={30} fill={lit("#f0ece4", l)} />
                  <rect x={s * 900 - 270} y={-900} width={60} height={500} fill={lit("#2f4a35", l)} />
                  <rect x={s * 900 + 210} y={-900} width={60} height={500} fill={lit("#2f4a35", l)} />
                </g>
              ))}
              <rect x={-2600} y={-60} width={5200} height={60} fill={lit("#b8b0a0", l)} />
              <rect x={-2600} y={0} width={5200} height={300} fill={lit("#8a9a6a", l)} />
              {[-520, 460].map((x) => (
                <g key={x}>
                  <path d={`M${x} -60 l70 0 l-10 -90 l-50 0 Z`} fill={lit("#a85a3a", l)} />
                  <circle cx={x + 35} cy={-190} r={55} fill={lit("#4a7a34", l)} />
                  <circle cx={x + 15} cy={-205} r={10} fill={lit("#e86a6a", l)} />
                  <circle cx={x + 55} cy={-180} r={9} fill={lit("#f0d060", l)} />
                </g>
              ))}
              {/* the porch light */}
              <rect x={330} y={-760} width={40} height={60} rx={8} fill={lit("#2a2a2a", l)} />
              <rect x={338} y={-750} width={24} height={40} fill={lit("#f0e8c0", l)} />
            </g>
          ) : (
            <g>
              <rect x={-2400} y={-1500} width={4800} height={1500} fill={lit("#6a6a5a", l)} />
              {Array.from({ length: 48 }, (_, i) => (
                <rect key={i} x={-2400 + i * 100} y={-1500} width={50} height={1500} fill={lit(darken("#6a6a5a", 0.35), l)} />
              ))}
              <rect x={-2400} y={0} width={4800} height={300} fill={lit("#3e3428", l)} />
            </g>
          )}
          <rect x={-280} y={-860} width={560} height={860} fill={lit("#e8e2d4", l)} />
          <rect x={-230} y={-820} width={460} height={820} fill={lit(RED_DOOR, l)} />
          {[
            [-190, -780, 170, 300],
            [20, -780, 170, 300],
            [-190, -420, 170, 360],
            [20, -420, 170, 360],
          ].map(([x, y, w, h], i) => (
            <g key={i}>
              <rect x={x} y={y} width={w} height={h} fill={lit(darken(RED_DOOR, 0.2), l)} />
              <rect x={x + 12} y={y + 12} width={w - 24} height={h - 24} fill={lit(RED_DOOR, l)} />
            </g>
          ))}
          {/* knocker: a ring hanging from a round brass boss */}
          <circle cx={0} cy={-560} r={28} fill={lit("#c8a04a", l)} />
          <circle cx={0} cy={-560} r={12} fill={lit("#8a6a2a", l)} />
          <g transform={`translate(0 -545) scale(1 ${1 - swing * 0.55}) translate(0 545)`}>
            <circle cx={0} cy={-500} r={44} fill="none" stroke={lit("#d8b05a", l)} strokeWidth={12} />
            <circle cx={0} cy={-456} r={10} fill={lit("#b8903a", l)} />
          </g>
          {/* handle */}
          <rect x={150} y={-430} width={34} height={110} rx={14} fill={lit("#c8a04a", l)} />
          <rect x={146} y={-380} width={60} height={16} rx={8} fill={lit("#d8b05a", l)} />
          {knock ? (
            <g transform={`translate(30 ${-430 - swing * 50})`}>
              {/* fingers through the ring, the hand and a sleeve coming in from the right */}
              <rect x={40} y={-40} width={420} height={96} rx={40} fill={lit(KNOCKER.top ?? "#b08a30", l)} />
              <ellipse cx={20} cy={8} rx={58} ry={46} fill={lit(skin, l)} />
              {[0, 1, 2, 3].map((k) => (
                <rect key={k} x={-50} y={-26 + k * 15} width={50} height={13} rx={6.5} fill={lit(darken(skin, 0.06), l)} />
              ))}
            </g>
          ) : null}
        </Plane>
      </Stage>
    </Frame>
  );
};

// ------------------------------------------------------------- the threshold

export type SillBeat = "reach" | "cradle" | "calm" | "wet" | "confused" | "speaks" | "lookUp" | "stare" | "about" | "carry" | "frozen" | "flee";

const SILL: Record<SillBeat, { x: number; y: number; z: [number, number] }> = {
  reach: { x: -60, y: -260, z: [1.6, 1.7] },
  cradle: { x: 60, y: -170, z: [2.5, 2.75] },
  calm: { x: -40, y: -240, z: [1.8, 1.9] },
  wet: { x: 70, y: -90, z: [4.2, 4.6] },
  confused: { x: 150, y: -210, z: [4.4, 4.7] },
  speaks: { x: -20, y: -330, z: [3.0, 3.25] },
  lookUp: { x: 150, y: -220, z: [3.9, 4.3] },
  stare: { x: 60, y: -280, z: [2.5, 2.7] },
  about: { x: -20, y: -340, z: [4.0, 4.3] },
  carry: { x: -300, y: -260, z: [1.5, 1.6] },
  frozen: { x: 165, y: -300, z: [2.8, 3.1] },
  flee: { x: -250, y: -280, z: [1.35, 1.4] },
};

/**
 * The threshold, cut away side-on: the tunnel on the left, the open red
 * door, blackness on the right. The friend lies across the sill, head
 * inside the room; Mays kneels at his head, under something that drips.
 */
export const Threshold: React.FC<{ readonly beat: SillBeat }> = ({ beat }) => {
  const { t, dur } = useT();
  const l: Light = { ...L.bulbDim, amb: 0.22 };
  const inRoom: Light = { ...L.bulbDim, amb: 0.42 };
  const fr = SILL[beat];
  const cam = { x: fr.x, y: fr.y, zoom: keys(t, [[0, fr.z[0]], [dur, fr.z[1]]], EASE.drift) };
  const MX = 165;
  const reachU = beat === "reach" ? ramp(t, 0.1, 1.5, EASE.out) : 1;
  const mx = beat === "reach" ? lerp(-1500, MX, reachU) : MX;
  const look = beat === "lookUp" ? ramp(t, 0.3, 1.5, EASE.inOut) : beat === "stare" ? 1 : 0;
  const jacketOff = beat === "cradle" ? t > 3.0 : beat !== "reach";
  const kneel = beat === "reach" ? ramp(t, 1.3, 2.0, EASE.out) : 1;
  const maysBase = pose(
    {
      lean: lerp(48, 0, look),
      neck: lerp(18, -34, look),
      nearUpper: lerp(28, 20, look),
      nearFore: 12,
      farUpper: beat === "cradle" ? lerp(35, 120, ramp(t, 2.4, 3.0) - ramp(t, 3.0, 3.6)) : 35,
      farFore: 30,
      brow: beat === "confused" || beat === "lookUp" || beat === "stare" ? 1 : 0.6,
      mouth: beat === "lookUp" || beat === "stare" ? 0.3 : 0,
    },
    KNEEL,
  );
  const lying = beat !== "carry" && beat !== "frozen" && beat !== "flee";
  const fleeU = beat === "flee" ? ramp(t, 0.2, dur, EASE.in) : 0;
  const maysPose =
    beat === "reach"
      ? blend(walk(pose({ lean: 24 }), (t * 2.4) % 1, 1.2), maysBase, kneel)
      : beat === "frozen"
        ? pose({ neck: 2, brow: 1, mouth: 0.2, nearUpper: 6, farUpper: 4 })
        : beat === "flee"
          ? walk(pose({ lean: 22, neck: -6, brow: 1 }), (t * 2.6) % 1, 1.3)
          : beat === "carry"
            ? pose({ ...KNEEL, lean: 6, neck: -10, brow: 1, nearUpper: 20, farUpper: 14 }, KNEEL)
            : idle(maysBase, t, 3, 0.4);
  const maysX = beat === "flee" ? lerp(MX + 150, -1500, fleeU) : mx;
  const maysFacing: 1 | -1 = beat === "frozen" ? 1 : -1;
  const carryU = beat === "carry" ? ramp(t, 0.5, dur, EASE.inOut) : 0;
  const lift = beat === "carry" ? ramp(t, 0.1, 0.8, EASE.out) * 150 : 0;
  const maysLook: Look = jacketOff ? { ...YOUNG_MAYS, top: YOUNG_MAYS.shirt, jacket: false, topTrim: undefined } : YOUNG_MAYS;
  // drips from somewhere above, caught by the tunnel light
  const drips = Array.from({ length: 5 }, (_, i) => {
    const ph = (t * 0.9 + hash(i * 2.7)) % 1;
    return { x: MX - 120 + i * 6, y: -560 + ph * 500, o: ph < 0.95 ? 0.75 : 0 };
  });
  const friendC = beat === "speaks" || beat === "about" || beat === "stare" || beat === "calm";
  return (
    <Frame grade={UNDER}>
      <Stage cam={cam} t={t} handheld={3} bg="#000">
        {/* the far tunnel wall, behind everything on the left */}
        <Plane d={1.4}>
          <rect x={-4000} y={-560} width={3880} height={560} fill={lit("#5a5a4a", l)} />
          {Array.from({ length: 39 }, (_, i) => (
            <rect key={i} x={-4000 + i * 100} y={-560} width={50} height={560} fill={lit("#3e3e32", l)} />
          ))}
          <rect x={-4000} y={-620} width={3880} height={70} fill={lit("#4a4a40", l)} />
          <line x1={-900} y1={-620} x2={-900} y2={-470} stroke="#0a0a08" strokeWidth={4} />
          <circle cx={-900} cy={-458} r={13} fill="#e8e8b0" />
          {/* in the room: a shape on the far wall, too dark to read */}
          <rect x={260} y={-610} width={14} height={60} fill="#0b0b09" />
          <ellipse cx={267} cy={-548} rx={26} ry={10} fill="#0d0d0b" />
        </Plane>
        <Plane d={0.7}>
          {/* the open leaf, seen face-on inside the room */}
          <rect x={-90} y={-400} width={185} height={400} fill={lit(RED_DOOR, inRoom)} />
          <rect x={-74} y={-378} width={70} height={130} fill={lit(darken(RED_DOOR, 0.25), inRoom)} />
          <rect x={10} y={-378} width={70} height={130} fill={lit(darken(RED_DOOR, 0.25), inRoom)} />
          <circle cx={4} cy={-270} r={10} fill={lit("#c8a04a", inRoom)} />
          {/* the jamb */}
          <rect x={-130} y={-430} width={36} height={430} fill={lit("#d8d0c0", l)} />
        </Plane>
        <Plane d={0}>
          <rect x={-4000} y={0} width={8000} height={500} fill={lit("#2a2620", l)} />
          {/* wet floor inside the room, catching a little light */}
          <rect x={-100} y={0} width={1600} height={8} fill="#1c1e1a" opacity={0.8} />
          {/* the friend, on his back across the sill, head inside */}
          {lying || beat === "carry" ? (
            <g transform={`translate(${-300 - carryU * 1300} ${-26 - lift}) rotate(90)`}>
              <Person x={0} look={KNOCKER} facing={-1} light={l} pose={pose({ lids: 1, nearUpper: 12, farUpper: 6, neck: -6 })} shadow={false} />
            </g>
          ) : null}
          {beat === "carry"
            ? [
                [FRIEND_C, 110],
                [FRIENDS[2], -360],
              ].map(([lk, dx], i) => (
                <Person
                  key={i}
                  x={(dx as number) - 300 - carryU * 1300 + 300}
                  look={lk as Look}
                  facing={-1}
                  light={l}
                  pose={walk(pose({ lean: 14, nearUpper: 40, nearFore: 50, farUpper: 40, farFore: 50, brow: 1 }), (t * 1.8 + i * 0.5) % 1, carryU > 0.01 && carryU < 0.99 ? 1 : 0)}
                />
              ))
            : null}
          {jacketOff && lying ? <ellipse cx={75} cy={-58} rx={52} ry={26} fill={lit(YOUNG_MAYS.top ?? "#46628a", inRoom)} /> : null}
          <Person x={maysX} look={maysLook} facing={maysFacing} light={inRoom} pose={maysPose} />
          {beat === "wet" || beat === "confused" || beat === "cradle" || beat === "calm"
            ? drips.map((d, i) => <ellipse key={i} cx={d.x} cy={d.y} rx={2.2} ry={4.5} fill="#8a8a78" opacity={d.o} />)
            : null}
          {beat === "wet" ? (
            <g>
              <path d={`M${MX - 175} -78 q60 18 120 6`} stroke="#14160f" strokeWidth={18} opacity={0.55} fill="none" strokeLinecap="round" />
              {[0, 1, 2].map((i) => {
                const ph = (t * 0.7 + i * 0.33) % 1;
                return <ellipse key={i} cx={MX - 150 + i * 30} cy={-66 + ph * 64} rx={2} ry={4} fill="#7a7a6a" opacity={1 - ph} />;
              })}
            </g>
          ) : null}
        </Plane>
        {friendC ? (
          <Plane d={-0.4}>
            <Person
              x={-30}
              look={FRIEND_C}
              facing={1}
              light={l}
              pose={talk(
                idle(
                  pose(
                    { neck: beat === "speaks" || beat === "stare" ? -30 : beat === "about" ? -8 : 6, brow: 1, mouth: beat === "about" ? ramp(t, 1.4, 2.2) * 0.35 : 0.2, nearUpper: 18, nearFore: 40 },
                    STAND,
                  ),
                  t,
                  9,
                  0.5,
                ),
                t,
                9,
                beat === "speaks" ? 1 : 0,
              )}
            />
          </Plane>
        ) : null}
        {beat === "calm" ? (
          <Plane d={0.3}>
            <Person x={-620} look={FRIENDS[2]} facing={1} light={l} pose={idle(pose({ neck: 10 }, KNEEL), t, 11, 0.4)} />
            <Person x={-860} look={FRIENDS[4]} facing={1} light={l} pose={idle(pose({ neck: 6 }), t, 12, 0.4)} />
          </Plane>
        ) : null}
      </Stage>
      {/* the light falls in from the tunnel side only */}
      <AbsoluteFill
        style={{
          background: "linear-gradient(90deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.3) 75%, rgba(0,0,0,0.6) 100%)",
          pointerEvents: "none",
        }}
      />
    </Frame>
  );
};

// ------------------------------------------------------------- the bulb going out

/** A single filament, switched off: white, then orange, then a dull red thread. */
export const Filament: React.FC<{ readonly offAt?: number }> = ({ offAt = 0.6 }) => {
  const { t, dur } = useT();
  const s = t < offAt ? 1 : Math.exp(-(t - offAt) / 5) * 0.92;
  const col =
    s > 0.6 ? mix("#ffc070", "#fff6e0", (s - 0.6) / 0.4) : s > 0.25 ? mix("#e05a18", "#ffc070", (s - 0.25) / 0.35) : mix("#2a0804", "#e05a18", s / 0.25);
  const zoom = keys(t, [[0, 1], [dur, 1.12]], EASE.drift);
  const room = t < offAt;
  return (
    <Frame grade={{ vignette: 1.2, grain: 0.5, temp: 0.2 }}>
      <AbsoluteFill style={{ backgroundColor: room ? "#3a3022" : "#000" }} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="fil-glow">
            <stop offset="0" stopColor={col} stopOpacity={0.9} />
            <stop offset="0.3" stopColor={col} stopOpacity={0.35} />
            <stop offset="1" stopColor={col} stopOpacity={0} />
          </radialGradient>
        </defs>
        <g transform={`translate(960 520) scale(${zoom}) translate(-960 -520)`}>
          {/* cord and socket */}
          <rect x={950} y={-20} width={20} height={250} fill={room ? "#2a2620" : "#050505"} />
          <rect x={900} y={230} width={120} height={110} rx={10} fill={room ? "#4a4438" : mix("#000", "#3a2010", s * 0.8)} />
          {/* glass */}
          <path
            d="M915 340 C915 380 840 420 840 520 C840 610 900 660 960 660 C1020 660 1080 610 1080 520 C1080 420 1005 380 1005 340 Z"
            fill={mix("#000", col, s * 0.12)}
            stroke={mix("#0a0a0a", col, 0.25 + s * 0.5)}
            strokeWidth={3}
            opacity={0.9}
          />
          {/* supports and the coil */}
          <path d="M945 340 L935 520 M975 340 L985 520" stroke={mix("#111111", col, 0.4 * s + 0.1)} strokeWidth={3} fill="none" />
          <circle cx={960} cy={520} r={420 * (0.25 + s * 0.75)} fill="url(#fil-glow)" opacity={Math.min(1, s * 1.6)} style={{ mixBlendMode: "screen" }} />
          <path d={`M935 520 ${Array.from({ length: 10 }, (_, i) => `q2.5 ${i % 2 ? 10 : -10} 5 0`).join(" ")}`} stroke={col} strokeWidth={4} fill="none" />
        </g>
      </svg>
    </Frame>
  );
};

// ------------------------------------------------------------- the dark room

type Kid = { x: number; z: number; i: number };

const KIDS: Kid[] = (() => {
  const out: Kid[] = [];
  // the near crowd, inside three metres
  for (let i = 0; i < 16; i++) {
    out.push({ x: -3.2 + (i % 8) * 0.9 + (hash(i * 7.3) - 0.5) * 0.4, z: 2.0 + Math.floor(i / 8) * 0.8 + hash(i * 2.1) * 0.4, i });
  }
  // and more behind them
  for (let i = 16; i < 34; i++) {
    out.push({ x: -3.6 + ((i - 16) % 9) * 0.9 + (hash(i * 5.1) - 0.5) * 0.4, z: 4.0 + Math.floor((i - 16) / 9) * 1.4 + hash(i * 3.7) * 0.7, i });
  }
  return out.sort((a, b) => b.z - a.z);
})();

const ROOM_BULBS = (() => {
  const out: { x: number; z: number; i: number }[] = [];
  [-3.3, -1.1, 1.1, 3.3].forEach((x, c) => [2.4, 4.6, 6.8, 9.0, 11.2].forEach((z, r) => out.push({ x: x + (hash(c * 5 + r) - 0.5) * 0.4, z, i: c * 5 + r })));
  return out;
})();
/** The one that comes back on. */
const BACK_ON = 11;

/**
 * The dark room from the doorway: twenty filaments dying like stars, the
 * corridor's weak light on a wet floor, and, as `outline` rises, the
 * outlines of the children standing in it. `onAt` brings one bulb back.
 */
export const DarkRoom: React.FC<{
  readonly stars?: [number, number];
  readonly outline?: [number, number];
  readonly onAt?: number | null;
  readonly z?: [number, number];
  readonly tilt?: number;
  readonly friends?: boolean;
  readonly eyes?: number;
}> = ({ stars = [0.9, 0.7], outline = [0, 0], onAt = null, z = [-0.2, 0.2], tilt = 0, friends = false, eyes = 0 }) => {
  const { t, dur } = useT();
  const camZ = keys(t, [[0, z[0]], [dur, z[1]]], EASE.drift);
  const F = 900;
  const camY = 1.5;
  const shiftY = tilt * 300;
  const P = (x: number, y: number, zz: number) => {
    const dz = Math.max(0.05, zz - camZ);
    return { x: 960 + (x * F) / dz, y: 540 + shiftY - ((y - camY) * F) / dz, s: F / dz };
  };
  const starK = lerp(stars[0], stars[1], ramp(t, 0, dur));
  const reveal = lerp(outline[0], outline[1], ramp(t, 0, dur, EASE.inOut));
  // the bulb that comes back: a few stutters (under three a second), then on
  let on = 0;
  if (onAt !== null && t > onAt) {
    const u = t - onAt;
    on = u > 1.3 ? 1 : badBulb(u, 11, 1.4) > 0.8 && Math.sin(u * 13) > -0.2 ? 0.35 + u * 0.4 : 0.12;
  }
  const ob = ROOM_BULBS[BACK_ON];
  const ceiling = 2.75;
  const poly = (pts: { x: number; y: number }[]) => pts.map((p, j) => `${j ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ") + " Z";
  const kids = KIDS.map((k) => {
    if (k.z - camZ < 0.5) {
      return null;
    }
    const p = P(k.x, 0, k.z);
    const sc = p.s / 200;
    const near = clamp(1 - (k.z - 2) / 6);
    // dim front light from the corridor, falling off with depth
    const grey = mix("#000000", "#1a1b15", reveal * (0.3 + near * 0.7));
    // light from the bulb that came back
    const d2 = (k.x - ob.x) ** 2 + (k.z - ob.z) ** 2;
    const warm = on * clamp(1.4 / (1 + d2 * 0.35));
    const look = CHILD(k.i);
    const lightK: Light = { key: "#ffb070", ambient: "#000000", amb: clamp(1 - warm * 0.85, 0.15, 1), desat: 0.4 };
    return (
      <g key={k.i} transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${sc.toFixed(4)})`}>
        {warm > 0.08 ? (
          <Person x={0} look={look} view="front" facing={1} light={lightK} pose={pose({ nearUpper: 2, farUpper: 2 })} shadow={false} />
        ) : reveal > 0.01 ? (
          <Person x={0} look={look} view="front" facing={1} pose={pose({ nearUpper: 2, farUpper: 2 })} mode="silhouette" silhouette={grey} shadow={false} />
        ) : null}
        {eyes > 0 ? (
          <g opacity={eyes * (0.4 + near * 0.6)}>
            <circle cx={-9} cy={-226} r={2.6} fill="#ffb060" />
            <circle cx={9} cy={-226} r={2.6} fill="#ffb060" />
          </g>
        ) : null}
      </g>
    );
  });
  const near0 = P(-0.46, 0, 0.6);
  const near1 = P(0.46, 0, 0.6);
  const far0 = P(-2.6, 0, 8.5);
  const far1 = P(2.6, 0, 8.5);
  const pool = P(ob.x, 0, ob.z);
  return (
    <Frame grade={{ vignette: 1.2, grain: 0.55, temp: 0.05 }}>
      <AbsoluteFill style={{ backgroundColor: "#000" }} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="dr-star">
            <stop offset="0" stopColor="#ffb060" stopOpacity={0.8} />
            <stop offset="0.25" stopColor="#ff7a30" stopOpacity={0.25} />
            <stop offset="1" stopColor="#ff7a30" stopOpacity={0} />
          </radialGradient>
          <linearGradient id="dr-spill" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#3a3c30" stopOpacity={0.75} />
            <stop offset="1" stopColor="#3a3c30" stopOpacity={0} />
          </linearGradient>
          <radialGradient id="dr-pool">
            <stop offset="0" stopColor="#ffb070" stopOpacity={0.5} />
            <stop offset="1" stopColor="#ffb070" stopOpacity={0} />
          </radialGradient>
        </defs>
        {/* the corridor's light, a long trapezoid on the wet floor */}
        <path d={poly([near0, near1, far1, far0])} fill="url(#dr-spill)" opacity={0.85} />
        {/* the friends' shadows stretched into it */}
        {friends
          ? [-0.2, 0.25].map((x, i) => (
              <path key={i} d={poly([P(x - 0.12, 0, 0.7), P(x + 0.12, 0, 0.7), P(x * 3 + 0.3, 0, 6), P(x * 3 - 0.3, 0, 6)])} fill="#000" opacity={0.75} />
            ))
          : null}
        {/* wet floor: the filaments reflected */}
        {ROOM_BULBS.map((b) => {
          const p = P(b.x, -(ceiling - 0.2), b.z);
          const k = starK * (0.7 + hash(b.i * 9.1) * 0.3);
          return <ellipse key={`r${b.i}`} cx={p.x} cy={p.y} rx={Math.max(1.2, 0.04 * p.s)} ry={Math.max(3, 0.22 * p.s)} fill="#ff8a40" opacity={0.14 * k} />;
        })}
        {on > 0 ? <ellipse cx={pool.x} cy={pool.y} rx={2.6 * pool.s} ry={0.9 * pool.s} fill="url(#dr-pool)" opacity={on} /> : null}
        {kids}
        {/* the filaments */}
        {ROOM_BULBS.map((b) => {
          if (b.z - camZ < 0.4) {
            return null;
          }
          const p = P(b.x, ceiling - 0.2, b.z);
          const lit1 = b.i === BACK_ON ? on : 0;
          const k = Math.max(starK * (0.55 + hash(b.i * 9.1) * 0.45) * (0.95 + noise(t * 0.7, b.i) * 0.05), lit1);
          const core = lit1 > 0.3 ? "#fff6d8" : mix("#3a0c04", "#ffb060", k);
          return (
            <g key={`b${b.i}`}>
              <circle cx={p.x} cy={p.y} r={Math.max(6, (0.25 + lit1) * p.s)} fill="url(#dr-star)" opacity={Math.min(1, k * 0.9 + lit1)} />
              <circle cx={p.x} cy={p.y} r={Math.max(1.3, 0.012 * p.s)} fill={core} />
            </g>
          );
        })}
        {/* the friends' backs at the bottom of frame */}
        {friends
          ? (
              [
                [-0.55, 0.9, FRIEND_C],
                [0.5, 1.0, FRIENDS[4]],
              ] as const
            ).map(([x, zz, lk], i) => {
              const p = P(x, 0, zz + camZ);
              return (
                <g key={i} transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${(p.s / 200).toFixed(4)})`}>
                  <Person x={0} look={lk} view="back" pose={pose({ neck: -4 })} mode="silhouette" silhouette="#020202" shadow={false} />
                </g>
              );
            })
          : null}
      </svg>
    </Frame>
  );
};

/**
 * From inside the room, looking back: the lit doorway with the friends in
 * it and, in the foreground, black against the spill, the heads of
 * children none of them has seen yet.
 */
export const Doorway: React.FC = () => {
  const { t, dur } = useT();
  const cam = { x: 0, y: -215, zoom: keys(t, [[0, 1.45], [dur, 1.55]], EASE.drift) };
  const corridor: Light = { ...L.bulb, amb: 0.3 };
  const sil = "#030303";
  return (
    <Frame grade={UNDER}>
      <Stage cam={cam} t={t} bg="#000">
        <Plane d={1.2}>
          {/* the tunnel beyond the door: corrugated, lit */}
          <rect x={-400} y={-520} width={800} height={520} fill={lit("#6a6a58", corridor)} />
          {Array.from({ length: 8 }, (_, i) => (
            <rect key={i} x={-400 + i * 100} y={-520} width={50} height={520} fill={lit("#4e4e40", corridor)} />
          ))}
          <rect x={-400} y={0} width={800} height={60} fill={lit("#3e3428", corridor)} />
          <circle cx={40} cy={-470} r={14} fill="#fffbe0" />
          <Person x={-60} look={FRIENDS[2]} facing={1} light={corridor} pose={idle(pose({ neck: 4 }), t, 12, 0.4)} />
        </Plane>
        <Plane d={0}>
          {/* the wall of the room, black, with the doorway cut in it */}
          <path d="M-3000 -2000 H3000 V600 H-3000 Z M-92 0 V-400 H92 V0 Z" fill="#000" fillRule="evenodd" />
          {/* the open leaf, edge-on, catching light */}
          <rect x={92} y={-400} width={14} height={400} fill={lit(RED_DOOR, corridor)} />
          {/* light spill on the wet floor toward us */}
          <path d="M-92 0 L92 0 L1500 520 L-1500 520 Z" fill="#2e3026" opacity={0.75} />
        </Plane>
        <Plane d={-0.3}>
          {/* Mays kneeling over the friend, FRIEND_C standing: silhouettes against the doorway */}
          <Person x={-30} look={FRIEND_C} facing={-1} pose={idle(pose({ neck: -20 }), t, 9, 0.4)} mode="silhouette" silhouette={sil} />
          <Person x={60} look={YOUNG_MAYS} facing={-1} pose={idle(pose({ lean: 30, neck: 20 }, KNEEL), t, 3, 0.4)} mode="silhouette" silhouette={sil} />
        </Plane>
        <Plane d={-2.5}>
          {/* children, close, between us and them */}
          {[
            [-200, 2],
            [-55, 5],
            [50, 8],
            [190, 1],
          ].map(([x, i]) => (
            <Person key={i} x={x} y={120} look={CHILD(i)} view="back" pose={pose({ nearUpper: 2, farUpper: 2 })} mode="silhouette" silhouette="#010101" shadow={false} />
          ))}
        </Plane>
      </Stage>
    </Frame>
  );
};

/** Running back up the tunnel: the camera retreats, Mays runs at it, the red door small behind him. */
export const Escape: React.FC = () => {
  const { t, dur } = useT();
  const camZ = keys(t, [[0, 35.0], [dur, 22.5]], EASE.linear);
  const cam = { x: rib(camZ + 1.5, LOW).cx, y: 1.5 + Math.abs(Math.sin(t * 9)) * 0.05, z: camZ, f: 900 };
  const figures: Figure[] = [
    {
      z: camZ + 2.3 + Math.sin(t * 1.3) * 0.15,
      x: 0.05,
      look: { ...YOUNG_MAYS, top: YOUNG_MAYS.shirt, jacket: false, topTrim: undefined },
      view: "front",
      pose: walk(pose({ lean: 18, neck: -6, brow: 1, mouth: 0.4 }), (t * 2.6) % 1, 1.3),
    },
  ];
  return (
    <Frame grade={UNDER}>
      <Tunnel cam={cam} t={t} figures={figures} low={LOW} flicker={1.6} door={{ z: DOOR_Z }} bulbs={doorBulbs(-1, t)} />
    </Frame>
  );
};

/** The last image: the red door at the end of the tunnel, ajar, swinging shut while the bulbs give out. */
export const LastDoor: React.FC<{ readonly open?: [number, number]; readonly fade?: number | null; readonly from?: number; readonly to?: number }> = ({
  open = [0.18, 0.18],
  fade = null,
  from = 33.5,
  to = 36.2,
}) => {
  const { t, dur } = useT();
  const z = keys(t, [[0, from], [dur, to]], EASE.drift);
  const cam = { x: rib(z + 2, LOW).cx, y: 1.5, z };
  const o = lerp(open[0], open[1], ramp(t, 0, dur, EASE.inOut));
  const power = fade === null ? 1 : 1 - ramp(t, fade, dur, EASE.in) * 0.97;
  return (
    <Frame grade={UNDER}>
      <Tunnel cam={cam} t={t} low={LOW} flicker={0.5} power={power} door={{ z: DOOR_Z, open: o }} bulbs={doorBulbs(null, t, 0.8)} />
    </Frame>
  );
};

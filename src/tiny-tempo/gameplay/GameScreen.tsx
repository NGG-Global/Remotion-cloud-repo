import React from "react";
import { Video } from "@remotion/media";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { TT } from "../theme";
import { CARD, PORTRAIT, sec } from "./layout";

/** A capture of the real game: frames and the game's own mix, plus its tap log. */
export type Clip = {
  readonly id: string;
  readonly src: string;
  readonly duration: number;
  /** Clip seconds of every scripted tap, from the capture's log. */
  readonly taps: readonly number[];
};

/** Focus of the camera inside the footage: zoom, and the point (0–1) it centres on. */
export type CameraKey = {
  readonly t: number;
  readonly zoom: number;
  readonly x: number;
  readonly y: number;
};

export type Shot = {
  readonly clip: Clip;
  /** Ad seconds where the shot starts; it runs until the next shot. */
  readonly at: number;
  /** Clip seconds at the shot's first frame. */
  readonly from: number;
  readonly rate?: number;
  readonly camera?: readonly CameraKey[];
  /** Game-audio level for this shot before ducking, 0–1. */
  readonly level?: number;
  /** A short cream flash over the cut into this shot. */
  readonly flash?: boolean;
};

export type TimedShot = Shot & { readonly end: number };

export const timeShots = (shots: readonly Shot[], end: number): TimedShot[] =>
  shots.map((shot, i) => ({ ...shot, end: shots[i + 1]?.at ?? end }));

/** Ad-time instants of every tap that is on screen. */
export const tapsOnScreen = (shots: readonly TimedShot[]): number[] =>
  shots.flatMap((shot) => {
    const rate = shot.rate ?? 1;
    return shot.clip.taps
      .map((tap) => shot.at + (tap - shot.from) / rate)
      .filter((t) => t >= shot.at && t < shot.end);
  });

const STILL: CameraKey = { t: 0, zoom: 1, x: 0.5, y: 0.5 };

const cameraAt = (keys: readonly CameraKey[] | undefined, t: number) => {
  const list = keys && keys.length > 0 ? keys : [STILL];
  const first = list[0] ?? STILL;
  if (t <= first.t) return first;
  for (let i = 0; i < list.length - 1; i++) {
    const a = list[i];
    const b = list[i + 1];
    if (!a || !b) continue;
    if (t >= a.t && t <= b.t) {
      const p = Easing.inOut(Easing.cubic)(
        (t - a.t) / Math.max(1e-6, b.t - a.t),
      );
      return {
        t,
        zoom: a.zoom + (b.zoom - a.zoom) * p,
        x: a.x + (b.x - a.x) * p,
        y: a.y + (b.y - a.y) * p,
      };
    }
  }
  return list[list.length - 1] ?? STILL;
};

type ShotViewProps = {
  readonly shot: TimedShot;
  readonly duck: (adSeconds: number) => number;
};

const ShotView: React.FC<ShotViewProps> = ({ shot, duck }) => {
  const frame = useCurrentFrame();
  const local = frame / PORTRAIT.fps;
  const cam = cameraAt(shot.camera, local);
  const w = CARD.width;
  const h = CARD.height;
  const z = Math.max(1, cam.zoom);
  const tx = Math.min(0, Math.max(w - w * z, w / 2 - cam.x * w * z));
  const ty = Math.min(0, Math.max(h - h * z, h / 2 - cam.y * h * z));
  const length = shot.end - shot.at;
  const level = shot.level ?? 1;

  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: w,
          height: h,
          transformOrigin: "0 0",
          transform: `translate(${tx}px, ${ty}px) scale(${z})`,
        }}
      >
        <Video
          src={staticFile(shot.clip.src)}
          trimBefore={sec(shot.from)}
          playbackRate={shot.rate ?? 1}
          style={{ width: w, height: h }}
          objectFit="cover"
          volume={(f) => {
            const t = f / PORTRAIT.fps;
            const edge = Math.min(1, t / 0.08, Math.max(0, length - t) / 0.08);
            return level * duck(shot.at + t) * edge;
          }}
        />
      </div>
      {shot.flash ? (
        <AbsoluteFill
          style={{
            backgroundColor: TT.creamSoft,
            opacity: interpolate(local, [0, 0.16], [0.75, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};

type GameScreenProps = {
  readonly shots: readonly TimedShot[];
  readonly taps: readonly number[];
  readonly duck: (adSeconds: number) => number;
};

/**
 * The real game, captured frame by frame, in a card with the workshop's ink
 * edge. Every tap the footage shows gives the card a small knock, the same
 * idea as the game's own `punch` on a Perfect hit.
 */
export const GameScreen: React.FC<GameScreenProps> = ({
  shots,
  taps,
  duck,
}) => {
  const frame = useCurrentFrame();
  const t = frame / PORTRAIT.fps;
  let knock = 0;
  for (const tap of taps) {
    const age = t - tap;
    if (age >= 0 && age < 0.18)
      knock = Math.max(knock, Math.sin((age / 0.18) * Math.PI));
  }

  return (
    <div
      style={{
        position: "absolute",
        left: CARD.x,
        top: CARD.y,
        width: CARD.width,
        height: CARD.height,
        transform: `scale(${1 + knock * 0.012}) translateY(${knock * 3}px)`,
        transformOrigin: "50% 70%",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: -CARD.border,
          borderRadius: CARD.radius + CARD.border,
          backgroundColor: TT.inkDeep,
          boxShadow: `0 18px 0 ${TT.coralDeep}, 0 30px 60px rgba(26,46,40,0.35)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: CARD.radius,
          overflow: "hidden",
          backgroundColor: TT.paper,
        }}
      >
        {shots.map((shot) => (
          <Sequence
            key={`${shot.clip.id}-${shot.at}`}
            from={sec(shot.at)}
            durationInFrames={Math.max(1, sec(shot.end) - sec(shot.at))}
            name={`${shot.clip.id} @${shot.from.toFixed(2)}`}
          >
            <ShotView shot={shot} duck={duck} />
          </Sequence>
        ))}
      </div>
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: CARD.radius,
          boxShadow: `inset 0 0 0 3px ${TT.cream}55`,
          pointerEvents: "none",
        }}
      />
    </div>
  );
};

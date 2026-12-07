/**
 * "I Wish It Would Rain Down": a lyric film. The words are set in type that
 * acts out what is sung; when nobody sings, the band plays.
 */
import { Audio } from "@remotion/media";
import React from "react";
import {
  AbsoluteFill,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Card, Words } from "./Card";
import { Ground, H, W } from "./Ground";
import { clamp, easeOut, hash, lerp, ramp } from "./math";
import { PALETTES } from "./palette";
import { Rain } from "./Rain";
import { SHOTS } from "./script";
import type { Shot, WipeId } from "./shots";
import { SONG_SECONDS } from "./song";
import { Stage } from "./Stage";

export const RAIN_FORMAT = { width: W, height: H, fps: 30 } as const;
export const RAIN_DURATION = Math.ceil(SONG_SECONDS * RAIN_FORMAT.fps);

const WIPE_SECONDS = 0.36;

const shotAt = (t: number): number => {
  let lo = 0;
  let hi = SHOTS.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (SHOTS[mid].from <= t) lo = mid + 1;
    else hi = mid;
  }
  return Math.max(lo - 1, 0);
};

const ShotView: React.FC<{ shot: Shot; t: number; index: number }> = ({
  shot,
  t,
  index,
}) => {
  const pal = PALETTES[shot.pal];
  return (
    <g>
      <Ground kind={shot.ground} pal={pal} t={t} id={`ground-${index}`} />
      {shot.rain > 0 ? (
        <Rain
          t={t}
          amount={shot.rain}
          color={shot.words ? pal.tone : pal.fills[2]}
        />
      ) : null}
      {shot.stage ? (
        <Stage
          stage={shot.stage}
          t={t}
          pal={pal}
          from={shot.from}
          to={shot.to}
        />
      ) : null}
      {shot.words ? (
        <Card
          words={shot.words}
          t={t}
          pal={pal}
          from={shot.from}
          to={shot.to}
          tilt={shot.tilt}
        />
      ) : null}
      {shot.over ? <Words words={shot.over} t={t} pal={pal} /> : null}
      {shot.rain > 0 ? (
        <Rain t={t} amount={shot.rain} color={pal.fills[2]} near />
      ) : null}
    </g>
  );
};

/** The shape the incoming shot is seen through while it arrives. */
const wipeShape = (kind: WipeId, k: number, seed: number): React.ReactNode => {
  switch (kind) {
    case "cut":
      return <rect width={W} height={H} />;
    case "circle":
      return <circle cx={W / 2} cy={H / 2} r={easeOut(k) * 760} />;
    case "up": {
      const h = easeOut(k) * (H + 40);
      return <rect x={0} y={H - h} width={W} height={h + 40} />;
    }
    case "slash": {
      const x = lerp(-300, W + 300, easeOut(k));
      return (
        <path
          d={`M-10,-10 L${x + 150},-10 L${x - 150},${H + 10} L-10,${H + 10}Z`}
        />
      );
    }
    case "drip": {
      // Columns of paint running down, each at its own pace.
      const n = 12;
      const cw = W / n;
      // A clip path takes shapes only, no groups: the columns stay flat.
      const cols = [];
      for (let i = 0; i < n; i++) {
        const lag = hash(i, seed) * 0.45;
        const run = clamp(k * 1.45 - lag);
        const h = run * run * (H + cw);
        cols.push(
          <rect
            key={`r${i}`}
            x={i * cw - 1}
            y={-10}
            width={cw + 2}
            height={Math.max(h - cw / 2 + 10, 0)}
          />,
          <circle
            key={`c${i}`}
            cx={i * cw + cw / 2}
            cy={h - cw / 2}
            r={cw / 2 + 1}
          />,
        );
      }
      return <>{cols}</>;
    }
  }
};

export const RainFilm: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const i = shotAt(t);
  const shot = SHOTS[i];
  const k = (t - shot.from) / WIPE_SECONDS;
  const arriving = shot.wipe !== "cut" && k < 1 && i > 0;
  const fade = Math.min(
    ramp(t, 0, 0.4),
    1 - ramp(t, SONG_SECONDS - 5, SONG_SECONDS - 2.5),
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B1030" }}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width={W}
        height={H}
        style={{ opacity: fade }}
      >
        {arriving ? (
          <>
            <ShotView shot={SHOTS[i - 1]} t={t} index={i - 1} />
            <clipPath id="wipe">{wipeShape(shot.wipe, k, i)}</clipPath>
            <g clipPath="url(#wipe)">
              <ShotView shot={shot} t={t} index={i} />
            </g>
          </>
        ) : (
          <ShotView shot={shot} t={t} index={i} />
        )}
      </svg>
      <Audio src={staticFile("audio/rain-down.mp3")} />
    </AbsoluteFill>
  );
};

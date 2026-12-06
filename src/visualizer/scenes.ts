/**
 * The director of the scene film: picks the scene for the moment from the
 * timeline and hands its shader the audio as uniforms.
 */
import { audioAt, TRACK_SECONDS, type Pulse } from "./audio";
import type { Director } from "./renderer";
import { hex, sceneAt, SHADERS } from "./timeline";

const pulseVec = (now: Pulse, countAtStart: number): number[] => [
  now.count - countAtStart,
  now.since,
  now.strength,
  now.until,
];

const hash = (n: number): number => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const directScenes: Director = (t, a) => {
  const { scene: def, end } = sceneAt(t);
  const start = audioAt(def.at - 1e-4, false);
  const palette = def.palette.map(hex);

  // The lens reacts to the music: a zoom on the big hits, fringing on the snaps.
  const [zoomAmount, splitAmount, shakeAmount] = def.lens ?? [1, 1, 1];
  const hit = Math.exp(-a.hit.since * 7) * a.hit.strength;
  const snap = Math.exp(-a.snap.since * 9) * a.snap.strength;
  const angle = hash(a.hit.count + 3) * Math.PI * 2;
  const shake =
    0.006 * shakeAmount * Math.exp(-a.hit.since * 10) * a.hit.strength;

  return {
    fragment: SHADERS[def.shader],
    uniforms: {
      uTime: t,
      uT: t - def.at,
      uLeft: Math.min(end, TRACK_SECONDS) - t,
      uBands: [a.sub, a.bass, a.mid, a.high],
      uMix: [a.air, a.loud, a.centroid, a.energy],
      uFlow: [
        a.flowLoud - start.flowLoud,
        a.flowLow - start.flowLow,
        a.flowHigh - start.flowHigh,
        0,
      ],
      uLow: pulseVec(a.low, start.low.count),
      uSnap: pulseVec(a.snap, start.snap.count),
      uTick: pulseVec(a.tick, start.tick.count),
      uAny: pulseVec(a.any, start.any.count),
      uHit: pulseVec(a.hit, start.hit.count),
      uLowR: a.low.recent,
      uSnapR: a.snap.recent,
      uAnyR: a.any.recent,
      uHitR: a.hit.recent,
      uC0: palette[0],
      uC1: palette[1],
      uC2: palette[2],
      uC3: palette[3],
      uP: def.p ?? [0, 0, 0, 0],
    },
    zoom: 0.05 * zoomAmount * hit,
    split: (0.004 + 0.022 * snap) * splitAmount,
    shake: [Math.cos(angle) * shake, Math.sin(angle) * shake],
    bloom: def.bloom ?? 1,
  };
};

/**
 * Draws one frame of the visualizer: the scene for that moment into a float
 * target, a two-level bloom, then the lens pass to the canvas.
 */
import {
  audioAt,
  N_HISTORY,
  N_SPECTRUM,
  N_WAVE,
  TRACK_SECONDS,
  type AudioFrame,
  type Pulse,
} from "./audio";
import {
  bindTarget,
  createDataTexture,
  createProgram,
  createTarget,
  type Program,
  type UniformValue,
} from "./gl";
import { BLUR, BRIGHT, FINAL } from "./shaders/post";
import { hex, sceneAt, SHADERS, type ShaderName } from "./timeline";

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

export type Renderer = { render: (t: number) => void };

export const createRenderer = (canvas: HTMLCanvasElement): Renderer => {
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    preserveDrawingBuffer: true,
    powerPreference: "high-performance",
  });
  if (!gl) throw new Error("WebGL2 is not available");

  const { width, height } = canvas;
  const float =
    gl.getExtension("EXT_color_buffer_float") !== null ||
    gl.getExtension("EXT_color_buffer_half_float") !== null;

  const scene = createTarget(gl, width, height, float);
  const qw = Math.ceil(width / 4);
  const qh = Math.ceil(height / 4);
  const bright = createTarget(gl, qw, qh, float);
  const blurA1 = createTarget(gl, qw, qh, float);
  const blurA2 = createTarget(gl, qw, qh, float);
  const ew = Math.ceil(width / 8);
  const eh = Math.ceil(height / 8);
  const blurB1 = createTarget(gl, ew, eh, float);
  const blurB2 = createTarget(gl, ew, eh, float);

  const spectrumTex = createDataTexture(gl, N_SPECTRUM, 1);
  const waveTex = createDataTexture(gl, N_WAVE, 1);
  const historyTex = createDataTexture(gl, N_SPECTRUM, N_HISTORY);

  const brightProgram = createProgram(gl, BRIGHT);
  const blurProgram = createProgram(gl, BLUR);
  const finalProgram = createProgram(gl, FINAL);
  const scenePrograms: Partial<Record<ShaderName, Program>> = {};
  const programFor = (name: ShaderName): Program => {
    const existing = scenePrograms[name];
    if (existing) return existing;
    const created = createProgram(gl, SHADERS[name]);
    scenePrograms[name] = created;
    return created;
  };

  const render = (time: number) => {
    const t = Math.min(Math.max(time, 0), TRACK_SECONDS);
    const { scene: def, end } = sceneAt(t);
    const a: AudioFrame = audioAt(t);
    const start: AudioFrame = audioAt(def.at - 1e-4);

    spectrumTex.write(a.spectrum);
    waveTex.write(a.wave);
    historyTex.write(a.history);

    const palette = def.palette.map(hex);
    const uniforms: Record<string, UniformValue> = {
      uRes: [width, height],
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
      uSpec: spectrumTex.texture,
      uWave: waveTex.texture,
      uHist: historyTex.texture,
      uC0: palette[0],
      uC1: palette[1],
      uC2: palette[2],
      uC3: palette[3],
      uP: def.p ?? [0, 0, 0, 0],
    };

    bindTarget(gl, scene, width, height);
    programFor(def.shader).draw(uniforms);

    // Bloom: quarter resolution, then an eighth for the wide glow.
    bindTarget(gl, bright, width, height);
    brightProgram.draw({
      uSrc: scene.texture,
      uTexel: [1 / width, 1 / height],
    });
    bindTarget(gl, blurA1, width, height);
    blurProgram.draw({
      uSrc: bright.texture,
      uStep: [1 / qw, 0],
      uInv: [1 / qw, 1 / qh],
    });
    bindTarget(gl, blurA2, width, height);
    blurProgram.draw({
      uSrc: blurA1.texture,
      uStep: [0, 1 / qh],
      uInv: [1 / qw, 1 / qh],
    });
    bindTarget(gl, blurB1, width, height);
    blurProgram.draw({
      uSrc: blurA2.texture,
      uStep: [1 / ew, 0],
      uInv: [1 / ew, 1 / eh],
    });
    bindTarget(gl, blurB2, width, height);
    blurProgram.draw({
      uSrc: blurB1.texture,
      uStep: [0, 1 / eh],
      uInv: [1 / ew, 1 / eh],
    });

    // The lens reacts to the music: a zoom on the big hits, fringing on the snaps.
    const [zoomAmount, splitAmount, shakeAmount] = def.lens ?? [1, 1, 1];
    const hit = Math.exp(-a.hit.since * 7) * a.hit.strength;
    const snap = Math.exp(-a.snap.since * 9) * a.snap.strength;
    const angle = hash(a.hit.count + 3) * Math.PI * 2;
    const shake =
      0.006 * shakeAmount * Math.exp(-a.hit.since * 10) * a.hit.strength;
    const fade =
      Math.min(1, t / 0.25) *
      Math.min(1, Math.max(0, (TRACK_SECONDS - t) / 0.6));

    bindTarget(gl, null, width, height);
    finalProgram.draw({
      uScene: scene.texture,
      uBloomA: blurA2.texture,
      uBloomB: blurB2.texture,
      uRes: [width, height],
      uFx: [
        0.05 * zoomAmount * hit,
        (0.004 + 0.022 * snap) * splitAmount,
        def.bloom ?? 1,
        0.045,
      ],
      uFx2: [Math.cos(angle) * shake, Math.sin(angle) * shake, fade, 0.55],
      uSeed: Math.round(t * 60) % 997,
    });
    gl.flush();
  };

  return { render };
};

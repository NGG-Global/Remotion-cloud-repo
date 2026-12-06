/**
 * Draws one frame: a director decides what the frame is (which shader, with
 * which uniforms, and how the lens reacts), and the renderer runs it into a
 * float target, adds a two-level bloom, then the lens pass to the canvas.
 */
import {
  audioAt,
  N_HISTORY,
  N_SPECTRUM,
  N_WAVE,
  TRACK_SECONDS,
  type AudioFrame,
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

/** What a director returns for one frame. */
export type Shot = {
  /** Fragment shader source for the picture. */
  fragment: string;
  /** Its uniforms. uRes, uSpec, uWave and uHist are filled in by the renderer. */
  uniforms: Record<string, UniformValue>;
  /** Lens response, 0..1 each: zoom blur, colour fringing, and a shake offset. */
  zoom: number;
  split: number;
  shake: [number, number];
  bloom: number;
};

export type Director = (t: number, audio: AudioFrame) => Shot;

export type Renderer = { render: (t: number) => void };

export const createRenderer = (
  canvas: HTMLCanvasElement,
  direct: Director,
): Renderer => {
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
  const programs = new Map<string, Program>();
  const programFor = (fragment: string): Program => {
    const existing = programs.get(fragment);
    if (existing) return existing;
    const created = createProgram(gl, fragment);
    programs.set(fragment, created);
    return created;
  };

  const render = (time: number) => {
    const t = Math.min(Math.max(time, 0), TRACK_SECONDS);
    const audio = audioAt(t);
    const shot = direct(t, audio);

    spectrumTex.write(audio.spectrum);
    waveTex.write(audio.wave);
    historyTex.write(audio.history);

    bindTarget(gl, scene, width, height);
    programFor(shot.fragment).draw({
      ...shot.uniforms,
      uRes: [width, height],
      uSpec: spectrumTex.texture,
      uWave: waveTex.texture,
      uHist: historyTex.texture,
    });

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

    const fade =
      Math.min(1, t / 0.25) *
      Math.min(1, Math.max(0, (TRACK_SECONDS - t) / 0.6));

    bindTarget(gl, null, width, height);
    finalProgram.draw({
      uScene: scene.texture,
      uBloomA: blurA2.texture,
      uBloomB: blurB2.texture,
      uRes: [width, height],
      uFx: [shot.zoom, shot.split, shot.bloom, 0.045],
      uFx2: [shot.shake[0], shot.shake[1], fade, 0.55],
      uSeed: Math.round(t * 60) % 997,
    });
    gl.flush();
  };

  return { render };
};

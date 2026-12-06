/**
 * The header every scene shader starts with: the audio uniforms and the small
 * library of shapes, noise and easing the scenes are drawn with.
 */
export const COMMON = `#version 300 es
precision highp float;
precision highp sampler2D;

uniform vec2 uRes;
uniform float uTime;  // seconds into the track
uniform float uT;     // seconds into the scene
uniform float uLeft;  // seconds until the scene ends
uniform vec4 uBands;  // sub, bass, mid, high
uniform vec4 uMix;    // air, loudness, brightness, one-second energy
uniform vec4 uFlow;   // running sums: loudness, low end, top end
// Onsets as (count in this scene, seconds since, strength, seconds until next).
uniform vec4 uLow;
uniform vec4 uSnap;
uniform vec4 uTick;
uniform vec4 uAny;
uniform vec4 uHit;
// Seconds since each of the last eight onsets, newest first.
uniform float uLowR[8];
uniform float uSnapR[8];
uniform float uAnyR[8];
uniform float uHitR[8];
uniform sampler2D uSpec;  // spectrum, low to high along x
uniform sampler2D uWave;  // waveform across x
uniform sampler2D uHist;  // spectrum along x, age along y (0 = now)
uniform vec3 uC0;  // background
uniform vec3 uC1;
uniform vec3 uC2;
uniform vec3 uC3;
uniform vec4 uP;   // per-scene parameters

out vec4 fragColor;

#define PI 3.14159265359
#define TAU 6.28318530718
#define sat(x) clamp(x, 0.0, 1.0)

mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

float hash11(float p) { p = fract(p * 0.1031); p *= p + 33.33; p *= p + p; return fract(p); }
float hash21(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
vec2 hash22(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.xx + q.yz) * q.zy);
}
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1, 0)), f.x),
             mix(hash21(i + vec2(0, 1)), hash21(i + vec2(1, 1)), f.x), f.y);
}

float spec(float x) { return texture(uSpec, vec2(x, 0.5)).r; }
// Stored as a signed square root, so quiet passages keep their detail.
float wave(float x) { float w = texture(uWave, vec2(x, 0.5)).r * 2.0 - 1.0; return w * abs(w); }
float hist(float x, float age) { return texture(uHist, vec2(x, age)).r; }

float easeOut(float x) { x = sat(x); return 1.0 - (1.0 - x) * (1.0 - x) * (1.0 - x); }
float easeInOut(float x) { x = sat(x); return x * x * (3.0 - 2.0 * x); }
float backOut(float x) { x = sat(x) - 1.0; return 1.0 + x * x * (2.70158 * x + 1.70158); }
// A counter that glides to its new value over d seconds after each onset.
float stepped(vec4 e, float d) { return e.x - 1.0 + easeOut(e.y / d); }
float steppedBack(vec4 e, float d) { return e.x - 1.0 + backOut(e.y / d); }
// A hit that decays.
float punch(float since, float rate) { return exp(-max(since, 0.0) * rate); }

float sdBox(vec2 p, vec2 b) { vec2 d = abs(p) - b; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); }
float sdRound(vec2 p, vec2 b, float r) { return sdBox(p, b - r) - r; }
float sdNgon(vec2 p, float r, float n) {
  float a = atan(p.x, p.y), s = TAU / n;
  return cos(floor(0.5 + a / s) * s - a) * length(p) - r;
}
float sdSeg(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a, ba = b - a;
  return length(pa - ba * sat(dot(pa, ba) / dot(ba, ba)));
}

// Antialiased fill and stroke of a distance field (distances in screen heights).
float px() { return 1.0 / uRes.y; }
float fill(float d) { return smoothstep(px(), -px(), d); }
float stroke(float d, float w) { return fill(abs(d) - w * 0.5); }
// Soft light around a shape.
float halo(float d, float r) { return r / (max(d, 0.0) + r); }

// Centred coordinates, one unit per screen height.
vec2 screen() { return (gl_FragCoord.xy - 0.5 * uRes) / uRes.y; }

// The scene palette as a loop: C1 -> C2 -> C3 -> C1.
vec3 pal(float x) {
  x = fract(x) * 3.0;
  vec3 a = x < 1.0 ? uC1 : x < 2.0 ? uC2 : uC3;
  vec3 b = x < 1.0 ? uC2 : x < 2.0 ? uC3 : uC1;
  return mix(a, b, easeInOut(fract(x)));
}
`;

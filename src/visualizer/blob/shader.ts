/**
 * The blob film is one shader. It draws a small world (sky, dust, hills, a
 * floor) and up to K blobs that melt into each other. Each blob has a shape, a
 * stretch, a colour and a face; all of it arrives as uniforms from the story.
 *
 * Loops stop at the number of blobs in use (`uCount`) with a `break` on a
 * uniform. A software GPU runs both sides of a per-pixel `if` for every pixel,
 * so skipping an unused blob with `continue` saves nothing there, while a loop
 * that ends early for the whole frame does.
 */
export const BLOB_COUNT = 10;
export const RING_COUNT = 6;

export const BLOB_SHADER = `#version 300 es
precision highp float;
precision highp sampler2D;
#define K ${BLOB_COUNT}
#define RINGS ${RING_COUNT}

uniform vec2 uRes;
uniform float uTime;
uniform vec4 uBP[K];   // x, y, radius, lean
uniform vec4 uBS[K];   // stretch, polygon sides, polygon amount, spike amount
uniform vec4 uBT[K];   // spike count, wobble, eye openness, mouth openness
uniform vec4 uBL[K];   // look x, look y, mouth width, face visibility
uniform vec3 uBC[K];   // colour
uniform vec3 uCam;     // x, y, zoom
uniform vec3 uBgTop;
uniform vec3 uBgBot;
uniform vec4 uEnv;     // floor visibility, floor height, hills, star streak
uniform vec4 uEnv2;    // scroll x, scroll y, aura, dust
uniform vec4 uMain;    // waveform on the outline, spectrum spikes, slice offset, slice rows
uniform vec4 uLook;    // goo, glow, slice seed, unused
uniform vec2 uCount;   // blobs in use, and how many of them (the first ones) have a face
uniform vec4 uPhase;   // wobble phases, spike phase
uniform vec4 uRing[RINGS];  // x, y, radius, strength
uniform vec3 uRingCol;
uniform float uRingCount;
uniform sampler2D uSpec;
uniform sampler2D uWave;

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
float vnoise(float x) {
  float i = floor(x), f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(hash11(i), hash11(i + 1.0), f);
}
float spec(float x) { return texture(uSpec, vec2(x, 0.5)).r; }
float wave(float x) { float w = texture(uWave, vec2(x, 0.5)).r * 2.0 - 1.0; return w * abs(w); }
float smin(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}

// A point in the blob's own frame, one unit per radius.
vec2 local(vec2 p, int k) {
  vec2 q = (p - uBP[k].xy) * rot(uBP[k].w);
  return vec2(q.x / uBS[k].x, q.y * uBS[k].x) / uBP[k].z;
}

// Distance to one blob. The outline is a radius that depends on the angle:
// a circle, pulled towards a polygon, with spikes and wobble on top.
float blob(vec2 p, int k) {
  vec4 bs = uBS[k];
  vec4 bt = uBT[k];
  vec2 q = local(p, k);
  float a = atan(q.y, q.x);
  float n = max(bs.y, 3.0);
  float seg = TAU / n;
  float aa = mod(a + PI * 0.5 + seg * 0.5, seg) - seg * 0.5;
  float rho = mix(1.0, sqrt(cos(PI / n)) / cos(aa) * 1.05, bs.z);
  rho += bs.w * pow(0.5 + 0.5 * cos(bt.x * a + uPhase.w), 3.0);
  rho += bt.y * (sin(3.0 * a + uPhase.x) * 0.5 + sin(5.0 * a - uPhase.y) * 0.3 + sin(2.0 * a + uPhase.z) * 0.45);
  if (k == 0) {
    float m = abs(fract(a / TAU + 0.25) * 2.0 - 1.0);  // 0 at the top, 1 at the bottom
    rho += uMain.x * wave(m * 0.3 + 0.35) * (1.0 - m * 0.7);
    float s = spec(m * 0.82 + 0.08);
    rho += uMain.y * s * s * (0.35 + 0.65 * pow(0.5 + 0.5 * cos(a * 18.0 + uPhase.w), 2.0));
  }
  return (length(q) - rho) * uBP[k].z * min(bs.x, 1.0 / bs.x);
}

float ellipse(vec2 p, vec2 c, vec2 r) {
  return (length((p - c) / r) - 1.0) * min(r.x, r.y);
}

void main() {
  vec2 sp = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  vec2 p = sp / uCam.z + uCam.xy;
  float px = 1.0 / (uRes.y * uCam.z);
  vec2 mainPos = uBP[0].xy;
  vec3 mainCol = uBC[0];

  // Sky.
  vec3 col = mix(uBgBot, uBgTop, smoothstep(-0.55, 0.55, sp.y));

  // Dust that becomes streaking stars in flight.
  for (int layer = 0; layer < 3; layer++) {
    float fl = float(layer);
    float depth = 0.4 + 0.3 * fl;
    vec2 g = (p * (0.5 + 0.25 * fl) + uEnv2.xy * depth) * (6.0 + fl * 4.0);
    g.y /= 1.0 + uEnv.w * 7.0 * depth;
    vec2 id = floor(g);
    vec2 h = hash22(id + fl * 17.0);
    vec2 f = fract(g) - 0.5 - (h - 0.5) * 0.6;
    float size = 0.025 + 0.05 * h.x;
    float twinkle = 0.55 + 0.45 * sin(uTime * (2.0 + 3.0 * h.y) + h.x * 40.0);
    float dotv = smoothstep(size, size * 0.35, length(f));
    col += mix(vec3(1.0), mainCol, 0.35) * dotv * twinkle * uEnv2.w * (0.14 + 0.16 * fl);
  }

  // Light around the main blob.
  vec2 dm = p - mainPos;
  col += mainCol * uEnv2.z * 0.3 * exp(-dot(dm, dm) * 4.5);

  // Hills on the horizon, two depths.
  float gy = uEnv.y;
  if (uEnv.z > 0.001) {
    float h1 = gy + uEnv.z * (0.07 + 0.2 * vnoise(p.x * 1.1 + uEnv2.x * 0.22 + 11.0));
    float h2 = gy + uEnv.z * (0.02 + 0.13 * vnoise(p.x * 2.3 + uEnv2.x * 0.5 + 4.0));
    col = mix(col, mix(uBgBot, uBgTop, 0.35) * 0.62, smoothstep(px, -px, p.y - h1) * uEnv.z);
    col = mix(col, uBgBot * 0.42, smoothstep(px, -px, p.y - h2) * uEnv.z);
  }

  // Rings: ripples of each hit, or breath being drawn in.
  for (int i = 0; i < RINGS; i++) {
    if (float(i) >= uRingCount) break;
    vec4 rg = uRing[i];
    float rd = abs(length(p - rg.xy) - rg.z);
    col += uRingCol * rg.w * (smoothstep(0.004 + px, 0.004 - px, rd) + 0.35 * 0.006 / (rd + 0.006));
  }

  // The floor, with pebbles that show the ground moving, and shadows.
  float floorMask = smoothstep(px, -px, p.y - gy) * uEnv.x;
  if (floorMask > 0.001) {
    float below = gy - p.y;
    vec3 fc = mix(uBgBot * 0.5 + mainCol * 0.05, uBgBot * 0.22, sat(below * 2.2));
    float gx = p.x * 2.6 + uEnv2.x * 2.6;
    float cell = floor(gx);
    vec2 ph = hash22(vec2(cell, 3.0));
    vec2 pc = vec2(fract(gx) - 0.5 - (ph.x - 0.5) * 0.5, (below - 0.03 - 0.16 * ph.y) * 2.6);
    fc += uBgTop * 0.5 * smoothstep(1.0, 0.7, length(pc / vec2(0.11, 0.022)));
    fc += mix(uBgTop, vec3(1.0), 0.25) * 0.5 * smoothstep(0.004, 0.0, below);
    for (int k = 0; k < K; k++) {
      if (float(k) >= uCount.x) break;
      vec4 bp = uBP[k];
      float height = max(bp.y - gy - bp.z, 0.0);
      float w = bp.z * uBS[k].x * 1.05 / (1.0 + height * 2.5);
      float sh = smoothstep(1.0, 0.55, length((p - vec2(bp.x, gy - 0.014)) / vec2(w, w * 0.2 + 0.004)));
      fc *= 1.0 - 0.6 * sh * exp(-height * 3.0);
    }
    col = mix(col, fc, floorMask);
  }

  // The chops cut the blob into strips.
  vec2 pb = p;
  if (uMain.z != 0.0) {
    float row = floor((sp.y + 0.5) * uMain.w);
    pb.x += (mod(row, 2.0) < 0.5 ? 1.0 : -1.0) * uMain.z * (0.35 + hash11(row * 3.1 + uLook.z));
  }

  // The body: every blob, melted together.
  float d = 1e3;
  vec3 csum = vec3(0.0);
  float wsum = 0.0;
  for (int k = 0; k < K; k++) {
    if (float(k) >= uCount.x) break;
    float dk = blob(pb, k);
    d = smin(d, dk, uLook.x);
    float w = exp(-clamp(dk, -0.15, 0.5) * 45.0);
    csum += uBC[k] * w;
    wsum += w;
  }
  vec3 body = csum / max(wsum, 1e-6);
  col += body * uLook.y * 0.3 * exp(-max(d, 0.0) * 13.0);

  float mask = smoothstep(px, -px, d);
  if (mask > 0.001) {
    // The slope of the surface, from the neighbouring pixels.
    vec2 g = vec2(dFdx(d), dFdy(d));
    g = g / max(length(g), 1e-6);
    float depth = sat(-d / 0.075);
    vec3 n = normalize(vec3(g * (1.0 - depth) * (1.0 - depth), 0.28 + depth));
    vec3 L = normalize(vec3(-0.45, 0.62, 0.64));
    float diff = sat(dot(n, L));
    float specular = pow(sat(dot(n, normalize(L + vec3(0.0, 0.0, 1.0)))), 42.0);
    float rim = pow(1.0 - n.z, 2.5);
    vec3 shaded = body * (0.52 + 0.5 * diff);
    shaded = mix(shaded, body * 0.5, rim * sat(-g.y * 0.8 + 0.2) * 0.7);   // darker underside
    shaded += mix(body, vec3(1.0), 0.6) * rim * sat(g.y * 0.6 + g.x * -0.5) * 0.45;  // lit edge
    shaded += vec3(1.0) * specular * 0.75;
    shaded += body * uLook.y * 0.14;
    col = mix(col, shaded, mask);

    // Faces.
    vec3 ink = vec3(0.07, 0.05, 0.11);
    for (int k = 0; k < K; k++) {
      if (float(k) >= uCount.y) break;
      vec4 bl = uBL[k];
      vec2 l = local(pb, k);
      float lp = px / uBP[k].z;
      float open = uBT[k].z;
      float show = bl.w * mask;
      vec2 look = bl.xy * vec2(0.1, 0.07);
      vec2 er = vec2(0.1 * max(open, 1.0), max(0.145 * open, 0.017));
      for (int side = -1; side <= 1; side += 2) {
        vec2 ec = vec2(float(side) * 0.32, 0.15) + look;
        float ed = ellipse(l, ec, er);
        col = mix(col, ink, smoothstep(lp, -lp, ed) * show);
        float glint = length(l - ec - vec2(0.034, 0.05 * min(open, 1.2))) - 0.03;
        col = mix(col, vec3(1.0), smoothstep(lp, -lp, glint) * show * sat(open * 3.0 - 1.0));
      }
      float mo = uBT[k].w;
      vec2 mr = vec2(0.055 + 0.12 * bl.z, 0.016 + 0.2 * mo);
      vec2 mc = vec2(look.x * 0.6, -0.2 - mr.y * 0.55 + look.y * 0.5);
      float md = ellipse(l, mc, mr);
      float inMouth = smoothstep(lp, -lp, md) * show;
      col = mix(col, vec3(0.2, 0.03, 0.09), inMouth);
      float tongue = ellipse(l, mc - vec2(0.0, mr.y * 0.75), vec2(mr.x * 0.72, mr.y * 0.55));
      col = mix(col, vec3(1.0, 0.42, 0.47), smoothstep(lp, -lp, tongue) * inMouth * sat(mo * 4.0 - 0.6));
    }
  }

  fragColor = vec4(min(col, 6.0), 1.0);
}`;

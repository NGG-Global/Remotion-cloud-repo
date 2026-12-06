import { COMMON } from "./common";

/**
 * Blobs that merge and split, drawn as stacked layers of flat colour like a
 * contour map. The layers change colour on every snap, the big hits throw the
 * blobs apart, and contour lines flow outwards with the loudness.
 */
export const BLOBS = `${COMMON}
void main() {
  vec2 p = screen();
  float hit = punch(uHit.y, 3.5) * uHit.z;
  float t = uFlow.x * 0.5 + uT * 0.07;

  float f = 0.0;
  for (int i = 0; i < 8; i++) {
    float fi = float(i);
    vec2 h = hash22(vec2(fi, 7.3));
    float ang = h.x * TAU + t * (0.45 + 0.8 * h.y) * (mod(fi, 2.0) < 0.5 ? 1.0 : -1.0);
    float orbit = (0.1 + 0.26 * h.y) * (1.0 + 0.5 * hit);
    vec2 c = orbit * vec2(cos(ang) * 1.7, sin(ang * 1.3 + fi));
    float rad = 0.06 + 0.035 * h.x + 0.06 * spec(0.05 + fi * 0.115);
    vec2 dv = p - c;
    f += rad * rad / dot(dv, dv);
  }
  float cr = 0.07 + 0.09 * uBands.x;
  f += cr * cr / dot(p, p);

  float v = log2(f);
  vec3 col = uC0 * (1.0 + 0.9 * (1.0 - smoothstep(0.0, 0.8, length(p))));

  // Contours in the open water.
  float lv = v * 2.6 + uFlow.x * 0.9;
  float lw = fwidth(lv);
  float line = 1.0 - smoothstep(lw * 0.7, lw * 1.7, abs(fract(lv) - 0.5));
  col += uC1 * line * 0.55 * exp(v * 0.5) * (0.35 + uMix.w);

  // Layers inside.
  float iv = min(v * 1.9, 4.999);
  float layer = floor(iv);
  vec3 lc = pal((layer + stepped(uSnap, 0.14)) / 3.0);
  float fe = fract(iv);
  float border = iv > 4.99 ? 1.0 : smoothstep(0.0, fwidth(v * 1.9) * 1.6, min(fe, 1.0 - fe));
  float inside = smoothstep(-fwidth(v), fwidth(v), v);
  col = mix(col, lc * (0.12 + 0.88 * border), inside);

  fragColor = vec4(col, 1.0);
}`;

import { COMMON } from "./common";

/**
 * The last two seconds of the spectrum as a landscape. The newest line is at
 * the front and each line behind it is a moment older, so every sound rolls
 * away towards the horizon. Bass is in the middle, treble towards the sides.
 */
export const RIDGES = `${COMMON}
const int NL = 46;

void main() {
  vec2 p = screen();
  float asp = uRes.x / uRes.y;
  float hit = punch(uHit.y, 5.0) * uHit.z;

  // Sky and sun.
  vec3 col = uC0 + uC3 * 0.22 * smoothstep(-0.2, 0.5, p.y) * (0.6 + 0.6 * uMix.w);
  vec2 sc = vec2(0.0, 0.17);
  float sr = 0.2 + 0.03 * uBands.x + 0.025 * hit;
  float sd = length(p - sc) - sr;
  float sy = (p.y - sc.y) / sr;
  float slitW = 0.5 * sat(0.15 - sy * 0.55);
  float slit = smoothstep(-0.02, 0.02, abs(fract(sy * 5.0 - uFlow.x * 0.5) - 0.5) - slitW);
  vec3 sunCol = mix(uC1, uC2, sat(sy * 0.5 + 0.5));
  col = mix(col, sunCol * 0.8, fill(sd) * slit);
  col += sunCol * 0.12 * halo(sd, 0.05) * (0.5 + uBands.x);

  float alpha = 0.0;
  vec3 acc = vec3(0.0);
  for (int i = 0; i < NL; i++) {
    float fi = float(i) / float(NL - 1);
    float persp = 1.0 / (1.0 + fi * 1.9);
    float y0 = -0.5 + 0.56 * (1.0 - persp) / (1.0 - 1.0 / 2.9);
    float xb = abs(p.x / persp) / (asp * 0.5) * 0.5;
    float win = smoothstep(1.0, 0.7, xb);
    float amp = hist(sat(xb) * 0.92 + 0.04, fi * 0.97 + 0.01);
    amp = amp * amp * win;
    float dd = p.y - (y0 + amp * 0.34 * persp);
    float w = 0.0019 * (0.5 + 1.2 * persp);
    float body = smoothstep(px(), -px(), dd);
    float line = smoothstep(w + px(), w - px(), abs(dd));
    vec3 lc = mix(uC1, uC3, sat(fi * 1.15)) * (0.75 + 1.6 * amp) * (1.0 - fi * 0.35)
            + vec3(1.0) * amp * amp * 0.6 * (1.0 - fi);
    vec3 c = mix(uC0 * 0.5, lc, line);
    float cov = max(line, body);
    acc += (1.0 - alpha) * cov * c;
    alpha += (1.0 - alpha) * cov;
    if (alpha > 0.995) break;
  }
  col = col * (1.0 - alpha) + acc;
  fragColor = vec4(min(col, 6.0), 1.0);
}`;

import { COMMON } from "./common";

/**
 * Lines across the dark. As a scope, they trace the waveform, each a fainter
 * echo of the one before. As strings, each holds one harmonic of the chord.
 *
 * uP: x = number of lines (up to 9), y = 0 scope, 1 strings, z = spacing
 */
export const STRINGS = `${COMMON}
float lineY(float x, float fi, float n) {
  float env = sin(PI * x);
  env *= env;
  if (uP.y < 0.5) {
    return wave(x * 0.8 + 0.1) * 0.34 * env * (1.0 - fi / n);
  }
  float h = fi + 1.0;
  float amp = spec(0.1 + fi * 0.09);
  float k = fi - (n - 1.0) * 0.5;
  float gather = smoothstep(0.0, 0.45, uLeft);
  return k * uP.z * gather + sin(PI * h * x) * cos(uT * (7.0 + h * 4.3)) * amp * 0.045 * gather;
}

void main() {
  vec2 p = screen();
  float x = p.x / (uRes.x / uRes.y) + 0.5;
  float n = uP.x;
  vec3 col = uC0 * (1.0 + 0.8 * (1.0 - smoothstep(0.0, 0.7, length(p))));
  float e = 1.5 / uRes.x;

  for (int i = 0; i < 9; i++) {
    float fi = float(i);
    if (fi >= n) break;
    float y = lineY(x, fi, n);
    float slope = (lineY(x + e, fi, n) - y) / (e * uRes.x / uRes.y);
    float d = abs(p.y - y) / sqrt(1.0 + slope * slope);
    float alpha = uP.y < 0.5 ? pow(1.0 - fi / n, 1.6) : 0.55 + 0.6 * spec(0.1 + fi * 0.09);
    vec3 c = uP.y < 0.5 ? mix(uC1, uC3, fi / n) : pal(fi / n);
    col += c * alpha * (stroke(d, 0.0032) + 0.3 * halo(d, 0.005));
  }

  fragColor = vec4(min(col, 6.0), 1.0);
}`;

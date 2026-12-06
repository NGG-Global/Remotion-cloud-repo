import { COMMON } from "./common";

/**
 * The held note before the first drop: a tunnel of hexagons rushing at the
 * camera, faster and hotter for as long as the note lasts.
 */
export const RISER = `${COMMON}
void main() {
  vec2 p = screen();
  float k = sat(uT / 4.25);
  float phase = uT * 1.1 + uT * uT * 0.85;
  float f = fract(phase);

  // The roar roughens the edges.
  float a0 = atan(p.y, p.x) / TAU;
  float rough = spec(abs(fract(a0 * 3.0) - 0.5) * 1.5 + 0.12);

  vec3 col = uC0;
  for (int i = 0; i < 17; i++) {
    float fi = float(i);
    float id = fi - floor(phase);
    float rad = 0.01 * pow(1.45, fi + f);
    vec2 q = p * rot(id * 0.21 + uT * 0.15);
    float d = sdNgon(q, rad * (1.0 + 0.07 * rough * k), 6.0);
    float w = rad * (0.03 + 0.035 * k);
    float fade = smoothstep(0.0, 2.5, fi + f);
    vec3 c = mix(pal(id * 0.19), uC3, k * k * 0.65);
    col += c * fade * (0.5 + 0.5 * k) * (stroke(d, w) + (0.1 + 0.16 * k) * halo(abs(d) - w * 0.5, w * 0.8));
  }

  col += mix(uC2, uC3, k) * exp(-dot(p, p) * (34.0 - 16.0 * k)) * (0.15 + 0.6 * k * k);
  // The last instant burns out.
  col *= 1.0 + 1.5 * smoothstep(0.1, 0.0, uLeft);
  fragColor = vec4(min(col, 6.0), 1.0);
}`;

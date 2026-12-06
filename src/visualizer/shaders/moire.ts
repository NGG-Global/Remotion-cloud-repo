import { COMMON } from "./common";

/**
 * Two sets of rings slightly apart, so they beat against each other the way
 * the buzzing note does. The rings flow outwards with the loudness; the two
 * centres close up as the note ends.
 */
export const MOIRE = `${COMMON}
void main() {
  vec2 p = screen();
  float gather = smoothstep(0.1, 1.1, uLeft);
  float off = (0.05 + 0.03 * sin(uT * 0.8) + 0.06 * uBands.z) * gather;
  float ang = uT * 0.3 + uFlow.x * 0.25;
  vec2 o = off * vec2(cos(ang), sin(ang));

  float F = 21.0 - 5.0 * (1.0 - gather);
  float ph = uFlow.x * 2.6;
  float r1 = length(p - o), r2 = length(p + o);
  float fw = F * TAU * px();
  float a1 = smoothstep(-fw, fw, sin(TAU * (r1 * F - ph)));
  float a2 = smoothstep(-fw, fw, sin(TAU * (r2 * F - ph)));
  float m = a1 * a2 + (1.0 - a1) * (1.0 - a2);

  float r = length(p);
  vec3 col = mix(uC0, uC1, m * (0.82 + 0.18 * uMix.w));

  // Each snap of the trill leaves a ring of the accent colour.
  for (int k = 0; k < 5; k++) {
    float age = uSnapR[k];
    float ring = abs(r - 0.08 - age * 0.85);
    col = mix(col, uC2, exp(-age * 3.0) * stroke(ring, 0.012 * (1.0 - sat(age))));
  }
  float core = r - (0.05 + 0.035 * uBands.x + 0.02 * punch(uSnap.y, 12.0));
  col = mix(col, uC2, fill(core));

  fragColor = vec4(col, 1.0);
}`;

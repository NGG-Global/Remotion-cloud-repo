import { COMMON } from "./common";

/**
 * Folded mirrors. The plane is folded into a wedge, then into itself four
 * times; each fold draws rings of light. Snaps turn the mirror one notch and
 * the big hits push the whole pattern outwards.
 *
 * uP: x = number of mirror segments, y = fold scale, z = ring density, w = shape (0 round, 1 square)
 */
export const KALEIDO = `${COMMON}
void main() {
  vec2 p = screen();
  float hit = punch(uHit.y, 5.0) * uHit.z;
  float r0 = length(p);

  // Mirror wedge. Each snap turns it half a segment.
  float seg = TAU / uP.x;
  float a = atan(p.y, p.x) + uFlow.x * 0.06 + stepped(uSnap, 0.22) * seg * 0.5;
  a = abs(mod(a, seg) - seg * 0.5);
  p = r0 * vec2(cos(a), sin(a));
  p *= 1.25 - 0.22 * hit - 0.1 * uBands.x;

  vec2 p0 = p;
  float t = uFlow.x * 0.5;
  vec3 col = vec3(0.0);
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    p = fract(p * uP.y + vec2(0.0, t * 0.07)) - 0.5;
    float shape = mix(length(p), max(abs(p.x), abs(p.y)) * 1.25, uP.w);
    float d = shape * exp(-length(p0) * 1.1);
    // Each fold listens to its own part of the spectrum.
    float band = spec(0.08 + fi * 0.24);
    d = max(abs(sin(d * uP.z + t + fi * 0.7) / uP.z), 0.0016);
    float line = pow((0.0026 + 0.0042 * band) / d, 1.25);
    col += pal(length(p0) * 0.6 + fi * 0.21 + t * 0.12) * line;
  }

  col = min(col, 2.2) * (0.5 + 0.45 * uMix.w + 0.2 * uMix.y);
  // The centre opens on the hits.
  col *= smoothstep(0.02, 0.2 + 0.1 * hit, r0 + 0.05);
  col += uC0;
  fragColor = vec4(min(col, 6.0), 1.0);
}`;

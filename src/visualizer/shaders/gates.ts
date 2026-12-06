import { COMMON } from "./common";

/**
 * The drop. A flight through an endless run of light gates. Every gate shows
 * the bass as it was a moment ago, so each hit travels down the tunnel away
 * from the camera.
 *
 * uP: x = gate sides (4 box, 6 hex ...), y = twist per unit depth, z = roll, w = mirror fold (0 off)
 */
export const GATES = `${COMMON}
const float SPACING = 1.6;

float gate(vec2 q, float n) {
  return n < 4.5 ? sdBox(q, vec2(1.55, 0.95)) : sdNgon(q, 1.15, n);
}

void main() {
  vec2 p = screen();
  float hit = punch(uHit.y, 5.0) * uHit.z;

  if (uP.w > 0.5) {
    float seg = TAU / uP.w;
    float a = abs(mod(atan(p.y, p.x) + uT * 0.1, seg) - seg * 0.5);
    p = length(p) * vec2(cos(a), sin(a));
  }

  float z0 = uFlow.x * 4.0 + uT * 0.6;
  vec3 ro = vec3(0.0, 0.0, z0);
  vec3 rd = normalize(vec3(p, 0.55 - 0.12 * hit));
  rd.xy *= rot(uP.z * sin(uT * 0.31) + stepped(uSnap, 0.25) * 0.12);

  vec3 col = vec3(0.0);
  float t = 0.0;
  for (int i = 0; i < 44; i++) {
    vec3 q = ro + rd * t;
    float cell = floor(q.z / SPACING);
    float depth = (cell * SPACING - z0) / SPACING;   // gates ahead of the camera
    q.z = mod(q.z, SPACING) - SPACING * 0.5;
    q.xy *= rot(cell * uP.y);
    // The sub swells every gate a little.
    float d2 = gate(q.xy * (1.0 - 0.06 * uBands.x), uP.x);
    float d = length(vec2(d2, q.z)) - 0.012;

    float age = sat(depth / 30.0);
    float lowEnd = hist(0.06, age) * 0.7 + hist(0.2, age) * 0.3;
    float top = hist(0.75, age);
    vec3 tint = mix(pal(cell * 0.137), uC2, top * 0.5);
    float lit = 0.22 + 0.75 * lowEnd * lowEnd;
    col += tint * lit * 0.0011 / (0.0009 + d * d) * exp(-t * 0.06);

    t += max(d * 0.8, 0.03);
    if (t > 40.0) break;
  }

  // Light at the end of the tunnel breathes with the loudness.
  float core = exp(-dot(p, p) * 60.0);
  col += mix(uC1, vec3(1.0), 0.4) * core * (0.12 + 0.3 * uMix.y * uMix.y);
  col += uC0;
  fragColor = vec4(min(col, 6.0), 1.0);
}`;

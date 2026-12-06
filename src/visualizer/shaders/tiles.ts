import { COMMON } from "./common";

/**
 * A wall of tiles. Every snap turns each tile a quarter, the turn spreading
 * out from the middle; every low hit sends a ring through the wall; the size of
 * a tile follows the spectrum, bass in the centre and treble at the edges.
 *
 * uP: x = tiles per screen height, y = 0 quarter discs, 1 quarter rings, z = drift
 */
export const TILES = `${COMMON}
void main() {
  vec2 p = screen();
  float hit = punch(uHit.y, 6.0) * uHit.z;
  p *= 1.0 - 0.045 * hit;

  vec2 drift = uFlow.x * uP.z * vec2(0.35, 0.21);
  vec2 g = p * uP.x + drift;
  vec2 id = floor(g);
  vec2 q = fract(g) - 0.5;
  float cd = length((id + 0.5 - drift) / uP.x);
  float h = hash21(id);
  float h2 = hash21(id + 91.7);

  float s = spec(sat(cd * 1.05));
  float bump = 0.0;
  for (int k = 0; k < 4; k++) {
    float age = uLowR[k];
    float x = (cd - age * 1.6) * 7.0;
    bump += exp(-x * x) * exp(-age * 2.4);
  }
  bump = min(bump, 1.0);

  // Quarter turns, alternating direction like meshed gears.
  float prog = easeOut((uSnap.y - cd * 0.09) / 0.17);
  float dir = mod(id.x + id.y, 2.0) < 0.5 ? 1.0 : -1.0;
  q *= rot((floor(h * 4.0) + (uSnap.x - 1.0 + prog) * dir) * PI * 0.5);

  float size = 0.25 + 0.17 * s * s + 0.06 * bump;
  float tile = sdRound(q, vec2(size), 0.05);
  float rr = length(q + size);
  float fig = uP.y < 0.5
    ? rr - size * 2.0 * (0.5 + 0.45 * s)
    : abs(mod(rr, size * 0.66) - size * 0.33) - size * (0.09 + 0.1 * s);
  fig = max(fig, tile) / uP.x;
  tile /= uP.x;

  vec3 base = h2 < 0.36 ? uC1 : h2 < 0.72 ? uC2 : uC3;
  vec3 col = uC0;
  col = mix(col, uC0 + base * 0.1, fill(tile));
  col = mix(col, base * (0.92 + 0.35 * bump), fill(fig));
  fragColor = vec4(col, 1.0);
}`;

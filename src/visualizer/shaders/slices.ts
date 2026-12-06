import { COMMON } from "./common";

/**
 * One shape, cut into strips. Each of the big hits makes it whole and swaps in
 * the next shape; the chops that follow knock the strips left and right,
 * further each time, until the next hit.
 */
export const SLICES = `${COMMON}
float figure(vec2 q, float kind, float s) {
  kind = mod(kind, 4.0);
  if (kind < 0.5) return length(q) - s;
  if (kind < 1.5) return sdNgon(q + vec2(0.0, s * 0.12), s * 0.62, 3.0);
  if (kind < 2.5) return sdBox(q, vec2(s * 0.82));
  return sdNgon(q, s * 0.9, 6.0);
}

void main() {
  vec2 p = screen();
  float whole = punch(uHit.y, 4.0);
  float n = 9.0 * pow(2.0, min(floor((uHit.x - 1.0) / 3.0), 2.0));
  float row = floor((p.y + 0.5) * n);
  float dir = mod(row, 2.0) < 0.5 ? 1.0 : -1.0;
  float swing = cos(PI * stepped(uSnap, 0.075));
  float reach = (1.0 - whole) * (0.05 + 0.17 * hash11(row * 3.1 + uHit.x * 7.7));
  float off = dir * swing * reach;

  float s = 0.27 * (1.0 + 0.2 * whole * uHit.z);
  vec3 col = uC0;
  vec2 g = fract(p * 14.0) - 0.5;
  col += uC1 * 0.09 * fill((length(g) - 0.05) / 14.0);

  // A wide ring leaves on each hit.
  float ring = abs(length(p) - s - uHit.y * 1.1);
  col += uC3 * exp(-uHit.y * 3.0) * (stroke(ring, 0.006) + 0.5 * halo(ring, 0.01));

  col = mix(col, uC3, 0.85 * fill(figure(p + vec2(off * 1.6, 0.0), uHit.x, s)));
  col = mix(col, uC2, fill(figure(p + vec2(off * 0.6, 0.0), uHit.x, s)));
  col = mix(col, uC1, fill(figure(p - vec2(off, 0.0), uHit.x, s)));

  // The cuts show as soon as the strips move.
  float cut = abs(fract((p.y + 0.5) * n) - 0.5);
  col *= 1.0 - 0.9 * smoothstep(0.5 - 0.07, 0.5, cut) * sat(reach * 12.0);

  fragColor = vec4(col, 1.0);
}`;

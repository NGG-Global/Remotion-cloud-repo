import { COMMON } from "./common";

/**
 * The spectrum as a sun: bars around a core, bass at the top and treble at
 * the bottom, mirrored left and right. Caps float down after each peak, a ring
 * outside traces the waveform, and every snap throws a ring of sparks.
 */
export const SUN = `${COMMON}
const float NB = 72.0;

void main() {
  vec2 p = screen();
  float hit = punch(uHit.y, 6.0) * uHit.z;
  p *= 0.82 - 0.06 * hit;
  float r = length(p);
  float a = atan(p.x, p.y);
  vec3 col = uC0 + uC3 * 0.16 * exp(-r * 2.8);

  // Rays behind everything, one notch per snap.
  float rayA = (a + stepped(uSnap, 0.2) * TAU / 24.0) / TAU * 12.0;
  float ray = smoothstep(0.02, 0.06, abs(fract(rayA) - 0.5) - 0.2);
  col += uC3 * 0.08 * ray * smoothstep(0.2, 0.6, r) * (0.3 + uMix.w);

  float r0 = 0.115 + 0.03 * uBands.x + 0.02 * hit;
  float seg = TAU / NB;
  float ar = a + uFlow.x * 0.04;
  float idx = floor(ar / seg + 0.5);
  float da = ar - idx * seg;
  float x = (1.0 - abs(mod(idx, NB) / NB * 2.0 - 1.0)) * 0.9 + 0.05;
  vec2 lp = vec2(r * sin(da), r * cos(da));

  float v = spec(x);
  float len = 0.006 + 0.25 * v * v;
  float hw = 0.0042;
  float base = r0 + 0.03;
  float bar = sdRound(lp - vec2(0.0, base + len * 0.5 + hw), vec2(hw, len * 0.5 + hw), hw);
  vec3 bc = mix(uC1, uC2, sat(v * v * 1.6));
  col = mix(col, bc * (0.85 + 0.5 * v), fill(bar));
  col += bc * 0.12 * halo(bar, 0.01) * v;

  // Caps hold each recent peak and sink.
  float pk = 0.0;
  for (int k = 0; k < 7; k++) {
    float fk = float(k);
    float hv = hist(x, fk * 0.045 + 0.008);
    pk = max(pk, hv * hv - fk * 0.035);
  }
  float cap = length(lp - vec2(0.0, base + 0.006 + 0.25 * pk + hw * 2.0 + 0.016)) - hw * 0.9;
  col = mix(col, mix(uC1, vec3(1.0), 0.5), fill(cap));

  // The core: a ring that breathes with the bass.
  vec3 cc = mix(uC2, uC1, sat(p.y / r0 * 0.5 + 0.5));
  col = mix(col, cc, fill(r - r0));
  col += cc * 0.25 * halo(r - r0, 0.02);
  col = mix(col, uC0, fill(r - r0 * (0.5 + 0.3 * uBands.y)));
  col = mix(col, mix(uC1, vec3(1.0), 0.6), fill(r - r0 * 0.16 * (0.6 + uMix.y)));

  // The waveform as a ring.
  float sx = abs(fract(a / TAU + 0.5) * 2.0 - 1.0);
  float ring = abs(r - 0.452 - wave(sx * 0.86 + 0.07) * 0.03);
  col += uC3 * (stroke(ring, 0.003) + 0.35 * halo(ring, 0.004)) * 1.3;

  // Sparks.
  for (int k = 0; k < 4; k++) {
    float age = uSnapR[k];
    if (age > 0.7) continue;
    float sseg = TAU / 18.0;
    float sa = a + float(k) * 1.7 + uSnap.x * 0.37;
    float sda = sa - floor(sa / sseg + 0.5) * sseg;
    vec2 sp = vec2(r * sin(sda), r * cos(sda) - (base + 0.04 + age * 0.75));
    col += uC1 * exp(-age * 5.0) * fill(length(sp) - 0.0045 * (1.0 - age));
  }

  fragColor = vec4(min(col, 6.0), 1.0);
}`;

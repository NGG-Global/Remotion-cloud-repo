import { COMMON } from "./common";

/**
 * The opening and the close. Twelve dots on a ring; every note lights the next
 * one and moves the hand, every big hit adds a side to the shape in the middle.
 * Played backwards for the ending: the dots go out as the last tone holds.
 *
 * uP: x = 0 opening, 1 ending
 */
export const CLOCK = `${COMMON}
const float N = 12.0;
const float R = 0.3;

vec2 dotAt(float i) { float a = i * TAU / N; return R * vec2(sin(a), cos(a)); }

void main() {
  vec2 p = screen();
  bool ending = uP.x > 0.5;

  // The stutter that runs into the riser pulls the camera in.
  float build = ending ? 0.0 : smoothstep(7.3, 9.27, uT);
  p /= 1.0 + 0.3 * build * build;
  if (ending) p /= 0.75 + 0.25 * sat(uLeft / 3.6);

  float cnt = ending ? ceil(N * sat((uLeft - 0.45) / 2.9)) : uAny.x;
  float cur = mod(cnt - 1.0, N);
  float lap = ending ? 1.0 : floor((cnt - 1.0) / N);
  float beat = ending ? 0.0 : punch(uAny.y, 9.0) * (0.5 + 0.5 * uAny.z);
  float seg = TAU / N;

  float r = length(p);
  vec3 col = uC0 * (1.0 + 1.2 * (1.0 - smoothstep(0.0, 0.8, r)));
  col += uC1 * 0.1 * stroke(r - R, 0.0018);

  // The dots.
  float a = atan(p.x, p.y);
  float idx = mod(floor(a / seg + 0.5), N);
  vec2 c = dotAt(idx);
  float isCur = (cnt > 0.5 && abs(idx - cur) < 0.5) ? 1.0 : 0.0;
  float lit = (cnt > 0.5 && idx < cur + 0.5) ? 1.0 : 0.0;
  float lapHere = lit > 0.5 ? lap : lap - 1.0;
  float d = length(p - c);
  if (lapHere < -0.5) {
    col += uC1 * 0.3 * stroke(d - 0.011, 0.0022);
  } else {
    vec3 dc = mod(lapHere, 2.0) < 0.5 ? uC2 : uC3;
    float rad = 0.0125 + 0.012 * isCur * beat;
    col = mix(col, dc, fill(d - rad));
    col += dc * halo(d - rad, 0.012) * (0.12 + 0.6 * isCur * beat);
  }

  // Ripples from the dots that were just lit.
  if (!ending) {
    for (int k = 0; k < 6; k++) {
      float age = uAnyR[k];
      float fk = float(k);
      if (cnt - fk < 0.5 || age > 1.4) continue;
      vec2 rc = dotAt(mod(cur - fk, N));
      float ring = abs(length(p - rc) - age * 0.42);
      col += uC2 * exp(-age * 3.6) * (stroke(ring, 0.003) + 0.5 * halo(ring, 0.004));
    }
  }

  // The hand.
  float hand = ending ? (cnt - 1.0) * seg : (stepped(uAny, 0.11) - 1.0) * seg;
  vec2 hd = vec2(sin(hand), cos(hand));
  float show = (ending || uAny.x > 0.5) ? 1.0 : 0.0;
  col += uC1 * show * 0.85 * stroke(sdSeg(p, hd * 0.135, hd * (R - 0.04)), 0.0028);

  // The shape in the middle: one more side per big hit.
  float sides = ending ? 3.0 : 3.0 + min(uHit.x - 1.0, 4.0);
  float grow = ending ? 0.0 : backOut(uHit.y / 0.3);
  float pr = (0.085 + 0.012 * grow + 0.02 * beat) * (ending ? sat(uLeft / 0.5) : 1.0);
  vec2 q = p * rot(-hand);
  float poly = sdNgon(q, pr, max(sides, 3.0));
  col += uC1 * (stroke(poly, 0.0045) + 0.25 * halo(abs(poly), 0.006));
  col = mix(col, uC2, fill(sdNgon(q, pr * (0.3 + 0.25 * uMix.y), max(sides, 3.0))));

  // A wide ring on every big hit.
  if (!ending) {
    float wide = abs(r - (0.1 + uHit.y * 0.95));
    col += uC3 * exp(-uHit.y * 2.6) * uHit.z * (stroke(wide, 0.005) + halo(wide, 0.008));
  } else {
    // The last tone as rings of its harmonics, closing in.
    for (int k = 0; k < 9; k++) {
      float fk = float(k);
      float rr = (0.36 + fk * 0.045) * (0.8 + 0.2 * sat(uLeft / 3.6));
      float ring = abs(r - rr);
      float v = spec(0.14 + fk * 0.09);
      col += pal(fk * 0.11) * v * v * sat(uLeft / 1.2) * (stroke(ring, 0.0025) + 0.4 * halo(ring, 0.004));
    }
  }

  fragColor = vec4(min(col, 6.0), 1.0);
}`;

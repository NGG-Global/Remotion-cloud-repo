/** The passes after the scene: bloom, then the lens the whole film is seen through. */

/** Keep what is bright, at a quarter of the resolution. */
export const BRIGHT = `#version 300 es
precision highp float;
uniform sampler2D uSrc;
uniform vec2 uTexel;  // one source texel
out vec4 fragColor;
void main() {
  vec2 uv = gl_FragCoord.xy * uTexel * 4.0;
  vec3 c = vec3(0.0);
  for (int y = 0; y < 2; y++)
    for (int x = 0; x < 2; x++)
      c += texture(uSrc, uv + (vec2(x, y) * 2.0 - 1.0) * uTexel).rgb;
  c *= 0.25;
  float l = max(c.r, max(c.g, c.b));
  fragColor = vec4(c * smoothstep(0.45, 1.1, l), 1.0);
}`;

/** One direction of a separable blur. */
export const BLUR = `#version 300 es
precision highp float;
uniform sampler2D uSrc;
uniform vec2 uStep;  // texel step along the blur direction, in uv
uniform vec2 uInv;   // 1 / target size
out vec4 fragColor;
void main() {
  vec2 uv = gl_FragCoord.xy * uInv;
  vec3 c = texture(uSrc, uv).rgb * 0.1964825501511404;
  c += (texture(uSrc, uv + uStep * 1.411764705882353).rgb + texture(uSrc, uv - uStep * 1.411764705882353).rgb) * 0.2969069646728344;
  c += (texture(uSrc, uv + uStep * 3.2941176470588234).rgb + texture(uSrc, uv - uStep * 3.2941176470588234).rgb) * 0.09447039785044732;
  c += (texture(uSrc, uv + uStep * 5.176470588235294).rgb + texture(uSrc, uv - uStep * 5.176470588235294).rgb) * 0.010381362401148057;
  fragColor = vec4(c, 1.0);
}`;

/** Zoom blur on the hits, colour fringing on the snaps, bloom, grain, vignette. */
export const FINAL = `#version 300 es
precision highp float;
uniform sampler2D uScene;
uniform sampler2D uBloomA;
uniform sampler2D uBloomB;
uniform vec2 uRes;
uniform vec4 uFx;    // zoom blur, colour split, bloom, grain
uniform vec4 uFx2;   // shake x, shake y, fade, vignette
uniform float uSeed;
out vec4 fragColor;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 c = uv - 0.5 + uFx2.xy;
  float r2 = dot(c, c);
  float dither = hash(gl_FragCoord.xy + uSeed * 17.0);

  vec3 col = vec3(0.0);
  const int N = 6;
  for (int i = 0; i < N; i++) {
    float k = (float(i) + dither) / float(N);
    float s = 1.0 - uFx.x * k;
    // Fringe grows towards the edge of the frame, like a real lens.
    vec2 f = c * (uFx.y * (0.4 + 2.4 * r2));
    col.r += texture(uScene, 0.5 + (c + f) * s).r;
    col.g += texture(uScene, 0.5 + c * s).g;
    col.b += texture(uScene, 0.5 + (c - f) * s).b;
  }
  col /= float(N);

  vec3 bloom = texture(uBloomA, 0.5 + c).rgb * 0.6 + texture(uBloomB, 0.5 + c).rgb * 0.9;
  col += bloom * uFx.z;

  // Highlights roll off instead of clipping, and the hottest ones go white.
  float over = max(max(col.r, max(col.g, col.b)) - 1.0, 0.0);
  col += over * 0.3;
  vec3 knee = 0.8 + 0.2 * tanh((col - 0.8) / 0.2);
  col = mix(col, knee, step(0.8, col));

  col *= 1.0 - uFx2.w * smoothstep(0.1, 0.85, r2 * 1.6);
  col += (dither - 0.5) * uFx.w;
  col *= uFx2.z;
  fragColor = vec4(max(col, 0.0), 1.0);
}`;

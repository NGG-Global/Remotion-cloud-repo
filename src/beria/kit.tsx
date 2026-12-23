import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  random,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export const C = {
  ink: "#14110e",
  dark: "#1d1915",
  bone: "#d8ccb0",
  dim: "#8d836e",
  red: "#a8281d",
  glow: "#f0c98a",
};

/** Seconds since the start of the scene. */
export const useT = () => useCurrentFrame() / useVideoConfig().fps;
export const useDur = () => {
  const v = useVideoConfig();
  return v.durationInFrames / v.fps;
};
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
/** Eased 0..1 ramp between two times. */
export const ramp = (t: number, a: number, b: number) =>
  interpolate(t, [a, b], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
export const lin = (t: number, a: number, b: number) =>
  interpolate(t, [a, b], [0, 1], clamp);
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const R = (s: string | number) => random(`beria-${s}`);

export const Stage: React.FC<{
  children: React.ReactNode;
  bg?: string;
  vignette?: number;
}> = ({ children, bg = C.ink, vignette = 0.55 }) => (
  <AbsoluteFill style={{ background: bg, overflow: "hidden" }}>
    {children}
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at 50% 48%, transparent 45%, rgba(0,0,0,${vignette}) 100%)`,
      }}
    />
  </AbsoluteFill>
);

/** Slow camera push. */
export const Cam: React.FC<{
  from?: number;
  to?: number;
  x?: [number, number];
  y?: [number, number];
  origin?: string;
  children: React.ReactNode;
}> = ({
  from = 1,
  to = 1.06,
  x = [0, 0],
  y = [0, 0],
  origin = "50% 50%",
  children,
}) => {
  const k = lin(useT(), 0, useDur());
  return (
    <AbsoluteFill
      style={{
        transform: `translate(${mix(x[0], x[1], k)}px,${mix(y[0], y[1], k)}px) scale(${mix(from, to, k)})`,
        transformOrigin: origin,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/** Standing figure in an overcoat; origin at the feet, 200 units tall. */
export const Person: React.FC<{
  x: number;
  y: number;
  s?: number;
  kind?: "man" | "cap" | "woman" | "child" | "officer";
  fill?: string;
  o?: number;
}> = ({ x, y, s = 1, kind = "man", fill = C.bone, o = 1 }) => (
  <g
    transform={`translate(${x},${y}) scale(${kind === "child" ? s * 0.62 : s})`}
    fill={fill}
    opacity={o}
  >
    <ellipse cx={0} cy={-176} rx={11.5} ry={14.5} />
    <path d="M-5,-166 L5,-166 L6,-154 L-6,-154Z" />
    {kind === "woman" ? (
      <>
        <path d="M-14,-176 C-16,-196 16,-196 14,-176 C16,-164 14,-158 9,-155 L-9,-155 C-14,-158 -16,-164 -14,-176Z" />
        <path d="M-10,-156 C-22,-154 -25,-146 -26,-130 L-29,-88 L-22,-87 L-19,-116 L-18,-92 L-29,-34 L29,-34 L18,-92 L19,-116 L22,-87 L29,-88 L26,-130 C25,-146 22,-154 10,-156Z" />
        <path d="M-12,-36 L-10,0 L-3,0 L-2,-36Z M2,-36 L3,0 L10,0 L12,-36Z" />
      </>
    ) : (
      <>
        <path d="M-9,-157 C-26,-154 -31,-148 -32,-130 L-34,-80 L-26,-79 L-22,-116 L-23,-40 L23,-40 L22,-116 L26,-79 L34,-80 L32,-130 C31,-148 26,-154 9,-157Z" />
        <path d="M-19,-42 L-17,0 L-5,0 L-1,-42Z M1,-42 L5,0 L17,0 L19,-42Z" />
        {kind === "man" && (
          <path d="M-22,-181 C-12,-178 12,-178 22,-181 L13,-185 L12,-197 C4,-201 -4,-201 -12,-197 L-13,-185Z" />
        )}
        {kind === "cap" && (
          <path d="M-14,-181 C-18,-196 16,-198 14,-184 L21,-179 L12,-180Z" />
        )}
        {kind === "officer" && (
          <path d="M-19,-188 C-20,-200 20,-200 19,-188 L13,-184 L15,-179 L-13,-180 L-13,-184Z" />
        )}
      </>
    )}
  </g>
);

/** Ruled bars standing in for printed text, so nothing on screen has to be read. */
export const Lines: React.FC<{
  x: number;
  y: number;
  w: number;
  n: number;
  gap?: number;
  seed: string;
  o?: number;
  h?: number;
}> = ({ x, y, w, n, gap = 13, seed, o = 0.62, h = 4 }) => (
  <g fill="#3a3228" opacity={o}>
    {Array.from({ length: n }, (_, i) => {
      const last = R(`${seed}e${i}`) > 0.86;
      const width = last ? w * (0.3 + 0.5 * R(`${seed}w${i}`)) : w;
      const cuts = 3 + Math.floor(R(`${seed}c${i}`) * 4);
      let px = x + (i && R(`${seed}e${i - 1}`) > 0.86 ? 14 : 0);
      return Array.from({ length: cuts }, (_, j) => {
        const ww = Math.max(
          6,
          (width / cuts) * (0.72 + 0.5 * R(`${seed}${i}-${j}`)) - 4,
        );
        const el =
          px < x + width ? (
            <rect
              key={`${i}-${j}`}
              x={px}
              y={y + i * gap}
              width={Math.min(ww, x + width - px)}
              height={h}
            />
          ) : null;
        px += ww + 5;
        return el;
      });
    })}
  </g>
);

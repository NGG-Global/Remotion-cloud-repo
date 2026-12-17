import React from "react";
import {
  AbsoluteFill,
  Img,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  FRAME,
  clamp,
  easeInOut,
  easeOut,
  Finish,
  Glow,
  INK,
  mix,
  ramp,
} from "./look";

/**
 * Marks drawn over a photograph or a night map: places that light up and
 * routes that draw themselves, with a travelling light.
 *
 * Map mode (geo set): the image is a full equirectangular world map and geo is
 * the window shown, in degrees; the window's height is adjusted to keep 16:9.
 * The camera can move to geo2. Points and paths are then [lon, lat].
 * Photo mode: the image fills the frame (cover) with a slow push; points and
 * paths are fractions of the frame, [x, y].
 */
export type Geo = { lon: number; lat: number; span: number };

export type OverlayPoint = {
  p: [number, number];
  at: number;
  cold?: boolean;
  size?: number;
};
export type OverlayPath = {
  pts: [number, number][];
  at: number;
  dur: number;
  cold?: boolean;
  lift?: number; // arc height between consecutive points, in px
  loops?: number; // repeat the travelling light (a routine)
  fadeAt?: number;
};

export type OverlayProps = {
  image: string;
  geo?: Geo;
  geo2?: Geo;
  geoAt?: number;
  geoDur?: number;
  push?: [number, number];
  focus?: [number, number];
  dim?: number;
  points?: OverlayPoint[];
  paths?: OverlayPath[];
};

type XY = { x: number; y: number };

export const Overlay: React.FC<OverlayProps> = ({
  image,
  geo,
  geo2,
  geoAt = 0,
  geoDur = 4,
  push = [1.0, 1.06],
  focus = [0.5, 0.5],
  dim = 0.35,
  points = [],
  paths = [],
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const life = frame / Math.max(1, durationInFrames - 1);

  // Current map window.
  let win: Geo | null = null;
  if (geo) {
    const k = geo2 ? easeInOut(ramp(t, geoAt, geoAt + geoDur)) : 0;
    win = geo2
      ? {
          lon: mix(geo.lon, geo2.lon, k),
          lat: mix(geo.lat, geo2.lat, k),
          span: mix(geo.span, geo2.span, k),
        }
      : geo;
    // Keep the window inside the map: a 16:9 window can show at most 320 degrees of a 2:1 world.
    const span = Math.min(
      win.span * (1 + 0.03 * life),
      (180 * FRAME.W) / FRAME.H,
    );
    const halfH = (span * FRAME.H) / FRAME.W / 2;
    win = {
      lon: Math.min(Math.max(win.lon, -180 + span / 2), 180 - span / 2),
      lat: Math.min(Math.max(win.lat, -90 + halfH), 90 - halfH),
      span,
    };
  }
  // Photo mode: the slow push scales the picture about its focus; marks follow it.
  const pushScale = mix(push[0], push[1], easeInOut(life));

  const project = (p: [number, number]): XY => {
    if (win) {
      const degW = win.span;
      const degH = (win.span * FRAME.H) / FRAME.W;
      return {
        x: ((p[0] - (win.lon - degW / 2)) / degW) * FRAME.W,
        y: ((win.lat + degH / 2 - p[1]) / degH) * FRAME.H,
      };
    }
    const fx = focus[0] * FRAME.W;
    const fy = focus[1] * FRAME.H;
    return {
      x: fx + (p[0] * FRAME.W - fx) * pushScale,
      y: fy + (p[1] * FRAME.H - fy) * pushScale,
    };
  };

  // Image placement.
  let imgStyle: React.CSSProperties;
  if (win) {
    const pxPerDeg = FRAME.W / win.span;
    const w = 360 * pxPerDeg;
    const h = 180 * pxPerDeg;
    const left = -((win.lon - win.span / 2 + 180) * pxPerDeg);
    const top = -(
      (90 - (win.lat + (win.span * FRAME.H) / FRAME.W / 2)) *
      pxPerDeg
    );
    imgStyle = {
      position: "absolute",
      left,
      top,
      width: w,
      height: h,
      maxWidth: "none",
      maxHeight: "none",
    };
  } else {
    const s = pushScale;
    imgStyle = {
      position: "absolute",
      inset: 0,
      width: FRAME.W,
      height: FRAME.H,
      maxWidth: "none",
      objectFit: "cover",
      transform: `scale(${s})`,
      transformOrigin: `${focus[0] * 100}% ${focus[1] * 100}%`,
    };
  }

  const bez = (a: XY, b: XY, lift: number, k: number): XY => {
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2 - lift;
    const q = 1 - k;
    return {
      x: q * q * a.x + 2 * q * k * mx + k * k * b.x,
      y: q * q * a.y + 2 * q * k * my + k * k * b.y,
    };
  };

  // Sample a path into a polyline, then measure it.
  const sample = (path: OverlayPath) => {
    const pts = path.pts.map(project);
    const out: XY[] = [];
    for (let i = 0; i < pts.length - 1; i++) {
      for (let s = 0; s < 24; s++)
        out.push(bez(pts[i], pts[i + 1], path.lift ?? 0, s / 24));
    }
    out.push(pts[pts.length - 1]);
    const cum = [0];
    for (let i = 1; i < out.length; i++)
      cum.push(
        cum[i - 1] +
          Math.hypot(out[i].x - out[i - 1].x, out[i].y - out[i - 1].y),
      );
    return { out, cum, total: cum[cum.length - 1] };
  };

  return (
    <AbsoluteFill style={{ backgroundColor: INK.bg, overflow: "hidden" }}>
      <Img src={staticFile(image)} style={imgStyle} />
      <AbsoluteFill style={{ backgroundColor: `rgba(5,6,8,${dim})` }} />
      <svg width={FRAME.W} height={FRAME.H} style={{ position: "absolute" }}>
        {paths.map((path, i) => {
          const { out, cum, total } = sample(path);
          const k = easeInOut(ramp(t, path.at, path.at + path.dur));
          if (k <= 0) return null;
          const fade =
            path.fadeAt === undefined
              ? 1
              : 1 - ramp(t, path.fadeAt, path.fadeAt + 1);
          const upto = k * total;
          const drawn = out.filter((_, j) => cum[j] <= upto);
          const col = path.cold ? INK.cold : INK.amberHot;
          // Travelling light: once drawn, it loops along the route.
          const loops = path.loops ?? 0;
          let head: XY | null = null;
          if (k < 1) head = drawn[drawn.length - 1] ?? null;
          else if (loops > 0) {
            const u =
              ((t - path.at - path.dur) / (path.dur / Math.max(1, loops))) % 1;
            const target = u * total;
            const j = cum.findIndex((c) => c >= target);
            head = out[Math.max(0, j)];
          }
          return (
            <g key={`p${i}`} opacity={fade}>
              <polyline
                points={drawn.map((q) => `${q.x},${q.y}`).join(" ")}
                fill="none"
                stroke={col}
                strokeWidth={1.6}
                opacity={0.75}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {head ? (
                <Glow x={head.x} y={head.y} r={3.2} color={col} halo={5} />
              ) : null}
            </g>
          );
        })}
        {points.map((pt, i) => {
          const k = ramp(t, pt.at, pt.at + 0.8);
          if (k <= 0) return null;
          const q = project(pt.p);
          const col = pt.cold ? INK.cold : INK.amberHot;
          const ring = ((t - pt.at) * 0.6) % 1;
          return (
            <g key={`pt${i}`} opacity={easeOut(k)}>
              <circle
                cx={q.x}
                cy={q.y}
                r={(pt.size ?? 1) * (8 + 26 * ring)}
                fill="none"
                stroke={col}
                strokeWidth={1}
                opacity={0.6 * (1 - ring)}
              />
              <Glow
                x={q.x}
                y={q.y}
                r={(pt.size ?? 1) * 3.2}
                color={col}
                halo={4}
              />
            </g>
          );
        })}
      </svg>
      <Finish vignette={clamp(0.5 + dim * 0.3)} />
    </AbsoluteFill>
  );
};

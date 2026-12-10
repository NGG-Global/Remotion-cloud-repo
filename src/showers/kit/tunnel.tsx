import React from "react";
import { darken, lit, mix, type Light } from "../../gacy/engine/color";
import { clamp, hash, noise } from "../../gacy/engine/time";
import { Person, type Look } from "../../gacy/rig/Person";
import type { Pose } from "../../gacy/rig/pose";
import { badBulb } from "../fx";
import { RED_DOOR } from "../palette";

/**
 * The tunnel under the silo, in true perspective.
 *
 * Unlike the elevation sets, this one is built along the depth axis: a
 * chain of cross-sections ("ribs") that wander left and right and change
 * height, joined by quads for the floor, the walls and the ceiling. The
 * walls are corrugated roofing sheet, so ridges run along the tunnel. The
 * camera walks down it. Lighting is computed per quad from the bulbs, so
 * the stretches between bulbs fall into real darkness and a dying bulb
 * takes its stretch of tunnel with it.
 *
 * World units are metres; y is up, the floor is y = 0.
 */

export type TCam = { readonly x: number; readonly y: number; readonly z: number; readonly f?: number; readonly roll?: number };

export type Bulb = { readonly z: number; readonly seed: number; readonly on?: number; readonly drop?: number };

const F0 = 980;

/** Shape of the tunnel at depth z: centre offset, half width, height. */
export const ribW = (z: number, low: readonly [number, number, number][] = []) => {
  const cx = Math.sin(z * 0.11) * 0.9 + noise(z * 0.23, 1) * 0.35;
  const hw = 0.72 + noise(z * 0.31, 2) * 0.09;
  let h = 2.05 + noise(z * 0.19, 3) * 0.28;
  for (const [z0, z1, depth] of low) {
    const u = clamp((z - z0) / 1.2) * clamp((z1 - z) / 1.2);
    h -= depth * u;
  }
  const tilt = noise(z * 0.27, 4) * 0.07;
  return { cx, hw, h, tilt };
};

/** Default bulb layout: irregular gaps, as the narration says. */
export const BULBS: readonly Bulb[] = [2.5, 7.0, 9.4, 15.5, 18.8, 25.0, 27.6, 33.5, 38.5, 40.6, 46.5, 51.0, 56.0].map((z, i) => ({ z, seed: i * 3 + 1 }));

export type Figure = {
  readonly z: number;
  /** Across the tunnel, relative to its centre line (m). */
  readonly x?: number;
  readonly look: Look;
  readonly pose: Pose;
  readonly view?: "3q" | "front" | "back";
  readonly facing?: 1 | -1;
  readonly mode?: "color" | "silhouette";
  readonly opacity?: number;
};

export const Tunnel: React.FC<{
  readonly cam: TCam;
  readonly t: number;
  readonly bulbs?: readonly Bulb[];
  readonly far?: number;
  readonly low?: readonly [number, number, number][];
  readonly door?: { readonly z: number; readonly open?: number } | null;
  readonly figures?: readonly Figure[];
  /** Global multiplier on bulb light (0 = all off). */
  readonly power?: number;
  readonly tint?: string;
  /** Override flicker: 0 = steady bulbs, 1 = normal, >1 = worse. */
  readonly flicker?: number;
  /** A ceiling sheet coming loose at this z: 0 = in place, 1 = on the floor. */
  readonly fallingPanel?: { readonly z: number; readonly u: number } | null;
  /** 1 looks down the tunnel (toward the door), -1 looks back the way they came. */
  readonly dir?: 1 | -1;
  /** Drawn over everything, in the tunnel's own SVG (sparks, glints). */
  readonly overlay?: (P: (x: number, y: number, z: number) => { x: number; y: number }) => React.ReactNode;
  /** A hand torch: light from (y, z) shining down the tunnel, falling off with distance. */
  readonly torch?: { readonly z: number; readonly y: number; readonly k: number; readonly fall?: number } | null;
  /** Timber frames (posts and a lintel) every this many metres. */
  readonly timber?: number;
  /** Start the geometry right at the near clip, so a low, narrow tunnel fills the frame edge to edge. */
  readonly nearFill?: boolean;
}> = ({ cam: camW, t, bulbs: bulbsW = BULBS, far = 60, low = [], door: doorW = null, figures: figuresW = [], power = 1, tint = "#d8e08a", flicker = 1, fallingPanel: panelW = null, dir = 1, overlay, torch = null, timber = 0, nearFill = false }) => {
  // Looking back is the same tunnel mirrored about the camera.
  const flip = dir < 0;
  const toL = (z: number) => (flip ? 2 * camW.z - z : z);
  const rib = (z: number, lw: readonly [number, number, number][] = low) => {
    if (!flip) {
      return ribW(z, lw);
    }
    const r = ribW(2 * camW.z - z, lw);
    return { ...r, cx: -r.cx, tilt: -r.tilt };
  };
  const cam = { ...camW, x: flip ? -camW.x : camW.x };
  const bulbs = bulbsW.map((b) => ({ ...b, z: toL(b.z) }));
  const figures = figuresW.map((fg) => ({ ...fg, z: toL(fg.z), x: flip ? -(fg.x ?? 0) : fg.x }));
  const door = doorW && toL(doorW.z) > cam.z ? { ...doorW, z: toL(doorW.z) } : null;
  const fallingPanel = panelW ? { ...panelW, z: toL(panelW.z) } : null;
  const F = cam.f ?? F0;
  const P = (X: number, Y: number, Z: number) => {
    const dz = Math.max(0.05, Z - cam.z);
    return { x: 960 + ((X - cam.x) * F) / dz, y: 540 - ((Y - cam.y) * F) / dz };
  };
  const bulbK = bulbs.map((b) => {
    const base = b.on ?? 1;
    const fl = flicker > 0 ? 1 - (1 - badBulb(t, b.seed, 0.45 * flicker)) * Math.min(1, flicker) : 1;
    return clamp(base * fl * power * (1 - (b.drop ?? 0)));
  });
  const lightAt = (z: number, y = 1.2) => {
    let s = 0.006;
    bulbs.forEach((b, i) => {
      const r = rib(b.z, low);
      const dz = z - b.z;
      const dy = y - (r.h - 0.35);
      s += (bulbK[i] * 1.5) / (1 + (dz * dz + dy * dy * 0.5) * 2.6);
    });
    if (torch && torch.k > 0) {
      const dz = z - torch.z;
      if (dz > -0.4) {
        const dy = y - torch.y;
        s += (torch.k * 1.4) / (1 + (dz * dz * (torch.fall ?? 0.09) + dy * dy * 0.12) * 1.0);
      }
    }
    return clamp(s, 0, 1.3);
  };
  const shade = (base: string, z: number, y: number, k = 1) => {
    const l = lightAt(z, y) * k;
    const c = mix("#000000", mix(base, tint, 0.34), Math.pow(clamp(l), 1.35));
    return l > 1 ? mix(c, "#fff8d0", (l - 1) * 0.4) : c;
  };
  const z0 = cam.z + 0.25;
  const step = 0.6;
  const zs: number[] = [];
  const zEnd = door ? Math.min(far, door.z) : far;
  if (nearFill && Math.ceil(z0 / step) * step - z0 > 0.02) {
    zs.push(z0);
  }
  for (let z = Math.ceil(z0 / step) * step; z <= zEnd + 0.001; z += step) {
    zs.push(z);
  }
  if (zs.length === 0 || zs[zs.length - 1] < zEnd) {
    zs.push(zEnd);
  }
  const f = (v: number) => v.toFixed(1);
  const quads: React.ReactNode[] = [];
  for (let i = zs.length - 2; i >= 0; i--) {
    const za = zs[i];
    const zb = zs[i + 1];
    const A = rib(za, low);
    const B = rib(zb, low);
    const zm = (za + zb) / 2;
    const corners = (R: typeof A, z: number) => ({
      lb: P(R.cx - R.hw, R.tilt, z),
      rb: P(R.cx + R.hw, -R.tilt, z),
      lt: P(R.cx - R.hw * 0.92, R.h + R.tilt, z),
      rt: P(R.cx + R.hw * 0.92, R.h - R.tilt, z),
    });
    const a = corners(A, za);
    const b = corners(B, zb);
    const poly = (pts: { x: number; y: number }[]) => pts.map((p, j) => `${j ? "L" : "M"}${f(p.x)} ${f(p.y)}`).join(" ") + " Z";
    const seed = Math.round(zm / step);
    const rust = hash(seed * 1.7) > 0.72;
    const wallC = rust ? "#6a4a30" : "#7a7a6a";
    quads.push(
      <g key={i}>
        <path d={poly([a.lb, a.rb, b.rb, b.lb])} fill={shade(hash(seed * 4.1) > 0.6 ? "#3e3428" : "#4a3e30", zm, 0)} />
        <path d={poly([a.lt, a.rt, b.rt, b.lt])} fill={shade(seed % 2 ? "#5a5a50" : "#4a4a42", zm, 2.1, 0.8)} />
        {zm - cam.z < 16 ? (
          [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((j) => {
            const u0 = j / 10;
            const u1 = (j + 1) / 10;
            const band = (R: typeof A, z: number, side: -1 | 1, u: number) =>
              P(R.cx + side * R.hw * (1 - u * 0.08), u * R.h + (side < 0 ? R.tilt : -R.tilt) * (1 - u), z);
            const ridge = j % 2 === 0;
            const lc = ridge ? wallC : darken(wallC, 0.38);
            const rc = ridge ? (hash(seed * 2.3) > 0.75 ? "#6a4a30" : "#7a7a6a") : darken(hash(seed * 2.3) > 0.75 ? "#6a4a30" : "#7a7a6a", 0.38);
            return (
              <g key={j}>
                <path d={poly([band(A, za, -1, u0), band(A, za, -1, u1), band(B, zb, -1, u1), band(B, zb, -1, u0)])} fill={shade(lc, zm, A.h * (u0 + u1) * 0.5)} />
                <path d={poly([band(A, za, 1, u0), band(A, za, 1, u1), band(B, zb, 1, u1), band(B, zb, 1, u0)])} fill={shade(rc, zm, A.h * (u0 + u1) * 0.5)} />
              </g>
            );
          })
        ) : (
          <>
            <path d={poly([a.lb, a.lt, b.lt, b.lb])} fill={shade(darken(wallC, 0.2), zm, 1.1)} />
            <path d={poly([a.rb, a.rt, b.rt, b.rb])} fill={shade(darken(hash(seed * 2.3) > 0.75 ? "#6a4a30" : "#7a7a6a", 0.2), zm, 1.1)} />
          </>
        )}
        {seed % 4 === 0 ? (
          <g stroke={shade("#1e1a14", za, 1)} strokeWidth={Math.max(1, (5 * F) / 980 / Math.max(0.4, za - cam.z))} fill="none">
            <path d={`M${f(a.lb.x)} ${f(a.lb.y)} L${f(a.lt.x)} ${f(a.lt.y)} L${f(a.rt.x)} ${f(a.rt.y)} L${f(a.rb.x)} ${f(a.rb.y)}`} />
          </g>
        ) : null}
      </g>,
    );
  }
  if (timber > 0) {
    const frames: React.ReactNode[] = [];
    for (let zf = Math.ceil(z0 / timber) * timber; zf < zEnd; zf += timber) {
      const R = rib(zf, low);
      const T = 0.12;
      const k = Math.max(1, (0.1 * F) / Math.max(0.3, zf - cam.z));
      const postL = [P(R.cx - R.hw, 0, zf), P(R.cx - R.hw + T, 0, zf), P(R.cx - R.hw * 0.92 + T, R.h, zf), P(R.cx - R.hw * 0.92, R.h, zf)];
      const postR = [P(R.cx + R.hw, 0, zf), P(R.cx + R.hw - T, 0, zf), P(R.cx + R.hw * 0.92 - T, R.h, zf), P(R.cx + R.hw * 0.92, R.h, zf)];
      const lintel = [P(R.cx - R.hw * 0.92, R.h, zf), P(R.cx + R.hw * 0.92, R.h, zf), P(R.cx + R.hw * 0.92, R.h - T, zf), P(R.cx - R.hw * 0.92, R.h - T, zf)];
      const poly = (pts: { x: number; y: number }[]) => pts.map((p, j) => `${j ? "L" : "M"}${f(p.x)} ${f(p.y)}`).join(" ") + " Z";
      const wood = shade("#5a3e24", zf, 1);
      frames.push(
        <g key={`tf${zf.toFixed(2)}`} stroke={shade("#2a1c10", zf, 1)} strokeWidth={k * 0.15}>
          <path d={poly(postL)} fill={wood} />
          <path d={poly(postR)} fill={wood} />
          <path d={poly(lintel)} fill={shade("#4e3420", zf, 2)} />
        </g>,
      );
    }
    quads.push(...frames.reverse());
  }
  // the far end: darkness, or the door
  const endR = rib(zEnd, low);
  const end = P(endR.cx - endR.hw, endR.h, zEnd);
  const endB = P(endR.cx + endR.hw, 0, zEnd);
  let doorNode: React.ReactNode = null;
  if (door) {
    const R = rib(door.z, low);
    const dw = 0.46;
    const dh = 1.98;
    const open = door.open ?? 0;
    const ang = open * 1.45;
    const hx = R.cx - dw;
    const fx = hx + Math.cos(ang) * dw * 2;
    const fz = door.z - Math.sin(ang) * dw * 2;
    const k = lightAt(door.z - 0.3, 1);
    const red = mix("#000000", RED_DOOR, clamp(k * 1.1));
    const frameL = P(R.cx - dw - 0.06, dh + 0.08, door.z);
    const frameR = P(R.cx + dw + 0.06, 0, door.z);
    const hTop = P(hx, dh, door.z);
    const hBot = P(hx, 0, door.z);
    const fTop = P(fx, dh, fz);
    const fBot = P(fx, 0, fz);
    const knock = P(hx + Math.cos(ang) * dw, 1.32, door.z - Math.sin(ang) * dw);
    const knockR = (0.05 * F) / Math.max(0.3, door.z - cam.z);
    doorNode = (
      <g>
        <rect x={end.x} y={end.y} width={endB.x - end.x} height={endB.y - end.y} fill={shade("#3a3a32", door.z, 1)} />
        <rect x={frameL.x} y={frameL.y} width={frameR.x - frameL.x} height={frameR.y - frameL.y} fill={mix("#000", "#d8d0c0", clamp(k * 0.9))} />
        <path d={`M${f(hTop.x)} ${f(hTop.y)} L${f(P(R.cx + dw, dh, door.z).x)} ${f(hTop.y)} L${f(P(R.cx + dw, 0, door.z).x)} ${f(hBot.y)} L${f(hBot.x)} ${f(hBot.y)} Z`} fill="#020202" />
        <path d={`M${f(hTop.x)} ${f(hTop.y)} L${f(fTop.x)} ${f(fTop.y)} L${f(fBot.x)} ${f(fBot.y)} L${f(hBot.x)} ${f(hBot.y)} Z`} fill={red} />
        {open < 0.05 ? (
          <g fill={darken(red, 0.25)}>
            {[
              [0.18, 1.86, 0.82, 1.12],
              [0.18, 0.9, 0.82, 0.14],
            ].map(([u0, y0, u1, y1], j) => {
              const p0 = P(hx + u0 * dw * 2, y0, door.z);
              const p1 = P(hx + u1 * dw * 2, y1, door.z);
              return <rect key={j} x={p0.x} y={p0.y} width={p1.x - p0.x} height={p1.y - p0.y} />;
            })}
          </g>
        ) : null}
        <circle cx={knock.x} cy={knock.y} r={knockR * 1.3} fill={mix("#000", "#c8a04a", clamp(k))} />
        <circle cx={knock.x} cy={knock.y + knockR * 1.1} r={knockR * 0.7} fill="none" stroke={mix("#000", "#e0c070", clamp(k))} strokeWidth={knockR * 0.35} />
        <circle cx={P(hx + Math.cos(ang) * dw * 1.75, 1.0, door.z - Math.sin(ang) * dw * 1.75).x} cy={P(0, 1.0, door.z).y} r={knockR * 0.6} fill={mix("#000", "#c8a04a", clamp(k))} />
      </g>
    );
  }
  const bulbNodes = bulbs.map((b, i) => {
    if (b.z < cam.z + 0.8 || b.z > zEnd) {
      return null;
    }
    const R = rib(b.z, low);
    const top = P(R.cx, R.h, b.z);
    const bot = P(R.cx, R.h - 0.3, b.z);
    const dz = b.z - cam.z;
    const r = (0.045 * F) / dz;
    const k = bulbK[i];
    const glowR = (1.6 * F) / dz;
    return (
      <g key={`b${i}`}>
        <line x1={top.x} y1={top.y} x2={bot.x} y2={bot.y} stroke="#0c0c0a" strokeWidth={Math.max(1, (0.012 * F) / dz)} />
        <circle cx={bot.x} cy={bot.y + r} r={glowR} fill="url(#tunnel-glow)" opacity={0.55 * k} style={{ mixBlendMode: "screen" }} />
        <circle cx={bot.x} cy={bot.y + r} r={r} fill={mix("#4a4a40", "#fffbe0", k)} />
      </g>
    );
  });
  let panelNode: React.ReactNode = null;
  if (fallingPanel && fallingPanel.u > 0) {
    const R = rib(fallingPanel.z, low);
    const u = fallingPanel.u;
    const drop = u * u * (R.h - 0.1);
    const swing = u * 0.6;
    const pts = [
      [R.cx - R.hw * 0.8, R.h - drop - swing * 0.3, fallingPanel.z - 0.4],
      [R.cx + R.hw * 0.7, R.h - drop * 0.8, fallingPanel.z - 0.4],
      [R.cx + R.hw * 0.7, R.h - drop * 0.9 + swing * 0.2, fallingPanel.z + 0.5],
      [R.cx - R.hw * 0.8, R.h - drop - swing * 0.6, fallingPanel.z + 0.5],
    ].map(([x, y, z]) => P(x, y, z));
    panelNode = <path d={pts.map((p, j) => `${j ? "L" : "M"}${f(p.x)} ${f(p.y)}`).join(" ") + " Z"} fill={shade("#9a9a88", fallingPanel.z, 2)} stroke="#1a1a14" strokeWidth={2} />;
  }
  const figs = [...figures].sort((a, b) => b.z - a.z).map((fg, i) => {
    const dz = fg.z - cam.z;
    if (dz < 0.4) {
      return null;
    }
    const R = rib(fg.z, low);
    const foot = P(R.cx + (fg.x ?? 0), 0, fg.z);
    const k = F / dz / 200;
    const l = lightAt(fg.z, 1.3);
    const light: Light = { key: tint, ambient: "#000000", amb: clamp(1 - l * 0.95, 0.05, 0.97), desat: 0.3 };
    return (
      <g key={`f${i}`} transform={`translate(${f(foot.x)} ${f(foot.y)}) scale(${k.toFixed(4)})`} opacity={fg.opacity ?? 1}>
        <Person x={0} pose={fg.pose} look={fg.look} view={fg.view ?? "back"} facing={fg.facing ?? 1} light={light} mode={fg.mode ?? "color"} shadow={false} />
      </g>
    );
  });
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <radialGradient id="tunnel-glow">
          <stop offset="0" stopColor="#fff6c0" stopOpacity={0.9} />
          <stop offset="0.25" stopColor="#d8e08a" stopOpacity={0.35} />
          <stop offset="1" stopColor="#d8e08a" stopOpacity={0} />
        </radialGradient>
      </defs>
      <g transform={`rotate(${cam.roll ?? 0} 960 540)`}>
        <rect x={-200} y={-200} width={2320} height={1480} fill="#000" />
        {door ? doorNode : <rect x={end.x} y={end.y} width={endB.x - end.x} height={endB.y - end.y} fill="#000" />}
        {quads}
        {bulbNodes}
        {panelNode}
        {figs}
        {overlay ? overlay(P) : null}
      </g>
    </svg>
  );
};

/** A position on the tunnel's centre line, for a camera or a person. */
export const along = (z: number, low: readonly [number, number, number][] = []) => ribW(z, low);
export const rib = ribW;

export { lit };

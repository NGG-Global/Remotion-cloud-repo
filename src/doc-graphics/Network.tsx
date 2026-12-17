import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import {
  FRAME,
  clamp,
  easeInOut,
  easeOut,
  Finish,
  Glow,
  INK,
  mix,
  mixColor,
  rand,
  ramp,
} from "./look";

/**
 * The darknet as a field of light: markets are hubs, people are points that
 * orbit the market they trade on. A scene is a list of events in seconds from
 * the start of the shot, so the graphics follow the narration's own timing.
 *
 * Coordinates are fractions of the frame (x of the width, y of the height);
 * hub radii are fractions of the frame height.
 */
export type NetEvent =
  // Free points appear across the frame (people arriving online).
  | { type: "emerge"; count: number; at: number; dur: number }
  // Free points link to their nearest neighbours.
  | { type: "link"; at: number; dur: number }
  // A market appears.
  | {
      type: "hub";
      id: string;
      x: number;
      y: number;
      r: number;
      at: number;
      dur?: number;
    }
  // A market's reach changes.
  | { type: "grow"; id: string; r: number; at: number; dur: number }
  // A market moves (used to recentre the composition).
  | { type: "shift"; id: string; x: number; y: number; at: number; dur: number }
  // Law enforcement takes a market over: it turns cold, with its users.
  // users: false keeps the market's users amber (they have not noticed).
  | { type: "cold"; id: string; at: number; dur: number; users?: boolean }
  // A market goes dark.
  // flicker: the market stutters before it goes out (a server failing).
  | { type: "kill"; id: string; at: number; dur: number; flicker?: boolean }
  // New people appear and join a market (or existing free points, if any).
  | { type: "join"; hub: string; count: number; at: number; dur: number }
  // A share of one market's users moves to another.
  | {
      type: "move";
      from: string;
      to: string;
      frac: number;
      at: number;
      dur: number;
    }
  // A share of a market's users scatters into the dark.
  | { type: "scatter"; from: string; frac: number; at: number; dur: number }
  // A line drawn between two hubs (law enforcement agencies joining up).
  // upTo < 1 stops the line short of b (a reach that falls short).
  | {
      type: "tie";
      a: string;
      b: string;
      at: number;
      dur: number;
      upTo?: number;
    }
  // The camera eases to a centre and zoom.
  | {
      type: "cam";
      x: number;
      y: number;
      zoom: number;
      at: number;
      dur: number;
    };

export type NetworkProps = {
  events: NetEvent[];
  seed?: number;
  /** Overall brightness of the user points, 0-1. */
  density?: number;
};

type Seg = {
  t: number; // start of this state
  hub: string | null; // hub after the transition, null = free
  from: string | null; // hub before
  kind: "appear" | "move" | "scatter" | "join";
  dur: number; // transition length
};

type User = { id: number; homeX: number; homeY: number; segs: Seg[] };

type HubState = {
  id: string;
  keys: { x: number; y: number; r: number; at: number; dur: number }[];
  bornAt: number;
  bornDur: number;
  coldAt: number;
  coldDur: number;
  coldUsers: boolean;
  killAt: number;
  killDur: number;
  flicker: boolean;
  seed: number;
};

const MAX_USERS = 520;

const build = (events: NetEvent[], seed: number) => {
  const sorted = [...events].sort((a, b) => a.at - b.at);
  const users: User[] = [];
  const hubs = new Map<string, HubState>();
  const current = new Map<number, string | null>(); // membership at event time
  let linkAt = Infinity;
  let linkDur = 1;
  const cams: Extract<NetEvent, { type: "cam" }>[] = [];
  const ties: Extract<NetEvent, { type: "tie" }>[] = [];

  const newUser = () => {
    const id = users.length;
    const u: User = {
      id,
      homeX: 0.04 + 0.92 * rand(seed * 7919 + id * 3 + 1),
      homeY: 0.06 + 0.88 * rand(seed * 7919 + id * 3 + 2),
      segs: [],
    };
    users.push(u);
    return u;
  };
  const membersOf = (hub: string | null) =>
    users
      .filter((u) => current.get(u.id) === hub)
      .sort(
        (a, b) => rand(seed * 31 + a.id * 17) - rand(seed * 31 + b.id * 17),
      );
  // Spread n starts over [at, at + dur], each transition lasting a fixed share.
  const stagger = (i: number, n: number, at: number, dur: number) => {
    if (dur <= 0) return { t: at, dur: 0 };
    const each = Math.min(1.6, Math.max(0.5, dur * 0.45));
    const span = Math.max(0, dur - each);
    return { t: at + (n <= 1 ? 0 : (span * i) / (n - 1)), dur: each };
  };

  // Markets exist from the start of the computation, so a state event may be
  // listed (or timed) before the market's own appearance.
  for (const e of sorted) {
    if (e.type === "hub") {
      hubs.set(e.id, {
        id: e.id,
        keys: [{ x: e.x, y: e.y, r: e.r, at: e.at, dur: 0 }],
        bornAt: e.at,
        bornDur: e.dur ?? 1.2,
        coldAt: Infinity,
        coldDur: 1,
        coldUsers: true,
        killAt: Infinity,
        killDur: 1,
        flicker: false,
        seed: hubs.size + 1,
      });
    }
  }

  for (const e of sorted) {
    switch (e.type) {
      case "emerge": {
        const n = Math.min(e.count, MAX_USERS - users.length);
        for (let i = 0; i < n; i++) {
          const u = newUser();
          const s = stagger(i, n, e.at, e.dur);
          u.segs.push({ ...s, hub: null, from: null, kind: "appear" });
          current.set(u.id, null);
        }
        break;
      }
      case "link":
        linkAt = e.at;
        linkDur = e.dur;
        break;
      case "hub":
        break;
      case "grow":
      case "shift": {
        const h = hubs.get(e.id);
        if (!h) break;
        const last = h.keys[h.keys.length - 1];
        h.keys.push({
          x: e.type === "shift" ? e.x : last.x,
          y: e.type === "shift" ? e.y : last.y,
          r: e.type === "grow" ? e.r : last.r,
          at: e.at,
          dur: e.dur,
        });
        break;
      }
      case "cold": {
        const h = hubs.get(e.id);
        if (h) {
          h.coldAt = e.at;
          h.coldDur = e.dur;
          h.coldUsers = e.users ?? true;
        }
        break;
      }
      case "kill": {
        const h = hubs.get(e.id);
        if (h) {
          h.killAt = e.at;
          h.killDur = e.dur;
          h.flicker = e.flicker ?? false;
        }
        break;
      }
      case "join": {
        const free = membersOf(null);
        for (let i = 0; i < e.count; i++) {
          const u = free[i] ?? (users.length < MAX_USERS ? newUser() : null);
          if (!u) break;
          const s = stagger(i, e.count, e.at, e.dur);
          const was = current.has(u.id);
          u.segs.push({
            ...s,
            hub: e.hub,
            from: null,
            kind: was ? "move" : "join",
          });
          current.set(u.id, e.hub);
        }
        break;
      }
      case "move":
      case "scatter": {
        const m = membersOf(e.from);
        const n = Math.round(m.length * clamp(e.frac));
        const to = e.type === "move" ? e.to : null;
        for (let i = 0; i < n; i++) {
          const s = stagger(i, n, e.at, e.dur);
          m[i].segs.push({
            ...s,
            hub: to,
            from: e.from,
            kind: e.type === "move" ? "move" : "scatter",
          });
          current.set(m[i].id, to);
        }
        break;
      }
      case "cam":
        cams.push(e);
        break;
      case "tie":
        ties.push(e);
        break;
    }
  }

  // Nearest neighbours among the points that are free when linking begins.
  const links: [number, number, number][] = [];
  if (linkAt < Infinity) {
    const pts = users.filter((u) => u.segs[0]?.hub === null);
    pts.forEach((a, i) => {
      const near = pts
        .filter((b) => b.id !== a.id)
        .map((b) => ({
          b,
          d: Math.hypot((a.homeX - b.homeX) * 16, (a.homeY - b.homeY) * 9),
        }))
        .sort((p, q) => p.d - q.d)
        .slice(0, 2);
      near.forEach(({ b }) => {
        if (a.id < b.id) links.push([a.id, b.id, i / Math.max(1, pts.length)]);
      });
    });
  }
  return { users, hubs, links, linkAt, linkDur, cams, ties };
};

const hubAt = (h: HubState, t: number) => {
  let { x, y, r } = h.keys[0];
  for (const k of h.keys.slice(1)) {
    const p = easeInOut(ramp(t, k.at, k.at + k.dur));
    x = mix(x, k.x, p);
    y = mix(y, k.y, p);
    r = mix(r, k.r, p);
  }
  const born = easeOut(ramp(t, h.bornAt, h.bornAt + h.bornDur));
  let alive = 1 - ramp(t, h.killAt, h.killAt + h.killDur);
  if (h.flicker && t >= h.killAt && alive > 0) {
    // Stutter: deterministic on/off blinks that thin out as it dies.
    const step = Math.floor((t - h.killAt) * 14);
    alive *= rand(step * 7 + h.seed) < alive * 0.9 ? 1 : 0.15;
  }
  const cold = easeInOut(ramp(t, h.coldAt, h.coldAt + h.coldDur));
  return {
    x: x * FRAME.W,
    y: y * FRAME.H,
    r: r * FRAME.H * mix(0.6, 1, born),
    born,
    alive,
    cold,
    coldUsers: h.coldUsers,
  };
};

export const Network: React.FC<NetworkProps> = ({
  events,
  seed = 1,
  density = 1,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const net = useMemo(() => build(events, seed), [events, seed]);

  const hubNow = new Map<string, ReturnType<typeof hubAt>>();
  net.hubs.forEach((h, id) => hubNow.set(id, hubAt(h, t)));

  // Where a user sits on a hub's orbit at time t.
  const orbit = (u: User, hubId: string) => {
    const h = hubNow.get(hubId);
    const hs = net.hubs.get(hubId);
    if (!h || !hs) return { x: u.homeX * FRAME.W, y: u.homeY * FRAME.H };
    const a0 = rand(u.id * 13 + 5) * Math.PI * 2;
    const w = (rand(hs.seed * 7) - 0.5) * 0.12 + 0.05;
    const rr = h.r * (0.28 + 0.72 * Math.sqrt(rand(u.id * 13 + 6)));
    const a = a0 + t * w;
    return { x: h.x + Math.cos(a) * rr, y: h.y + Math.sin(a) * rr * 0.82 };
  };

  type Pt = {
    x: number;
    y: number;
    o: number;
    cold: number;
    hub: string | null;
    big: boolean;
  };
  const pts = new Map<number, Pt>();
  for (const u of net.users) {
    const first = u.segs[0];
    if (!first || t < first.t) continue;
    let seg = first;
    for (const s of u.segs) if (s.t <= t) seg = s;
    const k = easeInOut(ramp(t, seg.t, seg.t + seg.dur));
    const home = { x: u.homeX * FRAME.W, y: u.homeY * FRAME.H };
    const big = rand(u.id * 13 + 9) < 0.12;
    let p = home;
    let o = 1;
    if (seg.kind === "appear") {
      o = k;
    } else if (seg.kind === "join") {
      const target = orbit(u, seg.hub as string);
      // Arrive from the user's own place in the dark.
      p = { x: mix(home.x, target.x, k), y: mix(home.y, target.y, k) };
      o = clamp(k * 2.5);
    } else {
      const fromP = seg.from ? orbit(u, seg.from) : home;
      const toP = seg.hub ? orbit(u, seg.hub) : home;
      const mx = (fromP.x + toP.x) / 2 + (rand(u.id * 13 + 7) - 0.5) * 120;
      const my = (fromP.y + toP.y) / 2 + (rand(u.id * 13 + 8) - 0.5) * 120;
      const q = 1 - k;
      p = {
        x: q * q * fromP.x + 2 * q * k * mx + k * k * toP.x,
        y: q * q * fromP.y + 2 * q * k * my + k * k * toP.y,
      };
      if (seg.kind === "scatter") o = mix(1, 0.22, k);
    }
    const hubId =
      k >= 1 ? seg.hub : seg.kind === "scatter" ? seg.from : seg.hub;
    const h = hubId ? hubNow.get(hubId) : undefined;
    if (h && seg.hub) o *= mix(0.25, 1, h.alive);
    pts.set(u.id, {
      ...p,
      o: o * density,
      cold: h && seg.hub && h.coldUsers ? h.cold : 0,
      hub: seg.hub,
      big,
    });
  }

  // Camera.
  let cx = 0.5;
  let cy = 0.5;
  let zoom = 1;
  for (const c of net.cams) {
    const k = easeInOut(ramp(t, c.at, c.at + c.dur));
    cx = mix(cx, c.x, k);
    cy = mix(cy, c.y, k);
    zoom = mix(zoom, c.zoom, k);
  }
  const drift = 1 + t * 0.004;
  const tx = FRAME.W / 2 - cx * FRAME.W * zoom * drift;
  const ty = FRAME.H / 2 - cy * FRAME.H * zoom * drift;

  return (
    <AbsoluteFill style={{ backgroundColor: INK.bg }}>
      <svg width={FRAME.W} height={FRAME.H}>
        <g transform={`translate(${tx} ${ty}) scale(${zoom * drift})`}>
          {/* neighbour links between free points */}
          {net.links.map(([a, b, order]) => {
            const pa = pts.get(a);
            const pb = pts.get(b);
            if (!pa || !pb || pa.hub || pb.hub) return null;
            const k = ramp(
              t,
              net.linkAt + order * net.linkDur * 0.8,
              net.linkAt + order * net.linkDur * 0.8 + 0.8,
            );
            if (k <= 0) return null;
            return (
              <line
                key={`l${a}-${b}`}
                x1={pa.x}
                y1={pa.y}
                x2={pb.x}
                y2={pb.y}
                stroke={INK.amber}
                strokeWidth={0.6 / zoom}
                opacity={0.22 * k * Math.min(pa.o, pb.o)}
              />
            );
          })}
          {/* user-to-market links, with trades travelling along them */}
          {[...pts.entries()].map(([id, p]) => {
            if (!p.hub) return null;
            const h = hubNow.get(p.hub);
            if (!h) return null;
            const col = mixColor(INK.amber, INK.cold, p.cold);
            const phase =
              (t * (0.18 + rand(id * 5 + 3) * 0.25) + rand(id * 5 + 4)) % 1;
            const pulse = phase < 0.35 ? phase / 0.35 : -1;
            return (
              <g key={`e${id}`} opacity={p.o * h.alive}>
                <line
                  x1={p.x}
                  y1={p.y}
                  x2={h.x}
                  y2={h.y}
                  stroke={col}
                  strokeWidth={0.5 / zoom}
                  opacity={0.16}
                />
                {pulse >= 0 ? (
                  <circle
                    cx={mix(p.x, h.x, pulse)}
                    cy={mix(p.y, h.y, pulse)}
                    r={1.3 / zoom}
                    fill={col}
                    opacity={0.7 * (1 - pulse)}
                  />
                ) : null}
              </g>
            );
          })}
          {/* ties between hubs */}
          {net.ties.map((e, i) => {
            const a = hubNow.get(e.a);
            const b = hubNow.get(e.b);
            if (!a || !b) return null;
            const k = easeInOut(ramp(t, e.at, e.at + e.dur)) * (e.upTo ?? 1);
            if (k <= 0) return null;
            const col = mixColor(INK.amber, INK.cold, Math.max(a.cold, b.cold));
            return (
              <line
                key={`t${i}`}
                x1={a.x}
                y1={a.y}
                x2={mix(a.x, b.x, k)}
                y2={mix(a.y, b.y, k)}
                stroke={col}
                strokeWidth={0.9 / zoom}
                opacity={0.45 * Math.min(a.alive, b.alive)}
              />
            );
          })}
          {/* markets */}
          {[...hubNow.entries()].map(([id, h]) => {
            if (h.born <= 0 || h.alive <= 0) return null;
            const col = mixColor(INK.amberHot, INK.cold, h.cold);
            const breathe =
              1 + Math.sin(t * 1.3 + (net.hubs.get(id)?.seed ?? 0)) * 0.04;
            return (
              <g key={`h${id}`} opacity={h.born * h.alive}>
                <circle
                  cx={h.x}
                  cy={h.y}
                  r={h.r * 1.05}
                  fill="none"
                  stroke={col}
                  strokeWidth={0.6 / zoom}
                  opacity={0.12}
                />
                <Glow
                  x={h.x}
                  y={h.y}
                  r={Math.max(4, h.r * 0.07) * breathe}
                  color={col}
                  halo={5}
                />
              </g>
            );
          })}
          {/* people */}
          {[...pts.entries()].map(([id, p]) => (
            <Glow
              key={`u${id}`}
              x={p.x}
              y={p.y}
              r={(p.big ? 2.6 : 1.7) / Math.sqrt(zoom)}
              color={mixColor(INK.amber, INK.cold, p.cold)}
              opacity={p.o}
              halo={3}
            />
          ))}
        </g>
      </svg>
      <Finish />
    </AbsoluteFill>
  );
};

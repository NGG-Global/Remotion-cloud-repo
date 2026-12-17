import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import {
  FRAME,
  easeInOut,
  easeOut,
  Finish,
  Glow,
  INK,
  mix,
  rand,
  ramp,
} from "./look";

/**
 * How Tor hides the two ends of a connection.
 *
 * directAt: an ordinary connection, a straight line that gives the server's
 *   place away.
 * pathAt: the Tor route is drawn hop by hop through relays.
 * packetAt/packetDur: a message wrapped in three layers travels the route and
 *   loses one layer at each of the first three relays.
 * traceAt/traceDur: an investigator's trace (the cold colour) starts at the
 *   server, follows one hop back and loses itself among the relays.
 * many: instead of one route, many people each with their own route (the
 *   epilogue: anonymity that protects people too).
 */
export type TorProps = {
  directAt?: number;
  pathAt?: number;
  pathDur?: number;
  packetAt?: number;
  packetDur?: number;
  traceAt?: number;
  traceDur?: number;
  many?: boolean;
  seed?: number;
};

type P = { x: number; y: number };

const RELAYS = 46;

export const Tor: React.FC<TorProps> = ({
  directAt,
  pathAt = 0.5,
  pathDur = 3,
  packetAt,
  packetDur = 4,
  traceAt,
  traceDur = 4,
  many = false,
  seed = 3,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const scene = useMemo(() => {
    const relays: P[] = Array.from({ length: RELAYS }, (_, i) => ({
      x: FRAME.W * (0.16 + 0.68 * rand(seed * 101 + i * 2)),
      y: FRAME.H * (0.12 + 0.76 * rand(seed * 101 + i * 2 + 1)),
    }));
    const user: P = { x: FRAME.W * 0.08, y: FRAME.H * 0.62 };
    const server: P = { x: FRAME.W * 0.92, y: FRAME.H * 0.38 };
    // Pick six relays that progress from left to right, with vertical swing.
    const pickNear = (tx: number, ty: number, used: Set<number>) => {
      let best = 0;
      let bd = Infinity;
      relays.forEach((r, i) => {
        if (used.has(i)) return;
        const d = Math.hypot(r.x - tx, r.y - ty);
        if (d < bd) {
          bd = d;
          best = i;
        }
      });
      used.add(best);
      return best;
    };
    const used = new Set<number>();
    const targets: [number, number][] = [
      [0.22, 0.3],
      [0.31, 0.74],
      [0.47, 0.44],
      [0.57, 0.86],
      [0.69, 0.24],
      [0.8, 0.58],
    ];
    const hops = targets.map(([x, y]) =>
      pickNear(FRAME.W * x, FRAME.H * y, used),
    );
    const route: P[] = [user, ...hops.map((i) => relays[i]), server];
    // Decoy branches for the lost trace: from the last relay, many paths.
    const decoys = Array.from({ length: 14 }, (_, k) => {
      const a = relays[Math.floor(rand(seed * 7 + k) * RELAYS)];
      const b = relays[Math.floor(rand(seed * 7 + k + 50) * RELAYS)];
      return [a, b] as [P, P];
    });
    // Many people, each with their own three-hop route.
    const crowd = Array.from({ length: 16 }, (_, k) => {
      const from = {
        x: FRAME.W * (0.04 + 0.1 * rand(seed * 13 + k)),
        y: FRAME.H * (0.1 + 0.8 * rand(seed * 17 + k)),
      };
      const to = {
        x: FRAME.W * (0.86 + 0.1 * rand(seed * 19 + k)),
        y: FRAME.H * (0.1 + 0.8 * rand(seed * 23 + k)),
      };
      const mids = [0, 1, 2].map(
        (j) => relays[Math.floor(rand(seed * 29 + k * 3 + j) * RELAYS)],
      );
      mids.sort((p, q) => p.x - q.x);
      return [from, ...mids, to];
    });
    return { relays, route, decoys, crowd, user, server };
  }, [seed]);

  const { relays, route, decoys, crowd, user, server } = scene;
  const segs = route.length - 1;
  const pathK = ramp(t, pathAt, pathAt + pathDur) * segs;

  // Position along the route for u in [0, 1].
  const along = (pts: P[], u: number) => {
    const n = pts.length - 1;
    const f = Math.min(n - 1e-6, Math.max(0, u * n));
    const i = Math.floor(f);
    const k = f - i;
    return {
      x: mix(pts[i].x, pts[i + 1].x, k),
      y: mix(pts[i].y, pts[i + 1].y, k),
      i,
      k,
    };
  };

  const direct =
    directAt === undefined
      ? 0
      : ramp(t, directAt, directAt + 1) *
        (1 - ramp(t, pathAt - 0.3, pathAt + 0.6));
  const pk =
    packetAt === undefined ? -1 : ramp(t, packetAt, packetAt + packetDur);
  const pp = pk >= 0 ? along(route, easeInOut(pk)) : null;
  const tr = traceAt === undefined ? -1 : ramp(t, traceAt, traceAt + traceDur);

  return (
    <AbsoluteFill style={{ backgroundColor: INK.bg }}>
      <svg width={FRAME.W} height={FRAME.H}>
        {/* relays */}
        {relays.map((r, i) => (
          <Glow
            key={`r${i}`}
            x={r.x}
            y={r.y}
            r={1.6}
            color={INK.grey}
            opacity={0.35 + 0.25 * Math.sin(t * 0.9 + i * 1.7)}
            halo={3}
          />
        ))}

        {/* the ordinary, direct connection */}
        {direct > 0 ? (
          <g opacity={direct}>
            <line
              x1={user.x}
              y1={user.y}
              x2={server.x}
              y2={server.y}
              stroke={INK.amber}
              strokeWidth={1.2}
              opacity={0.6}
            />
            <circle
              cx={server.x}
              cy={server.y}
              r={18 + 30 * ((t * 0.7) % 1)}
              fill="none"
              stroke={INK.cold}
              strokeWidth={1}
              opacity={0.6 * (1 - ((t * 0.7) % 1))}
            />
          </g>
        ) : null}

        {!many ? (
          <>
            {/* the Tor route, drawn hop by hop */}
            {route.slice(0, -1).map((a, i) => {
              const b = route[i + 1];
              const k = Math.max(0, Math.min(1, pathK - i));
              if (k <= 0) return null;
              return (
                <line
                  key={`p${i}`}
                  x1={a.x}
                  y1={a.y}
                  x2={mix(a.x, b.x, easeOut(k))}
                  y2={mix(a.y, b.y, easeOut(k))}
                  stroke={INK.amber}
                  strokeWidth={1}
                  opacity={0.45}
                />
              );
            })}
            {route.slice(1, -1).map((r, i) => (
              <Glow
                key={`h${i}`}
                x={r.x}
                y={r.y}
                r={2.6}
                color={INK.amber}
                opacity={Math.min(1, Math.max(0, pathK - i))}
                halo={4}
              />
            ))}

            {/* the layered message */}
            {pp ? (
              <g>
                <Glow x={pp.x} y={pp.y} r={3} color={INK.amberHot} halo={4} />
                {[0, 1, 2].map((layer) => {
                  // Layer peels at relay (layer + 1), i.e. when i passes layer + 1.
                  const peelAt = (layer + 1) / segs;
                  const peel = ramp(pk, peelAt - 0.005, peelAt + 0.05);
                  const rr = 7 + layer * 5 + peel * 26;
                  return (
                    <circle
                      key={`o${layer}`}
                      cx={pp.x}
                      cy={pp.y}
                      r={rr}
                      fill="none"
                      stroke={INK.amber}
                      strokeWidth={1.1}
                      opacity={0.75 * (1 - peel)}
                    />
                  );
                })}
              </g>
            ) : null}

            {/* the investigator's trace: one hop back, then lost */}
            {tr >= 0 ? (
              <g>
                {(() => {
                  const last = route[route.length - 2];
                  const k1 = easeOut(ramp(tr, 0, 0.3));
                  return (
                    <line
                      x1={server.x}
                      y1={server.y}
                      x2={mix(server.x, last.x, k1)}
                      y2={mix(server.y, last.y, k1)}
                      stroke={INK.cold}
                      strokeWidth={1.3}
                      opacity={0.8}
                    />
                  );
                })()}
                {decoys.map(([a, b], k) => {
                  const start = 0.3 + (k / decoys.length) * 0.4;
                  const kk = easeOut(ramp(tr, start, start + 0.2));
                  const fade = 1 - ramp(tr, 0.75, 1);
                  if (kk <= 0) return null;
                  const from = k < 4 ? route[route.length - 2] : a;
                  return (
                    <line
                      key={`d${k}`}
                      x1={from.x}
                      y1={from.y}
                      x2={mix(from.x, b.x, kk)}
                      y2={mix(from.y, b.y, kk)}
                      stroke={INK.cold}
                      strokeWidth={0.8}
                      opacity={0.45 * fade}
                    />
                  );
                })}
              </g>
            ) : null}
          </>
        ) : (
          // many people, many routes
          crowd.map((pts, k) => {
            const start = pathAt + (k / crowd.length) * pathDur;
            const kk = ramp(t, start, start + 1.5);
            if (kk <= 0) return null;
            const u = ((t - start) * 0.12 + rand(k)) % 1;
            const p = along(pts, u);
            return (
              <g key={`c${k}`} opacity={kk}>
                <polyline
                  points={pts.map((q) => `${q.x},${q.y}`).join(" ")}
                  fill="none"
                  stroke={INK.amber}
                  strokeWidth={0.7}
                  opacity={0.22}
                />
                <Glow
                  x={pts[0].x}
                  y={pts[0].y}
                  r={2.2}
                  color={INK.amber}
                  halo={3}
                />
                <Glow x={p.x} y={p.y} r={1.8} color={INK.amberHot} halo={3} />
              </g>
            );
          })
        )}

        {/* the two ends */}
        {!many ? (
          <>
            <Glow x={user.x} y={user.y} r={4} color={INK.amber} halo={5} />
            <Glow
              x={server.x}
              y={server.y}
              r={5}
              color={INK.amberHot}
              halo={5}
            />
          </>
        ) : null}
      </svg>
      <Finish />
    </AbsoluteFill>
  );
};

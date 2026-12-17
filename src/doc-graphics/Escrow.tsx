import React from "react";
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
  rand,
  ramp,
} from "./look";

/**
 * Escrow on a darknet market, and why it tempts the people who hold it.
 * Every beat is a time in seconds from the start of the shot; leave a beat
 * out to skip it.
 *
 * depositAt: the buyer's coin goes to the market and stays there.
 * shipAt: the seller's parcel travels to the buyer.
 * confirmAt: the buyer confirms; releaseAt: the coin goes on to the seller.
 * scaleAt: thousands of buyers and sellers; the money held grows.
 * scamAt: the market vanishes with everything it holds.
 * feeAt: trades flow through the market and a small share of each stays.
 */
export type EscrowProps = {
  depositAt?: number;
  shipAt?: number;
  confirmAt?: number;
  releaseAt?: number;
  scaleAt?: number;
  scamAt?: number;
  feeAt?: number;
};

const BUYER = { x: FRAME.W * 0.2, y: FRAME.H * 0.62 };
const SELLER = { x: FRAME.W * 0.8, y: FRAME.H * 0.62 };
const VAULT = { x: FRAME.W * 0.5, y: FRAME.H * 0.4 };

const Coin: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({
  x,
  y,
  o = 1,
  s = 1,
}) => (
  <g opacity={o}>
    <circle cx={x} cy={y} r={9 * s} fill={INK.amber} opacity={0.18} />
    <circle
      cx={x}
      cy={y}
      r={5 * s}
      fill="none"
      stroke={INK.amberHot}
      strokeWidth={1.4}
    />
    <circle cx={x} cy={y} r={2 * s} fill={INK.amberHot} />
  </g>
);

const Parcel: React.FC<{ x: number; y: number; o?: number }> = ({
  x,
  y,
  o = 1,
}) => (
  <g opacity={o}>
    <rect
      x={x - 8}
      y={y - 6}
      width={16}
      height={12}
      fill="none"
      stroke={INK.amberHot}
      strokeWidth={1.3}
    />
    <line
      x1={x - 8}
      y1={y - 1}
      x2={x + 8}
      y2={y - 1}
      stroke={INK.amberHot}
      strokeWidth={0.8}
      opacity={0.7}
    />
  </g>
);

const arc = (
  a: { x: number; y: number },
  b: { x: number; y: number },
  k: number,
  lift: number,
) => {
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2 - lift;
  const q = 1 - k;
  return {
    x: q * q * a.x + 2 * q * k * mx + k * k * b.x,
    y: q * q * a.y + 2 * q * k * my + k * k * b.y,
  };
};

export const Escrow: React.FC<EscrowProps> = ({
  depositAt,
  shipAt,
  confirmAt,
  releaseAt,
  scaleAt,
  scamAt,
  feeAt,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const at = (v: number | undefined, d = 1.6) =>
    v === undefined ? 0 : ramp(t, v, v + d);

  const scam = at(scamAt, 2.2);
  const scale = at(scaleAt, 3);
  const vaultAlive = 1 - easeInOut(clamp(scam * 1.4));
  const intro = clamp(t / 0.8);

  // How much money the market holds: one coin, then astronomical sums.
  const held =
    (depositAt !== undefined && t >= depositAt + 1.6 ? 1 : 0) *
      (1 - at(releaseAt)) +
    scale * (4 + 10 * ramp(t, scaleAt ?? 0, (scaleAt ?? 0) + 14));
  const feePile = feeAt === undefined ? 0 : ramp(t, feeAt, feeAt + 16);

  // The crowd of buyers (left) and sellers (right) when the market scales.
  const crowd = Array.from({ length: 36 }, (_, i) => {
    const left = i % 2 === 0;
    const a = rand(i * 7 + 1);
    const b = rand(i * 7 + 2);
    return {
      left,
      x: left ? FRAME.W * (0.05 + 0.2 * a) : FRAME.W * (0.75 + 0.2 * a),
      y: FRAME.H * (0.15 + 0.75 * b),
      phase: rand(i * 7 + 3),
      speed: 0.25 + 0.3 * rand(i * 7 + 4),
    };
  });
  const showCrowd = Math.max(scale, at(feeAt, 2));

  return (
    <AbsoluteFill style={{ backgroundColor: INK.bg }}>
      <svg width={FRAME.W} height={FRAME.H}>
        {/* links */}
        <g opacity={intro * (1 - scam)}>
          <line
            x1={BUYER.x}
            y1={BUYER.y}
            x2={VAULT.x}
            y2={VAULT.y}
            stroke={INK.amber}
            strokeWidth={0.8}
            opacity={0.25}
          />
          <line
            x1={SELLER.x}
            y1={SELLER.y}
            x2={VAULT.x}
            y2={VAULT.y}
            stroke={INK.amber}
            strokeWidth={0.8}
            opacity={0.25}
          />
        </g>

        {/* the crowd and its flows */}
        {showCrowd > 0
          ? crowd.map((c, i) => {
              const o =
                clamp(showCrowd * 2 - i / crowd.length) * (1 - scam * 0.7);
              if (o <= 0) return null;
              const u = (t * c.speed + c.phase) % 1;
              const inbound = c.left;
              const p = inbound
                ? { x: mix(c.x, VAULT.x, u), y: mix(c.y, VAULT.y, u) }
                : { x: mix(VAULT.x, c.x, u), y: mix(VAULT.y, c.y, u) };
              // Outbound payments stop once the market has run.
              const flowing =
                inbound || (feeAt !== undefined && scamAt === undefined);
              return (
                <g key={`c${i}`} opacity={o}>
                  <line
                    x1={c.x}
                    y1={c.y}
                    x2={VAULT.x}
                    y2={VAULT.y}
                    stroke={INK.amber}
                    strokeWidth={0.5}
                    opacity={0.12}
                  />
                  <Glow x={c.x} y={c.y} r={2.2} color={INK.amber} halo={3} />
                  {flowing && scam < 0.3 ? (
                    <Coin x={p.x} y={p.y} s={0.55} o={0.85 * (1 - scam * 3)} />
                  ) : null}
                </g>
              );
            })
          : null}

        {/* the market's vault, and what it holds */}
        <g opacity={intro * vaultAlive}>
          <circle
            cx={VAULT.x}
            cy={VAULT.y}
            r={34 + held * 3.2 + feePile * 10}
            fill={INK.amber}
            opacity={0.05 + Math.min(0.25, held * 0.012 + feePile * 0.1)}
          />
          <circle
            cx={VAULT.x}
            cy={VAULT.y}
            r={30 + held * 2.4 + feePile * 8}
            fill="none"
            stroke={INK.amberHot}
            strokeWidth={1.4}
            opacity={0.8}
          />
          <circle
            cx={VAULT.x}
            cy={VAULT.y}
            r={22}
            fill="none"
            stroke={INK.amber}
            strokeWidth={0.8}
            opacity={0.5}
            strokeDasharray="3 5"
            transform={`rotate(${t * 12} ${VAULT.x} ${VAULT.y})`}
          />
          {Array.from(
            { length: Math.min(60, Math.floor(held * 4 + feePile * 30)) },
            (_, i) => {
              const a = rand(i * 3 + 11) * Math.PI * 2 + t * 0.2;
              const r =
                Math.sqrt(rand(i * 3 + 12)) * (18 + held * 2 + feePile * 7);
              return (
                <circle
                  key={`m${i}`}
                  cx={VAULT.x + Math.cos(a) * r}
                  cy={VAULT.y + Math.sin(a) * r}
                  r={1.6}
                  fill={INK.amberHot}
                  opacity={0.8}
                />
              );
            },
          )}
        </g>
        {/* the vanishing: a last flash where the market was */}
        {scam > 0 && scam < 1 ? (
          <circle
            cx={VAULT.x}
            cy={VAULT.y}
            r={mix(60, 4, easeOut(scam))}
            fill="none"
            stroke={INK.amberHot}
            strokeWidth={1}
            opacity={0.6 * (1 - scam)}
          />
        ) : null}

        {/* buyer and seller */}
        <Glow
          x={BUYER.x}
          y={BUYER.y}
          r={5}
          color={INK.amber}
          opacity={intro * (1 - scam * 0.6)}
          halo={5}
        />
        <Glow
          x={SELLER.x}
          y={SELLER.y}
          r={5}
          color={INK.amber}
          opacity={intro * (1 - scam * 0.6)}
          halo={5}
        />

        {/* the single trade */}
        {depositAt !== undefined && t >= depositAt && t < depositAt + 1.6
          ? (() => {
              const p = arc(BUYER, VAULT, easeInOut(at(depositAt)), 40);
              return <Coin x={p.x} y={p.y} />;
            })()
          : null}
        {depositAt !== undefined &&
        t >= depositAt + 1.6 &&
        (releaseAt === undefined || t < releaseAt) ? (
          <Coin x={VAULT.x} y={VAULT.y} o={vaultAlive} />
        ) : null}
        {shipAt !== undefined && t >= shipAt
          ? (() => {
              const k = easeInOut(at(shipAt, 2.4));
              const p = arc(SELLER, BUYER, k, -90);
              return (
                <Parcel
                  x={p.x}
                  y={p.y}
                  o={k < 1 ? 1 : 1 - at(shipAt + 2.4, 1.5)}
                />
              );
            })()
          : null}
        {confirmAt !== undefined && t >= confirmAt
          ? (() => {
              const k = at(confirmAt, 0.9);
              return (
                <line
                  x1={BUYER.x}
                  y1={BUYER.y}
                  x2={mix(BUYER.x, VAULT.x, easeOut(k))}
                  y2={mix(BUYER.y, VAULT.y, easeOut(k))}
                  stroke={INK.amberHot}
                  strokeWidth={2}
                  opacity={1 - at(confirmAt + 0.9, 0.8)}
                />
              );
            })()
          : null}
        {releaseAt !== undefined && t >= releaseAt
          ? (() => {
              const k = easeInOut(at(releaseAt));
              const p = arc(VAULT, SELLER, k, 40);
              return (
                <Coin
                  x={p.x}
                  y={p.y}
                  o={k < 1 ? 1 : 1 - at(releaseAt + 1.6, 1.2)}
                />
              );
            })()
          : null}
      </svg>
      <Finish />
    </AbsoluteFill>
  );
};

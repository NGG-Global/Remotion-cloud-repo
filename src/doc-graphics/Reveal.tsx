import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import {
  FRAME,
  clamp,
  easeInOut,
  Finish,
  INK,
  mix,
  mixColor,
  rand,
  ramp,
} from "./look";

/**
 * The film's only two moments of text: document details the narration reads
 * out. Everything around them stays abstract: the surrounding lines are drawn
 * as bars, so the frame shows no invented header fields or forum copy.
 *
 * mode "email": rows of an email's technical details; a cold scan passes and
 *   one row resolves into the address (resolveAt, over resolveDur seconds,
 *   in step with the narrator spelling it out).
 * mode "post": an old forum post; at its foot the address resolves
 *   (resolveAt), then the full name above it (nameAt).
 * mode "forum": a text-free forum thread scrolling by; from highlightAt one
 *   author's posts (amber) stand out among the others.
 * mode "ledger": a text-free ledger whose rows fill in, then a total line
 *   draws across at resolveAt.
 */
export type RevealProps = {
  mode: "email" | "post" | "forum" | "ledger";
  text?: string;
  resolveAt?: number;
  highlightAt?: number;
  resolveDur?: number;
  name?: string;
  nameAt?: number;
  scanAt?: number;
};

const GLYPHS = "abcdefghijklmnopqrstuvwxyz0123456789_.-@";
const FONT = "JetBrains Mono, DejaVu Sans Mono, monospace";

/** Characters settle left to right; unsettled ones flicker deterministically. */
const scramble = (text: string, k: number, frame: number, seed: number) =>
  text
    .split("")
    .map((ch, i) => {
      const settle = (i + 1) / text.length;
      if (k >= settle) return ch;
      if (k < settle - 0.35) return " ";
      return GLYPHS[
        Math.floor(rand(seed + i * 31 + frame * 7) * GLYPHS.length)
      ];
    })
    .join("");

const Bars: React.FC<{
  x: number;
  y: number;
  n: number;
  gap: number;
  w: number;
  seed: number;
  o: number;
  highlight?: number;
}> = ({ x, y, n, gap, w, seed, o, highlight = -1 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      if (i === highlight) return null;
      const lead = 40 + rand(seed + i) * 90;
      const body = (0.35 + 0.6 * rand(seed + i + 100)) * (w - lead - 20);
      return (
        <g key={i} opacity={o}>
          <rect
            x={x}
            y={y + i * gap}
            width={lead}
            height={7}
            rx={2}
            fill={INK.grey}
            opacity={0.28}
          />
          <rect
            x={x + lead + 14}
            y={y + i * gap}
            width={body}
            height={7}
            rx={2}
            fill={INK.grey}
            opacity={0.16}
          />
        </g>
      );
    })}
  </g>
);

const Forum: React.FC<{ t: number; highlightAt?: number }> = ({
  t,
  highlightAt,
}) => {
  const cardH = 128;
  const scroll = t * 22;
  const hk =
    highlightAt === undefined ? 0 : ramp(t, highlightAt, highlightAt + 1.5);
  const x = FRAME.W * 0.27;
  const w = FRAME.W * 0.46;
  return (
    <g>
      {Array.from({ length: 14 }, (_, i) => {
        const y = FRAME.H * 0.1 + i * (cardH + 18) - scroll;
        if (y < -cardH || y > FRAME.H + 10) return null;
        const his = i % 3 === 1;
        const col = his ? mixColor(INK.grey, INK.amber, hk) : INK.grey;
        return (
          <g key={i} opacity={his ? mix(0.8, 1, hk) : mix(0.8, 0.35, hk)}>
            <rect
              x={x}
              y={y}
              width={w}
              height={cardH}
              fill="none"
              stroke={col}
              strokeWidth={1}
              opacity={0.3}
            />
            <circle cx={x + 26} cy={y + 26} r={11} fill={col} opacity={0.45} />
            <rect
              x={x + 46}
              y={y + 21}
              width={his ? 90 : 60 + rand(i) * 70}
              height={8}
              rx={2}
              fill={col}
              opacity={0.45}
            />
            {Array.from({ length: 4 }, (_, j) => (
              <rect
                key={j}
                x={x + 20}
                y={y + 52 + j * 17}
                width={(0.4 + 0.55 * rand(i * 9 + j)) * (w - 40)}
                height={6}
                rx={2}
                fill={col}
                opacity={0.2}
              />
            ))}
          </g>
        );
      })}
    </g>
  );
};

const Ledger: React.FC<{ t: number; totalAt?: number }> = ({ t, totalAt }) => {
  const rows = 12;
  const x = FRAME.W * 0.24;
  const w = FRAME.W * 0.52;
  const top = FRAME.H * 0.16;
  const tk = totalAt === undefined ? 0 : ramp(t, totalAt, totalAt + 2.2);
  return (
    <g>
      {Array.from({ length: rows }, (_, i) => {
        const k = easeInOut(ramp(t, 0.4 + i * 0.45, 1.2 + i * 0.45));
        const val = (0.25 + 0.7 * rand(i * 5 + 2)) * w * 0.38;
        return (
          <g key={i} opacity={k}>
            <rect
              x={x}
              y={top + i * 34}
              width={60 + rand(i * 5) * 120}
              height={7}
              rx={2}
              fill={INK.grey}
              opacity={0.3}
            />
            <rect
              x={x + w - val * k}
              y={top + i * 34}
              width={val * k}
              height={7}
              rx={2}
              fill={INK.amber}
              opacity={0.75}
            />
            <line
              x1={x}
              y1={top + i * 34 + 17}
              x2={x + w}
              y2={top + i * 34 + 17}
              stroke={INK.grey}
              strokeWidth={0.5}
              opacity={0.15}
            />
          </g>
        );
      })}
      {tk > 0 ? (
        <g>
          <line
            x1={x}
            y1={top + rows * 34 + 8}
            x2={x + w}
            y2={top + rows * 34 + 8}
            stroke={INK.amberHot}
            strokeWidth={1}
            opacity={0.6 * tk}
          />
          <rect
            x={x + w - w * 0.9 * easeInOut(tk)}
            y={top + rows * 34 + 22}
            width={w * 0.9 * easeInOut(tk)}
            height={12}
            rx={2}
            fill={INK.amberHot}
            opacity={0.9}
          />
        </g>
      ) : null}
    </g>
  );
};

export const Reveal: React.FC<RevealProps> = ({
  mode,
  text = "",
  resolveAt = 1e9,
  resolveDur = 2.5,
  name,
  nameAt,
  scanAt = 0.6,
  highlightAt,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const intro = clamp(t / 1);
  const k = ramp(t, resolveAt, resolveAt + resolveDur);
  const drift = 1.04 - 0.04 * easeInOut(clamp(t / 12));

  if (mode === "forum" || mode === "ledger") {
    return (
      <AbsoluteFill style={{ backgroundColor: INK.bg }}>
        <svg width={FRAME.W} height={FRAME.H}>
          <g
            opacity={intro}
            transform={`translate(${FRAME.W / 2} ${FRAME.H / 2}) scale(${drift}) translate(${-FRAME.W / 2} ${-FRAME.H / 2})`}
          >
            {mode === "forum" ? (
              <Forum t={t} highlightAt={highlightAt} />
            ) : (
              <Ledger t={t} totalAt={resolveAt} />
            )}
          </g>
        </svg>
        <Finish />
      </AbsoluteFill>
    );
  }

  if (mode === "email") {
    const rows = 18;
    const gap = 26;
    const top = FRAME.H * 0.5 - (rows * gap) / 2;
    const hi = 11;
    const scan = ramp(t, scanAt, Math.min(resolveAt, highlightAt ?? resolveAt));
    const scanY = mix(top - 20, top + hi * gap + 4, easeInOut(scan));
    const live = t >= resolveAt - 0.4;
    const hl =
      highlightAt === undefined ? 0 : ramp(t, highlightAt, highlightAt + 1.2);
    const rowY = top + hi * gap;
    const zoom =
      1 +
      0.45 *
        easeInOut(
          ramp(t, resolveAt + resolveDur * 0.6, resolveAt + resolveDur + 3),
        );
    return (
      <AbsoluteFill style={{ backgroundColor: INK.bg }}>
        <svg width={FRAME.W} height={FRAME.H}>
          <g
            transform={`translate(${FRAME.W / 2} ${FRAME.H / 2}) scale(${drift * zoom}) translate(${-FRAME.W / 2} ${-mix(FRAME.H / 2, rowY, zoom - 1 > 0 ? (zoom - 1) / 0.45 : 0)})`}
          >
            <Bars
              x={FRAME.W * 0.2}
              y={top}
              n={rows}
              gap={gap}
              w={FRAME.W * 0.6}
              seed={17}
              o={intro * (live ? mix(1, 0.45, k) : 1)}
              highlight={live ? hi : -1}
            />
            {!live ? null : (
              <rect
                x={FRAME.W * 0.2}
                y={top + hi * gap}
                width={40 + rand(17 + hi) * 90}
                height={7}
                rx={2}
                fill={INK.grey}
                opacity={0.28}
              />
            )}
            {hl > 0 && !live ? (
              <rect
                x={FRAME.W * 0.2 - 10}
                y={top + hi * gap - 8}
                width={FRAME.W * 0.6 + 20}
                height={23}
                fill="none"
                stroke={INK.cold}
                strokeWidth={1}
                opacity={0.6 * hl}
              />
            ) : null}
            {scan > 0 && scan < 1 ? (
              <line
                x1={FRAME.W * 0.16}
                y1={scanY}
                x2={FRAME.W * 0.84}
                y2={scanY}
                stroke={INK.cold}
                strokeWidth={1}
                opacity={0.55}
              />
            ) : null}
            {live ? (
              <text
                x={FRAME.W * 0.2 + 40 + rand(17 + hi) * 90 + 14}
                y={top + hi * gap + 9}
                fill={INK.cold}
                fontFamily={FONT}
                fontSize={24}
                style={{ whiteSpace: "pre" }}
              >
                {scramble(text, k, frame, 5)}
              </text>
            ) : null}
          </g>
        </svg>
        <Finish />
      </AbsoluteFill>
    );
  }

  // mode "post"
  const nk = nameAt === undefined ? 0 : ramp(t, nameAt, nameAt + 1.8);
  const x = FRAME.W * 0.24;
  const w = FRAME.W * 0.52;
  const pz =
    nameAt === undefined ? 0 : easeInOut(ramp(t, nameAt + 1, nameAt + 5));
  const pzScale = 1 + 0.5 * pz;
  const sigY = FRAME.H * 0.75;
  return (
    <AbsoluteFill style={{ backgroundColor: INK.bg }}>
      <svg width={FRAME.W} height={FRAME.H}>
        <g
          transform={`translate(${FRAME.W / 2} ${FRAME.H / 2}) scale(${drift * pzScale}) translate(${-mix(FRAME.W / 2, x + 180, pz)} ${-mix(FRAME.H / 2, sigY, pz)})`}
          opacity={intro}
        >
          <rect
            x={x - 24}
            y={FRAME.H * 0.12}
            width={w + 48}
            height={FRAME.H * 0.76}
            fill="none"
            stroke={INK.grey}
            strokeWidth={1}
            opacity={0.25}
          />
          <rect
            x={x - 24}
            y={FRAME.H * 0.12}
            width={w + 48}
            height={34}
            fill={INK.grey}
            opacity={0.08}
          />
          <circle
            cx={x + 6}
            cy={FRAME.H * 0.12 + 17}
            r={8}
            fill={INK.grey}
            opacity={0.3}
          />
          <rect
            x={x + 26}
            y={FRAME.H * 0.12 + 13}
            width={120}
            height={8}
            rx={2}
            fill={INK.grey}
            opacity={0.3}
          />
          <Bars
            x={x}
            y={FRAME.H * 0.25}
            n={9}
            gap={24}
            w={w}
            seed={41}
            o={mix(1, 0.5, Math.max(k, nk))}
          />
          <line
            x1={x}
            y1={FRAME.H * 0.66}
            x2={x + 90}
            y2={FRAME.H * 0.66}
            stroke={INK.grey}
            strokeWidth={1}
            opacity={0.4}
          />
          {nameAt !== undefined && t >= nameAt - 0.3 ? (
            <text
              x={x}
              y={FRAME.H * 0.72}
              fill={INK.cold}
              fontFamily={FONT}
              fontSize={30}
              style={{ whiteSpace: "pre" }}
            >
              {scramble(name ?? "", nk, frame, 9)}
            </text>
          ) : (
            <rect
              x={x}
              y={FRAME.H * 0.72 - 14}
              width={210}
              height={8}
              rx={2}
              fill={INK.grey}
              opacity={0.2}
            />
          )}
          {t >= resolveAt - 0.3 ? (
            <text
              x={x}
              y={FRAME.H * 0.78}
              fill={INK.cold}
              fontFamily={FONT}
              fontSize={20}
              opacity={0.9}
              style={{ whiteSpace: "pre" }}
            >
              {scramble(text, k, frame, 3)}
            </text>
          ) : (
            <rect
              x={x}
              y={FRAME.H * 0.78 - 12}
              width={280}
              height={7}
              rx={2}
              fill={INK.grey}
              opacity={0.2}
            />
          )}
        </g>
      </svg>
      <Finish />
    </AbsoluteFill>
  );
};

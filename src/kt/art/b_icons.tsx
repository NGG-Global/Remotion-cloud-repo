import React from "react";
import { C } from "../theme";

/**
 * Small icons for part B (experience kinds, mini mixers, cluster chips).
 * Centred on (0,0), about 80 units across at s = 1.
 */

type P = { x?: number; y?: number; s?: number; c?: string; o?: number };

const g = (p: P, el: React.ReactNode) =>
  (p.o ?? 1) <= 0.001 ? null : (
    <g transform={`translate(${p.x ?? 0} ${p.y ?? 0}) scale(${p.s ?? 1})`} opacity={p.o ?? 1}>
      {el}
    </g>
  );

/** A thought cloud. */
export const Cloud: React.FC<P & { children?: React.ReactNode }> = (p) =>
  g(
    p,
    <g>
      <g fill={p.c ?? C.text}>
        <circle cx={-18} cy={0} r={20} />
        <circle cx={6} cy={-10} r={24} />
        <circle cx={26} cy={4} r={18} />
        <rect x={-30} y={0} width={60} height={20} rx={10} />
        <circle cx={-26} cy={30} r={6} />
        <circle cx={-36} cy={42} r={4} />
      </g>
      {p.children}
    </g>,
  );

/** A head in profile-free front view, for tiny diagrams. */
export const MiniHead: React.FC<P & { skin?: string }> = (p) =>
  g(
    p,
    <g>
      <rect x={-16} y={6} width={32} height={26} rx={13} fill={p.c ?? "#5B6CD8"} />
      <circle cx={0} cy={-8} r={14} fill={p.skin ?? C.skin[0]} />
      <circle cx={-5} cy={-9} r={2} fill={C.ink} />
      <circle cx={5} cy={-9} r={2} fill={C.ink} />
    </g>,
  );

/** Someone wondering what another person thinks. */
export const MindRead: React.FC<P> = (p) =>
  g(
    p,
    <g>
      <MiniHead x={-18} y={14} c="#6C78D8" />
      <MiniHead x={22} y={14} c="#E0567A" skin={C.skin[2]} />
      <Cloud x={-4} y={-30} s={0.45} c={p.c ?? "#A97CF2"} />
      <text x={-2} y={-26} textAnchor="middle" fontSize={20} fontWeight={700} fill={C.ink} fontFamily="Rubik">
        ?
      </text>
    </g>,
  );

export const Relation: React.FC<P> = (p) =>
  g(
    p,
    <g>
      <path d="M -18 -4 Q 0 -22 18 -4" stroke={p.c ?? "#4FD88B"} strokeWidth={4} fill="none" />
      <MiniHead x={-22} y={6} c="#6C78D8" />
      <MiniHead x={22} y={6} c="#2FAF7A" skin={C.skin[3]} />
    </g>,
  );

export const Talk: React.FC<P> = (p) =>
  g(
    p,
    <g>
      <rect x={-34} y={-28} width={40} height={28} rx={10} fill={p.c ?? "#4FD88B"} />
      <path d="M -26 0 L -30 10 L -16 0 Z" fill={p.c ?? "#4FD88B"} />
      <rect x={-4} y={-6} width={40} height={28} rx={10} fill="#F6F2EA" />
      <path d="M 26 22 L 30 32 L 16 22 Z" fill="#F6F2EA" />
      {[-24, -14, -4].map((x) => (
        <circle key={x} cx={x + 0} cy={-14} r={3} fill={C.ink} />
      ))}
    </g>,
  );

export const Argue: React.FC<P> = (p) =>
  g(
    p,
    <g>
      <path d="M -36 -30 L 0 -30 L -6 -12 L 8 -12 L -14 18 L -10 -2 L -36 -2 Z" fill={p.c ?? "#4FD88B"} />
      <path d="M 36 -20 L 4 -20 L 10 -4 L -2 -4 L 18 24 L 14 6 L 36 6 Z" fill="#FF6FA6" />
    </g>,
  );

export const SadFace: React.FC<P> = (p) =>
  g(
    p,
    <g>
      <circle r={30} fill={p.c ?? "#FF6FA6"} />
      <circle cx={-10} cy={-6} r={4} fill={C.ink} />
      <circle cx={10} cy={-6} r={4} fill={C.ink} />
      <path d="M -12 16 Q 0 6 12 16" stroke={C.ink} strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d="M 12 0 Q 15 8 12 12 Q 9 8 12 0 Z" fill="#9ED8F5" />
    </g>,
  );

export const Senses: React.FC<P> = (p) =>
  g(
    p,
    <g>
      {[0, 1, 2, 3, 4].map((i) => {
        const a = ((i * 72 - 90) * Math.PI) / 180;
        return <circle key={i} cx={Math.cos(a) * 22} cy={Math.sin(a) * 22} r={9} fill={p.c ?? "#5CC8F2"} />;
      })}
      <circle r={7} fill="#F6F2EA" />
    </g>,
  );

/**
 * A tiny horizontal-bar "mixer" profile: one bar per channel, in the fixed
 * channel order and colours. Illustrative weights only.
 */
export const MiniMix: React.FC<P & { levels: number[]; colors: string[]; w?: number; h?: number }> = (p) =>
  g(
    p,
    <g>
      <rect x={-(p.w ?? 120) / 2 - 8} y={-(p.h ?? 70) / 2 - 8} width={(p.w ?? 120) + 16} height={(p.h ?? 70) + 16} rx={12} fill="#1B2148" stroke="#323B74" strokeWidth={2} />
      {p.levels.map((lv, i) => {
        const n = p.levels.length;
        const bw = (p.w ?? 120) / n;
        // right to left, like the big mixer
        const x = (p.w ?? 120) / 2 - (i + 1) * bw + 3;
        const hh = (p.h ?? 70) * lv;
        return <rect key={i} x={x} y={(p.h ?? 70) / 2 - hh} width={bw - 6} height={Math.max(2, hh)} rx={3} fill={p.colors[i]} />;
      })}
    </g>,
  );

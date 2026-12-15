import React from "react";
import { C } from "../theme";

/**
 * Flat icons and props. Each is drawn centred on (0,0) at roughly 100 units
 * wide; place with <g transform>. Colours come in as props so the same
 * piano can be neutral in one scene and lit in the sensory colour in another.
 */

type IP = { c?: string; c2?: string; s?: number; x?: number; y?: number; o?: number; r?: number };

const wrap = (p: IP, el: React.ReactNode) =>
  (p.o ?? 1) <= 0.001 ? null : (
    <g transform={`translate(${p.x ?? 0} ${p.y ?? 0}) rotate(${p.r ?? 0}) scale(${p.s ?? 1})`} opacity={p.o ?? 1}>
      {el}
    </g>
  );

export const Piano: React.FC<IP & { press?: number }> = (p) =>
  wrap(
    p,
    <g>
      <path d="M -110 -40 C -110 -90 -40 -110 10 -80 C 50 -60 80 -70 110 -60 L 110 0 L -110 0 Z" fill={p.c ?? "#2A2244"} />
      <path d="M -96 -44 C -92 -76 -44 -92 4 -70" stroke="#ffffff" strokeOpacity={0.18} strokeWidth={6} fill="none" strokeLinecap="round" />
      <rect x={-116} y={-6} width={232} height={44} rx={6} fill={p.c2 ?? "#F4EFE6"} />
      {Array.from({ length: 13 }).map((_, i) => (
        <line key={i} x1={-116 + (i + 1) * 17.8} y1={-6} x2={-116 + (i + 1) * 17.8} y2={38} stroke="#B9B2A6" strokeWidth={2} />
      ))}
      {[0, 1, 3, 4, 5, 7, 8, 10, 11].map((i) => (
        <rect key={i} x={-116 + (i + 1) * 17.8 - 5} y={-6} width={10} height={i === 4 && (p.press ?? 0) > 0 ? 28 : 24} rx={2} fill="#1C1730" />
      ))}
      <rect x={-104} y={38} width={10} height={60} fill={p.c ?? "#2A2244"} />
      <rect x={94} y={38} width={10} height={60} fill={p.c ?? "#2A2244"} />
    </g>,
  );

export const Eye: React.FC<IP> = (p) =>
  wrap(
    p,
    <g>
      <path d="M -50 0 Q 0 -40 50 0 Q 0 40 -50 0 Z" fill="#fff" stroke={p.c ?? C.text} strokeWidth={5} />
      <circle r={16} fill={p.c ?? C.text} />
      <circle r={7} fill={C.ink} />
    </g>,
  );

export const Ear: React.FC<IP> = (p) =>
  wrap(
    p,
    <g fill="none" stroke={p.c ?? C.text} strokeWidth={7} strokeLinecap="round">
      <path d="M -12 30 C -30 30 -32 10 -24 0 C -34 -10 -30 -40 0 -42 C 30 -42 34 -10 18 6 C 8 16 10 30 -2 36" />
      <path d="M -8 -10 C -6 -22 14 -22 12 -8" />
      <path d="M 40 -20 Q 52 0 40 20" opacity={0.7} />
      <path d="M 52 -30 Q 70 0 52 30" opacity={0.45} />
    </g>,
  );

export const Hand: React.FC<IP> = (p) =>
  wrap(
    p,
    <g fill={p.c ?? C.text}>
      <rect x={-26} y={-6} width={52} height={44} rx={16} />
      {[-22, -8, 6, 20].map((x, i) => (
        <rect key={i} x={x - 6} y={-44 + Math.abs(i - 1.5) * 5} width={12} height={46} rx={6} />
      ))}
      <rect x={-46} y={0} width={30} height={12} rx={6} transform="rotate(-35 -30 6)" />
    </g>,
  );

export const Touch: React.FC<IP> = (p) =>
  wrap(
    p,
    <g>
      <rect x={-8} y={-46} width={16} height={56} rx={8} fill={p.c ?? C.text} />
      <rect x={-22} y={0} width={44} height={40} rx={14} fill={p.c ?? C.text} />
      <circle cx={0} cy={-52} r={16} fill="none" stroke={p.c ?? C.text} strokeWidth={4} opacity={0.6} />
      <circle cx={0} cy={-52} r={28} fill="none" stroke={p.c ?? C.text} strokeWidth={3} opacity={0.3} />
    </g>,
  );

export const Weight: React.FC<IP> = (p) =>
  wrap(
    p,
    <g>
      <circle cx={0} cy={-34} r={10} fill="none" stroke={p.c ?? C.text} strokeWidth={6} />
      <path d="M -34 -24 L 34 -24 L 46 34 L -46 34 Z" fill={p.c ?? C.text} />
      <text x={0} y={18} textAnchor="middle" fontSize={26} fontWeight={700} fill={C.ink} fontFamily="Rubik">kg</text>
    </g>,
  );

export const Notes: React.FC<IP> = (p) =>
  wrap(
    p,
    <g fill={p.c ?? C.text}>
      <ellipse cx={-22} cy={20} rx={13} ry={10} />
      <ellipse cx={22} cy={10} rx={13} ry={10} />
      <rect x={-12} y={-40} width={6} height={60} />
      <rect x={32} y={-50} width={6} height={60} />
      <path d="M -12 -40 L 38 -50 L 38 -36 L -12 -26 Z" />
    </g>,
  );

export const QMark: React.FC<IP> = (p) =>
  wrap(
    p,
    <g>
      <circle r={30} fill={p.c2 ?? C.surface2} />
      <text x={0} y={13} textAnchor="middle" fontSize={40} fontWeight={700} fill={p.c ?? C.text} fontFamily="Rubik">?</text>
    </g>,
  );

export const Check: React.FC<IP> = (p) =>
  wrap(
    p,
    <g>
      <circle r={26} fill={p.c ?? "#4FD88B"} />
      <path d="M -12 0 L -3 10 L 14 -10" stroke={C.ink} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>,
  );

export const Cross: React.FC<IP> = (p) =>
  wrap(
    p,
    <g>
      <circle r={26} fill={p.c ?? C.warn} />
      <path d="M -10 -10 L 10 10 M 10 -10 L -10 10" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
    </g>,
  );

export const Dog: React.FC<IP & { tail?: number }> = (p) =>
  wrap(
    p,
    <g>
      <path d={`M 44 -18 Q ${70 + (p.tail ?? 0) * 6} ${-40 - (p.tail ?? 0) * 8} ${62} ${-52}`} stroke={p.c ?? "#C98B52"} strokeWidth={9} fill="none" strokeLinecap="round" />
      <rect x={-50} y={-38} width={100} height={42} rx={21} fill={p.c ?? "#C98B52"} />
      {[-38, -16, 16, 36].map((x, i) => (
        <rect key={i} x={x - 6} y={-2} width={12} height={34} rx={6} fill={p.c2 ?? "#A86F3D"} />
      ))}
      <circle cx={-56} cy={-50} r={24} fill={p.c ?? "#C98B52"} />
      <ellipse cx={-80} cy={-44} rx={14} ry={10} fill={p.c ?? "#C98B52"} />
      <circle cx={-90} cy={-46} r={5} fill={C.ink} />
      <ellipse cx={-48} cy={-62} rx={10} ry={18} fill={p.c2 ?? "#A86F3D"} transform="rotate(25 -48 -62)" />
      <circle cx={-62} cy={-56} r={4} fill={C.ink} />
    </g>,
  );

export const Apple: React.FC<IP> = (p) =>
  wrap(
    p,
    <g>
      <path d="M 0 -26 C -20 -44 -56 -34 -52 4 C -48 40 -18 56 0 44 C 18 56 48 40 52 4 C 56 -34 20 -44 0 -26 Z" fill={p.c ?? "#E5484D"} />
      <path d="M 0 -26 Q 4 -46 14 -54" stroke="#5B3A1E" strokeWidth={6} fill="none" strokeLinecap="round" />
      <path d="M 6 -40 Q 30 -60 40 -42 Q 22 -30 6 -40 Z" fill="#4FD88B" />
      <ellipse cx={-26} cy={-8} rx={8} ry={14} fill="#fff" opacity={0.3} />
    </g>,
  );

export const Monitor: React.FC<IP & { w?: number; h?: number; children?: React.ReactNode }> = (p) =>
  wrap(
    p,
    <g>
      <rect x={-(p.w ?? 200) / 2 - 10} y={-(p.h ?? 130) / 2 - 10} width={(p.w ?? 200) + 20} height={(p.h ?? 130) + 20} rx={14} fill={p.c ?? "#2B3366"} />
      <rect x={-(p.w ?? 200) / 2} y={-(p.h ?? 130) / 2} width={p.w ?? 200} height={p.h ?? 130} rx={6} fill={p.c2 ?? "#0E1230"} />
      <rect x={-14} y={(p.h ?? 130) / 2 + 10} width={28} height={26} fill={p.c ?? "#2B3366"} />
      <rect x={-50} y={(p.h ?? 130) / 2 + 34} width={100} height={10} rx={5} fill={p.c ?? "#2B3366"} />
      {p.children}
    </g>,
  );

export const Doc: React.FC<IP> = (p) =>
  wrap(
    p,
    <g>
      <path d="M -34 -46 L 18 -46 L 34 -30 L 34 46 L -34 46 Z" fill={p.c ?? "#F6F2EA"} />
      <path d="M 18 -46 L 18 -30 L 34 -30" fill="#D9D3C7" />
      {[-24, -10, 4, 18, 32].map((y, i) => (
        <rect key={i} x={-22} y={y} width={i === 4 ? 26 : 44} height={6} rx={3} fill="#9AA0BF" />
      ))}
    </g>,
  );

export const Photo: React.FC<IP> = (p) =>
  wrap(
    p,
    <g>
      <rect x={-46} y={-36} width={92} height={72} rx={8} fill={p.c ?? "#F6F2EA"} />
      <rect x={-38} y={-28} width={76} height={56} rx={4} fill="#9ED8F5" />
      <path d="M -38 28 L -10 -2 L 8 14 L 20 2 L 38 22 L 38 28 Z" fill="#4FA36E" />
      <circle cx={22} cy={-14} r={8} fill="#FFD23F" />
    </g>,
  );

export const Wave: React.FC<IP & { t?: number }> = (p) =>
  wrap(
    p,
    <g>
      <rect x={-46} y={-36} width={92} height={72} rx={8} fill={p.c2 ?? "#F6F2EA"} />
      <path
        d={Array.from({ length: 30 })
          .map((_, i) => {
            const x = -38 + i * 2.6;
            const y = Math.sin(i * 0.9 + (p.t ?? 0) * 6) * (6 + (i % 7) * 2.6);
            return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
          })
          .join(" ")}
        stroke={p.c ?? "#5CC8F2"}
        strokeWidth={3.5}
        fill="none"
      />
    </g>,
  );

export const Heart: React.FC<IP> = (p) =>
  wrap(p, <path d="M 0 30 C -50 -4 -40 -44 -12 -38 C -4 -36 0 -28 0 -22 C 0 -28 4 -36 12 -38 C 40 -44 50 -4 0 30 Z" fill={p.c ?? "#FF6FA6"} />);

export const Clock: React.FC<IP & { t?: number }> = (p) =>
  wrap(
    p,
    <g>
      <circle r={40} fill={p.c2 ?? "#F6F2EA"} stroke={p.c ?? C.text} strokeWidth={5} />
      <line x1={0} y1={0} x2={0} y2={-26} stroke={C.ink} strokeWidth={5} strokeLinecap="round" transform={`rotate(${(p.t ?? 0) * 360})`} />
      <line x1={0} y1={0} x2={18} y2={0} stroke={C.ink} strokeWidth={5} strokeLinecap="round" transform={`rotate(${(p.t ?? 0) * 30})`} />
      <circle r={4} fill={C.ink} />
    </g>,
  );

export const Phone: React.FC<IP & { lit?: number }> = (p) =>
  wrap(
    p,
    <g>
      <rect x={-24} y={-44} width={48} height={88} rx={9} fill={p.c ?? "#2B3366"} />
      <rect x={-19} y={-36} width={38} height={68} rx={4} fill={(p.lit ?? 0) > 0.5 ? "#9ED8F5" : "#0E1230"} />
      <circle cx={0} cy={38} r={3} fill="#6D76A3" />
    </g>,
  );

export const Handshake: React.FC<IP> = (p) =>
  wrap(
    p,
    <g>
      <path d="M -70 -6 L -30 -20 L 0 -4 L 30 -20 L 70 -6 L 70 16 L 40 16 L 10 34 C 0 40 -10 36 -16 30 L -40 16 L -70 16 Z" fill={p.c ?? "#F2C7A5"} />
      <path d="M -30 -20 L 0 -4 L -14 8" stroke="#00000033" strokeWidth={4} fill="none" />
    </g>,
  );

export const Scale: React.FC<IP & { tilt?: number }> = (p) =>
  wrap(
    p,
    <g>
      <rect x={-4} y={-40} width={8} height={70} fill={p.c ?? C.text} />
      <rect x={-30} y={28} width={60} height={10} rx={5} fill={p.c ?? C.text} />
      <g transform={`rotate(${p.tilt ?? 0} 0 -40)`}>
        <rect x={-60} y={-44} width={120} height={7} rx={3} fill={p.c ?? C.text} />
        <path d="M -60 -40 L -76 -6 L -44 -6 Z" fill="none" stroke={p.c ?? C.text} strokeWidth={3} />
        <path d="M 60 -40 L 44 -6 L 76 -6 Z" fill="none" stroke={p.c ?? C.text} strokeWidth={3} />
        <rect x={-80} y={-8} width={40} height={6} rx={3} fill={p.c ?? C.text} />
        <rect x={40} y={-8} width={40} height={6} rx={3} fill={p.c ?? C.text} />
      </g>
    </g>,
  );

export const Scanner: React.FC<IP & { bed?: number }> = (p) =>
  wrap(
    p,
    <g>
      <rect x={-150} y={40} width={300} height={22} rx={8} fill="#2B3366" />
      <circle cx={0} cy={-10} r={110} fill="#E9E6F5" />
      <circle cx={0} cy={-10} r={58} fill="#1A2045" />
      <circle cx={0} cy={-10} r={74} fill="none" stroke="#C9C4E0" strokeWidth={6} />
      <rect x={-210 + (p.bed ?? 1) * 120} y={14} width={200} height={20} rx={8} fill="#7E88C2" />
    </g>,
  );

export const Book: React.FC<IP> = (p) =>
  wrap(
    p,
    <g>
      <path d="M 0 -36 Q -30 -48 -60 -40 L -60 40 Q -30 32 0 44 Z" fill={p.c ?? "#F6F2EA"} />
      <path d="M 0 -36 Q 30 -48 60 -40 L 60 40 Q 30 32 0 44 Z" fill={p.c2 ?? "#E5DFD2"} />
      {[-22, -8, 6, 20].map((y, i) => (
        <g key={i}>
          <line x1={-50} y1={y - 4} x2={-10} y2={y} stroke="#9AA0BF" strokeWidth={3} />
          <line x1={10} y1={y} x2={50} y2={y - 4} stroke="#9AA0BF" strokeWidth={3} />
        </g>
      ))}
    </g>,
  );

export const Chocolate: React.FC<IP> = (p) =>
  wrap(
    p,
    <g>
      <rect x={-34} y={-20} width={68} height={40} rx={4} fill="#6B3E26" />
      {[-17, 0, 17].map((x) => (
        <line key={x} x1={x} y1={-20} x2={x} y2={20} stroke="#4E2A18" strokeWidth={3} />
      ))}
      <line x1={-34} y1={0} x2={34} y2={0} stroke="#4E2A18" strokeWidth={3} />
      <rect x={-34} y={-20} width={30} height={40} fill={p.c ?? "#E5484D"} />
    </g>,
  );

export const Coil: React.FC<IP & { pulse?: number }> = (p) =>
  wrap(
    p,
    <g>
      <rect x={-6} y={-90} width={12} height={60} fill="#6D76A3" />
      <circle cx={-34} cy={-10} r={30} fill="none" stroke={p.c ?? "#E9E6F5"} strokeWidth={14} />
      <circle cx={34} cy={-10} r={30} fill="none" stroke={p.c ?? "#E9E6F5"} strokeWidth={14} />
      {(p.pulse ?? 0) > 0 && (
        <g opacity={p.pulse}>
          <circle cx={0} cy={30} r={20 + (p.pulse ?? 0) * 26} fill="none" stroke="#FFD23F" strokeWidth={4} />
          <circle cx={0} cy={30} r={8 + (p.pulse ?? 0) * 14} fill="#FFD23F" opacity={0.6} />
        </g>
      )}
    </g>,
  );

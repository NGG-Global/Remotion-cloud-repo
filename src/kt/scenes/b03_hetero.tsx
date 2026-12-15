import React from "react";
import { Backdrop } from "../art/Backdrop";
import { MiniMix } from "../art/b_icons";
import { MIX_CHANNELS } from "../art/Mixer";
import { Stage, useClock } from "../engine/scene";
import { bob, clamp, lerp, pop, ramp, win } from "../engine/time";
import { C, MOD } from "../theme";
import { Note, T, Term } from "../ui/Text";

/**
 * 9:29–9:44. Abstract concepts are not one homogeneous category: each has
 * its own mix. Sharing "no physical referent" is no reason to assume the
 * same representation. Profiles are illustrative.
 */

const COLS = MIX_CHANNELS.map((k) => MOD[k]);

// sensory, motor, emotion, mental, social, language
const WORDS: { he: string; lv: number[] }[] = [
  { he: "כושר גופני", lv: [0.5, 0.92, 0.3, 0.15, 0.2, 0.3] },
  { he: "ציפייה", lv: [0.15, 0.12, 0.5, 0.9, 0.25, 0.35] },
  { he: "חברות", lv: [0.2, 0.55, 0.75, 0.65, 0.9, 0.6] },
  { he: "תיאוריה", lv: [0.1, 0.08, 0.1, 0.3, 0.12, 0.92] },
  { he: "פשרה", lv: [0.15, 0.25, 0.55, 0.6, 0.88, 0.4] },
  { he: "מחשבה", lv: [0.2, 0.1, 0.25, 0.85, 0.15, 0.55] },
];

const slot = (i: number) => ({ x: 1040 - (i % 3) * 400, y: 280 + Math.floor(i / 3) * 210 });
const packed = (i: number) => ({ x: 640 + ((i % 3) - 1) * -170, y: 330 + Math.floor(i / 3) * 70 });

export const B03Hetero: React.FC = () => {
  const { now } = useClock();
  const boxIn = ramp(now, 569.3, 570.2);
  const split = ramp(now, 572.4, 573.8);
  const mixIn = ramp(now, 573.4, 574.8);
  const shared = ramp(now, 577.6, 578.4);
  const notEq = ramp(now, 579.6, 580.4);

  return (
    <Stage
      svg={
        <>
          <Backdrop now={now} />
          {/* the single box everything was assumed to live in */}
          <rect x={300} y={240} width={680} height={200} rx={30} fill={C.surface} stroke={C.dim} strokeWidth={3} strokeDasharray="10 8" opacity={boxIn * (1 - split)} />
          {WORDS.map((w, i) => {
            const s = slot(i);
            const k = mixIn;
            if (k <= 0.001) return null;
            return (
              <g key={i} transform={`translate(${s.x} ${s.y + 52 + bob(now, i, 3)})`} opacity={k}>
                <MiniMix levels={w.lv.map((v) => v * k)} colors={COLS} w={168} h={70} />
              </g>
            );
          })}
          {/* the shared property: no physical referent */}
          {shared > 0 &&
            WORDS.map((w, i) => {
              const s = slot(i);
              return <circle key={i} cx={s.x + 110} cy={s.y - 6} r={13} fill={C.dim} opacity={shared} />;
            })}
          {notEq > 0 &&
            [440, 840].map((x) => (
              <g key={x} opacity={notEq} transform={`translate(${x} 405) scale(${0.6 + 0.4 * notEq})`}>
                <circle r={34} fill={C.bgLift} stroke={C.warn} strokeWidth={4} />
                <text x={0} y={14} textAnchor="middle" fontSize={42} fontWeight={700} fill={C.warn} fontFamily="Rubik">
                  ≠
                </text>
              </g>
            ))}
        </>
      }
    >
      <Term x={640} y={70} he="מושגים מופשטים אינם קטגוריה אחידה" en="Abstract concepts are heterogeneous" size={38} opacity={ramp(now, 572.4, 573.2)} />
      <T x={640} y={200} size={26} weight={600} color={C.muted} opacity={boxIn * (1 - split)}>
        מושגים מופשטים
      </T>
      {WORDS.map((w, i) => {
        const a = packed(i);
        const b = slot(i);
        const k = pop(now, 569.4 + i * 0.18, 0.5);
        return (
          <T
            key={i}
            x={lerp(a.x, b.x, split)}
            y={lerp(a.y, b.y - 6, split) + bob(now, i, 3)}
            size={lerp(28, 30, split)}
            weight={700}
            color={C.text}
            scale={Math.max(0.001, k)}
            opacity={clamp(k)}
          >
            {w.he}
          </T>
        );
      })}
      <T x={640} y={660} size={22} color={C.text} opacity={win(now, 577.6, 583.6, 0.4, 0.3)}>
        לכולם אין אובייקט פיזי – ובכל זאת אין סיבה להניח שהם מיוצגים באותו אופן
      </T>
      <Note kind="illustration" opacity={mixIn} y={30} />
    </Stage>
  );
};

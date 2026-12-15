import React from "react";
import { Backdrop } from "../art/Backdrop";
import { Stage, useClock } from "../engine/scene";
import { EASE, clamp, lerp, pop, ramp } from "../engine/time";
import { C, MOD } from "../theme";
import { T, Term } from "../ui/Text";

/**
 * 5:56–6:30. Required illustration 2: the three approaches side by side.
 * Amodal (one grey code), grounded (modal systems only), hybrid (both,
 * with the amodal level integrating and generalising).
 */
const RING = [MOD.sensory, MOD.motor, MOD.emotion, MOD.social, MOD.language];

const Panel: React.FC<{ x: number; kind: 0 | 1 | 2; p: number; now: number; ring?: number[]; hub?: number; hi?: number }> = ({
  x,
  kind,
  p,
  now,
  ring = [1, 1, 1, 1, 1],
  hub = 1,
  hi = 0,
}) => {
  if (p <= 0.001) return null;
  const cy = 360;
  return (
    <g opacity={clamp(p)} transform={`translate(${x} ${cy + (1 - clamp(p)) * 30})`}>
      <rect x={-175} y={-170} width={350} height={340} rx={30} fill={C.bgLift} stroke={hi > 0 ? "#FFFFFF" : C.line} strokeWidth={hi > 0 ? 3 + hi * 2 : 2} />
      {(kind === 0 || kind === 2) && hub > 0.001 && (
        <g opacity={clamp(hub)} transform={`scale(${0.6 + 0.4 * clamp(hub)})`}>
          <rect x={-46} y={-36} width={92} height={72} rx={14} fill={C.bg} stroke={MOD.amodal} strokeWidth={3} />
          {[[-20, -10], [0, -18], [20, -6], [-10, 14], [14, 16]].map(([a, b], i) => (
            <circle key={i} cx={a} cy={b} r={8} fill={MOD.amodal} />
          ))}
        </g>
      )}
      {(kind === 1 || kind === 2) &&
        RING.map((c, i) => {
          const v = clamp(ring[i]);
          if (v <= 0.001) return null;
          const ang = -Math.PI / 2 + (i * 2 * Math.PI) / RING.length;
          const r = 112;
          const nx = Math.cos(ang) * r;
          const ny = Math.sin(ang) * r;
          return (
            <g key={i} opacity={v}>
              {kind === 2 && hub > 0.001 && (
                <line x1={0} y1={0} x2={nx * clamp(hub)} y2={ny * clamp(hub)} stroke={c} strokeWidth={3} strokeDasharray="6 7" strokeDashoffset={-now * 30} opacity={0.7} />
              )}
              <circle cx={nx} cy={ny} r={26 * (0.6 + 0.4 * v)} fill={c} />
              <circle cx={nx} cy={ny} r={34} fill={c} opacity={0.18} />
            </g>
          );
        })}
    </g>
  );
};

export const A07Hybrid: React.FC = () => {
  const { now } = useClock();
  const pA = ramp(now, 356.0, 357.0, EASE.out);
  const pG = ramp(now, 356.6, 357.6, EASE.out);
  const pH = pop(now, 361.6, 0.7);
  const both = ramp(now, 371.9, 373.0);
  const ghost = ramp(now, 361.8, 363.0) * 0.3 + both * 0.15;
  const ringIn = [376.0, 377.1, 377.8, 378.7, 379.3].map((t) => ramp(now, t, t + 0.5));
  const hubIn = ramp(now, 380.0, 381.2);
  const integ = ramp(now, 383.7, 384.7);
  const focus = ramp(now, 386.4, 387.6);
  const xs = [1050, 640, 230];
  const dimOld = lerp(1, 0.4, focus);
  return (
    <Stage
      svg={
        <>
          <Backdrop now={now} />
          <g opacity={dimOld}>
            <Panel x={xs[0]} kind={0} p={pA} now={now} />
            <Panel x={xs[1]} kind={1} p={pG} now={now} />
          </g>
          <Panel x={xs[2]} kind={2} p={pH} now={now} ring={ringIn.map((r) => Math.max(r, ghost))} hub={Math.max(hubIn, ghost)} hi={focus} />
        </>
      }
    >
      <T x={640} y={70} size={34} weight={700}>
        שלוש גישות לייצוג מושגים
      </T>
      <Term x={xs[0]} y={590} he="אמודלית" en="Amodal" size={32} color={MOD.amodal} opacity={pA * dimOld} />
      <Term x={xs[1]} y={590} he="מעוגנת" en="Grounded" size={32} color={C.text} opacity={pG * dimOld} />
      <Term x={xs[2]} y={590} he="היברידית" en="Hybrid grounded cognition" size={32} color={C.text} opacity={clamp(pH)} />
      <T x={xs[0]} y={660} size={18} color={C.muted} maxW={330} opacity={pA * dimOld}>
        קוד מופשט אחד, נפרד מהחושים
      </T>
      <T x={xs[1]} y={660} size={18} color={C.muted} maxW={330} opacity={pG * dimOld}>
        הפעלה מחודשת של מערכות ההתנסות
      </T>
      <T x={xs[2]} y={660} size={18} color={C.muted} maxW={330} opacity={both}>
        גם וגם: ייצוגים חווייתיים וייצוגים אמודליים
      </T>
      <T x={xs[2]} y={150} size={19} color={MOD.amodal} opacity={integ * (1 - focus * 0.2)}>
        מאחדים ומכלילים
      </T>
      <T x={640} y={130} size={22} color={C.muted} opacity={focus}>
        נקודת המוצא של המאמר
      </T>
    </Stage>
  );
};

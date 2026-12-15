import React from "react";
import { Backdrop } from "../art/Backdrop";
import { Brain } from "../art/Brain";
import { RegionLeader, RegionTag } from "../art/d_labels";
import { QMark } from "../art/icons";
import { Stage, useClock } from "../engine/scene";
import { EASE, bob, clamp, keys, pop, ramp } from "../engine/time";
import { C, MOD } from "../theme";
import { Note, Pill, T } from "../ui/Text";

/**
 * 27:58–28:59. Mental-state vs social concepts: they overlap, in content and
 * in brain systems, but not completely. BELIEF is mainly a mental state;
 * COMPROMISE is mainly an interaction (it can include beliefs, intentions
 * and emotions, but also coordination of wishes and social behaviour).
 * TPJ and precuneus were not consistently found for social concepts – an
 * open question.
 */

const R = 190;
const CY = 360;

const LB = { x: 360, y: 390, s: 0.5 };
const MB = { x: 910, y: 390, s: 0.5 };

export const D07MentalVsSocial: React.FC = () => {
  const { now } = useClock();
  const pulse = 0.82 + 0.18 * Math.sin(now * 3.2);

  // ---- Venn
  const vennOut = ramp(now, 1718.3, 1719.1);
  const vIn = ramp(now, 1678.1, 1679.0, EASE.out) * (1 - vennOut);
  const q = pop(now, 1681.0, 0.6);
  const approach = keys(now, [
    [1683.9, 0],
    [1687.5, 0.75],
    [1691.0, 0.75],
    [1693.0, 1],
  ]);
  const pX = 360 + (540 - 360) * approach;
  const sX = 920 - (920 - 740) * approach;
  const overlap = ramp(now, 1691.99, 1692.8);
  const notFull = ramp(now, 1698.35, 1699.2);
  const belief = pop(now, 1701.09, 0.6);
  const compromise = pop(now, 1704.47, 0.6);
  const chips = [
    { he: "אמונות", at: 1711.39, color: MOD.mental, y: 300 },
    { he: "כוונות", at: 1712.23, color: MOD.mental, y: 352 },
    { he: "רגשות", at: 1712.85, color: MOD.emotion, y: 404 },
  ];
  const coord = ramp(now, 1714.87, 1715.5);
  const behav = ramp(now, 1716.43, 1717.0);

  // ---- Brains
  const br = ramp(now, 1718.9, 1719.8, EASE.out);
  const net = ramp(now, 1722.81, 1723.7);
  const found = ramp(now, 1724.0, 1724.8);
  const tpjQ = pop(now, 1726.13, 0.6);
  const precQ = pop(now, 1727.25, 0.6);
  const notCons = ramp(now, 1727.93, 1728.6);
  const types = pop(now, 1731.5, 0.6);
  const open = pop(now, 1734.83, 0.7);

  const ring = (r: Parameters<typeof RegionTag>[0]["r"], k = 1) => ({ r, color: MOD.mental, a: net * k, ring: true, scale: 1.15 });

  const svg = (
    <>
      <Backdrop now={now} tint="#2C3A6A" />

      {/* Venn */}
      <g opacity={vIn}>
        <defs>
          <clipPath id="d07lens">
            <circle cx={pX} cy={CY} r={R} />
          </clipPath>
        </defs>
        <circle cx={pX} cy={CY} r={R} fill={MOD.mental} opacity={0.2} />
        <circle cx={sX} cy={CY} r={R} fill={MOD.social} opacity={0.2} />
        <g clipPath="url(#d07lens)">
          <circle cx={sX} cy={CY} r={R} fill="#FFFFFF" opacity={0.16 * overlap} />
        </g>
        <circle cx={pX} cy={CY} r={R} fill="none" stroke={MOD.mental} strokeWidth={4} />
        <circle cx={sX} cy={CY} r={R} fill="none" stroke={MOD.social} strokeWidth={4} />
        <QMark x={640} y={CY + bob(now, 2, 4)} s={0.8 * Math.max(0.001, q)} c={C.text} o={clamp(q) * (1 - approach)} />
        {/* links from shared ingredients to COMPROMISE */}
        {chips.map((c, i) => {
          const k = ramp(now, c.at + 0.2, c.at + 0.7);
          if (k <= 0.001) return null;
          return <line key={i} x1={700} y1={c.y} x2={700 + (775 - 700) * k} y2={c.y + (CY - 20 - c.y) * k} stroke={c.color} strokeWidth={2} opacity={0.6} />;
        })}
      </g>

      {/* Brains: which mentalizing nodes show up for social concepts */}
      <g opacity={br}>
        <Brain
          {...LB}
          acts={[
            ring("tpj"),
            ring("sfg"),
            ring("insula"),
            { r: "sfg", color: MOD.social, a: found * 0.8 },
            { r: "insula", color: MOD.social, a: found * pulse },
          ]}
        />
        <Brain
          {...MB}
          view="medial"
          acts={[
            ring("precuneus"),
            ring("mpfc"),
            ring("acc"),
            ring("pcc"),
            { r: "acc", color: MOD.social, a: found * 0.8 },
            { r: "pcc", color: MOD.social, a: found * 0.8 },
          ]}
        />
        <RegionLeader r="tpj" bx={LB.x} by={LB.y} bs={LB.s} p={tpjQ} dx={70} dy={140} color={MOD.mental} />
        <RegionLeader r="precuneus" bx={MB.x} by={MB.y} bs={MB.s} p={precQ} dx={40} dy={-150} color={MOD.mental} />
        <QMark x={LB.x + (680 - 500) * LB.s} y={LB.y + (318 - 330) * LB.s} s={0.34 * Math.max(0.001, tpjQ)} c={C.text} o={clamp(tpjQ)} />
        <QMark x={MB.x + (704 - 500) * MB.s} y={MB.y + (172 - 330) * MB.s} s={0.34 * Math.max(0.001, precQ)} c={C.text} o={clamp(precQ)} />
        {/* legend symbols */}
        <g opacity={net}>
          <ellipse cx={1010} cy={640} rx={16} ry={11} fill="none" stroke={MOD.mental} strokeWidth={3} strokeDasharray="6 4" />
          <ellipse cx={690} cy={640} rx={16} ry={11} fill={MOD.social} opacity={found} />
        </g>
      </g>
    </>
  );

  return (
    <Stage svg={svg}>
      {/* Venn */}
      <T x={640} y={66} size={30} weight={700} opacity={vIn}>
        מנטלי וחברתי – אותו דבר?
      </T>
      <T x={pX - 40} y={CY - R - 26} size={26} weight={700} color={MOD.mental} opacity={vIn}>
        מושגים מנטליים
      </T>
      <T x={sX + 40} y={CY - R - 26} size={26} weight={700} color={MOD.social} opacity={vIn}>
        מושגים חברתיים
      </T>
      <T x={640} y={CY + R + 34} size={22} weight={600} color={C.text} opacity={overlap * vIn * (1 - notFull)}>
        חפיפה – בתוכן ובמערכות המוח
      </T>
      <T x={640} y={CY + R + 34} size={22} weight={600} color={C.text} opacity={notFull * vIn}>
        אבל החפיפה אינה בהכרח מלאה
      </T>
      <T x={445} y={CY} size={40} weight={700} color={MOD.mental} scale={Math.max(0.001, belief)} opacity={clamp(belief) * vIn}>
        אמונה
      </T>
      <T x={445} y={CY + 44} size={16} color={C.muted} opacity={ramp(now, 1702.93, 1703.5) * vIn}>
        בעיקר מצב מנטלי
      </T>
      <T x={835} y={CY - 20} size={40} weight={700} color={MOD.social} scale={Math.max(0.001, compromise)} opacity={clamp(compromise) * vIn}>
        פשרה
      </T>
      <T x={835} y={CY + 22} size={16} color={C.muted} opacity={ramp(now, 1707.21, 1707.8) * vIn}>
        בעיקר אינטראקציה
      </T>
      {chips.map((c) => {
        const k = pop(now, c.at, 0.5);
        return <Pill key={c.he} x={640} y={c.y} text={c.he} color={c.color} size={17} opacity={clamp(k) * vIn} scale={Math.max(0.001, k)} />;
      })}
      <Pill x={835} y={CY + 72} text="תיאום בין רצונות" color={MOD.social} size={17} opacity={coord * vIn} />
      <Pill x={815} y={CY + 116} text="התנהגות חברתית" color={MOD.social} size={17} opacity={behav * vIn} />
      <Note kind="illustration" text="איור מושגי – לא נתון כמותי" opacity={vIn} />

      {/* Brains */}
      <T x={640} y={70} size={28} weight={700} opacity={br}>
        מושגים חברתיים ורשת המנטליזציה
      </T>
      <RegionTag r="tpj" bx={LB.x} by={LB.y} bs={LB.s} p={tpjQ * br} dx={70} dy={140} color={MOD.mental} he="TPJ" en="Temporo-parietal junction" size={18} />
      <RegionTag r="precuneus" bx={MB.x} by={MB.y} bs={MB.s} p={precQ * br} dx={40} dy={-150} color={MOD.mental} he="פרקוניאוס" en="Precuneus" size={18} />
      <T x={640} y={190} size={22} weight={600} color={C.text} opacity={notCons * br * (1 - clamp(types))}>
        לא נמצאו באופן עקבי
      </T>
      <T x={990} y={640} size={17} color={C.muted} anchor="right" opacity={net * br}>
        רשת המנטליזציה
      </T>
      <T x={670} y={640} size={17} color={C.muted} anchor="right" opacity={found * br}>
        נמצא במחקרים מסוימים על מושגים חברתיים
      </T>
      <Pill x={640} y={190} text="אולי סוגים שונים של מושגים חברתיים ← רכיבים שונים של הרשת" color={MOD.social} size={19} opacity={clamp(types) * br * (1 - clamp(open))} />
      <Pill x={640} y={190} text="שאלה פתוחה למחקר עתידי" color={C.text} size={24} opacity={clamp(open) * br} scale={Math.max(0.001, open)} />
      <Note kind="schematic" text="מוח סכמטי – סיכום מהספרות" opacity={br} />
    </Stage>
  );
};

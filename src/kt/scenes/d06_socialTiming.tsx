import React from "react";
import { Backdrop } from "../art/Backdrop";
import { Brain } from "../art/Brain";
import { EegHead } from "../art/d_props";
import { RegionLeader, RegionTag } from "../art/d_labels";
import { ErpAxis, ErpLabels, msX, type ErpMark } from "../art/Erp";
import { Check, Cross } from "../art/icons";
import { Stage, useClock } from "../engine/scene";
import { EASE, clamp, keys, pop, ramp } from "../engine/time";
import { C, FONT, MOD } from "../theme";
import { StudyCard } from "../ui/StudyCard";
import { Note, Pill, T } from "../ui/Text";

/**
 * 26:45–27:58. Trumpp & Kiefer (2025), ERP with source estimates: abstract
 * social-cognition nouns vs matched abstract control nouns. Insula activity
 * from about 216 ms, anterior temporal lobe from about 292 ms. Why the order
 * matters, and why earlier does not prove direct transfer or causation.
 */

const AX = { x0: 70, x1: 790, y: 470, maxMs: 400 };
const BR = { x: 215, y: 190, s: 0.34 };
const LX = 420;

const SOC_WORDS = ["חברות", "פשרה", "שיתוף פעולה"];
const CTRL_WORDS = ["עיקרון", "שיטה", "מערכת"];

export const D06SocialTiming: React.FC = () => {
  const { now } = useClock();
  const X = (ms: number) => msX(ms, AX.x0, AX.x1, AX.maxMs);
  const pulse = 0.82 + 0.18 * Math.sin(now * 3.2);

  // card
  const cardIn = ramp(now, 1605.31, 1606.0, EASE.out);
  const rowsAt = [1605.8, 1606.9, 1608.33, 1611.67, 1628.49, 1632.79, 1660.25, 1669.53];
  const rows = [
    "האם מושגים חברתיים מופשטים מגייסים מערכות של קוגניציה חברתית – ומתי?",
    "מידע חברתי-חווייתי ישתתף כבר בשלבים מוקדמים",
    "עיבוד מילים בזמן רישום EEG (ERP)",
    "שמות עצם מופשטים חברתיים מול שמות עצם מופשטים מקבוצת ביקורת",
    "אומדן מקורות הפעילות החשמלית לאורך הזמן",
    "אינסולה בכ-216 מילישניות, ואחריה האונה הרקתית הקדמית בכ-292",
    "מידע חברתי משתתף מוקדם בגישה למשמעות",
    "הקדמה בזמן אינה מוכיחה העברת מידע ישירה או סיבתיות",
  ].map((text, q) => ({ q, text, p: ramp(now, rowsAt[q], rowsAt[q] + 0.6) }));
  let active = -1;
  rowsAt.forEach((t, i) => {
    if (now >= t) active = i;
  });

  // Beat 1: stimuli
  const b1 = ramp(now, 1608.4, 1609.2) * (1 - ramp(now, 1627.6, 1628.3));
  const head = ramp(now, 1606.47, 1607.3);
  const colSoc = ramp(now, 1611.67, 1612.4);
  const colCtrl = ramp(now, 1614.79, 1615.5);
  const both = ramp(now, 1617.4, 1618.1);
  const important = pop(now, 1620.51, 0.6);
  const notConc = pop(now, 1623.6, 0.6);

  // Beat 2: timeline
  const b2 = ramp(now, 1628.3, 1629.1, EASE.out);
  const insula = ramp(now, 1632.79, 1633.5);
  const atl = ramp(now, 1639.17, 1639.9);
  const m216 = ramp(now, 1634.03, 1634.7);
  const m292 = ramp(now, 1642.25, 1642.9);
  const cursor =
    now > 1629.4 && now < 1645.6
      ? keys(now, [
          [1629.5, 0],
          [1634.0, 216],
          [1641.0, 250],
          [1642.3, 292],
          [1645.0, 400],
        ])
      : -1;

  // Beat 3: why it matters
  const why = pop(now, 1645.89, 0.6);
  const expRow = ramp(now, 1648.01, 1648.8);
  const expSwap = ramp(now, 1652.47, 1653.3);
  const reverse = ramp(now, 1656.97, 1657.7);
  const obsRow = ramp(now, 1660.25, 1661.0);
  const early = pop(now, 1661.61, 0.6);

  // Beat 4: caveat
  const caveat = pop(now, 1669.53, 0.6);

  const marks: ErpMark[] = [
    { ms: 216, color: MOD.social, p: m216, label: "⁦≈216 ms⁩", row: 1 },
    { ms: 292, color: MOD.amodal, p: m292, label: "⁦≈292 ms⁩", row: 1 },
  ];

  // Order rows: expected (amodal-first) and observed.
  const ROW_E = 586;
  const ROW_O = 640;
  const ex1 = X(216);
  const ex2 = X(292);

  const svg = (
    <>
      <Backdrop now={now} tint="#1F4A45" glowX={420} />

      {/* Beat 1 */}
      <g opacity={b1}>
        <EegHead x={400} y={92} s={0.38} now={now} live={head} />
        <rect x={430} y={150} width={330} height={250} rx={20} fill={C.surface} stroke={MOD.social} strokeWidth={2} opacity={colSoc} />
        <rect x={80} y={150} width={330} height={250} rx={20} fill={C.surface} stroke={C.muted} strokeWidth={2} opacity={colCtrl} />
        <path d={`M 90 420 Q 90 440 110 440 L 730 440 Q 750 440 750 420`} stroke={C.text} strokeWidth={3} fill="none" opacity={both} transform="translate(0 0)" />
        <Cross x={160} y={562} s={0.7 * Math.max(0.001, notConc)} o={clamp(notConc)} />
      </g>

      {/* Beat 2–3 */}
      <g opacity={b2}>
        <Brain
          {...BR}
          acts={[
            { r: "insula", color: MOD.social, a: insula * pulse, scale: 1.15 },
            { r: "atl", color: MOD.amodal, a: atl * pulse, scale: 1.1 },
          ]}
        />
        <RegionLeader r="insula" bx={BR.x} by={BR.y} bs={BR.s} p={insula} dx={150} dy={-80} color={MOD.social} />
        <RegionLeader r="atl" bx={BR.x} by={BR.y} bs={BR.s} p={atl} dx={150} dy={60} color={MOD.amodal} />
        <ErpAxis
          {...AX}
          p={b2}
          cursor={cursor}
          marks={marks}
          wave={[
            { color: MOD.social, p: ramp(now, 1630.0, 1634.8), onset: 216, amp: 56, seed: 2 },
            { color: MOD.amodal, p: ramp(now, 1638.5, 1642.9), onset: 292, amp: 42, seed: 5 },
          ]}
        />
        {/* expected order (if a semantic hub came first) */}
        <g opacity={expRow}>
          <line x1={X(150)} y1={ROW_E} x2={X(380)} y2={ROW_E} stroke={C.line} strokeWidth={2} strokeDasharray="6 6" />
          <circle cx={ex1 + (ex2 - ex1) * expSwap} cy={ROW_E} r={13} fill="none" stroke={MOD.social} strokeWidth={3} strokeDasharray="5 4" />
          <circle cx={ex2 - (ex2 - ex1) * expSwap} cy={ROW_E} r={13} fill="none" stroke={MOD.amodal} strokeWidth={3} strokeDasharray="5 4" />
        </g>
        <g opacity={obsRow}>
          <line x1={X(150)} y1={ROW_O} x2={X(380)} y2={ROW_O} stroke={C.line} strokeWidth={2} />
          <circle cx={ex1} cy={ROW_O} r={13} fill={MOD.social} />
          <circle cx={ex2} cy={ROW_O} r={13} fill={MOD.amodal} />
          <Check x={X(390) + 10} y={ROW_O} s={0.55 * Math.max(0.001, early)} c={C.text} o={clamp(early)} />
        </g>
      </g>
    </>
  );

  return (
    <Stage svg={svg}>
      <StudyCard x={1262} y={20} w={400} size={15.5} opacity={cardIn} title="מושגים חברתיים ב-ERP" cite="Trumpp & Kiefer (2025)" rows={rows} active={active} accent={MOD.social} />

      {/* Beat 1 */}
      <T x={460} y={92} size={18} color={C.muted} anchor="left" opacity={b1 * head}>
        EEG
      </T>
      <Pill x={595} y={180} text="מופשט + חברתי" color={MOD.social} size={19} opacity={colSoc * b1} />
      <Pill x={245} y={180} text="מופשט – ביקורת" color={C.muted} size={19} opacity={colCtrl * b1} />
      {SOC_WORDS.map((w, i) => (
        <T key={w} x={595} y={245 + i * 50} size={28} weight={600} color={MOD.social} opacity={ramp(now, 1612.2 + i * 0.4, 1612.8 + i * 0.4) * b1}>
          {w}
        </T>
      ))}
      {CTRL_WORDS.map((w, i) => (
        <T key={w} x={245} y={245 + i * 50} size={28} weight={600} color={C.text} opacity={ramp(now, 1615.3 + i * 0.4, 1615.9 + i * 0.4) * b1}>
          {w}
        </T>
      ))}
      <T x={LX} y={478} size={22} weight={600} color={C.text} opacity={both * b1}>
        שתי הקבוצות מופשטות
      </T>
      <T x={LX} y={512} size={19} color={C.muted} opacity={clamp(important) * b1}>
        זה מצמצם הסבר חלופי:
      </T>
      <T x={200} y={562} size={21} color={C.text} anchor="left" opacity={clamp(notConc) * b1}>
        ההבדל לא נובע רק ממוחשי מול מופשט
      </T>
      <Note kind="example" text="מילים לדוגמה – לא רשימת הגירויים של המחקר" opacity={b1} x={820} />

      {/* Beat 2 */}
      <RegionTag r="insula" bx={BR.x} by={BR.y} bs={BR.s} p={insula * b2} dx={150} dy={-80} color={MOD.social} he="אינסולה" en="Insula" size={18} />
      <RegionTag r="atl" bx={BR.x} by={BR.y} bs={BR.s} p={atl * b2} dx={150} dy={60} color={MOD.amodal} he="האונה הרקתית הקדמית" en="ATL – מוקד סמנטי" size={18} />
      <ErpLabels {...AX} p={b2} marks={marks} />

      {/* Beat 3 */}
      <Pill x={620} y={130} text="למה זה חשוב?" color={C.text} size={22} opacity={clamp(why) * b2} scale={Math.max(0.001, why)} />
      <div dir="rtl" style={{ position: "absolute", left: X(150) - 14, top: ROW_E, transform: "translate(-100%,-50%)", width: 190, textAlign: "right", fontFamily: FONT, lineHeight: 1.12, opacity: expRow }}>
        <div style={{ fontSize: 17, color: C.muted }}>צפי אם המוקד הסמנטי קודם</div>
        <div style={{ fontSize: 17, fontWeight: 700, color: C.text, opacity: reverse }}>= סדר הפוך</div>
      </div>
      <T x={X(150) - 14} y={ROW_O} size={17} color={C.text} anchor="right" maxW={180} lineHeight={1.1} opacity={obsRow}>
        מה שנמצא
      </T>

      {/* Beat 4 */}
      <Pill x={LX} y={690} text="מוקדם יותר ≠ הוכחה להעברת מידע ישירה או לסיבתיות" color={C.warn} size={19} opacity={clamp(caveat)} scale={Math.max(0.001, caveat)} />
      <Note kind="paper" text="זמנים מתוך המאמר; גלים ומוח סכמטיים" opacity={b2} />
    </Stage>
  );
};

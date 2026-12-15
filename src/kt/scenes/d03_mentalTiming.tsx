import React from "react";
import { Backdrop } from "../art/Backdrop";
import { Brain } from "../art/Brain";
import { Arrow, EegHead } from "../art/d_props";
import { ErpAxis, ErpLabels, msX, type ErpMark } from "../art/Erp";
import { Stage, useClock } from "../engine/scene";
import { EASE, clamp, pop, ramp } from "../engine/time";
import { C, MOD } from "../theme";
import { Note, Pill, T, Term } from "../ui/Text";

/**
 * 23:24–23:55. Timing of mental-state effects: source estimates of ERPs show
 * differences from about 212 ms (lexical decision, Kiefer et al., 2022);
 * Muraki et al. (2020) found effects only after 400 ms in a syntactic
 * classification task. Task demands → conceptual flexibility.
 */

const AX = { x0: 150, x1: 1130, y: 500, maxMs: 600 };
const LATE = "#CDB6FF";

export const D03MentalTiming: React.FC = () => {
  const { now } = useClock();

  const head = ramp(now, 1404.4, 1405.2, EASE.out);
  const src = ramp(now, 1407.65, 1408.6);
  const axis = ramp(now, 1409.91, 1411.0);
  const m212 = ramp(now, 1413.41, 1414.1);
  const wave1 = ramp(now, 1411.2, 1414.4);
  const persist = ramp(now, 1415.0, 1416.2);
  const m400 = ramp(now, 1420.2, 1420.9);
  const wave2 = ramp(now, 1417.6, 1420.9);
  const task1 = pop(now, 1424.6, 0.6);
  const task2 = pop(now, 1426.4, 0.6);
  const demand = ramp(now, 1427.8, 1428.6);
  const flex = pop(now, 1430.9, 0.7);
  const cursor = now > 1411 && now < 1416.5 ? ((now - 1411) / 5.5) * 600 : -1;

  const marks: ErpMark[] = [
    { ms: 212, color: MOD.mental, p: m212, label: "\u2066≈212 ms\u2069", row: 1 },
    { ms: 400, color: LATE, p: m400, label: "\u2066> 400 ms\u2069", row: 1 },
  ];
  const X = (ms: number) => msX(ms, AX.x0, AX.x1, AX.maxMs);
  const pulse = 0.8 + 0.2 * Math.sin(now * 3);

  const svg = (
    <>
      <Backdrop now={now} tint="#2E2A72" glowY={420} />
      <g opacity={head}>
        <EegHead x={120} y={104} s={0.5} now={now} live={head} />
        <Arrow x1={188} y1={110} x2={262} y2={110} color={C.muted} p={src} dash="8 6" w={3} />
        <Brain
          x={340}
          y={110}
          s={0.17}
          opacity={src}
          acts={[
            { r: "tpj", color: MOD.mental, a: src * pulse },
            { r: "lpfc", color: MOD.mental, a: src * 0.8 },
            { r: "insula", color: MOD.mental, a: src * 0.7 },
            { r: "somato", color: MOD.motor, a: src * 0.7 },
          ]}
        />
      </g>
      <ErpAxis
        {...AX}
        p={axis}
        cursor={cursor}
        marks={marks}
        wave={[
          { color: MOD.mental, p: wave1, onset: 212, amp: 58, seed: 1 },
          { color: LATE, p: wave2, onset: 400, amp: 46, seed: 4 },
        ]}
      />
      {/* effect persists beyond 500 ms in the 2022 study */}
      <rect x={X(212)} y={AX.y - 34} width={(X(600) - X(212)) * persist} height={10} rx={5} fill={MOD.mental} opacity={0.75 * persist} />
      <rect x={X(400)} y={AX.y - 18} width={(X(600) - X(400)) * m400} height={10} rx={5} fill={LATE} opacity={0.75 * m400} />
    </>
  );

  return (
    <Stage svg={svg}>
      <T x={120} y={184} size={16} color={C.muted} opacity={head}>
        EEG
      </T>
      <T x={340} y={184} size={16} color={C.muted} opacity={src}>
        אומדן מקורות הפעילות
      </T>
      <ErpLabels {...AX} p={axis} marks={marks} />
      {/* study tags beside the marks */}
      <T x={X(212) + 14} y={AX.y - 244} size={17} color={MOD.mental} anchor="left" opacity={m212}>
        Kiefer, Pielke & Trumpp (2022)
      </T>
      <T x={X(400) + 14} y={AX.y - 244} size={17} color={LATE} anchor="left" opacity={m400}>
        Muraki et al. (2020)
      </T>
      <T x={X(600) - 4} y={AX.y - 52} size={15} color={MOD.mental} anchor="right" opacity={persist * (1 - m400)}>
        נמשך גם אחרי 500 ms
      </T>
      <Pill x={X(212)} y={604} text="החלטה לקסיקלית" color={MOD.mental} size={19} opacity={clamp(task1)} scale={Math.max(0.001, task1)} />
      <Pill x={X(400) + 40} y={604} text="סיווג תחבירי" color={LATE} size={19} opacity={clamp(task2)} scale={Math.max(0.001, task2)} />
      <T x={X(212)} y={646} size={17} color={C.muted} opacity={demand}>
        עיבוד מרומז (implicit)
      </T>
      <T x={X(400) + 40} y={646} size={17} color={C.muted} opacity={demand}>
        שליפה מפורשת (explicit)
      </T>
      <Term x={900} y={78} he="גמישות קונספטואלית" en="Conceptual flexibility" size={38} color={C.text} opacity={clamp(flex)} scale={Math.max(0.001, flex)} />
      <T x={900} y={136} size={19} color={C.muted} opacity={ramp(now, 1431.6, 1432.3)}>
        העיבוד תלוי במטלה ובהקשר
      </T>
      <Note kind="paper" text="זמנים מתוך המאמר; צורת הגל להמחשה" opacity={axis} />
    </Stage>
  );
};

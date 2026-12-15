import React from "react";
import { Backdrop, popT } from "../art/Backdrop";
import { Brain } from "../art/Brain";
import { CountHand } from "../art/c_art";
import { Person, blinkAt } from "../art/Person";
import { Stage, useClock } from "../engine/scene";
import { EASE, bob, clamp, pop, ramp, win } from "../engine/time";
import { C, MOD } from "../theme";
import { Note, Pill, T, Term } from "../ui/Text";

/**
 * 17:59–18:54. Two more examples cited in the paper: number concepts and
 * finger-movement motor circuits (Tschentscher et al., 2012), and the
 * physics concept FREQUENCY with somatosensory and parietal visuomotor areas
 * that are active during rhythmic movements (Mason & Just, 2016).
 * Finger counting and tapping/clapping are the narrator's explanations, so
 * they are marked as illustrations.
 */

const BX = 880;
const BY = 380;
const BS = 0.46;

/** Brain-local → stage coordinates for the brain used in this scene. */
const at = (lx: number, ly: number): [number, number] => [BX + (lx - 500) * BS, BY + (ly - 330) * BS];

const NUMS = ["3", "7", "12", "100"];

export const C04Numbers: React.FC = () => {
  const { now } = useClock();

  // Numbers ↔ finger circuits
  const numTerm = win(now, 1080.2, 1101.9, 0.6, 0.5);
  const numsIn = (i: number) => pop(now, 1081.2 + i * 0.35, 0.6);
  const numsOut = ramp(now, 1088.0, 1088.7);
  const brainIn = ramp(now, 1083.8, 1084.6, EASE.out);
  const fingerArea = ramp(now, 1084.6, 1085.6);
  const numArrow = ramp(now, 1085.0, 1086.4);

  // Counting on fingers (illustration)
  const child = win(now, 1088.3, 1101.9, 0.6, 0.6);
  const n = clamp(Math.floor((now - 1089.4) / 0.85) + 1, 0, 5);
  const countBeat = now > 1089.4 && now < 1093.7 ? Math.max(0, 1 - ((now - 1089.4) % 0.85) / 0.4) : 0;
  const trace = ramp(now, 1093.4, 1095.0);
  const calc = ramp(now, 1097.8, 1098.6, EASE.out);
  const handDown = ramp(now, 1097.6, 1098.4);

  // Frequency / periodicity
  const freq = win(now, 1103.8, 1125.8, 0.6, 0.5);
  const waveIn = ramp(now, 1104.3, 1105.6);
  const periodic = ramp(now, 1105.6, 1106.3);
  const waveOut = ramp(now, 1116.0, 1116.8);
  const rhythmAreas = ramp(now, 1110.6, 1111.6);
  const rhythmMove = ramp(now, 1113.2, 1114.0);

  // Examples: tapping, clapping, periodic movement
  const ex1 = pop(now, 1117.6, 0.6);
  const ex2 = pop(now, 1120.3, 0.6);
  const ex3 = pop(now, 1121.4, 0.6);
  const exOut = ramp(now, 1125.6, 1126.3);
  const maybe = ramp(now, 1122.6, 1123.3);

  // Summary
  const sum1 = ramp(now, 1126.1, 1126.9, EASE.out);
  const sum2 = ramp(now, 1130.0, 1130.8, EASE.out);

  const ph = (now * 2) % 1; // 2 beats per second
  const tap = Math.max(0, 1 - ph * 4);

  // Brain map for the moment
  const motorA = fingerArea * (1 - ramp(now, 1101.8, 1102.6)) * (0.75 + 0.25 * countBeat);
  const rhythmA = rhythmAreas * (1 - ramp(now, 1133.0, 1133.9)) * (0.8 + (rhythmMove > 0 && now < 1126 ? 0.2 * tap : 0));
  const sumBoth = sum1 * 0.85;

  const [mhx, mhy] = at(520, 160);

  return (
    <Stage
      svg={
        <>
          <Backdrop now={now} glowX={360} />
          {/* the brain on the right */}
          {brainIn > 0 && (
            <g opacity={brainIn}>
              <Brain
                x={BX}
                y={BY + bob(now, 4, 2)}
                s={BS}
                acts={[
                  { r: "motorHand", color: MOD.motor, a: Math.max(motorA, sumBoth), ring: trace > 0 && calc > 0 },
                  { r: "somato", color: MOD.sensory, a: Math.max(rhythmA, sumBoth) },
                  { r: "ipl", color: MOD.motor, a: Math.max(rhythmA, sumBoth) },
                ]}
              />
            </g>
          )}
          {/* numbers */}
          {NUMS.map((d, i) => {
            const k = numsIn(i);
            if (k <= 0 || numsOut >= 1) return null;
            const x = 150 + i * 135;
            return (
              <g key={d} transform={popT(x, 330 + bob(now, i, 4), k)} opacity={1 - numsOut}>
                <rect x={-52} y={-52} width={104} height={104} rx={22} fill={C.bgLift} stroke={C.line} strokeWidth={3} />
              </g>
            );
          })}
          {numArrow > 0 && numsOut < 1 && (
            <path
              d={`M 610 330 Q 700 250 ${mhx - 30} ${mhy - 10}`}
              stroke={MOD.motor}
              strokeWidth={4}
              fill="none"
              strokeDasharray="10 8"
              opacity={numArrow * (1 - numsOut)}
            />
          )}
          {/* the child counting */}
          {child > 0 && (
            <g opacity={child}>
              <Person x={170} y={610} s={0.95} face={1} body={MOD.social} skin={C.skin[2]} hairStyle="pony" hair="#3A2A22" armR={110 - handDown * 90} elbowR={-40 + handDown * 40} expr={calc > 0 ? "think" : "happy"} blink={blinkAt(now, 7)} />
              <circle cx={440} cy={420} r={115} fill={C.bgLift} stroke={C.line} strokeWidth={3} />
              <g opacity={1 - handDown}>
                <CountHand x={440} y={440} s={1.35} n={n} skin={C.skin[2]} />
              </g>
              <path
                d={`M 530 340 Q 650 220 ${mhx - 26} ${mhy - 6}`}
                stroke={MOD.motor}
                strokeWidth={4}
                fill="none"
                strokeDasharray="6 9"
                opacity={trace * 0.9}
              />
            </g>
          )}
          {/* frequency: a periodic wave */}
          {freq > 0 && waveIn > 0 && waveOut < 1 && (
            <g opacity={freq * (1 - waveOut)}>
              <path
                d={Array.from({ length: 61 })
                  .map((_, i) => {
                    const x = 110 + i * 8;
                    if (i / 60 > waveIn) return "";
                    const y = 330 + Math.sin(((x - 110) / 120) * Math.PI * 2 - now * 4) * 46;
                    return `${i === 0 ? "M" : "L"} ${x} ${y.toFixed(1)}`;
                  })
                  .join(" ")}
                stroke={C.text}
                strokeWidth={5}
                fill="none"
                strokeLinecap="round"
              />
              {[0, 1, 2, 3].map((i) => {
                const x = 140 + i * 120;
                const y = 330 + Math.sin(((x - 110) / 120) * Math.PI * 2 - now * 4) * 46;
                return <circle key={i} cx={x} cy={y} r={9} fill={MOD.language} opacity={periodic} />;
              })}
            </g>
          )}
          {/* examples */}
          {ex1 > 0 && exOut < 1 && (
            <g opacity={1 - exOut}>
              {/* tapping */}
              <g transform={popT(520, 340, ex1)}>
                <circle r={88} fill={C.bgLift} stroke={C.line} strokeWidth={3} />
                <rect x={-60} y={34} width={120} height={10} rx={5} fill="#6D76B0" />
                <ellipse cx={8} cy={36} rx={14 + tap * 30} ry={4 + tap * 6} fill="none" stroke={MOD.motor} strokeWidth={3} opacity={tap} />
                <g transform={`translate(0 ${-tap * 0 + (1 - tap) * -14})`}>
                  <rect x={-40} y={-20} width={56} height={34} rx={16} fill={C.skin[1]} />
                  <rect x={0} y={-6} width={16} height={40} rx={8} fill={C.skin[1]} />
                  <rect x={-62} y={-14} width={34} height={22} rx={10} fill="#3B47A0" />
                </g>
              </g>
              {/* clapping */}
              {ex2 > 0 && (
                <g transform={popT(320, 340, ex2)}>
                  <circle r={88} fill={C.bgLift} stroke={C.line} strokeWidth={3} />
                  <g transform={`rotate(${-8 - (1 - tap) * 22} 0 30)`}>
                    <rect x={-36} y={-46} width={32} height={72} rx={14} fill={C.skin[3]} />
                    <rect x={-46} y={-6} width={14} height={30} rx={7} fill={C.skin[3]} transform="rotate(-25 -39 9)" />
                    <rect x={-40} y={24} width={40} height={30} rx={8} fill="#3B47A0" />
                  </g>
                  <g transform={`rotate(${8 + (1 - tap) * 22} 0 30)`}>
                    <rect x={4} y={-46} width={32} height={72} rx={14} fill={C.skin[3]} />
                    <rect x={32} y={-6} width={14} height={30} rx={7} fill={C.skin[3]} transform="rotate(25 39 9)" />
                    <rect x={0} y={24} width={40} height={30} rx={8} fill="#E0565B" />
                  </g>
                  {[-1, 1].map((sd) => (
                    <line key={sd} x1={sd * 44} y1={-40} x2={sd * 62} y2={-56} stroke={MOD.motor} strokeWidth={4} strokeLinecap="round" opacity={tap} />
                  ))}
                </g>
              )}
              {/* periodic movement: a pendulum */}
              {ex3 > 0 && (
                <g transform={popT(120, 340, ex3)}>
                  <circle r={88} fill={C.bgLift} stroke={C.line} strokeWidth={3} />
                  <rect x={-40} y={-62} width={80} height={8} rx={4} fill="#6D76B0" />
                  <g transform={`translate(0 -58) rotate(${Math.sin(now * Math.PI * 2) * 32})`}>
                    <line x1={0} y1={0} x2={0} y2={92} stroke={C.text} strokeWidth={4} />
                    <circle cx={0} cy={98} r={16} fill={MOD.motor} />
                  </g>
                </g>
              )}
            </g>
          )}
        </>
      }
    >
      <Term x={360} y={110} he="מושגים מספריים" en="Number concepts" size={34} opacity={numTerm} color={C.text} />
      {NUMS.map((d, i) => {
        const k = numsIn(i);
        if (k <= 0 || numsOut >= 1) return null;
        return (
          <T key={d} x={150 + i * 135} y={330 + bob(now, i, 4)} size={46} weight={700} scale={Math.max(0.001, k)} opacity={1 - numsOut} dir="ltr">
            {d}
          </T>
        );
      })}
      <T x={BX} y={560} size={21} weight={600} color={MOD.motor} opacity={fingerArea * (1 - ramp(now, 1101.8, 1102.6))}>
        אזורים מוטוריים של תנועות האצבעות
      </T>
      <T x={BX} y={592} size={15} color={C.muted} opacity={fingerArea * (1 - ramp(now, 1101.8, 1102.6))} dir="ltr">
        Tschentscher et al., 2012
      </T>
      {/* counting */}
      <T x={360} y={200} size={24} weight={600} opacity={win(now, 1088.4, 1093.2, 0.5, 0.4)}>
        לומדים לספור באמצעות האצבעות
      </T>
      <T x={440} y={268} size={56} weight={700} color={MOD.language} opacity={child * (1 - handDown) * clamp(n)} scale={1 + countBeat * 0.25} dir="ltr">
        {String(n)}
      </T>
      <T x={360} y={200} size={24} weight={600} opacity={win(now, 1093.4, 1101.9, 0.5, 0.5)} maxW={600}>
        ההתנסות עשויה להשאיר עקבות בייצוג המספר
      </T>
      <T x={440} y={420} size={50} weight={700} opacity={calc * child} dir="ltr">
        7 + 5 = 12
      </T>
      <T x={440} y={565} size={21} color={C.muted} opacity={calc * child} maxW={420}>
        גם כשמחשבים בלי להזיז את הידיים
      </T>
      {/* frequency */}
      <Term x={360} y={110} he="תדירות" en="Frequency" size={36} opacity={freq} color={C.text} />
      <T x={360} y={440} size={22} color={C.muted} opacity={periodic * (1 - waveOut)}>
        מחזוריות וחזרתיות
      </T>
      <T x={BX} y={560} size={20} weight={600} color={MOD.sensory} opacity={rhythmAreas * (1 - sum1)}>
        קליפת המוח הסומטוסנסורית
      </T>
      <T x={BX} y={590} size={20} weight={600} color={MOD.motor} opacity={rhythmAreas * (1 - sum1)}>
        אזורים פריאטליים חזותיים-מוטוריים
      </T>
      <T x={BX} y={620} size={15} color={C.muted} opacity={rhythmAreas * (1 - sum1)} dir="ltr">
        Mason &amp; Just, 2016
      </T>
      <Pill x={BX} y={180} text="פעילים גם בזמן תנועות קצביות" color={MOD.motor} opacity={rhythmMove * (1 - sum1)} size={19} />
      <T x={520} y={455} size={21} color={C.text} opacity={clamp(ex1) * (1 - exOut)}>
        טיפוף
      </T>
      <T x={320} y={455} size={21} color={C.text} opacity={clamp(ex2) * (1 - exOut)}>
        מחיאות כפיים
      </T>
      <T x={120} y={455} size={21} color={C.text} opacity={clamp(ex3) * (1 - exOut)}>
        תנועה מחזורית
      </T>
      <T x={320} y={540} size={23} weight={600} opacity={maybe * (1 - exOut)} maxW={560}>
        ייתכן שההתנסות הזאת תורמת לייצוג המושג
      </T>
      {/* summary */}
      <T x={360} y={290} size={38} weight={700} opacity={sum1}>
        מושג יכול להיות מופשט
      </T>
      <T x={360} y={350} size={30} weight={600} color={MOD.motor} opacity={sum2} maxW={620}>
        ועדיין מעוגן בגוף ובהתנסות
      </T>
      <Pill x={440} y={440} text="מספרים" color={MOD.motor} opacity={sum2} size={20} />
      <Pill x={280} y={440} text="תדירות" color={MOD.sensory} opacity={sum2} size={20} />
      <Note kind="illustration" text="ספירה באצבעות – הסבר אפשרי, להמחשה" opacity={child} />
      <Note kind="example" text="דוגמאות להמחשה" opacity={ramp(now, 1117.0, 1117.6) * (1 - exOut)} />
      <Note kind="schematic" y={658} opacity={brainIn * (1 - ramp(now, 1133.0, 1133.9))} />
    </Stage>
  );
};

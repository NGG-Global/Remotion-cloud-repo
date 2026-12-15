import React from "react";
import { Backdrop } from "../art/Backdrop";
import { Brain } from "../art/Brain";
import { DiffWaves, EegHead, RawTrace } from "../art/c_art";
import { ErpAxis, ErpLabels, msX, type ErpMark } from "../art/Erp";
import { Check } from "../art/icons";
import { Stage, useClock } from "../engine/scene";
import { EASE, bob, lerp, ramp, win } from "../engine/time";
import { C, MOD } from "../theme";
import { Note, Pill, T, Term } from "../ui/Text";
import { StudyCard } from "../ui/StudyCard";

/**
 * 19:26–20:49. EEG and ERP, where vs when, and the 2022 ERP study
 * (Harpaintner, Trumpp & Kiefer, 2022): same stimuli and paradigm as the
 * 2020 fMRI study; feature-specific differences from 178 ms after word
 * onset, and further differences after 300 ms. The curves are illustrative;
 * only the times come from the paper.
 */

// the study's axis (left of the card)
const AX0 = 80;
const AX1 = 820;
const AY = 500;
const X = (ms: number) => msX(ms, AX0, AX1, 600);

export const C06Erp: React.FC = () => {
  const { now } = useClock();

  // A: EEG
  const eeg = ramp(now, 1166.6, 1167.4, EASE.out) * (1 - ramp(now, 1185.4, 1186.1));
  const eegTerm = win(now, 1168.3, 1175.3, 0.5, 0.4);
  const electrodes = ramp(now, 1173.5, 1174.1) * (1 - ramp(now, 1181.6, 1182.2));
  const traces = ramp(now, 1171.9, 1174.0);
  const tracesOut = ramp(now, 1181.8, 1182.6);

  // B: ERP
  const erpTerm = win(now, 1175.5, 1185.4, 0.5, 0.5);
  const onset = ramp(now, 1179.6, 1180.3);
  const erpWave = ramp(now, 1182.6, 1185.0);

  // C: where vs when
  const cards = win(now, 1185.7, 1196.6, 0.6, 0.5);
  const fmri = ramp(now, 1186.6, 1187.4, EASE.out);
  const where = ramp(now, 1189.3, 1190.0);
  const erpCard = ramp(now, 1191.4, 1192.2, EASE.out);
  const whenL = ramp(now, 1193.1, 1193.8);
  const msDraw = ramp(now, 1194.0, 1195.9);

  // D: the 2022 study
  const study = ramp(now, 1196.9, 1197.7, EASE.out);
  const legend = ramp(now, 1200.6, 1201.4);
  const axisIn = ramp(now, 1201.6, 1202.6);
  const upTo = lerp(0, 300, ramp(now, 1203.0, 1208.0)) + lerp(0, 300, ramp(now, 1229.0, 1232.6));
  const drawing = (now > 1203.0 && now < 1208.2) || (now > 1229.0 && now < 1232.8);
  const m178 = ramp(now, 1207.1, 1207.9);
  const fifth = win(now, 1210.8, 1214.6, 0.5, 0.5);
  const early = ramp(now, 1214.6, 1215.5);
  const earlyLbl = ramp(now, 1219.2, 1220.0);
  const notLate = ramp(now, 1223.9, 1224.6);
  const late = ramp(now, 1229.0, 1229.8);
  const m300 = ramp(now, 1231.8, 1232.5);
  const lateLbl = ramp(now, 1233.9, 1234.6);
  const lateK = ramp(now, 1229.0, 1232.6);
  const concl1 = ramp(now, 1240.9, 1241.6);
  const concl2 = ramp(now, 1243.7, 1244.4);
  const back = ramp(now, 1247.4, 1248.0);

  const marks: ErpMark[] = [
    { ms: 178, color: C.text, p: m178, label: "178 ms" },
    { ms: 300, color: C.text, p: m300, label: "300 ms" },
  ];

  const rows = [
    { q: 0, text: "מתי מופיעים הבדלים בפעילות המוח בין מושגים מופשטים מוטוריים לחזותיים?", p: ramp(now, 1197.2, 1198.0) },
    { q: 1, text: "אם המידע החושי-מוטורי משתתף בגישה למשמעות – ההבדלים יופיעו מוקדם", p: ramp(now, 1198.6, 1199.4) },
    { q: 3, text: "אותם מושגים: מוטוריים (כמו מאבק) מול חזותיים (כמו יופי)", p: ramp(now, 1200.6, 1201.4) },
    { q: 2, text: "אותה מטלת החלטה לקסיקלית, עם רישום EEG", p: ramp(now, 1201.6, 1202.4) },
    { q: 4, text: "פוטנציאלים מעוררי אירוע (ERP) לאורך הזמן מהופעת המילה", p: ramp(now, 1202.6, 1203.4) },
    {
      q: 5,
      text: now < 1228.8 ? "הבדלים לפי סוג התכונות, החל מ-178 מילישניות" : "הבדלים לפי סוג התכונות, החל מ-178 מילישניות, וגם אחרי 300 מילישניות",
      p: ramp(now, 1207.1, 1207.9),
    },
    { q: 6, text: "תמיכה בגישה מהירה למידע חושי-מוטורי כחלק מהגישה למשמעות", p: ramp(now, 1214.6, 1215.4) },
    { q: 7, text: "תזמון מוקדם אינו מוכיח שהפעילות הכרחית להבנה; חלק מההבדלים המאוחרים עשוי לשקף עיבוד נוסף", p: ramp(now, 1240.9, 1241.7) },
  ];
  const actT = [1197.2, 1198.6, 1200.6, 1201.6, 1202.6, 1207.1, 1214.6, 1240.9];
  let active = -1;
  actT.forEach((t, i) => {
    if (now >= t) active = i;
  });
  if (now >= 1228.8 && now < 1240.9) active = 5;

  // ERP-intro axis (B)
  const bx0 = 600;
  const bx1 = 1030;
  const by = 600;

  return (
    <Stage
      svg={
        <>
          <Backdrop now={now} glowX={study > 0 ? 450 : 640} />
          {/* A + B: head, raw EEG, word onset, averaged response */}
          {eeg > 0 && (
            <g opacity={eeg}>
              <EegHead x={260} y={400 + bob(now, 3, 3)} s={1.05} now={now} />
              {[0, 1, 2].map((i) => (
                <g key={i} opacity={1 - tracesOut}>
                  <RawTrace x={480} y={290 + i * 85} w={640} p={traces} now={now} seed={i * 2.1} color={i === 1 ? "#E4DFF7" : "#C9C4E0"} />
                </g>
              ))}
              {onset > 0 && (
                <g opacity={onset}>
                  <line x1={bx0} y1={230} x2={bx0} y2={by + 4} stroke={MOD.language} strokeWidth={3} strokeDasharray="7 7" />
                  <rect x={bx0 - 52} y={190} width={104} height={44} rx={12} fill={C.bgLift} stroke={MOD.language} strokeWidth={2.5} />
                </g>
              )}
              <ErpAxis x0={bx0} x1={bx1} y={by} p={erpWave} wave={[{ color: C.text, p: erpWave, amp: 55, onset: 90, seed: 1 }]} />
            </g>
          )}
          {/* C: where vs when */}
          {cards > 0 && (
            <g opacity={cards}>
              <g opacity={fmri}>
                <rect x={720} y={215} width={380} height={320} rx={24} fill={C.bgLift} stroke={C.line} strokeWidth={3} />
                <Brain x={910} y={390 + bob(now, 5, 2)} s={0.32} acts={[{ r: "motorHand", color: MOD.motor, a: where, scale: 1.5 }]} />
              </g>
              <g opacity={erpCard}>
                <rect x={180} y={215} width={380} height={320} rx={24} fill={C.bgLift} stroke={C.line} strokeWidth={3} />
                <line x1={220} y1={440} x2={520} y2={440} stroke={C.text} strokeWidth={3} />
                {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                  <line key={i} x1={220 + i * 50} y1={440} x2={220 + i * 50} y2={450} stroke={C.muted} strokeWidth={2} />
                ))}
                <path
                  d={Array.from({ length: 61 })
                    .map((_, i) => {
                      const ms = i * 10;
                      if (i / 60 > erpCard) return "";
                      const v = -26 * Math.exp(-(((ms - 110) / 35) ** 2)) + 50 * Math.exp(-(((ms - 260) / 80) ** 2)) + Math.sin(ms / 30) * 4;
                      return `${i === 0 ? "M" : "L"} ${220 + ms * 0.5} ${(380 - v).toFixed(1)}`;
                    })
                    .join(" ")}
                  stroke={C.text}
                  strokeWidth={3.5}
                  fill="none"
                />
                {msDraw > 0 && (
                  <g>
                    <line x1={220} y1={462} x2={lerp(220, 520, msDraw)} y2={462} stroke={MOD.language} strokeWidth={4} strokeLinecap="round" />
                  </g>
                )}
              </g>
            </g>
          )}
          {/* D: the study axis */}
          {study > 0 && (
            <g opacity={study}>
              <ErpAxis x0={AX0} x1={AX1} y={AY} p={axisIn} cursor={drawing ? upTo : -1} marks={marks} early={early} late={late} earlyTo={300} />
              {axisIn > 0.5 && <DiffWaves x0={AX0} x1={AX1} y={AY} upTo={upTo} late={lateK} cA={MOD.motor} cB={MOD.sensory} />}
              {fifth > 0 && (
                <g opacity={fifth}>
                  <path d={`M ${X(0)} 568 L ${X(0)} 580 L ${X(178)} 580 L ${X(178)} 568`} stroke={MOD.language} strokeWidth={3} fill="none" />
                </g>
              )}
              {concl1 > 0 && <Check x={X(300) + 205} y={612} s={0.55} o={concl1} />}
            </g>
          )}
        </>
      }
    >
      {/* A */}
      <Term x={820} y={110} he="רישום פעילות חשמלית מהקרקפת" en="EEG · Electroencephalography" size={32} opacity={eegTerm * eeg} />
      <Pill x={260} y={215} text="אלקטרודות על הקרקפת" color={MOD.language} opacity={electrodes * eeg} size={18} />
      {/* B */}
      <Term x={820} y={110} he="פוטנציאלים מעוררי אירוע" en="ERP · Event-Related Potentials" size={32} opacity={erpTerm * eeg} />
      <T x={bx0} y={212} size={26} weight={700} color={MOD.language} opacity={onset * eeg}>
        מאבק
      </T>
      <T x={bx0 - 12} y={258} size={16} color={MOD.language} anchor="right" opacity={onset * eeg}>
        הופעת המילה
      </T>
      <ErpLabels x0={bx0} x1={bx1} y={by} p={erpWave * eeg} />
      <T x={815} y={340} size={18} color={C.muted} opacity={erpWave * eeg}>
        השינוי בפעילות לאורך הזמן, בתגובה למילה
      </T>
      {/* C */}
      <div style={{ opacity: cards }}>
        <T x={910} y={252} size={30} weight={700} opacity={fmri} dir="ltr">
          fMRI
        </T>
        <T x={910} y={500} size={22} weight={600} color={MOD.motor} opacity={where * fmri}>
          איפה? – מיקום הפעילות
        </T>
        <T x={370} y={252} size={30} weight={700} opacity={erpCard} dir="ltr">
          ERP
        </T>
        <T x={370} y={500} size={22} weight={600} color={MOD.language} opacity={whenL * erpCard}>
          מתי? – באלפיות שנייה
        </T>
      </div>
      {/* D */}
      <StudyCard
        x={1266}
        y={18}
        w={350}
        title="מחקר ERP: מתי זה קורה?"
        cite="Harpaintner, Trumpp & Kiefer (2022) · ERP"
        rows={rows}
        active={active}
        opacity={study}
        size={14.5}
      />
      <Pill x={600} y={100} text="מושגים מוטוריים (מאבק)" color={MOD.motor} opacity={legend * study} size={18} />
      <Pill x={300} y={100} text="מושגים חזותיים (יופי)" color={MOD.sensory} opacity={legend * study} size={18} />
      <ErpLabels x0={AX0} x1={AX1} y={AY} p={axisIn * study} marks={marks} />
      <T x={(X(0) + X(178)) / 2} y={603} size={19} weight={600} color={MOD.language} opacity={fifth * study}>
        פחות מחמישית השנייה
      </T>
      <T x={X(150)} y={165} size={21} weight={700} color={C.text} opacity={early * study}>
        שלב מוקדם
      </T>
      <T x={X(150)} y={195} size={17} color={C.text} opacity={earlyLbl * study} maxW={360}>
        גישה ראשונית למשמעות
      </T>
      <T x={X(150)} y={222} size={15} color={C.muted} opacity={notLate * study} maxW={360}>
        ולא רק דמיון מאוחר ומכוון
      </T>
      <T x={X(450)} y={165} size={21} weight={700} color={C.text} opacity={late * study}>
        שלב מאוחר (אחרי 300 ms)
      </T>
      <T x={X(450)} y={198} size={17} color={C.text} opacity={lateLbl * study} maxW={360}>
        אולי עיבוד נוסף, דמיון או התפשטות אקטיבציה
      </T>
      <T x={X(300) - 20} y={612} size={21} weight={600} color={MOD.social} opacity={concl1 * study}>
        העיתוי המוקדם מחזק את טענת העיגון
      </T>
      <T x={X(300) - 20} y={648} size={21} weight={600} color={C.warn} opacity={concl2 * study}>
        אבל אינו מוכיח שהפעילות הכרחית להבנה
      </T>
      <T x={X(300)} y={575} size={17} color={C.muted} opacity={back * study}>
        נחזור להבחנה הזאת בהמשך
      </T>
      <Note kind="illustration" text="צורת הגלים להמחשה – הזמנים מתוך המאמר" x={AX1} opacity={axisIn * study} />
      <Note kind="illustration" text="גל להמחשה" opacity={erpWave * eeg} />
    </Stage>
  );
};

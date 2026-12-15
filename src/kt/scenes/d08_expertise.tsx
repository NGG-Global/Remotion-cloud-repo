import React from "react";
import { Backdrop } from "../art/Backdrop";
import { Brain } from "../art/Brain";
import { Arrow } from "../art/d_props";
import { Book, Ear, Hand, Piano, Wave } from "../art/icons";
import { Bubble, Person, blinkAt } from "../art/Person";
import { Stage, useClock } from "../engine/scene";
import { EASE, clamp, pop, ramp } from "../engine/time";
import { C, MOD } from "../theme";
import { StudyCard } from "../ui/StudyCard";
import { Note, Pill, T, Term } from "../ui/Text";

/**
 * 28:59–30:24. Expertise: people with different experience may represent the
 * same concept differently. Syncopation for a novice vs an experienced
 * musician (illustration), then Ulrich et al. (2023): social-constellation
 * features of psychological concepts engaged social-interaction regions only
 * in psychotherapists, not in bachelor-level psychology students – with the
 * caveat that the groups differed before the study.
 */

const NOV = { x: 1010, y: 560 };
const MUS = { x: 300, y: 560 };
const BEATS = 8;
const ACCENT = [0, 3, 5]; // accented positions, one falling off the beat

export const D08Expertise: React.FC = () => {
  const { now } = useClock();
  const pulse = 0.82 + 0.18 * Math.sin(now * 3.2);

  // ---- Beat 1: the prediction
  const b1 = ramp(now, 1739.9, 1740.6) * (1 - ramp(now, 1750.0, 1750.7));
  const pred = pop(now, 1743.35, 0.6);
  const diff = ramp(now, 1745.71, 1746.5);
  const same = ramp(now, 1748.95, 1749.6);

  // ---- Beat 2: syncopation
  const b2 = ramp(now, 1750.4, 1751.2) * (1 - ramp(now, 1776.4, 1777.1));
  const word = pop(now, 1751.41, 0.7);
  const nov = ramp(now, 1753.71, 1754.5, EASE.out);
  const novB = ramp(now, 1756.0, 1756.7);
  const rhythmW = ramp(now, 1757.61, 1758.1);
  const matchW = ramp(now, 1758.23, 1758.7);
  const mus = ramp(now, 1759.51, 1760.3, EASE.out);
  const musB = ramp(now, 1760.6, 1761.3);
  const ear = pop(now, 1762.6, 0.6);
  const hand = pop(now, 1764.33, 0.6);
  const tension = pop(now, 1766.29, 0.6);
  const strip = ramp(now, 1767.4, 1768.2);
  const both = ramp(now, 1772.03, 1772.7);
  const differ = ramp(now, 1773.13, 1773.8);
  const beatT = (now - 1767.4) * 3.2;
  const beatIdx = Math.floor(beatT) % BEATS;
  const beatK = beatT - Math.floor(beatT);
  const playing = mus > 0.5 && now > 1764.3;

  // ---- Beat 3: Ulrich et al. (2023)
  const b3 = ramp(now, 1777.0, 1777.8, EASE.out);
  const rowsAt = [1777.5, 1779.0, 1781.0, 1784.61, 1790.39, 1793.79, 1805.85, 1814.29];
  const rows = [
    "האם ניסיון מקצועי משנה את הייצוג של מושגים פסיכולוגיים?",
    "ניסיון חברתי יגייס רשתות של אינטראקציה חברתית",
    "החלטה לקסיקלית על מושגים מדעיים מתחום הפסיכולוגיה, בסורק fMRI",
    "פסיכותרפיסטים מוסמכים מול סטודנטים לפסיכולוגיה (תואר ראשון)",
    "פעילות הקשורה לתכונות החברתיות של כל מושג (רשימת תכונות אישית אחרי הסריקה)",
    "רק אצל הפסיכותרפיסטים: אזורי אינטראקציה חברתית (סינגולרי, SMA, אינסולה, פרקוניאוס…)",
    "התנסות והכשרה עשויות לעצב את הייצוג של מושגים",
    "הקבוצות היו שונות מראש – אין הוכחה שההכשרה היא הגורם הבלעדי",
  ].map((text, q) => ({ q, text, p: ramp(now, rowsAt[q], rowsAt[q] + 0.6) }));
  let active = -1;
  rowsAt.forEach((t, i) => {
    if (now >= t) active = i;
  });
  const ther = pop(now, 1784.61, 0.6);
  const stud = pop(now, 1787.49, 0.6);
  const concept = pop(now, 1790.6, 0.6);
  const toBoth = ramp(now, 1791.2, 1792.2);
  const thGlow = ramp(now, 1795.0, 1796.0);
  const stNo = ramp(now, 1802.49, 1803.2);
  const caveat = pop(now, 1817.83, 0.6);

  const TH = { x: 610, y: 330 };
  const ST = { x: 225, y: 330 };

  const svg = (
    <>
      <Backdrop now={now} tint="#2A3370" />

      {/* Beat 1: one word, two people, two representations */}
      <g opacity={b1}>
        <Person x={430} y={560} s={0.9} body="#4E7BD8" skin={C.skin[1]} hair="#2A1C14" hairStyle="short" face={1} expr="think" blink={blinkAt(now, 2)} />
        <Person x={850} y={560} s={0.9} body="#D65A5A" skin={C.skin[3]} hair="#1E1830" hairStyle="long" face={-1} expr="think" blink={blinkAt(now, 5)} />
        <circle cx={430} cy={300} r={60} fill={MOD.language} opacity={0.25 * diff} />
        <circle cx={430} cy={300} r={60} fill="none" stroke={MOD.language} strokeWidth={3} opacity={diff} />
        <g opacity={diff}>
          <circle cx={850} cy={300} r={60} fill="none" stroke={C.text} strokeWidth={2} opacity={0.5} />
          <circle cx={830} cy={285} r={24} fill={MOD.sensory} opacity={0.7} />
          <circle cx={870} cy={290} r={24} fill={MOD.motor} opacity={0.7} />
          <circle cx={850} cy={322} r={24} fill={MOD.emotion} opacity={0.7} />
        </g>
      </g>

      {/* Beat 2: syncopation */}
      <g opacity={b2}>
        <Person x={NOV.x} y={NOV.y} s={0.95} body="#8A6FD1" skin={C.skin[2]} hair="#3B2A1A" hairStyle="curly" face={-1} expr="think" blink={blinkAt(now, 4)} opacity={nov} />
        <Bubble x={900} y={170} w={250} h={160} tx={1000} ty={350} p={novB} fill={C.bgLift} stroke={C.line} />
        <g opacity={mus}>
          <Piano x={MUS.x + 150} y={MUS.y - 60} s={0.75} press={playing ? (beatK < 0.4 ? 1 : 0) : 0} />
          <Person x={MUS.x} y={MUS.y} s={0.95} body="#2F8F9D" skin={C.skin[3]} hair="#1E1830" hairStyle="bun" face={1} expr={tension > 0.5 ? "focus" : "happy"} blink={blinkAt(now, 7)} armR={playing ? 60 + (beatK < 0.4 ? 8 : 0) : 10} elbowR={playing ? 40 : 10} />
        </g>
        <Bubble x={120} y={150} w={330} h={190} tx={300} ty={345} p={musB} fill={C.bgLift} stroke={C.line}>
          <Ear x={190} y={235} s={0.6 * Math.max(0.001, ear)} c={MOD.sensory} o={clamp(ear)} />
          <Hand x={285} y={240} s={0.55 * Math.max(0.001, hand)} c={MOD.motor} o={clamp(hand)} />
          <Wave x={380} y={240} s={0.5 * Math.max(0.001, tension)} c={MOD.emotion} o={clamp(tension)} t={now} />
        </Bubble>
        {/* rhythm strip: an accent where it is not expected */}
        <g opacity={strip}>
          {Array.from({ length: BEATS }).map((_, i) => {
            const x = 465 + i * 50;
            const acc = ACCENT.includes(i);
            const on = playing && i === beatIdx;
            const h = acc ? 58 : 28;
            return (
              <g key={i}>
                <rect x={x - 15} y={652 - h} width={30} height={h} rx={7} fill={acc ? (i === 3 ? MOD.emotion : C.text) : C.surface2} opacity={on ? 1 : 0.55} />
                {on && <rect x={x - 19} y={648 - h} width={38} height={h + 8} rx={9} fill="none" stroke={C.text} strokeWidth={2} />}
              </g>
            );
          })}
        </g>
        {/* the same word links to both */}
        <Arrow x1={560} y1={172} x2={452} y2={232} bend={-0.15} color={C.muted} p={both} w={3} dash="8 6" />
        <Arrow x1={720} y1={172} x2={898} y2={232} bend={0.15} color={C.muted} p={both} w={3} dash="8 6" />
      </g>

      {/* Beat 3: Ulrich et al. (2023) */}
      <g opacity={b3}>
        <g opacity={clamp(ther)}>
          <Person x={TH.x} y={TH.y} s={0.68} body="#2F8F9D" skin={C.skin[2]} hair="#2A1C14" hairStyle="short" glasses face={-1} expr="neutral" blink={blinkAt(now, 3)} />
        </g>
        <g opacity={clamp(stud)}>
          <Person x={ST.x} y={ST.y} s={0.68} body="#6C7BD8" skin={C.skin[1]} hair="#3B2A1A" hairStyle="pony" face={1} expr="neutral" blink={blinkAt(now, 9)} />
          <Book x={ST.x + 62} y={ST.y - 70} s={0.42} />
        </g>
        <Arrow x1={470} y1={112} x2={570} y2={170} bend={-0.2} color={MOD.social} p={toBoth} w={3} dash="8 6" />
        <Arrow x1={360} y1={112} x2={265} y2={170} bend={0.2} color={MOD.social} p={toBoth} w={3} dash="8 6" />
        <Brain
          x={TH.x}
          y={505}
          s={0.34}
          view="medial"
          opacity={clamp(ther)}
          acts={[
            { r: "acc", color: MOD.social, a: thGlow * pulse },
            { r: "pcc", color: MOD.social, a: thGlow * pulse },
            { r: "precuneus", color: MOD.social, a: thGlow * 0.85 },
            { r: "sma", color: MOD.social, a: thGlow * 0.85 },
            { r: "ofc", color: MOD.social, a: thGlow * 0.75 },
          ]}
        />
        <Brain x={ST.x} y={505} s={0.34} view="medial" opacity={clamp(stud)} dim={0.15 * stNo} />
      </g>
    </>
  );

  return (
    <Stage svg={svg}>
      {/* Beat 1 */}
      <Pill x={640} y={110} text="תחזית" color={C.text} size={24} opacity={clamp(pred) * b1} scale={Math.max(0.001, pred)} />
      <T x={640} y={170} size={26} weight={600} opacity={diff * b1}>
        התנסויות שונות ← ייצוג שונה של אותו מושג
      </T>
      <T x={640} y={300} size={30} weight={700} color={C.text} opacity={same * b1}>
        אותו מושג
      </T>
      <Note kind="illustration" opacity={b1} />

      {/* Beat 2 */}
      <Term x={640} y={92} he="סינקופה" en="Syncopation" size={42} color={C.text} opacity={clamp(word) * b2} scale={Math.max(0.001, word)} />
      <T x={NOV.x} y={NOV.y + 30} size={19} color={C.muted} opacity={nov * b2}>
        ללא רקע מוזיקלי
      </T>
      <T x={MUS.x + 60} y={MUS.y + 30} size={19} color={C.muted} opacity={mus * b2}>
        מוזיקאי מנוסה
      </T>
      <T x={1025} y={225} size={24} weight={600} color={MOD.language} opacity={rhythmW * b2}>
        מונח של קצב
      </T>
      <T x={1025} y={270} size={24} weight={600} color={MOD.language} opacity={matchW * b2}>
        ותזמון
      </T>
      <T x={190} y={300} size={15} color={MOD.sensory} opacity={clamp(ear) * b2 * musB}>
        שמיעה
      </T>
      <T x={285} y={300} size={15} color={MOD.motor} opacity={clamp(hand) * b2 * musB}>
        תנועות נגינה
      </T>
      <T x={380} y={300} size={15} color={MOD.emotion} opacity={clamp(tension) * b2 * musB}>
        מתח קצבי
      </T>
      <T x={640} y={680} size={17} color={C.muted} opacity={strip * b2}>
        הטעמה במקום לא צפוי
      </T>
      <T x={640} y={150} size={20} color={C.text} opacity={both * b2 * (1 - differ)}>
        אותה מילה
      </T>
      <T x={640} y={150} size={20} color={C.text} opacity={differ * b2}>
        אותה מילה – מידע חווייתי שונה
      </T>
      <Note kind="illustration" text="המחשה – לא ממצא מחקרי" opacity={b2} />

      {/* Beat 3 */}
      <StudyCard x={1262} y={20} w={400} size={15.5} opacity={b3} title="מומחיות ומושגים פסיכולוגיים" cite="Ulrich et al. (2023)" rows={rows} active={active} accent={MOD.social} />
      <T x={415} y={86} size={30} weight={700} color={MOD.social} scale={Math.max(0.001, concept)} opacity={clamp(concept) * b3}>
        אמפתיה
      </T>
      <T x={415} y={124} size={14} color={C.muted} opacity={clamp(concept) * b3}>
        (מושג לדוגמה)
      </T>
      <T x={TH.x} y={TH.y + 28} size={19} weight={600} color={C.text} opacity={clamp(ther) * b3}>
        פסיכותרפיסטים
      </T>
      <T x={ST.x} y={ST.y + 28} size={19} weight={600} color={C.text} opacity={clamp(stud) * b3}>
        סטודנטים (תואר ראשון)
      </T>
      <T x={TH.x} y={625} size={17} color={MOD.social} opacity={thGlow * b3}>
        אזורי אינטראקציה חברתית
      </T>
      <T x={ST.x} y={625} size={17} color={C.muted} opacity={stNo * b3}>
        לא נמצא באותו אופן
      </T>
      <Pill x={415} y={680} text="הקבוצות היו שונות מראש – לא הוכחה שההכשרה היא הגורם הבלעדי" color={C.warn} size={17} opacity={clamp(caveat)} scale={Math.max(0.001, caveat)} />
      <Note kind="schematic" text="מוח סכמטי – סיכום Ulrich et al. (2023)" opacity={b3 * (1 - clamp(caveat))} />
    </Stage>
  );
};

import React from "react";
import { Backdrop } from "../art/Backdrop";
import { Brain } from "../art/Brain";
import { Arrow, Ball, Lips } from "../art/d_props";
import { RegionLeader, RegionTag } from "../art/d_labels";
import { Book, Hand, QMark, Scanner } from "../art/icons";
import { Bubble, Person, blinkAt } from "../art/Person";
import { LexScreen, LexText, type Trial } from "../art/Tasks";
import { Stage, useClock } from "../engine/scene";
import { EASE, clamp, lerp, mixHex, pop, ramp } from "../engine/time";
import { C, FONT, MOD } from "../theme";
import { StudyCard } from "../ui/StudyCard";
import { Note, Pill, T, Term } from "../ui/Text";

/**
 * 22:12–23:24. Mental-state concepts may recruit the systems used for real
 * mentalizing; the Trumpp, Ulrich & Kiefer (2024) fMRI study: lexical
 * decision on mental-state vs verbal-association concepts, five localizer
 * tasks, and the overlaps (precuneus/TPJ, language areas, lip motor cortex).
 */

const LX = 420; // centre of the work area left of the study card

const TRIALS: Trial[] = [
  { at: 1352.1, text: "ציפייה", word: true, color: MOD.mental },
  { at: 1353.9, text: "לפמוס", word: false },
  { at: 1355.7, text: "עיקרון", word: true, color: MOD.language },
  { at: 1357.5, text: "אמונה", word: true, color: MOD.mental },
  { at: 1359.3, text: "שיטה", word: true, color: MOD.language },
  { at: 1361.1, text: "נרגוט", word: false },
  { at: 1362.9, text: "מחשבה", word: true, color: MOD.mental },
];

const MONTHS = ["ינואר", "פברואר", "מרץ", "אפריל"];

// Localizer cards, right to left in reading order.
const LOC = [
  { key: "story", he: "סיפורי אמונת שווא", color: MOD.mental, at: 1371.15 },
  { key: "assoc", he: "הפקת אסוציאציות", color: MOD.language, at: 1377.37 },
  { key: "months", he: "שמות החודשים לפי הסדר", color: MOD.language, at: 1379.39 },
  { key: "hand", he: "לחיצה על כדור ביד", color: MOD.motor, at: 1383.11 },
  { key: "lips", he: "תנועות שפתיים שקטות", color: MOD.motor, at: 1383.75 },
] as const;
const CW = 142;
const CH = 172;
const cardX = (i: number) => 730 - i * (CW + 13);

const LB = { x: 232, y: 486, s: 0.38 };
const MB = { x: 615, y: 486, s: 0.38 };

export const D02MentalStudy: React.FC = () => {
  const { now } = useClock();

  // ---- Phase A: the hypothesis
  const aOut = ramp(now, 1347.3, 1348.1);
  const frame = ramp(now, 1332.25, 1333.0) * (1 - aOut);
  const wordA = pop(now, 1337.87, 0.6);
  const wordB = pop(now, 1339.29, 0.6);
  const brainA = ramp(now, 1340.05, 1340.9, EASE.out) * (1 - aOut);
  const recruit = ramp(now, 1340.6, 1341.6);
  const netA = ramp(now, 1341.51, 1342.65);
  const thinker = ramp(now, 1344.6, 1345.4, EASE.out) * (1 - aOut);
  const thinkArrow = ramp(now, 1345.6, 1346.6);
  const same = pop(now, 1346.21, 0.6);
  const pulse = 0.82 + 0.18 * Math.sin(now * 3.2);

  // ---- Phase B: the study card
  const cardIn = ramp(now, 1347.75, 1348.5, EASE.out);
  const rowsAt = [1348.3, 1349.3, 1351.61, 1354.93, 1366.07, 1392.54, 1401.0, 1402.6];
  const rows = [
    "אילו מערכות מוח משתתפות בעיבוד מושגים של מצבים מנטליים?",
    "יגויסו רשת המנטליזציה ומערכות שפה ותנועה",
    "החלטה לקסיקלית (מילה / לא-מילה) בתוך סורק fMRI",
    "מושגים של מצבים מנטליים מול מושגים של אסוציאציות לשוניות – כולם מופשטים",
    "פעילות fMRI, והחפיפה שלה עם מפות של מטלות מיפוי",
    "חפיפה עם מנטליזציה (פרקוניאוס, TPJ), שפה ותנועות שפתיים",
    "תמיכה בעיגון: מושגים מנטליים מגייסים מערכות חווייתיות",
    "חפיפה היא מתאם – לא הוכחה שהאזורים הכרחיים להבנה",
  ].map((text, q) => ({ q, text, p: ramp(now, rowsAt[q], rowsAt[q] + 0.6) }));
  let active = -1;
  rowsAt.forEach((t, i) => {
    if (now >= t) active = i;
  });

  // LDT block
  const ldt = ramp(now, 1351.61, 1352.3, EASE.out) * (1 - ramp(now, 1365.3, 1366.0));
  const scan = pop(now, 1353.77, 0.6);
  const condMent = ramp(now, 1355.6, 1356.3);
  const condVA = ramp(now, 1363.49, 1364.2);
  const vs = ramp(now, 1359.6, 1360.2);

  // Localizers
  const locHead = ramp(now, 1366.07, 1366.8) * (1 - ramp(now, 1384.55, 1385.3));
  const locUp = ramp(now, 1384.55, 1385.8);
  const cardsY = lerp(318, 150, locUp);
  const groupMent = ramp(now, 1369.91, 1370.6);
  const groupLang = ramp(now, 1374.93, 1375.6);
  const groupMot = ramp(now, 1381.19, 1381.9);
  const locOut = ramp(now, 1403.9, 1404.4);

  // Overlap question (Venn)
  const venn = ramp(now, 1386.2, 1387.0) * (1 - ramp(now, 1392.2, 1392.9));
  const lens = ramp(now, 1388.61, 1389.4);
  const vennCol = mixHex(mixHex(MOD.mental, MOD.language, ramp(now, 1389.6, 1390.4)), MOD.motor, ramp(now, 1390.8, 1391.6));

  // Results on schematic brains
  const brains = ramp(now, 1392.6, 1393.4, EASE.out);
  const rings = ramp(now, 1393.2, 1394.2);
  const fPrec = ramp(now, 1396.87, 1397.5);
  const fTpj = ramp(now, 1397.85, 1398.5);
  const fLang = ramp(now, 1399.95, 1400.6);
  const fLip = ramp(now, 1401.33, 1402.0);
  const ringW = 0.85 * rings;

  const lateralActs = [
    { r: "tpj" as const, color: MOD.mental, a: fTpj * pulse },
    { r: "auditory" as const, color: MOD.language, a: fLang * 0.9 },
    { r: "mtg" as const, color: MOD.language, a: fLang * 0.9 },
    { r: "cerebellum" as const, color: MOD.language, a: fLang * 0.55 },
    { r: "motorMouth" as const, color: MOD.motor, a: fLip * pulse },
    { r: "tpj" as const, color: "#FFFFFF", a: ringW, ring: true, scale: 1.18 },
    { r: "mtg" as const, color: "#FFFFFF", a: ringW, ring: true, scale: 1.12 },
    { r: "motorMouth" as const, color: "#FFFFFF", a: ringW, ring: true, scale: 1.25 },
  ];
  const medialActs = [
    { r: "precuneus" as const, color: MOD.mental, a: fPrec * pulse },
    { r: "precuneus" as const, color: "#FFFFFF", a: ringW, ring: true, scale: 1.18 },
  ];

  const svg = (
    <>
      <Backdrop now={now} tint="#2E2A72" glowX={420} />

      {/* Phase A */}
      <g opacity={frame}>
        <rect x={150} y={250} width={210} height={200} rx={20} fill={C.surface} stroke={MOD.mental} strokeWidth={2} opacity={clamp(wordA)} />
        <Brain
          x={640}
          y={370}
          s={0.42}
          opacity={brainA}
          acts={[
            { r: "tpj", color: MOD.mental, a: netA * pulse },
            { r: "lpfc", color: MOD.mental, a: netA * 0.75 },
            { r: "sfg", color: MOD.mental, a: netA * 0.6 },
          ]}
        />
        <Arrow x1={370} y1={350} x2={500} y2={350} bend={-0.18} color={MOD.mental} p={recruit * brainA} dash="10 8" w={4} />
        <g opacity={thinker}>
          <Person x={1050} y={560} s={0.8} body="#3FA79A" skin={C.skin[2]} hair="#2A1C14" hairStyle="curly" expr="think" blink={blinkAt(now, 5)} face={-1} />
          <Bubble x={880} y={230} w={200} h={130} tx={1030} ty={392} p={ramp(now, 1344.87, 1345.5)} fill={C.surface} stroke={MOD.mental}>
            <g transform="translate(980 295)">
              <Person x={-10} y={46} s={0.42} body="#D65A5A" skin={C.skin[1]} hair="#3A2218" hairStyle="long" blink={blinkAt(now, 9)} />
              <QMark x={56} y={-22} s={0.36} c={MOD.mental} />
            </g>
          </Bubble>
        </g>
        <Arrow x1={985} y1={470} x2={840} y2={415} bend={0.15} color={MOD.mental} p={thinkArrow * thinker} dash="10 8" w={4} />
      </g>

      {/* LDT */}
      <g opacity={ldt}>
        <Scanner x={170} y={235} s={0.55} bed={1 - ramp(now, 1353.9, 1355.0) * 0.6} o={clamp(scan)} />
        <LexScreen x={540} y={205} s={0.72} now={now} trials={TRIALS} showButton={0} />
      </g>

      {/* Localizer cards */}
      <g opacity={1 - locOut}>
        {LOC.map((L, i) => {
          const k = pop(now, L.at, 0.6);
          if (k <= 0.001) return null;
          const x = cardX(i);
          return (
            <g key={L.key} transform={`translate(${x} ${cardsY}) scale(${Math.max(0.001, Math.min(k, 1.05))})`} opacity={clamp(k)}>
              <rect x={-CW / 2} y={-CH / 2} width={CW} height={CH} rx={16} fill={C.surface} stroke={L.color} strokeWidth={2.5} />
              {L.key === "story" && (
                <g>
                  <Book x={-10} y={-22} s={0.62} />
                  <QMark x={42} y={-52} s={0.34} c={MOD.mental} />
                </g>
              )}
              {L.key === "assoc" && <rect x={-54} y={-64} width={108} height={70} rx={14} fill={C.surface2} stroke={MOD.language} strokeWidth={1.5} />}
              {L.key === "months" && <rect x={-54} y={-64} width={108} height={70} rx={14} fill={C.surface2} stroke={MOD.language} strokeWidth={1.5} />}
              {L.key === "hand" && (
                <g>
                  <Hand x={6} y={-26} s={0.55} c={C.skin[2]} />
                  <Ball x={-14} y={-14} s={0.62} c={MOD.motor} squeeze={0.5 + 0.5 * Math.sin(now * 5)} />
                </g>
              )}
              {L.key === "lips" && <Lips x={0} y={-28} s={1.05} c={MOD.motor} open={0.5 + 0.5 * Math.sin(now * 6.3)} />}
            </g>
          );
        })}
      </g>

      {/* Venn: does the concept map overlap with each localizer map? */}
      <g opacity={venn}>
        <defs>
          <clipPath id="d02lens">
            <circle cx={LX - 55} cy={470} r={105} />
          </clipPath>
        </defs>
        <circle cx={LX + 55} cy={470} r={105} fill={vennCol} opacity={0.35} />
        <circle cx={LX + 55} cy={470} r={105} fill="none" stroke={vennCol} strokeWidth={3} />
        <g clipPath="url(#d02lens)">
          <circle cx={LX + 55} cy={470} r={105} fill={vennCol} opacity={0.55 * lens} />
        </g>
        <circle cx={LX - 55} cy={470} r={105} fill="none" stroke="#fff" strokeWidth={3.5} strokeDasharray="12 8" />
      </g>

      {/* Results */}
      <g opacity={brains * (1 - locOut)}>
        <Brain {...LB} view="lateral" acts={lateralActs} />
        <Brain {...MB} view="medial" acts={medialActs} />
        <RegionLeader r="tpj" bx={LB.x} by={LB.y} bs={LB.s} p={fTpj} dx={60} dy={-120} color={MOD.mental} />
        <RegionLeader r="motorMouth" bx={LB.x} by={LB.y} bs={LB.s} p={fLip} dx={-80} dy={-128} color={MOD.motor} />
        <RegionLeader r="mtg" bx={LB.x} by={LB.y} bs={LB.s} p={fLang} dx={-30} dy={96} color={MOD.language} />
        <RegionLeader r="precuneus" bx={MB.x} by={MB.y} bs={MB.s} p={fPrec} dx={20} dy={-110} color={MOD.mental} />
        {/* legend symbols */}
        <g opacity={rings}>
          <ellipse cx={760} cy={690} rx={15} ry={10} fill="none" stroke="#fff" strokeWidth={2.5} strokeDasharray="6 4" />
          <ellipse cx={420} cy={690} rx={15} ry={10} fill={MOD.mental} opacity={0.85} />
        </g>
      </g>
    </>
  );

  return (
    <Stage svg={svg}>
      {/* Phase A */}
      <T x={640} y={70} size={26} color={C.muted} opacity={frame}>
        לפי מסגרת הייצוגים המרובים
      </T>
      <T x={255} y={318} size={44} weight={700} color={MOD.mental} scale={Math.max(0.001, wordA)} opacity={clamp(wordA) * frame}>
        אמונה
      </T>
      <T x={255} y={392} size={44} weight={700} color={MOD.mental} scale={Math.max(0.001, wordB)} opacity={clamp(wordB) * frame}>
        ציפייה
      </T>
      <T x={435} y={300} size={21} color={MOD.mental} opacity={recruit * frame}>
        עשוי לגייס
      </T>
      <T x={640} y={530} size={22} color={C.muted} opacity={brainA * netA}>
        מערכות של מנטליזציה
      </T>
      <Pill x={640} y={600} text="חלק מאותן מערכות" color={MOD.mental} size={22} opacity={clamp(same) * frame} scale={Math.max(0.001, same)} />
      <T x={1050} y={640} size={20} color={C.muted} opacity={thinker * ramp(now, 1345.4, 1346.0)}>
        חשיבה על מה שאחרים חושבים
      </T>

      {/* Study card */}
      <StudyCard x={1262} y={20} w={400} size={15.5} opacity={cardIn} title="מושגים מנטליים ב-fMRI" cite="Trumpp, Ulrich & Kiefer (2024)" rows={rows} active={active} accent={MOD.mental} />

      {/* LDT labels */}
      <T x={540} y={355} size={21} color={C.muted} opacity={ldt * ramp(now, 1352.0, 1352.6)}>
        מילה או לא-מילה?
      </T>
      <T x={170} y={330} size={22} weight={700} color={C.text} opacity={ldt * clamp(scan)}>
        fMRI
      </T>
      <LexText x={540} y={205} s={0.72} now={now} trials={TRIALS} opacity={ldt} />
      <Pill x={590} y={438} text="מצבים מנטליים" color={MOD.mental} size={20} opacity={condMent * ldt} />
      <Pill x={240} y={438} text="אסוציאציות לשוניות" color={MOD.language} size={20} opacity={condVA * ldt} />
      <T x={415} y={438} size={22} color={C.muted} opacity={vs * ldt}>
        מול
      </T>
      {["אמונה", "ציפייה", "מחשבה"].map((w, i) => (
        <T key={w} x={590} y={492 + i * 44} size={26} weight={600} color={MOD.mental} opacity={ramp(now, 1356.3 + i * 0.5, 1356.9 + i * 0.5) * ldt}>
          {w}
        </T>
      ))}
      {["עיקרון", "שיטה", "מערכת"].map((w, i) => (
        <T key={w} x={240} y={492 + i * 44} size={26} weight={600} color={MOD.language} opacity={ramp(now, 1363.9 + i * 0.35, 1364.5 + i * 0.35) * ldt}>
          {w}
        </T>
      ))}
      <T x={415} y={626} size={18} color={C.muted} opacity={ramp(now, 1360.05, 1360.7) * ldt}>
        שתי הקבוצות – מושגים מופשטים
      </T>
      <Note kind="example" text="מילים לדוגמה – לא רשימת הגירויים של המחקר" opacity={ldt} x={820} />

      {/* Localizer texts */}
      <Term x={LX} y={92} he="מטלות מיפוי" en="Localizer tasks" size={34} opacity={locHead} />
      <T x={LX} y={135} size={18} color={C.muted} opacity={locHead * ramp(now, 1366.33, 1367.0)}>
        מיפוי נפרד של אזורי המוח בכל פעולה
      </T>
      <T x={cardX(0)} y={cardsY - CH / 2 - 22} size={19} weight={700} color={MOD.mental} opacity={groupMent * (1 - locOut)}>
        מנטליזציה
      </T>
      <T x={(cardX(1) + cardX(2)) / 2} y={cardsY - CH / 2 - 22} size={19} weight={700} color={MOD.language} opacity={groupLang * (1 - locOut)}>
        שפה
      </T>
      <T x={(cardX(3) + cardX(4)) / 2} y={cardsY - CH / 2 - 22} size={19} weight={700} color={MOD.motor} opacity={groupMot * (1 - locOut)}>
        תנועה
      </T>
      {LOC.map((L, i) => {
        const k = clamp(pop(now, L.at, 0.6)) * (1 - locOut);
        if (k <= 0.001) return null;
        return (
          <T key={L.key} x={cardX(i)} y={cardsY + 52} size={16} weight={600} color={L.color} maxW={CW - 16} lineHeight={1.15} opacity={k}>
            {L.he}
          </T>
        );
      })}
      {/* Card contents that are text */}
      {(() => {
        const k = clamp(pop(now, LOC[1].at, 0.6)) * (1 - locOut);
        if (k <= 0.001) return null;
        return (
          <div dir="rtl" style={{ position: "absolute", left: cardX(1), top: cardsY - 29, transform: "translate(-50%,-50%)", fontFamily: FONT, textAlign: "center", opacity: k }}>
            <div style={{ fontSize: 17, fontWeight: 700, color: C.text }}>פרי:</div>
            <div style={{ fontSize: 15, color: MOD.language, opacity: ramp(now, 1378.0, 1378.6) }}>תפוח, בננה…</div>
          </div>
        );
      })()}
      {(() => {
        const k = clamp(pop(now, LOC[2].at, 0.6)) * (1 - locOut);
        if (k <= 0.001) return null;
        return (
          <div dir="rtl" style={{ position: "absolute", left: cardX(2), top: cardsY - 29, transform: "translate(-50%,-50%)", fontFamily: FONT, textAlign: "center", opacity: k, width: 100 }}>
            {MONTHS.map((m, j) => (
              <span key={m} style={{ fontSize: 15, color: j === 0 ? C.text : MOD.language, opacity: ramp(now, 1379.6 + j * 0.35, 1379.9 + j * 0.35) }}>
                {m}
                {j < MONTHS.length - 1 ? ", " : "…"}
              </span>
            ))}
          </div>
        );
      })()}

      {/* Venn labels */}
      <T x={LX - 112} y={470} size={17} color={C.text} maxW={92} lineHeight={1.15} opacity={venn}>
        פעילות למושגים מנטליים
      </T>
      <T x={LX + 112} y={470} size={17} color={C.text} maxW={92} lineHeight={1.15} opacity={venn}>
        פעילות במטלת מיפוי
      </T>
      <T x={LX} y={612} size={24} weight={700} color={C.text} opacity={venn * lens}>
        חפיפה?
      </T>

      {/* Results labels */}
      <RegionTag r="tpj" bx={LB.x} by={LB.y} bs={LB.s} p={fTpj * (1 - locOut)} dx={60} dy={-120} color={MOD.mental} he="TPJ" en="צומת רקתי-קודקודי" size={17} />
      <RegionTag r="motorMouth" bx={LB.x} by={LB.y} bs={LB.s} p={fLip * (1 - locOut)} dx={-80} dy={-128} color={MOD.motor} he="תנועות שפתיים" en="Precentral gyrus" size={17} />
      <RegionTag r="mtg" bx={LB.x} by={LB.y} bs={LB.s} p={fLang * (1 - locOut)} dx={-30} dy={96} color={MOD.language} he="אזורי שפה" en="Superior / middle temporal gyrus" size={17} />
      <RegionTag r="precuneus" bx={MB.x} by={MB.y} bs={MB.s} p={fPrec * (1 - locOut)} dx={20} dy={-110} color={MOD.mental} he="פרקוניאוס" en="Precuneus" size={17} />
      <T x={LB.x} y={LB.y + 150} size={15} color={C.dim} opacity={brains * (1 - locOut) * (1 - fLang)}>
        מבט מהצד
      </T>
      <T x={MB.x} y={MB.y + 112} size={15} color={C.dim} opacity={brains * (1 - locOut)}>
        מבט פנימי
      </T>
      <T x={740} y={690} size={16} color={C.muted} anchor="right" opacity={rings * brains * (1 - locOut)}>
        מושגים מנטליים &gt; אסוציאציות
      </T>
      <T x={400} y={690} size={16} color={C.muted} anchor="right" opacity={rings * brains * (1 - locOut)}>
        מטלת מיפוי (צבע לפי מערכת)
      </T>
      <Note kind="schematic" text="מוח סכמטי – סיכום ממצאי Trumpp et al. (2024)" opacity={brains * (1 - locOut)} />
      <Note kind="illustration" text="מטלות המיפוי – איור להמחשה" opacity={locHead} x={820} />
    </Stage>
  );
};

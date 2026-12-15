import React from "react";
import { Backdrop } from "../art/Backdrop";
import { Brain, regionAt } from "../art/Brain";
import { Arrow, Gift, Lips } from "../art/d_props";
import { RegionLeader, RegionTag } from "../art/d_labels";
import { Cross, Heart, QMark } from "../art/icons";
import { Bubble, Person, blinkAt, talk } from "../art/Person";
import { Stage, useClock } from "../engine/scene";
import { EASE, bob, clamp, keys, pop, ramp } from "../engine/time";
import { C, FONT, MOD } from "../theme";
import { Note, Pill, T, Term } from "../ui/Text";

/**
 * 23:55–25:00. Why lip/mouth motor areas? A possible explanation: abstract
 * concepts are learned and sharpened through language. The child learning
 * "disappointment" from a conversation with an adult (word + inner
 * experience + situation), inner speech in adults, and the caveat that this
 * is a possible explanation, not proof.
 */

const B1 = { x: 380, y: 370, s: 0.55 };
const FLOOR = 612;
const KID = { x: 470, s: 0.66, body: "#7B8CE0", skin: C.skin[2], hair: "#4A2E1C" };
const ADULT = { body: "#2F8F9D", skin: C.skin[3], hair: "#1E1830" };
const B4 = { x: 930, y: 360, s: 0.5 };

// Triangle of what the child links together.
const N_WORD = { x: 560, y: 232 };
const N_SIT = { x: 282, y: 250 };
const N_FEEL = { x: 360, y: 488 };

export const D04InnerSpeech: React.FC = () => {
  const { now } = useClock();
  const pulse = 0.8 + 0.2 * Math.sin(now * 3.4);

  // ---- Beat 1–2: the question and one possible answer
  const b1Out = ramp(now, 1451.7, 1452.4);
  const qTitle = ramp(now, 1435.0, 1435.7) * (1 - b1Out);
  const brain1 = ramp(now, 1435.2, 1436.0, EASE.out) * (1 - b1Out);
  const mouthGlow = ramp(now, 1435.6, 1436.4);
  const q1 = pop(now, 1436.3, 0.6);
  const word = pop(now, 1441.79, 0.6);
  const toLips = ramp(now, 1443.47, 1444.4);
  const lipsIn = pop(now, 1443.9, 0.6);
  const q2 = pop(now, 1444.6, 0.6);
  const possible = pop(now, 1445.41, 0.6);
  const viaLang = ramp(now, 1448.97, 1449.8);

  // ---- Beat 3: the child and "disappointment"
  const story = ramp(now, 1452.2, 1453.0) * (1 - ramp(now, 1473.4, 1474.1));
  const whatIs = ramp(now, 1454.69, 1455.3);
  const expect = pop(now, 1455.8, 0.6);
  const cross = pop(now, 1457.05, 0.5);
  const sad = ramp(now, 1457.1, 1457.8);
  const noName = pop(now, 1458.71, 0.5);
  const adultX = keys(now, [
    [1460.5, 1420],
    [1461.65, 850],
  ]);
  const adultWalking = now > 1460.5 && now < 1461.65;
  const say = ramp(now, 1461.8, 1462.4) * (1 - ramp(now, 1468.3, 1468.9));
  const line1 = ramp(now, 1463.6, 1464.2);
  const line2 = ramp(now, 1466.29, 1466.8);
  const named = pop(now, 1467.47, 0.6);
  const tri = ramp(now, 1468.71, 1469.9);
  const lWord = ramp(now, 1470.29, 1470.8);
  const lFeel = ramp(now, 1470.83, 1471.4);
  const lSit = ramp(now, 1472.17, 1472.7);
  const kidExpr = sad > 0.5 ? (named > 0.5 ? "think" : "sad") : expect > 0.5 ? "happy" : "neutral";

  // ---- Beat 4: inner speech in adults
  const b4 = ramp(now, 1474.0, 1474.8, EASE.out);
  const b4Dim = 1 - 0.5 * ramp(now, 1490.6, 1491.3);
  const inner = ramp(now, 1475.2, 1476.0);
  const innerTerm = pop(now, 1475.7, 0.7);
  const brain4 = ramp(now, 1481.87, 1482.6, EASE.out);
  const arrow4 = ramp(now, 1482.3, 1483.3);
  const speechSys = ramp(now, 1484.29, 1485.0);
  const acq = ramp(now, 1488.47, 1489.1);

  // ---- Beat 5: caveat
  const okExp = pop(now, 1492.11, 0.6);
  const notProof = pop(now, 1493.91, 0.6);

  const mm = regionAt("motorMouth", B1.x, B1.y, B1.s);

  const svg = (
    <>
      <Backdrop now={now} tint="#3A2A66" />

      {/* Beat 1–2 */}
      <g opacity={1 - b1Out}>
        <Brain {...B1} opacity={brain1} acts={[{ r: "motorMouth", color: MOD.motor, a: mouthGlow * pulse, scale: 1.2 }]} />
        <QMark x={mm.x - 70} y={mm.y - 120 + bob(now, 1, 4)} s={0.6 * Math.max(0.001, q1)} c={MOD.motor} o={clamp(q1) * brain1} />
        <Arrow x1={930} y1={300} x2={930} y2={405} bend={0.25} color={C.muted} p={toLips} dash="9 7" w={3.5} />
        <Lips x={930} y={470} s={1.5 * Math.max(0.001, Math.min(1.05, lipsIn))} c={MOD.motor} open={0.4 + 0.3 * Math.sin(now * 4)} />
        <QMark x={1050} y={380 + bob(now, 3, 4)} s={0.55 * Math.max(0.001, q2)} c={C.text} o={clamp(q2)} />
      </g>

      {/* Beat 3: story */}
      <g opacity={story}>
        <line x1={60} y1={FLOOR} x2={1220} y2={FLOOR} stroke={C.line} strokeWidth={3} />
        {/* triangle links */}
        {tri > 0 && (
          <g stroke={C.text} strokeWidth={2.5} strokeDasharray="8 7" opacity={0.55 * tri} fill="none">
            <line x1={N_WORD.x} y1={N_WORD.y} x2={N_WORD.x + (N_SIT.x - N_WORD.x) * tri} y2={N_WORD.y + (N_SIT.y - N_WORD.y) * tri} />
            <line x1={N_SIT.x} y1={N_SIT.y} x2={N_SIT.x + (N_FEEL.x - N_SIT.x) * tri} y2={N_SIT.y + (N_FEEL.y - N_SIT.y) * tri} />
            <line x1={N_FEEL.x} y1={N_FEEL.y} x2={N_FEEL.x + (N_WORD.x - N_FEEL.x) * tri} y2={N_FEEL.y + (N_WORD.y - N_FEEL.y) * tri} />
          </g>
        )}
        {/* inner feeling */}
        <circle cx={KID.x} cy={FLOOR - 90} r={70 * sad} fill={MOD.emotion} opacity={0.16 * sad} />
        <Heart x={N_FEEL.x} y={N_FEEL.y} s={0.62 * sad} c={MOD.emotion} o={sad} />
        <Person
          x={KID.x}
          y={FLOOR}
          s={KID.s}
          body={KID.body}
          skin={KID.skin}
          hair={KID.hair}
          hairStyle="curly"
          expr={kidExpr}
          face={named > 0.5 || adultX < 1200 ? 1 : 0}
          blink={blinkAt(now, 4)}
        />
        <Bubble x={170} y={170} w={224} h={160} tx={448} ty={462} p={clamp(expect)} fill={C.bgLift} stroke={C.line}>
          <Gift x={N_SIT.x} y={N_SIT.y + 6} s={1.05} />
          <Cross x={N_SIT.x + 48} y={N_SIT.y - 34} s={0.8 * Math.max(0.001, cross)} o={clamp(cross)} />
        </Bubble>
        {/* empty / named word box */}
        <g opacity={clamp(noName)}>
          <rect x={N_WORD.x - 78} y={N_WORD.y - 30} width={156} height={60} rx={14} fill={C.surface} stroke={MOD.language} strokeWidth={2.5} strokeDasharray={named > 0.5 ? undefined : "8 6"} />
        </g>
        <Person
          x={adultX}
          y={FLOOR + (adultWalking ? -Math.abs(Math.sin(now * 9)) * 6 : 0)}
          s={0.98}
          body={ADULT.body}
          skin={ADULT.skin}
          hair={ADULT.hair}
          hairStyle="bun"
          face={-1}
          expr={say > 0.1 ? "talk" : "neutral"}
          mouth={talk(now, 1462.0, 1467.0, 2)}
          blink={blinkAt(now, 8)}
          armL={say > 0.1 ? 40 : 8}
          elbowL={say > 0.1 ? -30 : 0}
        />
        <Bubble x={700} y={186} w={380} h={128} tx={820} ty={395} p={say} thought={false} fill={C.bgLift} stroke={C.line} />
      </g>

      {/* Beat 4: inner speech */}
      <g opacity={b4 * b4Dim}>
        <Person x={330} y={FLOOR} s={1} body={ADULT.body} skin={ADULT.skin} hair={ADULT.hair} hairStyle="bun" face={1} expr="think" blink={blinkAt(now, 6)} />
        <Bubble x={150} y={150} w={300} h={170} tx={330} ty={390} p={inner} fill={C.bgLift} stroke={MOD.language}>
          <g transform="translate(300 235)">
            {[0, 1, 2].map((i) => (
              <rect key={i} x={-110 + (i === 2 ? 40 : 0)} y={-52 + i * 26} width={(i === 2 ? 110 : 160) * ramp(now, 1476.0 + i * 0.5, 1476.6 + i * 0.5)} height={10} rx={5} fill={MOD.language} opacity={0.85} />
            ))}
            <Lips x={86} y={-26} s={0.62} c={MOD.motor} open={0.25 + 0.2 * Math.sin(now * 5)} />
            <QMark x={-70} y={40} s={0.3} c={C.muted} o={ramp(now, 1479.45, 1480.0)} />
          </g>
        </Bubble>
        <Arrow x1={470} y1={260} x2={720} y2={300} bend={-0.18} color={C.muted} p={arrow4} dash="9 7" w={3.5} />
        <Brain
          {...B4}
          opacity={brain4}
          acts={[
            { r: "motorMouth", color: MOD.motor, a: speechSys * pulse, scale: 1.15 },
            { r: "ifg", color: MOD.language, a: speechSys * 0.85 },
            { r: "auditory", color: MOD.language, a: speechSys * 0.85 },
          ]}
        />
        <RegionLeader r="motorMouth" bx={B4.x} by={B4.y} bs={B4.s} p={speechSys} dx={20} dy={-150} color={MOD.motor} />
        <RegionLeader r="ifg" bx={B4.x} by={B4.y} bs={B4.s} p={speechSys} dx={-90} dy={150} color={MOD.language} />
      </g>
    </>
  );

  return (
    <Stage svg={svg}>
      {/* Beat 1–2 */}
      <T x={640} y={70} size={34} weight={700} opacity={qTitle}>
        למה דווקא אזורי תנועת השפתיים?
      </T>
      <T x={mm.x} y={mm.y + 200} size={18} color={MOD.motor} opacity={brain1 * mouthGlow}>
        קליפה מוטורית – פה ושפתיים
      </T>
      <T x={930} y={262} size={46} weight={700} color={MOD.mental} scale={Math.max(0.001, word)} opacity={clamp(word) * (1 - b1Out)}>
        ציפייה
      </T>
      <Pill x={640} y={140} text="הסבר אפשרי" color={C.text} size={22} opacity={clamp(possible) * (1 - b1Out)} scale={Math.max(0.001, possible)} />
      <T x={640} y={640} size={27} opacity={viaLang * (1 - b1Out)}>
        <span>מושגים מופשטים רבים נלמדים ומתחדדים </span>
        <span style={{ color: MOD.language, fontWeight: 700 }}>דרך שפה</span>
      </T>

      {/* Beat 3 */}
      <T x={640} y={70} size={34} weight={700} opacity={whatIs * story}>
        מהי אכזבה?
      </T>
      <T x={N_WORD.x} y={N_WORD.y} size={34} weight={700} color={MOD.language} opacity={story * clamp(noName) * (1 - clamp(named))}>
        ?
      </T>
      <T x={N_WORD.x} y={N_WORD.y} size={32} weight={700} color={MOD.language} scale={Math.max(0.001, named)} opacity={story * clamp(named)}>
        אכזבה
      </T>
      {say > 0.01 && (
        <div dir="rtl" style={{ position: "absolute", left: 890, top: 250, transform: "translate(-50%,-50%)", fontFamily: FONT, textAlign: "center", opacity: story * say, width: 350 }}>
          <div style={{ fontSize: 23, color: C.text, opacity: line1, lineHeight: 1.3 }}>
            הרגשת ככה כי <span style={{ color: MOD.mental }}>ציפית</span> שמשהו יקרה,
          </div>
          <div style={{ fontSize: 23, color: C.text, opacity: line2, lineHeight: 1.3 }}>והוא לא קרה.</div>
        </div>
      )}
      <T x={N_WORD.x} y={N_WORD.y + 52} size={19} weight={600} color={MOD.language} opacity={lWord * story}>
        המילה
      </T>
      <T x={N_FEEL.x - 10} y={N_FEEL.y + 46} size={19} weight={600} color={MOD.emotion} opacity={lFeel * story}>
        החוויה הפנימית
      </T>
      <T x={N_SIT.x} y={N_SIT.y + 110} size={19} weight={600} color={C.text} opacity={lSit * story}>
        הסיטואציה
      </T>
      <Note kind="illustration" text="סיפור להמחשה – לא נתון מהמאמר" opacity={story} />

      {/* Beat 4 */}
      <Term x={640} y={66} he="דיבור פנימי" en="Inner speech" size={40} color={C.text} opacity={clamp(innerTerm) * b4} scale={Math.max(0.001, innerTerm)} />
      <RegionTag r="motorMouth" bx={B4.x} by={B4.y} bs={B4.s} p={speechSys * b4Dim} dx={20} dy={-150} color={MOD.motor} he="תנועות פה ושפתיים" en="Precentral gyrus (mouth)" size={18} />
      <RegionTag r="ifg" bx={B4.x} by={B4.y} bs={B4.s} p={speechSys * b4Dim} dx={-90} dy={150} color={MOD.language} he="אזורי שפה" en="Language areas" size={18} />
      <T x={B4.x} y={B4.y + 210} size={21} color={C.muted} opacity={acq * (1 - ramp(now, 1490.6, 1491.2))} maxW={460}>
        ייתכן שזה משקף חלק מהאופן שבו מושגים כאלה נרכשים ומעובדים
      </T>
      <Note kind="schematic" text="מוח סכמטי – מיקומים משוערים" opacity={b4 * (1 - clamp(okExp))} />

      {/* Beat 5 */}
      <Pill x={700} y={560} text="הסבר אפשרי לממצאים" color={C.text} size={24} opacity={clamp(okExp)} scale={Math.max(0.001, okExp)} />
      <Pill x={700} y={622} text="לא הוכחה שדיבור פנימי הוא המנגנון היחיד" color={C.warn} size={24} opacity={clamp(notProof)} scale={Math.max(0.001, notProof)} />
    </Stage>
  );
};

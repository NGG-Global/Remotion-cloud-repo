import React from "react";
import { Backdrop, popT } from "../art/Backdrop";
import { Brain } from "../art/Brain";
import { BrainLayer, Blob, OverlapCore, READ, ReadBlob, SqueezeHand } from "../art/c_art";
import { Doc, Eye, Hand, Monitor, Photo, Scanner } from "../art/icons";
import { LexScreen, LexText, type Trial } from "../art/Tasks";
import { Stage, useClock } from "../engine/scene";
import { EASE, bob, clamp, lerp, pop, ramp, win } from "../engine/time";
import { C, MOD } from "../theme";
import { Note, Pill, T } from "../ui/Text";
import { StudyCard } from "../ui/StudyCard";

/**
 * 16:20–17:59. Harpaintner, Sim, Trumpp, Ulrich & Kiefer (2020): 32 motor
 * and 32 visual abstract concepts, chosen in advance from the property
 * listing norms; go/no-go lexical decision in the scanner; hand-movement and
 * picture-viewing localizers. Motor concepts overlapped hand-movement areas
 * (left pre/postcentral gyrus); visual concepts overlapped picture-viewing
 * areas (fusiform and lingual gyrus), at a more lenient threshold.
 */

const TRIALS: Trial[] = [
  { at: 1015.6, text: "מאבק", word: true },
  { at: 1017.3, text: "פלוגרת", word: false },
  { at: 1019.0, text: "יופי", word: true },
  { at: 1020.7, text: "גלסוף", word: false },
  { at: 1022.4, text: "מאבק", word: true },
  { at: 1024.1, text: "שומרץ", word: false },
  { at: 1025.8, text: "יופי", word: true },
];

const AX = 440; // centre of the animation area (the card holds the right side)

const Tiles: React.FC<{ x: number; y: number; color: string; at: number; now: number; s?: number }> = ({ x, y, color, at, now, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {Array.from({ length: 32 }).map((_, i) => {
      const col = i % 8;
      const row = Math.floor(i / 8);
      const k = pop(now, at + i * 0.04, 0.35);
      if (k <= 0) return null;
      return <rect key={i} x={-116 + col * 30 - 12 * (k - 1)} y={row * 24} width={24 * k} height={16} rx={5} fill={color} opacity={0.85} />;
    })}
  </g>
);

export const C03Harpaintner: React.FC = () => {
  const { now } = useClock();

  const card = ramp(now, 980.2, 981.0, EASE.out);
  const intro = win(now, 980.2, 1001.4, 0.5, 0.5);
  const eyeIn = pop(now, 984.9, 0.6);
  const handIn = pop(now, 985.9, 0.6);
  const iconsOut = ramp(now, 988.8, 989.5);

  // P1–P2: the two sets and where they came from
  const groupsIn = ramp(now, 989.6, 990.4, EASE.out);
  const groupsUp = ramp(now, 1014.4, 1015.4);
  const groupsOut = ramp(now, 1047.6, 1048.4);
  const gS = lerp(1, 0.55, groupsUp);
  const gY = lerp(150, 92, groupsUp);
  const motorWord = pop(now, 994.1, 0.6);
  const visualWord = pop(now, 999.9, 0.6);
  const docIn = pop(now, 1003.5, 0.6);
  const docOut = ramp(now, 1013.8, 1014.6);
  const arrows = ramp(now, 1004.0, 1005.2);
  const prior = pop(now, 1007.9, 0.6);
  const notAfter = ramp(now, 1012.4, 1013.1);

  // P3: lexical decision with go/no-go
  const task = ramp(now, 1014.8, 1015.6, EASE.out) * (1 - ramp(now, 1028.2, 1028.9));
  const noPress = win(now, 1021.7, 1028.4, 0.4, 0.4);

  // P4: localizers
  const loc = ramp(now, 1029.6, 1030.4, EASE.out) * (1 - ramp(now, 1035.8, 1036.5));
  const locHand = pop(now, 1033.0, 0.6);
  const locPic = pop(now, 1034.3, 0.6);
  const sq = (Math.sin(now * 5) + 1) / 2;

  // P5: the prediction
  const pred = ramp(now, 1036.3, 1037.1, EASE.out) * (1 - ramp(now, 1047.4, 1048.1));
  const predM = ramp(now, 1039.9, 1041.0);
  const predV = ramp(now, 1044.8, 1046.0);

  // P6: results
  const res = ramp(now, 1048.0, 1048.9, EASE.out);
  const mRead = ramp(now, 1051.5, 1052.4);
  const mLoc = ramp(now, 1055.4, 1056.4);
  const mOv = ramp(now, 1056.9, 1057.8);
  const vRead = ramp(now, 1058.9, 1059.8);
  const vLoc = ramp(now, 1061.6, 1062.6);
  const vOv = ramp(now, 1062.8, 1063.7) * 0.8;
  const lenient = ramp(now, 1063.9, 1064.6);
  const both = ramp(now, 1068.0, 1068.8);
  const differ = ramp(now, 1075.4, 1076.2);

  const mX = 650;
  const vX = 230;
  const bY = 370;
  const bS = 0.4;

  const rows = [
    { q: 0, text: "האם מושגים מופשטים מוטוריים וחזותיים מגייסים את המערכת המוטורית ואת מערכת הראייה?", p: ramp(now, 980.6, 981.4) },
    { q: 3, text: "32 מושגים מופשטים מוטוריים (כמו מאבק) מול 32 חזותיים (כמו יופי), שנבחרו מראש לפי מחקר הפקת התכונות", p: ramp(now, 989.8, 990.6) },
    { q: 2, text: "החלטה לקסיקלית ב-fMRI, בלי לחיצה על המילים הקריטיות; מטלות איתור: תנועות ידיים וצפייה בתמונות", p: ramp(now, 1014.8, 1015.6) },
    { q: 4, text: "פעילות מוחית (fMRI), והחפיפה שלה עם מפות מטלות האיתור", p: ramp(now, 1030.0, 1030.8) },
    { q: 1, text: "מושגים מוטוריים → מערכת מוטורית; מושגים חזותיים → מערכת הראייה", p: ramp(now, 1037.6, 1038.4) },
    { q: 5, text: "מוטוריים: חפיפה עם תנועות ידיים (פיתול קדם- ובתר-מרכזי משמאל). חזותיים: חפיפה עם צפייה בתמונות (פוזיפורמי ולינגואלי), בסף מקל יותר", p: ramp(now, 1050.8, 1051.6) },
    { q: 6, text: "מושגים מופשטים יכולים לגייס מערכות חושיות ומוטוריות, בהתאם לסוג התוכן שלהם", p: ramp(now, 1068.0, 1068.8) },
    { q: 7, text: "החפיפה היא ממצא מִתאמי: היא אינה מראה שהפעילות הכרחית להבנה, וגם לא מתי היא מתרחשת", p: ramp(now, 1076.4, 1077.2) },
  ];
  const activeAt = [980.6, 989.8, 1014.8, 1030.0, 1037.6, 1050.8, 1068.0, 1076.4];
  let active = -1;
  activeAt.forEach((t, i) => {
    if (now >= t) active = i;
  });

  return (
    <Stage
      svg={
        <>
          <Backdrop now={now} glowX={AX} />
          {/* perception / action */}
          {eyeIn > 0 && iconsOut < 1 && (
            <g opacity={1 - iconsOut}>
              <g transform={popT(600, 340, eyeIn)}>
                <circle r={92} fill={C.bgLift} stroke={MOD.sensory} strokeWidth={3} />
                <Eye s={1.2} c={MOD.sensory} />
              </g>
              {handIn > 0 && (
                <g transform={popT(280, 340, handIn)}>
                  <circle r={92} fill={C.bgLift} stroke={MOD.motor} strokeWidth={3} />
                  <Hand s={1.2} c={MOD.motor} />
                </g>
              )}
            </g>
          )}
          {/* P1: the two sets of 32 */}
          {groupsIn > 0 && groupsOut < 1 && (
            <g opacity={groupsIn * (1 - groupsOut)}>
              <Tiles x={lerp(650, 640, groupsUp)} y={gY + 55 * gS} color={MOD.motor} at={989.8} now={now} s={gS} />
              <Tiles x={lerp(250, 240, groupsUp)} y={gY + 55 * gS} color={MOD.sensory} at={996.3} now={now} s={gS} />
            </g>
          )}
          {/* P2: chosen in advance from the property-listing norms */}
          {docIn > 0 && docOut < 1 && (
            <g opacity={1 - docOut}>
              <g transform={popT(AX, 430, docIn)}>
                <Doc s={1.0} />
              </g>
              <line x1={AX + 30} y1={385} x2={lerp(AX + 30, 565, arrows)} y2={lerp(385, 338, arrows)} stroke={MOD.motor} strokeWidth={4} strokeDasharray="8 7" opacity={arrows} />
              <line x1={AX - 30} y1={385} x2={lerp(AX - 30, 315, arrows)} y2={lerp(385, 338, arrows)} stroke={MOD.sensory} strokeWidth={4} strokeDasharray="8 7" opacity={arrows} />
            </g>
          )}
          {/* P3: scanner + go/no-go */}
          {task > 0 && (
            <g opacity={task}>
              <g transform="translate(200 470) scale(0.7)">
                <Scanner bed={1} />
              </g>
              <LexScreen x={590} y={380} s={0.95} now={now} trials={TRIALS} dur={1.6} showButton={1} goOn="nonword" />
            </g>
          )}
          {/* P4: localizers */}
          {loc > 0 && (
            <g opacity={loc}>
              <g transform={popT(620, 420, locHand)}>
                <circle r={105} fill={C.bgLift} stroke={MOD.motor} strokeWidth={3} />
                <SqueezeHand x={0} y={-10} s={1.0} sq={sq} />
              </g>
              <g transform={popT(260, 420, locPic)}>
                <circle r={105} fill={C.bgLift} stroke={MOD.sensory} strokeWidth={3} />
                <Monitor s={0.55} y={-12}>
                  <Photo s={1.3} />
                </Monitor>
              </g>
            </g>
          )}
          {/* P5: prediction */}
          {pred > 0 && (
            <g opacity={pred}>
              <Brain
                x={AX}
                y={430}
                s={0.5}
                acts={[
                  { r: "motorHand", color: MOD.motor, a: predM, ring: true, scale: 1.1 },
                  { r: "visual", color: MOD.sensory, a: predV, ring: true },
                  { r: "ventralVisual", color: MOD.sensory, a: predV, ring: true },
                ]}
              />
              <line x1={318} y1={332} x2={lerp(318, 438, predM)} y2={lerp(330, 344, predM)} stroke={MOD.motor} strokeWidth={3} opacity={predM} />
              <line x1={752} y1={468} x2={lerp(752, 628, predV)} y2={lerp(470, 446, predV)} stroke={MOD.sensory} strokeWidth={3} opacity={predV} />
            </g>
          )}
          {/* P6: results – real experience vs reading the word */}
          {res > 0 && (
            <g opacity={res}>
              <Brain x={mX} y={bY + bob(now, 1, 2)} s={bS} />
              <BrainLayer x={mX} y={bY + bob(now, 1, 2)} s={bS}>
                <Blob r="motorHand" color={MOD.motor} a={mLoc} k={1.05} dx={4} dy={8} />
                <Blob r="somato" color={MOD.motor} a={mLoc * 0.9} k={0.95} dy={6} />
                <ReadBlob r="motorHand" a={mRead} k={0.95} dx={-14} dy={-44} />
                <OverlapCore x={514} y={140} rx={20} ry={30} rot={18} a={mOv} now={now} />
              </BrainLayer>
              <Brain x={vX} y={bY + bob(now, 2, 2)} s={bS} />
              <BrainLayer x={vX} y={bY + bob(now, 2, 2)} s={bS}>
                <Blob r="visual" color={MOD.sensory} a={vLoc} k={1.0} />
                <Blob r="ventralVisual" color={MOD.sensory} a={vLoc} k={1.05} />
                <ReadBlob r="ventralVisual" a={vRead} k={0.5} dx={-24} />
                <OverlapCore x={678} y={492} rx={16} ry={10} rot={-6} a={vOv} now={now} />
              </BrainLayer>
            </g>
          )}
        </>
      }
    >
      <StudyCard
        x={1266}
        y={18}
        w={380}
        title="מושגים מופשטים מוטוריים וחזותיים"
        cite="Harpaintner, Sim, Trumpp, Ulrich & Kiefer (2020) · fMRI"
        rows={rows}
        active={active}
        opacity={card}
        size={15}
      />
      <T x={600} y={470} size={24} weight={600} color={MOD.sensory} opacity={clamp(eyeIn) * (1 - iconsOut)}>
        תפיסה
      </T>
      <T x={280} y={470} size={24} weight={600} color={MOD.motor} opacity={clamp(handIn) * (1 - iconsOut)}>
        פעולה
      </T>
      <T x={AX} y={60} size={28} weight={600} opacity={intro} maxW={760}>
        מושגים מופשטים שמשמעותם קשורה לתפיסה או לפעולה
      </T>
      {/* set labels */}
      <T x={lerp(650, 640, groupsUp)} y={gY} size={lerp(48, 26, groupsUp)} weight={700} color={MOD.motor} scale={Math.max(0.001, motorWord)} opacity={clamp(motorWord) * (1 - groupsOut)}>
        מאבק
      </T>
      <T x={lerp(250, 240, groupsUp)} y={gY} size={lerp(48, 26, groupsUp)} weight={700} color={MOD.sensory} scale={Math.max(0.001, visualWord)} opacity={clamp(visualWord) * (1 - groupsOut)}>
        יופי
      </T>
      <T x={650} y={gY + 165 * gS} size={20} color={MOD.motor} opacity={groupsIn * (1 - groupsUp) * (1 - groupsOut)}>
        32 מושגים מוטוריים
      </T>
      <T x={250} y={gY + 165 * gS} size={20} color={MOD.sensory} opacity={ramp(now, 996.3, 997.0) * (1 - groupsUp) * (1 - groupsOut)}>
        32 מושגים חזותיים
      </T>
      <T x={AX} y={505} size={20} color={C.muted} opacity={clamp(docIn) * (1 - docOut)}>
        מחקר הפקת התכונות (2018)
      </T>
      <Pill x={AX} y={565} text="סיווג המילים נקבע מראש, לפי נורמות התנהגותיות" color="#9FE3B8" opacity={clamp(prior) * (1 - docOut)} size={20} />
      <T x={AX} y={615} size={21} color={C.muted} opacity={notAfter * (1 - docOut)}>
        ולא הוסק בדיעבד מתוך הפעילות המוחית
      </T>
      {/* go/no-go */}
      <LexText x={590} y={380} s={0.95} now={now} trials={TRIALS} dur={1.6} opacity={task} />
      <T x={590} y={235} size={21} color={C.muted} opacity={task}>
        Go/No-Go: תגובה רק בחלק מהניסיונות
      </T>
      <Pill x={590} y={628} text="במילים הקריטיות – אין תנועה של היד" color={MOD.motor} opacity={noPress * task} size={19} />
      <T x={200} y={600} size={22} color={C.muted} opacity={task}>
        fMRI
      </T>
      {/* localizers */}
      <T x={AX} y={250} size={26} weight={600} opacity={loc}>
        מטלות איתור תפקודיות
      </T>
      <T x={620} y={555} size={22} color={MOD.motor} opacity={clamp(locHand) * loc}>
        תנועות ידיים אמיתיות
      </T>
      <T x={260} y={555} size={22} color={MOD.sensory} opacity={clamp(locPic) * loc}>
        צפייה בתמונות
      </T>
      {/* prediction */}
      <Pill x={AX} y={222} text="ההשערה של הגישה ההיברידית" color={C.text} opacity={pred} size={20} />
      <T x={240} y={330} size={20} weight={600} color={MOD.motor} opacity={pred * predM}>
        מערכת מוטורית
      </T>
      <T x={820} y={470} size={20} weight={600} color={MOD.sensory} opacity={pred * predV}>
        מערכת הראייה
      </T>
      {/* results */}
      <T x={mX} y={170} size={22} weight={600} color={MOD.motor} opacity={res * (1 - both)}>
        מושגים מוטוריים (כמו מאבק)
      </T>
      <T x={vX} y={170} size={22} weight={600} color={MOD.sensory} opacity={ramp(now, 1058.9, 1059.6) * (1 - both)}>
        מושגים חזותיים (כמו יופי)
      </T>
      <T x={vX} y={545} size={18} color={C.muted} opacity={lenient}>
        * בסף סטטיסטי מקל יותר
      </T>
      <T x={mX} y={545} size={18} color={C.muted} opacity={ramp(now, 1057.0, 1057.8)}>
        פיתול קדם- ובתר-מרכזי (משמאל)
      </T>
      <T x={vX} y={575} size={18} color={C.muted} opacity={ramp(now, 1063.0, 1063.8)}>
        פיתול פוזיפורמי ולינגואלי
      </T>
      <Pill x={AX + 230} y={635} text="קו מקווקו: קריאת המילה" color={READ} opacity={res} size={16} />
      <Pill x={AX + 15} y={635} text="צבע מלא: התנסות ממשית" color={MOD.motor} opacity={res} size={16} />
      <Pill x={AX - 190} y={635} text="לבן: חפיפה" color="#fff" opacity={ramp(now, 1056.9, 1057.6)} size={16} />
      {/* both abstract */}
      {[
        { x: mX, he: "מאבק", col: MOD.motor },
        { x: vX, he: "יופי", col: MOD.sensory },
      ].map((w, i) => (
        <div
          key={i}
          dir="rtl"
          style={{
            position: "absolute",
            left: w.x,
            top: 170,
            transform: "translate(-50%, -50%)",
            fontFamily: "Rubik",
            opacity: both,
            display: "flex",
            alignItems: "center",
            gap: 10,
            whiteSpace: "nowrap",
          }}
        >
          <span style={{ fontSize: 34, fontWeight: 700, color: w.col }}>{w.he}</span>
          <span style={{ fontSize: 16, color: C.text, border: `1.5px solid ${C.muted}`, borderRadius: 99, padding: "2px 10px" }}>מושג מופשט</span>
        </div>
      ))}
      <T x={AX} y={95} size={24} weight={600} opacity={differ} maxW={760}>
        שניהם מופשטים – אבל גייסו במידה שונה מערכות של התנסות פיזית
      </T>
      <Note kind="schematic" x={860} opacity={res} />
      <Note kind="example" text="רצפי האותיות – דוגמה להמחשה" x={860} opacity={task} />
    </Stage>
  );
};

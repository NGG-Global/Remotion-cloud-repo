import React from "react";
import { Backdrop, popT } from "../art/Backdrop";
import { Brain, regionAt } from "../art/Brain";
import { BrainLayer, Blob, LyingPerson, NeuronPatch, OverlapCore, READ, ReadBlob, SqueezeHand } from "../art/c_art";
import { Check, QMark, Scanner } from "../art/icons";
import { Stage, useClock } from "../engine/scene";
import { EASE, bob, clamp, lerp, pop, ramp, win } from "../engine/time";
import { C, MOD } from "../theme";
import { Heading, Note, Pill, T, Term } from "../ui/Text";

/**
 * 14:28–15:51. The logic that recurs through the paper: a hypothesis about
 * "fight" and the motor system; fMRI while reading words; a separate
 * localizer (a real hand movement); compare the two maps; overlap is
 * support, not proof of the same neurons or computation.
 */

const WORDS = ["מאבק", "כיסא", "יופי", "מאבק", "שולחן", "תקווה"];

export const C01Logic: React.FC = () => {
  const { now } = useClock();

  const head = win(now, 868.4, 874.6, 0.5, 0.5);

  // Hypothesis
  const hyp = ramp(now, 875.0, 876.0, EASE.out);
  const hypOut = ramp(now, 882.3, 883.2);
  const hypArrow = ramp(now, 878.4, 879.6);
  const hypRing = pop(now, 879.3, 0.6);
  const askQ = win(now, 880.6, 883.0, 0.3, 0.4);

  // Scanner phase
  const scanIn = ramp(now, 882.7, 883.6, EASE.out);
  const bed = ramp(now, 883.2, 885.6);
  const scanOut = ramp(now, 913.3, 914.2);
  const wordsOn = ramp(now, 886.9, 887.4);
  const wi = Math.floor(Math.max(0, now - 886.9) / 1.3) % WORDS.length;

  // Reading map (first on the right, then moves left for the comparison)
  const mapIn = ramp(now, 889.2, 890.2, EASE.out);
  const flick = (i: number) => 0.25 + 0.25 * (Math.sin(now * 3 + i * 2.1) + 1) * ramp(now, 889.6, 891);
  const hot = ramp(now, 899.0, 900.4);
  const askHow = win(now, 903.7, 907.6, 0.3, 0.4);
  const toLeft = ramp(now, 913.5, 914.8);
  const merge = ramp(now, 928.0, 930.0);

  // Localizer
  const termLoc = win(now, 907.7, 922.0, 0.4, 0.5);
  const locIn = ramp(now, 914.2, 915.2, EASE.out);
  const sq = now > 915.9 && now < 931 ? (Math.sin(now * 5) + 1) / 2 : 0;
  const locMap = ramp(now, 918.6, 920.2);

  // Overlap and caveat
  const ov = ramp(now, 931.3, 932.6);
  const shiftForPatch = ramp(now, 940.9, 942.0);
  const patch = ramp(now, 941.6, 942.6, EASE.out);
  const caveat1 = ramp(now, 944.9, 945.6);
  const caveat2 = ramp(now, 946.4, 947.1);
  const support = pop(now, 948.6, 0.6);

  // Brain placements
  const rX = lerp(lerp(930, 350, toLeft), lerp(640, 520, shiftForPatch), merge);
  const rY = lerp(360, lerp(380, 380, merge), toLeft);
  const rS = lerp(0.46, lerp(0.42, 0.58, merge), toLeft);
  const lX = lerp(930, lerp(640, 520, shiftForPatch), merge);
  const lY = lerp(380, 380, merge);
  const lS = lerp(0.42, 0.58, merge);

  const readBlob = (
    <ReadBlob r="motorHand" a={0.35 + 0.65 * hot} k={0.95} dx={-14} dy={-44} />
  );
  const scatter = (
    <>
      <ReadBlob r="visual" a={flick(0) * (1 - hot * 0.6)} k={0.55} />
      <ReadBlob r="auditory" a={flick(1) * (1 - hot * 0.6)} k={0.6} />
      <ReadBlob r="ifg" a={flick(2) * (1 - hot * 0.6)} k={0.6} />
      <ReadBlob r="ipl" a={flick(3) * (1 - hot * 0.6)} k={0.55} />
    </>
  );
  const locBlobs = (
    <>
      <Blob r="motorHand" color={MOD.motor} a={locMap} k={1.05} dx={4} dy={8} />
      <Blob r="somato" color={MOD.motor} a={locMap * 0.9} k={0.95} dy={6} />
    </>
  );

  const ovPos = regionAt("motorHand", rX, rY, rS);
  const showReadBrain = mapIn > 0 && scanOut < 1 ? true : toLeft > 0;

  return (
    <Stage
      svg={
        <>
          <Backdrop now={now} />
          {/* hypothesis */}
          {hyp > 0 && hypOut < 1 && (
            <g opacity={hyp * (1 - hypOut)}>
              <Brain x={860} y={350} s={0.5} acts={[{ r: "motorHand", color: MOD.motor, a: hypRing * 0.9, ring: true }]} />
              <line x1={470} y1={350} x2={lerp(470, 690, hypArrow)} y2={350 - 40 * hypArrow} stroke={MOD.motor} strokeWidth={5} strokeLinecap="round" strokeDasharray="12 10" />
              <g transform={popT(regionAt("motorHand", 860, 350, 0.5).x + 46, regionAt("motorHand", 860, 350, 0.5).y - 40, hypRing)}>
                <QMark s={0.7} c={C.ink} c2={MOD.motor} />
              </g>
            </g>
          )}
          {/* scanner with participant */}
          {scanIn > 0 && scanOut < 1 && (
            <g opacity={scanIn * (1 - scanOut)} transform={`translate(${lerp(300, 360, scanIn)} 470) scale(1.1)`}>
              <Scanner bed={bed} />
              <LyingPerson x={-58 + (bed - 1) * 160} y={12} s={0.9} />
              <circle cx={0} cy={-10} r={110} fill="none" stroke="#C9C4E0" strokeWidth={4} opacity={0.5} />
              {/* what the participant sees */}
              <g opacity={wordsOn}>
                <path d="M -20 -160 L 0 -128 L 20 -160 Z" fill="#F6F2EA" />
                <rect x={-110} y={-250} width={220} height={94} rx={22} fill="#F6F2EA" />
              </g>
            </g>
          )}
          {/* reading map */}
          {showReadBrain && mapIn > 0 && (
            <g opacity={mapIn}>
              <Brain x={rX} y={rY + bob(now, 2, 2)} s={rS} />
              <BrainLayer x={rX} y={rY + bob(now, 2, 2)} s={rS} opacity={1 - merge * 0}>
                {scatter}
                {readBlob}
              </BrainLayer>
            </g>
          )}
          {/* localizer map */}
          {locIn > 0 && (
            <g opacity={locIn * (1 - merge)}>
              <Brain x={lX} y={lY + bob(now, 3, 2)} s={lS} />
              <BrainLayer x={lX} y={lY + bob(now, 3, 2)} s={lS}>
                {locBlobs}
              </BrainLayer>
              <g opacity={1 - locMap * 0.2}>
                <SqueezeHand x={lX + 190} y={lY - 190} s={1.05} sq={sq} />
              </g>
            </g>
          )}
          {/* merged: localizer layer drawn over the reading brain, then overlap */}
          {merge > 0 && (
            <g>
              <BrainLayer x={rX} y={rY + bob(now, 2, 2)} s={rS} opacity={merge}>
                {locBlobs}
                <g opacity={0.9}>{readBlob}</g>
              </BrainLayer>
              <BrainLayer x={rX} y={rY + bob(now, 2, 2)} s={rS}>
                <OverlapCore x={514} y={140} rx={20} ry={30} rot={18} a={ov} now={now} />
              </BrainLayer>
            </g>
          )}
          {/* zoom into the overlap */}
          {patch > 0 && (
            <g opacity={patch}>
              <line x1={ovPos.x + 10} y1={ovPos.y - 30} x2={1010} y2={270} stroke="#fff" strokeWidth={2} strokeDasharray="5 6" opacity={0.6} />
              <line x1={ovPos.x + 10} y1={ovPos.y - 10} x2={1010} y2={450} stroke="#fff" strokeWidth={2} strokeDasharray="5 6" opacity={0.6} />
              <NeuronPatch x={1010} y={360} s={0.95} p={patch} now={now} />
            </g>
          )}
          {support > 0 && (
            <g transform={popT(ovPos.x - 120, ovPos.y - 110, support)}>
              <Check s={1} />
            </g>
          )}
        </>
      }
    >
      <Heading he="ההיגיון הניסויי" en="The experimental logic" p={head} />
      {/* hypothesis labels */}
      <Pill x={640} y={130} text="השערה" color={MOD.motor} opacity={hyp * (1 - hypOut)} size={22} />
      <div
        dir="rtl"
        style={{
          position: "absolute",
          left: 370,
          top: 350,
          transform: `translate(-50%, -50%) scale(${Math.max(0.001, pop(now, 877.5, 0.6))})`,
          opacity: clamp(pop(now, 877.5, 0.6)) * (1 - hypOut),
          fontFamily: "Rubik",
          fontSize: 58,
          fontWeight: 700,
          color: C.text,
          padding: "8px 34px",
          border: `3px solid ${MOD.motor}`,
          borderRadius: 20,
          background: "rgba(16,20,48,0.7)",
        }}
      >
        מאבק
      </div>
      <T x={860} y={560} size={26} color={MOD.motor} opacity={ramp(now, 879.3, 880.0) * (1 - hypOut)}>
        מערכת מוטורית?
      </T>
      <T x={640} y={640} size={30} weight={600} opacity={askQ}>
        איך אפשר לבדוק את ההשערה?
      </T>
      {/* scanner labels */}
      <div
        dir="rtl"
        style={{
          position: "absolute",
          left: lerp(300, 360, scanIn),
          top: 470 - 203 * 1.1,
          transform: "translate(-50%, -50%)",
          fontFamily: "Rubik",
          fontSize: 44,
          fontWeight: 700,
          color: C.ink,
          opacity: wordsOn * scanIn * (1 - scanOut) * clamp(((now - 886.9) % 1.3) * 6),
        }}
      >
        {WORDS[wi]}
      </div>
      <Term x={lerp(300, 360, scanIn)} y={660} he="דימות מוחי" en="fMRI" size={30} opacity={ramp(now, 885.9, 886.8) * (1 - scanOut)} />
      <Pill x={930} y={130} text="מדידת שינויים בחמצון הדם" color={READ} opacity={win(now, 892.0, 903.6, 0.5, 0.4)} size={20} />
      <T x={930} y={600} size={24} color={READ} opacity={win(now, 898.0, 913.4, 0.5, 0.5)}>
        פעיל יותר בקריאת "מאבק"
      </T>
      <T x={930} y={130} size={28} weight={600} opacity={askHow}>
        האם האזור הזה באמת קשור לתנועה?
      </T>
      <Term x={640} y={70} he="מטלת איתור תפקודית" en="Localizer task" size={34} opacity={termLoc} />
      {/* comparison labels */}
      <T x={350} y={600} size={24} color={READ} opacity={toLeft * (1 - merge)}>
        מפה 1: קריאת המילה "מאבק"
      </T>
      <T x={930} y={600} size={24} color={MOD.motor} opacity={locIn * (1 - merge)}>
        מפה 2: תנועת יד אמיתית
      </T>
      <T x={640} y={70} size={30} weight={600} opacity={win(now, 922.3, 931.0, 0.4, 0.5)}>
        משווים בין שתי המפות
      </T>
      {/* legend after merging */}
      <Pill x={rX + 175} y={640} text="קו מקווקו: קריאת המילה" color={READ} opacity={merge} size={18} />
      <Pill x={rX - 40} y={640} text="כתום: תנועה אמיתית" color={MOD.motor} opacity={merge} size={18} />
      <Pill x={rX - 215} y={640} text="לבן: חפיפה" color="#fff" opacity={ov} size={18} />
      <T x={rX} y={95} size={28} weight={600} maxW={640} opacity={ramp(now, 933.7, 934.6) * (1 - ramp(now, 940.6, 941.2))}>
        עיבוד המושג וההתנסות הממשית מגייסים לפחות חלק מאותה מערכת
      </T>
      <T x={1010} y={190} size={23} weight={600} opacity={caveat1}>
        לא בהכרח אותם תאי עצב
      </T>
      <T x={1010} y={530} size={23} weight={600} opacity={caveat2}>
        ולא בהכרח אותו תהליך חישובי
      </T>
      <T x={rX} y={95} size={28} weight={600} color="#9FE3B8" opacity={ramp(now, 948.6, 949.4)}>
        אבל זו תמיכה חשובה בהשערת העיגון
      </T>
      <Note kind="schematic" opacity={ramp(now, 889.2, 890) * (1 - ramp(now, 950.6, 951.2))} />
      <Note kind="illustration" text="המחשה של עיקרון השיטה – לא נתונים" y={660} opacity={ramp(now, 889.2, 890) * (1 - ramp(now, 950.6, 951.2))} />
    </Stage>
  );
};

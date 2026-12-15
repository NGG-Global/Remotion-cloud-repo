import React from "react";
import { Backdrop, popT } from "../art/Backdrop";
import { Brain } from "../art/Brain";
import { Hand, Heart } from "../art/icons";
import { Person, blinkAt } from "../art/Person";
import { LexScreen, LexText, trialAt, type Trial } from "../art/Tasks";
import { Stage, useClock } from "../engine/scene";
import { EASE, bob, clamp, lerp, pop, ramp, win } from "../engine/time";
import { C, MOD } from "../theme";
import { Note, T, Term } from "../ui/Text";

/**
 * 15:51–16:20. The lexical decision task: real words and letter strings that
 * are not words; the participant only says which is which, so nobody is
 * asked to imagine anything, and semantic activity can be observed as a
 * by-product of reading.
 */

const TRIALS: Trial[] = [
  { at: 959.4, text: "חברות", word: true },
  { at: 961.1, text: "פלוגרת", word: false },
  { at: 962.8, text: "יופי", word: true },
  { at: 964.5, text: "גלסוף", word: false },
];

export const C02Lexical: React.FC = () => {
  const { now } = useClock();
  const term = ramp(now, 952.0, 953.0, EASE.out);
  const termUp = ramp(now, 957.8, 958.6);
  const stage = ramp(now, 958.3, 959.2, EASE.out);
  const { t: trial, k } = trialAt(now, TRIALS, 1.6);
  const decided = trial && k > 0.42 && now < 966.6;
  const adv = ramp(now, 966.5, 967.3);
  const icons = [
    { at: 971.0, he: "לדמיין פעולות", col: MOD.motor, el: <Hand c={MOD.motor} s={0.5} /> },
    { at: 972.4, he: "רגשות", col: MOD.emotion, el: <Heart c={MOD.emotion} s={0.6} /> },
    { at: 973.3, he: "סיטואציות", col: MOD.social, el: (
      <g>
        <circle cx={-14} cy={-12} r={11} fill={MOD.social} />
        <circle cx={14} cy={-12} r={11} fill={MOD.social} />
        <rect x={-30} y={2} width={30} height={24} rx={12} fill={MOD.social} />
        <rect x={0} y={2} width={30} height={24} rx={12} fill={MOD.social} />
      </g>
    ) },
  ];
  const advOut = ramp(now, 974.3, 975.0);
  const sem = ramp(now, 975.2, 976.4);
  const brainP = pop(now, 975.4, 0.7);

  const scrX = 800;
  const scrY = 300;
  const scrS = 1.15;

  return (
    <Stage
      svg={
        <>
          <Backdrop now={now} glowX={760} />
          <g opacity={stage}>
            {/* desk */}
            <rect x={140} y={556} width={960} height={16} rx={8} fill="#2B3366" />
            <rect x={180} y={572} width={14} height={110} fill="#232A57" />
            <rect x={1046} y={572} width={14} height={110} fill="#232A57" />
            <Person
              x={330}
              y={600}
              s={1.1}
              sitting
              face={1}
              body="#E0567A"
              skin={C.skin[3]}
              hairStyle="curly"
              expr={sem > 0.5 ? "focus" : "neutral"}
              blink={blinkAt(now, 5)}
              armR={lerp(20, 78, stage)}
              elbowR={-24}
            />
            <LexScreen x={scrX} y={scrY} s={scrS} now={now} trials={TRIALS} dur={1.6} showButton={0} />
            {sem > 0 && <rect x={scrX - 40} y={scrY - 30} width={80} height={60} fill="#0E1230" opacity={clamp(sem * 3)} />}
          </g>
          {/* the advantage: no one is told to imagine */}
          {adv > 0 && advOut < 1 && (
            <g opacity={adv * (1 - advOut)}>
              {icons.map((ic, i) => {
                const p = pop(now, ic.at, 0.5);
                const x = 150 + i * 160;
                const strike = ramp(now, ic.at + 0.35, ic.at + 0.75);
                return (
                  <g key={i} transform={popT(x, 200 + bob(now, i, 3), p)}>
                    <circle r={54} fill={C.bgLift} stroke={ic.col} strokeWidth={3} />
                    {ic.el}
                    <line x1={-46} y1={46} x2={-46 + 92 * strike} y2={46 - 92 * strike} stroke={C.warn} strokeWidth={7} strokeLinecap="round" />
                  </g>
                );
              })}
            </g>
          )}
          {/* semantic activity as a by-product */}
          {brainP > 0 && (
            <g transform={popT(330, 250, brainP)} opacity={1 - ramp(now, 979.0, 979.6)}>
              <Brain
                x={0}
                y={0}
                s={0.3}
                acts={[
                  { r: "motorHand", color: MOD.motor, a: sem * (0.6 + 0.3 * Math.sin(now * 4)) },
                  { r: "atl", color: MOD.amodal, a: sem * 0.7 },
                  { r: "ifg", color: MOD.language, a: sem * 0.6 },
                ]}
              />
            </g>
          )}
          {brainP > 0 && <path d="M 330 340 Q 330 370 330 390" stroke="#fff" strokeWidth={3} strokeDasharray="4 6" opacity={0.5 * clamp(brainP)} />}
        </>
      }
    >
      <Term x={640} y={lerp(330, 62, termUp)} he="מטלת החלטה לקסיקלית" en="Lexical Decision Task" size={lerp(50, 34, termUp)} opacity={term * (1 - ramp(now, 974.4, 975.1))} />
      <T x={scrX} y={scrY} size={46} weight={600} opacity={sem * (1 - ramp(now, 979.0, 979.6))}>
        מאבק
      </T>
      <LexText x={scrX} y={scrY} s={scrS} now={now} trials={TRIALS} dur={1.6} opacity={stage} />
      {/* answer chips under the screen */}
      {[
        { he: "מילה", word: true, x: scrX + 90 },
        { he: "לא מילה", word: false, x: scrX - 90 },
      ].map((c, i) => {
        const lit = decided && trial !== null && trial.word === c.word;
        return (
          <div
            key={i}
            dir="rtl"
            style={{
              position: "absolute",
              left: c.x,
              top: 470,
              transform: `translate(-50%, -50%) scale(${lit ? 1.08 : 1})`,
              fontFamily: "Rubik",
              fontSize: 24,
              fontWeight: 600,
              color: lit ? C.ink : C.text,
              background: lit ? (c.word ? "#9FE3B8" : "#C9CEE6") : "rgba(34,42,85,0.9)",
              border: `2px solid ${C.line}`,
              borderRadius: 14,
              padding: "6px 22px",
              opacity: stage * (1 - ramp(now, 966.4, 967.2)),
            }}
          >
            {c.he}
          </div>
        );
      })}
      <T x={scrX} y={530} size={22} color={C.muted} opacity={win(now, 960.0, 966.6, 0.4, 0.5)}>
        מילה אמיתית או רצף אותיות שאינו מילה?
      </T>
      <T x={310} y={360} size={26} weight={600} maxW={440} opacity={adv * (1 - advOut)}>
        לא מבקשים מהמשתתפים לדמיין דבר
      </T>
      {icons.map((ic, i) => (
        <T key={i} x={150 + i * 160} y={282} size={19} color={ic.col} opacity={clamp(pop(now, ic.at, 0.5)) * adv * (1 - advOut)}>
          {ic.he}
        </T>
      ))}
      <T x={330} y={100} size={24} weight={600} maxW={420} opacity={sem * (1 - ramp(now, 979.0, 979.6))}>
        פעילות סמנטית שמתעוררת מעצמה, כחלק מעיבוד המילה
      </T>
      <Note kind="example" text="רצפי האותיות – דוגמה להמחשה" opacity={stage * (1 - ramp(now, 974.4, 975.0))} />
      <Note kind="illustration" opacity={ramp(now, 975.0, 975.6) * (1 - ramp(now, 979.0, 979.6))} />
    </Stage>
  );
};

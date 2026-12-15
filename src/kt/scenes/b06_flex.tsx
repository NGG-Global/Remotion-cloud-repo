import React from "react";
import { Backdrop } from "../art/Backdrop";
import { Notes, Piano, Weight } from "../art/icons";
import { Person, blinkAt } from "../art/Person";
import { Stage, useClock } from "../engine/scene";
import { clamp, keys, pop, ramp, win } from "../engine/time";
import { C, MOD } from "../theme";
import { Note, Pill, T, Term } from "../ui/Text";

/**
 * 13:58–14:28. Conceptual flexibility: the same word, "piano", brings
 * different features to the fore for a pianist on stage and for a mover
 * moving a flat. The chips are the narrator's examples, not data.
 */

const FEATS = [
  { he: "צליל", col: MOD.sensory, side: 1, at: 844.0 },
  { he: "תנועות האצבעות", col: MOD.motor, side: 1, at: 844.7 },
  { he: "צורה", col: MOD.sensory, side: -1, at: 852.5 },
  { he: "גודל", col: MOD.sensory, side: -1, at: 853.2 },
  { he: "משקל", col: MOD.motor, side: -1, at: 853.9 },
];
const CHIP_Y = (i: number) => 236 + i * 52;

export const B06Flex: React.FC = () => {
  const { now } = useClock();

  const word = pop(now, 837.8, 0.6);
  const chipsIn = (i: number) => clamp(pop(now, 838.2 + i * 0.15, 0.45));

  // Contexts.
  const spot = ramp(now, 842.0, 842.8);
  const flat = ramp(now, 851.0, 851.8);

  // Which side is in focus: +1 pianist, -1 mover, 0 both.
  const focusR = win(now, 843.6, 847.6, 0.3, 0.4);
  const focusL = win(now, 852.3, 856.6, 0.3, 0.4);
  // "not arbitrary, but context makes different aspects more accessible": alternate.
  const alt = keys(now, [
    [858.6, 0],
    [859.0, 1],
    [860.2, 1],
    [860.6, -1],
    [861.8, -1],
    [862.4, 0],
  ]);
  const altR = Math.max(0, alt);
  const altL = Math.max(0, -alt);
  const stageDim = keys(now, [
    [847.4, 1],
    [848.0, 0.4],
    [856.6, 0.4],
    [857.4, 0.7],
  ]);
  const moverDim = keys(now, [
    [856.6, 1],
    [857.4, 0.7],
  ]);
  const stage = ramp(now, 838.6, 839.6) * Math.max(stageDim, altR);
  const mover = ramp(now, 847.9, 848.9) * Math.max(moverDim, altL);
  const bracket = ramp(now, 856.6, 857.4) * (1 - ramp(now, 862.6, 863.2));
  const flexTerm = pop(now, 863.0, 0.7);

  const lit = (i: number): number => {
    const f = FEATS[i];
    const named = ramp(now, f.at, f.at + 0.35);
    const r = f.side === 1 ? named * focusR + altR : named * focusL + altL;
    return clamp(Math.max(r, bracket * 0.35, flexTerm * 0.55));
  };

  // Pianist hands keep playing while the stage is lit.
  const play = Math.sin(now * 9);

  return (
    <Stage
      svg={
        <>
          <Backdrop now={now} />
          {/* connectors from lit chips to their context */}
          {FEATS.map((f, i) => {
            const a = lit(i) * (f.side === 1 ? stage : mover) * (1 - flexTerm * 0.7);
            if (a <= 0.02) return null;
            const y = CHIP_Y(i);
            const x0 = 640 + f.side * 100;
            const x1 = 640 + f.side * 230;
            const y1 = 440;
            return (
              <path
                key={i}
                d={`M ${x0} ${y} C ${x0 + f.side * 70} ${y} ${x1 - f.side * 40} ${y1} ${x1} ${y1}`}
                stroke={f.col}
                strokeWidth={3}
                strokeDasharray="7 7"
                strokeDashoffset={-now * 30 * f.side}
                fill="none"
                opacity={a}
              />
            );
          })}

          {/* right: a pianist on stage */}
          {stage > 0.001 && (
            <g opacity={stage}>
              <path d="M 990 96 L 1060 96 L 1180 604 L 850 604 Z" fill="#FFF3C9" opacity={0.07 * spot} />
              <ellipse cx={1015} cy={604} rx={165} ry={18} fill="#FFF3C9" opacity={0.1 * spot} />
              <rect x={850} y={604} width={330} height={8} rx={4} fill="#3A3F6E" />
              {/* bench */}
              <rect x={900} y={584} width={70} height={10} rx={4} fill="#5A4A6E" />
              <rect x={906} y={594} width={6} height={10} fill="#5A4A6E" />
              <rect x={958} y={594} width={6} height={10} fill="#5A4A6E" />
              <Piano x={1075} y={532} s={0.72} press={play > 0 ? 1 : 0} />
              <Person
                x={935}
                y={584}
                s={0.95}
                sitting
                face={1}
                body="#3F4A9E"
                skin={C.skin[2]}
                hairStyle="short"
                expr="focus"
                blink={blinkAt(now, 21)}
                armR={68 + play * 4}
                elbowR={14}
                armL={-55 - play * 4}
                elbowL={-22}
              />
              {/* finger movements */}
              <circle cx={1022} cy={540} r={22} fill={MOD.motor} opacity={0.35 * lit(1) * focusR} />
              {/* sound */}
              {[0, 1, 2].map((j) => {
                const t = (now * 0.5 + j / 3) % 1;
                return <Notes key={j} x={1060 + j * 34 + Math.sin(now * 2 + j) * 10} y={470 - t * 170} s={0.42} c={MOD.sensory} o={lit(0) * (t < 0.15 ? t / 0.15 : 1 - t) * 1.2} />;
              })}
            </g>
          )}

          {/* left: a mover moving a flat */}
          {mover > 0.001 && (
            <g opacity={mover}>
              <rect x={60} y={604} width={400} height={8} rx={4} fill="#3A3F6E" />
              {/* boxes of a flat being moved */}
              <g opacity={flat}>
                <rect x={392} y={544} width={58} height={60} rx={4} fill="#C99A5B" />
                <rect x={398} y={490} width={46} height={54} rx={4} fill="#B98848" />
                <line x1={392} y1={572} x2={450} y2={572} stroke="#8E6634" strokeWidth={3} />
              </g>
              {/* dolly */}
              <rect x={226} y={570} width={150} height={10} rx={4} fill="#7C84B0" />
              <circle cx={244} cy={592} r={10} fill="#2B3060" stroke="#9AA0BF" strokeWidth={3} />
              <circle cx={358} cy={592} r={10} fill="#2B3060" stroke="#9AA0BF" strokeWidth={3} />
              <g transform={`translate(${300 + Math.sin(now * 1.6) * 3} 0)`}>
                <Piano x={0} y={502} s={0.62} />
                {/* shape */}
                <path
                  d="M -68 477 C -68 446 -25 434 6 452 C 31 465 50 459 68 465 L 68 502 L -68 502 Z"
                  fill="none"
                  stroke={MOD.sensory}
                  strokeWidth={4}
                  opacity={lit(2)}
                />
                {/* size */}
                <g opacity={lit(3)} stroke={MOD.sensory} strokeWidth={3}>
                  <line x1={-72} y1={418} x2={72} y2={418} />
                  <line x1={-72} y1={410} x2={-72} y2={426} />
                  <line x1={72} y1={410} x2={72} y2={426} />
                </g>
              </g>
              {/* weight */}
              <Weight x={300} y={380} s={0.5 * clamp(pop(now, 853.9, 0.5))} c={MOD.motor} o={lit(4)} />
              <Person
                x={170}
                y={604}
                s={1}
                face={1}
                lean={8}
                body="#4E8A6E"
                skin={C.skin[3]}
                hairStyle="curly"
                expr={lit(4) > 0.5 ? "focus" : "neutral"}
                blink={blinkAt(now, 23)}
                armR={74}
                elbowR={-6}
                armL={-64}
                elbowL={-10}
              />
            </g>
          )}

          {/* bracket around the shared features */}
          {bracket > 0 && (
            <rect x={530} y={CHIP_Y(0) - 32} width={220} height={CHIP_Y(4) - CHIP_Y(0) + 64} rx={24} fill="none" stroke={C.muted} strokeWidth={2.5} strokeDasharray="8 8" opacity={bracket} />
          )}
        </>
      }
    >
      {/* the same word */}
      <div
        style={{
          position: "absolute",
          left: 640,
          top: 120,
          transform: `translate(-50%, -50%) scale(${Math.max(0.001, word)})`,
          opacity: clamp(word),
          background: "#F4F0E8",
          color: C.ink,
          borderRadius: 18,
          padding: "8px 30px",
          fontFamily: "Rubik",
          fontWeight: 700,
          fontSize: 40,
        }}
        dir="rtl"
      >
        פסנתר
      </div>
      <T x={640} y={172} size={17} color={C.muted} opacity={clamp(word) * (1 - flexTerm)}>
        אותה מילה, הקשרים שונים
      </T>

      {FEATS.map((f, i) => {
        const l = lit(i);
        const k = chipsIn(i);
        const on = l > 0.5;
        return (
          <Pill
            key={i}
            x={640}
            y={CHIP_Y(i)}
            text={f.he}
            color={on ? C.ink : f.col}
            bg={on ? f.col : C.bgLift}
            fg={on ? C.ink : C.muted}
            size={19}
            opacity={k * (0.55 + 0.45 * Math.max(l, 0.2))}
            scale={Math.max(0.001, k * (1 + 0.1 * l))}
          />
        );
      })}

      {/* context labels */}
      <T x={1015} y={650} size={21} weight={700} opacity={stage}>
        פסנתרן בהופעה
      </T>
      <T x={260} y={650} size={21} weight={700} opacity={mover}>
        סבל בהעברת דירה
      </T>
      <T x={1015} y={686} size={16} color={C.muted} opacity={stage * win(now, 843.4, 856.6, 0.4, 0.4)}>
        מידע שמיעתי ומוטורי בולט
      </T>
      <T x={260} y={686} size={16} color={C.muted} opacity={mover * win(now, 852.3, 856.6, 0.4, 0.4)}>
        צורה, גודל ומשקל בולטים
      </T>

      <T x={640} y={530} size={20} weight={600} opacity={win(now, 856.6, 858.4, 0.4, 0.3)}>
        המשמעות אינה שרירותית
      </T>
      <T x={640} y={530} size={20} weight={600} opacity={win(now, 858.5, 862.7, 0.3, 0.4)} maxW={330}>
        היבטים שונים נגישים יותר בהתאם להקשר
      </T>
      <Term x={640} y={560} he="גמישות קונספטואלית" en="Conceptual flexibility" size={40} scale={Math.max(0.001, flexTerm)} opacity={clamp(flexTerm)} />

      <Note kind="example" opacity={win(now, 838.2, 868.4, 0.4, 0.4) * (1 - flexTerm * 0.5)} />
    </Stage>
  );
};

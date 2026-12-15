import React from "react";
import { Backdrop, popT } from "../art/Backdrop";
import { Argue, Cloud, MindRead, Relation, SadFace, Senses, Talk } from "../art/b_icons";
import { Brain } from "../art/Brain";
import { Clock, Cross, Doc, Ear, Eye, Hand, Handshake, Heart, Phone, Touch } from "../art/icons";
import { Bubble, Person, blinkAt, talk } from "../art/Person";
import { Stage, useClock } from "../engine/scene";
import { EASE, bob, clamp, lerp, pop, ramp, win } from "../engine/time";
import { C, MOD } from "../theme";
import { Note, T, Term } from "../ui/Text";

/**
 * 6:30–8:02. Experience is more than the senses: emotions, thoughts,
 * guessing what others think, relationships, arguments, cooperation.
 * Expectation and compromise as worked examples, then the widened
 * definition of grounding.
 */

const CX = 640;
const CY = 360;
const ring = (deg: number, rx = 380, ry = 248) => {
  const a = (deg * Math.PI) / 180;
  return { x: CX + Math.cos(a) * rx, y: CY + Math.sin(a) * ry };
};

type Item = { at: number; deg: number; col: string; he: string; el: React.ReactNode };

export const B01Experience: React.FC = () => {
  const { now } = useClock();

  // ---------- Phase A: the kinds of experience (389.8–421.8)
  const aOut = ramp(now, 421.0, 422.0);
  const heading = win(now, 390.2, 396.0, 0.5, 0.6);
  const personIn = pop(now, 393.9, 0.6);
  const toBrain = ramp(now, 418.3, 419.6);

  const items: Item[] = [
    { at: 397.2, deg: -42, col: MOD.sensory, he: "חושים", el: <Senses s={1.2} c={MOD.sensory} /> },
    { at: 397.7, deg: -14, col: MOD.sensory, he: "מראה", el: <Eye s={0.55} c={MOD.sensory} /> },
    { at: 398.1, deg: 14, col: MOD.sensory, he: "צליל ומגע", el: <Ear s={0.55} c={MOD.sensory} /> },
    { at: 398.6, deg: 42, col: MOD.motor, he: "פעולות", el: <Hand s={0.6} c={MOD.motor} /> },
    { at: 404.65, deg: -90, col: MOD.emotion, he: "רגשות", el: <Heart s={0.7} c={MOD.emotion} /> },
    { at: 406.7, deg: -122, col: MOD.mental, he: "מחשבות", el: <Cloud s={0.75} c={MOD.mental} /> },
    { at: 409.6, deg: -152, col: MOD.mental, he: "מה אחרים חושבים", el: <MindRead s={0.95} c={MOD.mental} /> },
    { at: 412.45, deg: 180, col: MOD.social, he: "מערכות יחסים", el: <Relation s={0.95} c={MOD.social} /> },
    { at: 413.8, deg: 151, col: MOD.social, he: "שיחות", el: <Talk s={0.85} c={MOD.social} /> },
    { at: 414.9, deg: 124, col: MOD.social, he: "ויכוחים", el: <Argue s={0.85} c={MOD.social} /> },
    { at: 415.95, deg: 97, col: MOD.emotion, he: "אכזבות", el: <SadFace s={0.85} c={MOD.emotion} /> },
    { at: 416.75, deg: 70, col: MOD.social, he: "שיתוף פעולה", el: <Handshake s={0.5} c="#F2C7A5" /> },
  ];
  const physGlow = win(now, 397.2, 403.0, 0.4, 0.6);
  const wider = ramp(now, 402.5, 403.6);

  // ---------- Phase B: expectation (422–455.2)
  const bIn = ramp(now, 422.0, 422.8);
  const bOut = ramp(now, 454.9, 455.6);
  const bOn = bIn * (1 - bOut);
  const noSee = win(now, 425.2, 429.3, 0.3, 0.5);
  const waiter = pop(now, 429.4, 0.6);
  const vign = [
    { at: 430.5, he: "תוצאות מבחן", el: <Doc s={0.62} /> },
    { at: 433.5, he: "תשובה אחרי ראיון", el: <Phone s={0.7} /> },
    { at: 434.9, he: "הודעה מאדם קרוב", el: <Phone s={0.7} lit={1} /> },
  ];
  const vignOut = ramp(now, 446.6, 447.6);
  const bubble = ramp(now, 438.0, 438.8, EASE.out);
  const future = ramp(now, 440.0, 441.0);
  const guess = ramp(now, 442.5, 443.2);
  const anchor = ramp(now, 447.2, 448.6);
  const brainB = pop(now, 448.0, 0.7);

  // ---------- Phase C: compromise (455.4–467.6)
  const cIn = ramp(now, 455.4, 456.4);
  const cOut = ramp(now, 467.3, 468.2);
  const cOn = cIn * (1 - cOut);
  const argue = win(now, 461.4, 463.6, 0.3, 0.4);
  const mind = win(now, 463.4, 466.4, 0.4, 0.4);
  const give = ramp(now, 464.8, 466.0);
  const agree = pop(now, 466.7, 0.6);

  // ---------- Phase D: grounding, widened (467.75–482.3)
  const dIn = ramp(now, 467.7, 468.7);
  const phys = pop(now, 469.0, 0.7);
  const breakOut = ramp(now, 473.8, 475.0);
  const segs = [
    { at: 478.1, col: MOD.mental, he: "מנטליות", a0: -120, a1: 0 },
    { at: 479.95, col: MOD.emotion, he: "רגשיות", a0: 0, a1: 120 },
    { at: 480.7, col: MOD.social, he: "חברתיות", a0: 120, a1: 240 },
  ];
  const inner = ramp(now, 477.4, 478.2);

  const arc = (r: number, a0: number, a1: number) => {
    const p0 = { x: Math.cos((a0 * Math.PI) / 180) * r, y: Math.sin((a0 * Math.PI) / 180) * r };
    const p1 = { x: Math.cos((a1 * Math.PI) / 180) * r, y: Math.sin((a1 * Math.PI) / 180) * r };
    return `M ${p0.x.toFixed(1)} ${p0.y.toFixed(1)} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  };

  // Compromise shapes: what each person wants.
  const wantL = 1 - give * 0.5;
  const wantR = 1 - give * 0.5;
  const merge = ramp(now, 466.4, 467.2);

  return (
    <Stage
      svg={
        <>
          <Backdrop now={now} />
          {/* Phase A */}
          {aOut < 1 && (
            <g opacity={1 - aOut}>
              <ellipse cx={CX} cy={CY} rx={380 * lerp(0.55, 1, wider)} ry={248 * lerp(0.55, 1, wider)} fill="none" stroke={C.line} strokeWidth={2} strokeDasharray="5 12" opacity={clamp(personIn) * 0.7} />
              {items.map((it, i) => {
                const k = pop(now, it.at, 0.55);
                if (k <= 0) return null;
                const p = ring(it.deg);
                const tx = lerp(p.x, CX, toBrain);
                const ty = lerp(p.y, 330, toBrain);
                const sc = k * lerp(1, 0.25, toBrain) * (i < 4 ? 1 + physGlow * 0.06 * Math.sin(now * 5 + i) : 1);
                return (
                  <g key={i}>
                    <line x1={CX} y1={330} x2={p.x} y2={p.y} stroke={it.col} strokeWidth={2.5} strokeDasharray="4 8" opacity={0.45 * clamp(k) * (1 - toBrain)} />
                    <g transform={popT(tx, ty + bob(now, i, 3), sc)} opacity={1 - ramp(now, 419.2, 419.8)}>
                      <circle r={46} fill={C.bgLift} stroke={it.col} strokeWidth={3.5} />
                      {it.el}
                    </g>
                  </g>
                );
              })}
              <g opacity={1 - toBrain}>
                <Person x={CX} y={470} s={0.82 * clamp(personIn)} body="#5B6CD8" expr={now > 404 ? "think" : "neutral"} blink={blinkAt(now, 3)} />
              </g>
              {toBrain > 0 && (
                <g>
                  <Brain
                    x={CX}
                    y={330}
                    s={0.36 * pop(now, 418.6, 0.7)}
                    acts={[]}
                  />
                  {[MOD.sensory, MOD.motor, MOD.emotion, MOD.mental, MOD.social].map((col, i) => (
                    <circle key={i} cx={CX} cy={330} r={150 + i * 13} fill="none" stroke={col} strokeWidth={5} opacity={0.75 * ramp(now, 419.4 + i * 0.25, 420.0 + i * 0.25)} />
                  ))}
                </g>
              )}
            </g>
          )}

          {/* Phase B: expectation */}
          {bOn > 0.001 && (
            <g opacity={bOn}>
              {/* cannot be seen */}
              <g opacity={noSee} transform="translate(960 150)">
                <Eye s={0.6} c={MOD.sensory} />
                <Cross s={0.5} x={30} y={-24} />
              </g>
              {/* person waiting */}
              <g transform={`translate(0 ${Math.abs(Math.sin(now * 4)) * -3 * clamp(waiter)})`}>
                <Person x={380} y={600} s={1.05 * clamp(waiter)} body="#E0567A" skin={C.skin[1]} hairStyle="bun" face={1} expr={guess > 0.5 ? "think" : "wait"} blink={blinkAt(now, 5)} armL={20} armR={130} elbowR={60} />
              </g>
              <g transform={popT(270, 330, clamp(waiter) * (1 - bubble * 0.9))}>
                <Clock s={0.7} t={now * 0.25} />
              </g>
              {/* thought bubble: something that has not happened yet */}
              <Bubble x={250} y={92} w={300} h={170} tx={360} ty={330} p={bubble * (1 - anchor * 0.0)} fill="#2C2550" stroke={MOD.mental}>
                <g>
                  <line x1={290} y1={175} x2={290 + 210 * future} y2={175} stroke={MOD.mental} strokeWidth={4} strokeDasharray="8 8" />
                  <circle cx={290} cy={175} r={11} fill="#F6F2EA" opacity={clamp(future * 3)} />
                  <g transform={popT(505, 175, pop(now, 440.6, 0.5))}>
                    <circle r={26} fill={MOD.mental} />
                    <text x={0} y={10} textAnchor="middle" fontSize={30} fontWeight={700} fill={C.ink} fontFamily="Rubik">
                      ?
                    </text>
                  </g>
                  {guess > 0 && (
                    <g opacity={guess}>
                      <g opacity={Math.sin(now * 2.2) > 0 ? 1 : 0.25} transform="translate(474 234) scale(0.5)">
                        <circle r={26} fill="#4FD88B" />
                        <path d="M -12 0 L -3 10 L 14 -10" stroke={C.ink} strokeWidth={6} fill="none" strokeLinecap="round" />
                      </g>
                      <g opacity={Math.sin(now * 2.2) > 0 ? 0.25 : 1} transform="translate(522 234) scale(0.5)">
                        <circle r={26} fill={C.warn} />
                        <path d="M -10 -10 L 10 10 M 10 -10 L -10 10" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
                      </g>
                    </g>
                  )}
                </g>
              </Bubble>
              {/* three situations */}
              {vign.map((v, i) => {
                const k = pop(now, v.at, 0.55);
                if (k <= 0) return null;
                const vx = 960;
                const vy = 250 + i * 135;
                return (
                  <g key={i} opacity={1 - vignOut} transform={popT(vx, vy, k)}>
                    <rect x={-150} y={-52} width={300} height={104} rx={20} fill={C.bgLift} stroke={C.line} strokeWidth={2} />
                    <g transform="translate(95 0)">{v.el}</g>
                    {i === 2 && (
                      <g transform="translate(95 -4)">
                        {[0, 1, 2].map((d) => (
                          <circle key={d} cx={-10 + d * 10} cy={0} r={3.5} fill={C.ink} opacity={0.4 + 0.6 * (Math.floor(now * 4) % 3 === d ? 1 : 0)} />
                        ))}
                      </g>
                    )}
                  </g>
                );
              })}
              {/* anchoring in mental-state systems */}
              {brainB > 0 && (
                <g>
                  <line x1={555} y1={180} x2={930} y2={330} stroke={MOD.mental} strokeWidth={4} strokeDasharray="8 8" opacity={anchor} />
                  <Brain x={960} y={360} s={0.42 * clamp(brainB)} acts={[{ r: "tpj", color: MOD.mental, a: anchor * (0.8 + 0.2 * Math.sin(now * 3)), scale: 1.6 }]} />
                </g>
              )}
            </g>
          )}

          {/* Phase C: compromise */}
          {cOn > 0.001 && (
            <g opacity={cOn}>
              <Person x={400} y={610} s={1.05} body="#5B6CD8" face={1} expr={agree > 0.5 ? "happy" : argue > 0.3 ? "talk" : "neutral"} mouth={talk(now, 461.4, 463.4, 1)} blink={blinkAt(now, 7)} armR={lerp(25, 75, ramp(now, 466.6, 467.2))} elbowR={lerp(15, -10, ramp(now, 466.6, 467.2))} />
              <Person x={880} y={610} s={1.05} body="#2FAF7A" skin={C.skin[3]} hairStyle="curly" face={-1} expr={agree > 0.5 ? "happy" : argue > 0.3 ? "talk" : "neutral"} mouth={talk(now, 462.0, 463.6, 4)} blink={blinkAt(now, 9)} armR={lerp(25, 75, ramp(now, 466.6, 467.2))} elbowR={lerp(15, -10, ramp(now, 466.6, 467.2))} />
              {/* what each wants: an orange square and a teal circle */}
              <g transform={`translate(${lerp(400, 620, merge)} ${lerp(330, 300, merge)})`}>
                <rect x={-34 * wantL} y={-34} width={68 * wantL} height={68} rx={8} fill={MOD.motor} opacity={0.95} />
              </g>
              <g transform={`translate(${lerp(880, 660, merge)} ${lerp(330, 300, merge)})`}>
                <path d={`M 0 -34 A 34 34 0 ${wantR > 0.75 ? 1 : 0} 1 0 34 ${wantR > 0.75 ? "A 34 34 0 0 1 0 -34" : "Z"}`} fill={MOD.sensory} opacity={0.95} transform={wantR > 0.75 ? "" : "scale(-1 1)"} />
              </g>
              {/* the argument */}
              <g opacity={argue}>
                <Argue x={640} y={420} s={1.3} c={MOD.social} />
              </g>
              {/* understanding the other's wish */}
              {mind > 0 && (
                <g opacity={mind}>
                  <Cloud x={520} y={200} s={1.25} c="#4A3F8C" />
                  <circle cx={528} cy={192} r={18} fill={MOD.sensory} />
                  <Cloud x={760} y={200} s={1.25} c="#4A3F8C" />
                  <rect x={752} y={176} width={32} height={32} rx={5} fill={MOD.motor} />
                </g>
              )}
              <g transform={popT(640, 455, agree)}>
                <Handshake s={0.9} c={C.skin[0]} />
              </g>
            </g>
          )}

          {/* Phase D: grounding widened */}
          {dIn > 0.001 && (
            <g opacity={dIn} transform="translate(640 395)">
              {segs.map((sg, i) => {
                const k = ramp(now, sg.at, sg.at + 0.7);
                if (k <= 0) return null;
                return <path key={i} d={arc(232, sg.a0, sg.a0 + (sg.a1 - sg.a0) * k)} stroke={sg.col} strokeWidth={46} fill="none" opacity={0.9} />;
              })}
              <circle r={232} fill="none" stroke={C.line} strokeWidth={2} strokeDasharray="4 10" opacity={inner} />
              <g transform={`scale(${Math.max(0.001, phys)})`}>
                <circle r={150} fill={C.bgLift} stroke={C.line} strokeWidth={3} />
                <path d="M 0 -150 A 150 150 0 0 0 0 150 Z" fill={MOD.sensory} opacity={0.2} />
                <path d="M 0 -150 A 150 150 0 0 1 0 150 Z" fill={MOD.motor} opacity={0.2} />
                <g transform="translate(-62 -20)">
                  <Eye s={0.55} c={MOD.sensory} />
                </g>
                <g transform="translate(62 -20)">
                  <Hand s={0.6} c={MOD.motor} />
                </g>
                <g transform="translate(-62 48)">
                  <Touch s={0.45} c={MOD.sensory} />
                </g>
                <g transform="translate(62 48)">
                  <Ear s={0.45} c={MOD.sensory} />
                </g>
              </g>
              {/* the old boundary cracks open */}
              <circle r={158} fill="none" stroke="#F6F2EA" strokeWidth={5} strokeDasharray={`${lerp(1000, 30, breakOut)} ${lerp(0, 40, breakOut)}`} opacity={clamp(phys) * (1 - breakOut * 0.6)} />
            </g>
          )}
        </>
      }
    >
      {/* Phase A text */}
      <T x={640} y={56} size={30} weight={600} opacity={heading * (1 - aOut)}>
        אחד הרעיונות החשובים במאמר
      </T>
      {items.map((it, i) => {
        const k = clamp(pop(now, it.at, 0.55));
        const p = ring(it.deg);
        return (
          <T key={i} x={p.x} y={p.y + 62} size={18} weight={600} color={it.col} opacity={k * (1 - toBrain) * (1 - aOut)}>
            {it.he}
          </T>
        );
      })}
      <T x={640} y={620} size={26} weight={600} opacity={win(now, 419.3, 421.9, 0.4, 0.4)}>
        כל אלה הן התנסויות שמערבות מערכות מוחיות
      </T>

      {/* Phase B text */}
      <Term x={640} y={66} he="ציפייה" en="Expectation" size={44} opacity={bOn * clamp(pop(now, 422.1, 0.6))} />
      <T x={960} y={208} size={18} color={C.muted} opacity={noSee * bOn}>
        אי אפשר לראות אותה
      </T>
      {vign.map((v, i) => (
        <T key={i} x={905} y={250 + i * 135} size={21} weight={600} anchor="right" opacity={clamp(pop(now, v.at, 0.55)) * (1 - vignOut) * bOn}>
          {v.he}
        </T>
      ))}
      <T x={400} y={120} size={18} color="#D9C9FF" opacity={bubble * bOn}>
        משהו שעוד לא קרה
      </T>
      <T x={290} y={205} size={16} color={C.muted} opacity={clamp(future * 3) * bOn}>
        עכשיו
      </T>
      <T x={960} y={565} size={21} weight={600} color={MOD.mental} opacity={anchor * bOn}>
        מערכות שמעבדות מצבים מנטליים
      </T>
      <Note kind="schematic" opacity={anchor * bOn} />
      <Note kind="example" opacity={win(now, 430.5, 446.6, 0.4, 0.4) * bOn} />

      {/* Phase C text */}
      <Term x={640} y={66} he="פשרה" en="Compromise" size={44} opacity={cOn} />
      <T x={640} y={130} size={20} color={C.muted} opacity={cOn * win(now, 461.4, 467.3, 0.3, 0.3)}>
        {now < 463.4 ? "ויכוח" : now < 464.8 ? "להבין מה האחר רוצה" : now < 466.6 ? "לוותר על משהו" : "להגיע להסכמה"}
      </T>

      {/* Phase D text */}
      <Term x={640} y={62} he="הרחבת העיגון" en="Grounded cognition, widened" size={40} opacity={dIn} />
      <T x={640} y={572} size={22} weight={700} opacity={dIn * clamp(phys)}>
        התנסויות פיזיות
      </T>
      <T x={640} y={118} size={20} color={C.muted} opacity={dIn * inner}>
        גם התנסויות פנימיות
      </T>
      {segs.map((sg, i) => {
        const k = ramp(now, sg.at, sg.at + 0.7);
        const mid = ((sg.a0 + sg.a1) / 2) * (Math.PI / 180);
        return (
          <T key={i} x={640 + Math.cos(mid) * 300} y={395 + Math.sin(mid) * 290} size={24} weight={700} color={sg.col} opacity={dIn * k}>
            {sg.he}
          </T>
        );
      })}
    </Stage>
  );
};

import React from "react";
import { Backdrop, popT } from "../art/Backdrop";
import { Brain, regionAt, type RegionKey } from "../art/Brain";
import { Cross, Piano, QMark } from "../art/icons";
import { Person, blinkAt } from "../art/Person";
import { Stage, useClock } from "../engine/scene";
import { EASE, bob, clamp, lerp, pop, ramp, win } from "../engine/time";
import { C, MOD } from "../theme";
import { Note, T, Term } from "../ui/Text";

/**
 * 4:34–5:56. Grounded cognition: learning the piano lights motor, auditory,
 * visual and bodily systems; thinking of a piano later partly re-runs them
 * (simulation). Then the big problem: democracy, expectation, theory.
 */
export const A06Grounded: React.FC = () => {
  const { now } = useClock();

  const title = pop(now, 274.2, 0.6);
  const sub = ramp(now, 281.5, 282.5);
  const titleUp = ramp(now, 290.6, 291.6);

  const learn = ramp(now, 291.6, 292.8, EASE.out);
  const playing = now > 294.0 && now < 305.0;
  const lit: { r: RegionKey; at: number; col: string; he: string }[] = [
    { r: "motorHand", at: 297.7, col: MOD.motor, he: "תנועה" },
    { r: "auditory", at: 298.6, col: MOD.sensory, he: "שמיעה" },
    { r: "visual", at: 299.6, col: MOD.sensory, he: "ראייה" },
    { r: "somato", at: 300.2, col: MOD.sensory, he: "תחושה גופנית" },
  ];
  const trace = ramp(now, 305.2, 306.6);
  const later = ramp(now, 307.0, 308.4);
  const replay = ramp(now, 312.6, 315.2);
  const simT = pop(now, 317.2, 0.6);
  const notLit = win(now, 318.4, 325.0, 0.4, 0.5);
  const partial = ramp(now, 325.0, 326.0);
  const groundOut = ramp(now, 333.6, 334.6);

  const prob = ramp(now, 334.4, 335.4);
  const words = [
    { at: 342.8, he: "דמוקרטיה", y: 230 },
    { at: 343.7, he: "ציפייה", y: 360 },
    { at: 345.0, he: "תיאוריה", y: 490 },
  ];
  const against = ramp(now, 349.6, 351.0);

  const B = { x: 860, y: 340, s: 0.62 };
  const level = (i: number) => {
    const first = ramp(now, lit[i].at, lit[i].at + 0.6) * (1 - trace * 0.85);
    const again = replay * lerp(1, 0.45, partial);
    return Math.max(first, again);
  };

  return (
    <Stage
      svg={
        <>
          <Backdrop now={now} glowX={860} tint="#25407A" />
          {learn > 0 && (
            <g opacity={learn * (1 - groundOut)}>
              <Brain
                x={B.x}
                y={B.y}
                s={B.s}
                acts={lit.map((l, i) => ({ r: l.r, color: l.col, a: level(i) }))}
              />
              {/* memory traces stay as outlines */}
              {trace > 0 &&
                lit.map((l, i) => {
                  const p = regionAt(l.r, B.x, B.y, B.s);
                  return <circle key={i} cx={p.x} cy={p.y} r={30} fill="none" stroke={l.col} strokeWidth={3} strokeDasharray="5 6" opacity={trace * (1 - replay * 0.5)} />;
                })}
              {/* the learner, seen from the front behind the piano */}
              <g opacity={1 - later}>
                <Person
                  x={300}
                  y={522 + (playing ? Math.sin(now * 5) * 2 : 0)}
                  s={1.0}
                  body="#E0567A"
                  skin={C.skin[2]}
                  hairStyle="long"
                  face={0}
                  sitting
                  expr={playing ? "happy" : "focus"}
                  blink={blinkAt(now, 4)}
                />
                <Piano x={300} y={562} s={0.95} c="#5A4C93" press={playing && Math.sin(now * 11) > 0 ? 1 : 0} />
                {playing && (
                  <g opacity={0.85}>
                    <circle cx={270 + Math.sin(now * 9) * 30} cy={560} r={9} fill={C.skin[2]} />
                    <circle cx={330 + Math.sin(now * 9 + 2) * 30} cy={560} r={9} fill={C.skin[2]} />
                  </g>
                )}
              </g>
              {/* later: only the word */}
              <g opacity={later}>
                <Person x={300} y={650} s={1.1} body="#E0567A" skin={C.skin[2]} hairStyle="long" face={1} expr="think" blink={blinkAt(now, 4)} />
                <g transform={`translate(380 260)`}>
                  <rect x={-90} y={-40} width={180} height={80} rx={40} fill="#F6F2EA" />
                  <circle cx={-80} cy={70} r={12} fill="#F6F2EA" />
                  <circle cx={-96} cy={100} r={7} fill="#F6F2EA" />
                </g>
                {replay > 0 &&
                  lit.map((l, i) => {
                    const p = regionAt(l.r, B.x, B.y, B.s);
                    return <line key={i} x1={470} y1={260} x2={lerp(470, p.x, replay)} y2={lerp(260, p.y, replay)} stroke={l.col} strokeWidth={3} strokeDasharray="8 8" strokeDashoffset={-now * 30} opacity={0.6} />;
                  })}
                {notLit > 0 && (
                  <g opacity={notLit}>
                    <Cross x={250} y={360} s={0.7} />
                    <Cross x={380} y={470} s={0.7} />
                  </g>
                )}
              </g>
            </g>
          )}
          {/* the big problem */}
          {prob > 0 && (
            <g opacity={prob}>
              <Brain x={860} y={360} s={0.6} acts={[{ r: "visual", color: MOD.sensory, a: 0.25 }, { r: "motorHand", color: MOD.motor, a: 0.25 }, { r: "auditory", color: MOD.sensory, a: 0.25 }]} />
              {words.map((w, i) => {
                const k = pop(now, w.at, 0.55);
                if (k <= 0) return null;
                return (
                  <g key={i}>
                    <line x1={420} y1={w.y} x2={lerp(420, 640, clamp(k))} y2={lerp(w.y, 360, clamp(k))} stroke={C.dim} strokeWidth={4} strokeDasharray="4 10" />
                    <g transform={popT(660, 360 + (i - 1) * 60 + bob(now, i, 4), k)}>
                      <QMark s={0.6} c={C.text} c2={C.warn} />
                    </g>
                  </g>
                );
              })}
            </g>
          )}
        </>
      }
    >
      <Term
        x={640}
        y={lerp(320, 64, titleUp)}
        he="קוגניציה מעוגנת"
        en="Grounded cognition"
        size={lerp(60, 38, titleUp)}
        scale={Math.max(0.001, title)}
        opacity={clamp(title) * (1 - groundOut)}
      />
      <T x={640} y={lerp(420, 132, titleUp)} size={lerp(26, 20, titleUp)} color={C.muted} opacity={sub * (1 - groundOut)}>
        {"מכונה גם קוגניציה מגולמת · Embodied cognition"}
      </T>
      <T x={640} y={470} size={26} maxW={800} opacity={win(now, 284.0, 291.0, 0.5, 0.4)}>
        משמעות המושגים קשורה למערכות המוחיות שפועלות כשאנחנו מתנסים בעולם
      </T>
      {lit.map((l, i) => {
        const p = regionAt(l.r, B.x, B.y, B.s);
        return (
          <T key={i} x={p.x} y={p.y + (l.r === "visual" ? 70 : l.r === "auditory" ? 52 : -56)} size={19} weight={600} color={l.col} opacity={ramp(now, l.at, l.at + 0.5) * (1 - trace * 0.7) * (1 - groundOut)}>
            {l.he}
          </T>
        );
      })}
      <T x={860} y={600} size={24} color={C.muted} opacity={win(now, 305.3, 308.2, 0.4, 0.4)}>
        ההתנסויות משאירות עקבות בזיכרון
      </T>
      <T x={380} y={260} size={30} weight={700} color={C.ink} opacity={later * (1 - groundOut)}>
        פסנתר
      </T>
      <Term x={860} y={590} he="סימולציה" en="Simulation" size={40} scale={Math.max(0.001, simT)} opacity={clamp(simT) * (1 - groundOut)} />
      <T x={300} y={690} size={21} color={C.muted} opacity={notLit * (1 - groundOut)}>
        לא שומעים ממש, לא מזיזים אצבעות
      </T>
      <T x={800} y={652} size={21} color={C.muted} opacity={partial * (1 - groundOut)}>
        מערכות ההתנסות משתתפות באופן חלקי בשחזור הידע
      </T>
      {words.map((w, i) => (
        <T key={i} x={300} y={w.y} size={38} weight={700} opacity={clamp(pop(now, w.at, 0.55)) * prob}>
          {w.he}
        </T>
      ))}
      <T x={640} y={90} size={32} weight={700} opacity={prob}>
        הבעיה הגדולה של הגישה
      </T>
      <T x={860} y={620} size={24} color={C.warn} maxW={560} opacity={against}>
        במשך שנים – טיעון מרכזי נגד גרסאות מסוימות של הגישה
      </T>
      <Note kind="schematic" opacity={learn * (1 - groundOut) + prob} />
    </Stage>
  );
};

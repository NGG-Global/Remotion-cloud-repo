import React from "react";
import { Backdrop, popT } from "../art/Backdrop";
import { Apple, Dog, Piano, QMark } from "../art/icons";
import { Person, blinkAt } from "../art/Person";
import { Stage, useClock } from "../engine/scene";
import { EASE, bob, clamp, lerp, pop, ramp, win } from "../engine/time";
import { C, MOD } from "../theme";
import { T } from "../ui/Text";

/**
 * 0:55–1:25. Why abstract concepts were a problem: if knowledge comes from
 * experience, what flows in from a concept nobody can see? Then the paper.
 */
export const A02Challenge: React.FC = () => {
  const { now } = useClock();

  const puzzled = win(now, 54.7, 61.4, 0.5, 0.6);
  const world = ramp(now, 61.5, 62.6, EASE.out);
  const streams = ramp(now, 62.4, 65.0);
  const worldOut = ramp(now, 65.8, 66.8);
  const abstractIn = ramp(now, 66.4, 67.6, EASE.out);
  const broken = ramp(now, 68.2, 70.6);
  const sceneOut = ramp(now, 71.4, 72.4);
  const card = pop(now, 72.0, 0.8);
  const cardUp = ramp(now, 78.0, 79.4);
  const what = pop(now, 83.2, 0.6);

  const objs = [
    { x: 930, y: 210, el: <Apple s={0.9} />, col: MOD.sensory },
    { x: 1010, y: 400, el: <Piano s={0.55} c="#5A4C93" />, col: MOD.motor },
    { x: 900, y: 570, el: <Dog s={0.75} />, col: MOD.sensory },
  ];
  const words = [
    { he: "ציפייה", x: 940, y: 220 },
    { he: "חברות", x: 1020, y: 390 },
    { he: "תיאוריה", x: 920, y: 560 },
  ];
  const head = { x: 360, y: 300 };

  return (
    <Stage
      svg={
        <>
          <Backdrop now={now} glowX={400} />
          <g opacity={1 - sceneOut}>
            {/* researcher, puzzled */}
            <Person
              x={360}
              y={560}
              s={1.35}
              body="#5B6CD8"
              face={1}
              glasses
              expr={puzzled > 0.5 ? "think" : streams > 0.5 && worldOut < 0.5 ? "happy" : "focus"}
              blink={blinkAt(now, 3)}
              armR={puzzled > 0.3 ? 150 : 15}
              elbowR={puzzled > 0.3 ? 60 : 10}
            />
            {[0, 1, 2].map((i) => (
              <g key={i} opacity={puzzled} transform={popT(300 + i * 60, 210 - i * 26 + bob(now, i, 5), pop(now, 55.2 + i * 0.5))}>
                <QMark s={0.7} c={C.text} c2={C.surface2} />
              </g>
            ))}
            {/* the world flows in */}
            {objs.map((o, i) => {
              const k = clamp(world) * (1 - worldOut);
              if (k <= 0.001) return null;
              return (
                <g key={i}>
                  <line
                    x1={o.x - 60}
                    y1={o.y}
                    x2={lerp(o.x - 60, head.x + 40, streams)}
                    y2={lerp(o.y, head.y - 10, streams)}
                    stroke={o.col}
                    strokeWidth={5}
                    strokeDasharray="12 12"
                    strokeDashoffset={-now * 50}
                    opacity={0.75 * k}
                  />
                  <g opacity={k} transform={`translate(${o.x} ${o.y + bob(now, i, 4)})`}>
                    <circle r={78} fill={C.bgLift} stroke={o.col} strokeWidth={3} />
                    {o.el}
                  </g>
                </g>
              );
            })}
            {/* abstract words: the stream never arrives */}
            {words.map((w, i) => {
              const k = clamp(abstractIn);
              if (k <= 0.001) return null;
              const reach = lerp(0, 0.45, broken);
              const ex = lerp(w.x - 90, head.x + 40, reach);
              const ey = lerp(w.y, head.y - 10, reach);
              return (
                <g key={i} opacity={k}>
                  <line x1={w.x - 90} y1={w.y} x2={ex} y2={ey} stroke={C.dim} strokeWidth={5} strokeDasharray="4 10" />
                  {broken > 0.6 && <QMark x={ex} y={ey} s={0.6} c={C.text} c2={C.warn} o={ramp(now, 69.4 + i * 0.25, 70.2 + i * 0.25)} />}
                </g>
              );
            })}
          </g>
        </>
      }
    >
      <T x={640} y={80} size={30} color={C.muted} opacity={puzzled}>
        במשך עשרות שנים – אתגר לחוקרי הקוגניציה
      </T>
      <T x={640} y={80} size={30} color={C.text} opacity={win(now, 61.6, 65.8, 0.5, 0.5) * (1 - sceneOut)}>
        ידע על העולם ← התנסות בעולם
      </T>
      <T x={640} y={80} size={30} color={C.text} opacity={win(now, 66.0, 71.4, 0.5, 0.5)}>
        ומה עם דברים שאינם נגישים לחושים?
      </T>
      {words.map((w, i) => (
        <T key={i} x={w.x} y={w.y + bob(now, i + 4, 4)} size={40} weight={700} opacity={clamp(abstractIn) * (1 - sceneOut)}>
          {w.he}
        </T>
      ))}
      {/* the paper */}
      {card > 0.001 && (
        <div
          style={{
            position: "absolute",
            left: 640,
            top: lerp(360, 150, cardUp),
            transform: `translate(-50%, -50%) scale(${Math.max(0.001, card) * lerp(1, 0.62, cardUp)})`,
            opacity: clamp(card) * (1 - ramp(now, 84.0, 84.8)),
            width: 860,
            background: "#F6F2EA",
            color: C.ink,
            borderRadius: 18,
            padding: "26px 34px",
            fontFamily: "Rubik",
          }}
        >
          <div dir="ltr" style={{ fontSize: 16, color: "#5A6090", letterSpacing: 1.5, fontWeight: 600 }}>
            CORTEX 204 (2026) 46–65 · OPEN ACCESS (CC BY)
          </div>
          <div dir="ltr" style={{ fontSize: 27, fontWeight: 700, lineHeight: 1.25, marginTop: 10 }}>
            The grounding of abstract concepts in the sensory-motor, mentalizing and social interaction brain systems: A multiple
            representation framework
          </div>
          <div dir="ltr" style={{ fontSize: 20, marginTop: 12, color: "#3A4070" }}>
            Markus Kiefer &amp; Natalie M. Trumpp · Ulm University
          </div>
          <div dir="rtl" style={{ fontSize: 22, marginTop: 14, fontWeight: 600, color: "#4A3F93" }}>
            קיפר וטרומפ (2026): עיגון מושגים מופשטים במערכות המוח
          </div>
        </div>
      )}
      <T x={640} y={420} size={64} weight={700} scale={Math.max(0.001, what)} opacity={clamp(what)}>
        מהו מושג?
      </T>
    </Stage>
  );
};

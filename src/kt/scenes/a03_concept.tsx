import React from "react";
import { Backdrop, popT } from "../art/Backdrop";
import { Brain } from "../art/Brain";
import { Book, Check, Cross, Dog } from "../art/icons";
import { Person, blinkAt, talk } from "../art/Person";
import { Stage, useClock } from "../engine/scene";
import { EASE, bob, clamp, lerp, pop, ramp, win } from "../engine/time";
import { C, MOD } from "../theme";
import { Note, T, Term } from "../ui/Text";

/**
 * 1:25–2:25. What a concept is: many different dogs, one category that lets
 * us recognise, understand and predict; semantic memory; and friendship, a
 * concept with no object to point at.
 */
export const A03Concept: React.FC = () => {
  const { now } = useClock();

  const def = pop(now, 85.2, 0.6);
  const defUp = ramp(now, 92.6, 93.6);

  const dogs = [
    { at: 95.0, s: 1.15, c: "#C98B52", c2: "#A86F3D", tag: "גדול" },
    { at: 96.3, s: 0.6, c: "#D9A66B", c2: "#B98450", tag: "קטן" },
    { at: 97.2, s: 0.85, c: "#F2EDE4", c2: "#D6CFC2", tag: "לבן" },
    { at: 97.9, s: 0.85, c: "#4A4360", c2: "#2E2940", tag: "שחור" },
    { at: 98.7, s: 0.8, c: "#9C7A5A", c2: "#7D5F44", tag: "שקט" },
    { at: 99.3, s: 0.8, c: "#B5651D", c2: "#8E4E16", tag: "רועש" },
  ];
  const gather = ramp(now, 103.6, 105.4);
  const bubble = ramp(now, 104.6, 105.8, EASE.out);
  const toSide = ramp(now, 108.4, 109.6);
  const uses = [
    { at: 109.9, he: "לזהות כלב חדש" },
    { at: 111.2, he: "להבין משפטים על כלבים" },
    { at: 113.0, he: "לצפות איך יתנהג" },
  ];
  const dogsOut = ramp(now, 115.6, 116.6);
  const mem = ramp(now, 116.0, 117.2, EASE.out);
  const memOut = ramp(now, 122.6, 123.6);

  const friends = ramp(now, 126.4, 127.6, EASE.out);
  const point = win(now, 133.6, 137.2, 0.4, 0.4);
  const meet = ramp(now, 138.0, 139.2);
  const help = ramp(now, 140.6, 141.6);
  const relation = ramp(now, 142.2, 143.6);

  const row = (i: number) => 220 + i * 168;

  return (
    <Stage
      svg={
        <>
          <Backdrop now={now} />
          {/* dogs */}
          <g opacity={1 - dogsOut}>
            {bubble > 0 && (
              <g>
                <ellipse cx={lerp(640, 330, toSide)} cy={430} rx={lerp(420, 260, toSide)} ry={lerp(170, 150, toSide)} fill={MOD.amodal} opacity={0.1 * bubble} />
                <ellipse cx={lerp(640, 330, toSide)} cy={430} rx={lerp(420, 260, toSide)} ry={lerp(170, 150, toSide)} fill="none" stroke={MOD.amodal} strokeWidth={3} strokeDasharray="10 8" opacity={bubble} />
              </g>
            )}
            {dogs.map((d, i) => {
              const k = pop(now, d.at, 0.55);
              if (k <= 0) return null;
              const x0 = row(i) - 40 + (i % 2) * 20;
              const y0 = 470;
              const gx = lerp(640, 330, toSide) + (i - 2.5) * lerp(110, 72, toSide);
              const gy = 470 + (i % 2 === 0 ? -30 : 40) * gather;
              const x = lerp(x0, gx, gather);
              const y = lerp(y0, gy, gather);
              const sc = d.s * lerp(1, toSide > 0 ? 0.7 : 0.85, gather);
              return (
                <g key={i} transform={popT(x, y + bob(now, i, 2), k)}>
                  <Dog s={sc} c={d.c} c2={d.c2} tail={Math.sin(now * 8 + i)} />
                  {i === 4 && gather < 0.5 && (
                    <text x={-30} y={-80} fontSize={26} fill={C.muted} fontFamily="Rubik" opacity={1 - gather * 2}>
                      z z
                    </text>
                  )}
                  {i === 5 && gather < 0.5 && (
                    <g stroke={C.text} strokeWidth={3} strokeLinecap="round" opacity={(1 - gather * 2) * (0.5 + 0.5 * Math.sin(now * 10))}>
                      <line x1={-110} y1={-60} x2={-130} y2={-74} />
                      <line x1={-112} y1={-44} x2={-136} y2={-44} />
                      <line x1={-110} y1={-28} x2={-130} y2={-16} />
                    </g>
                  )}
                </g>
              );
            })}
            {/* what the concept lets us do */}
            {uses.map((u, i) => {
              const k = pop(now, u.at, 0.5);
              if (k <= 0) return null;
              return (
                <g key={i} transform={popT(1150, 300 + i * 120, k)}>
                  <Check s={0.8} />
                </g>
              );
            })}
            {now > 109.8 && (
              <g transform={popT(lerp(1000, 660, ramp(now, 109.9, 110.9)), 560, pop(now, 109.9, 0.5))} opacity={1 - ramp(now, 111.0, 111.6)}>
                <Dog s={0.55} c="#8E6CC9" c2="#6E50A6" tail={Math.sin(now * 10)} />
              </g>
            )}
          </g>
          {/* semantic memory */}
          {mem > 0 && (
            <g opacity={mem * (1 - memOut)}>
              <Brain x={640} y={330} s={0.48} acts={[{ r: "atl", color: MOD.amodal, a: 0.6 }]} />
              {[0, 1, 2].map((i) => (
                <Book key={i} x={560 + i * 80} y={300 + bob(now, i, 3)} s={0.55} o={ramp(now, 117 + i * 0.4, 117.8 + i * 0.4)} />
              ))}
            </g>
          )}
          {/* friendship */}
          {friends > 0 && (
            <g opacity={friends}>
              <Person
                x={lerp(300, 520, meet)}
                y={600}
                s={1.15}
                body="#2FAF7A"
                skin={C.skin[1]}
                face={1}
                hairStyle="curly"
                expr={meet > 0.5 ? "happy" : "neutral"}
                mouth={talk(now, 139.4, 140.4, 1)}
                blink={blinkAt(now, 6)}
                armR={lerp(10, 80, help)}
                elbowR={lerp(10, 20, help)}
                opacity={1 - relation * 0.55}
              />
              <Person
                x={lerp(980, 760, meet)}
                y={600}
                s={1.15}
                body="#F0A030"
                skin={C.skin[3]}
                face={-1}
                hairStyle="bun"
                expr={meet > 0.5 ? "happy" : "neutral"}
                mouth={talk(now, 139.9, 140.6, 2)}
                blink={blinkAt(now, 7)}
                armR={lerp(10, 80, help)}
                elbowR={lerp(10, 20, help)}
                opacity={1 - relation * 0.55}
              />
              {help > 0 && (
                <g opacity={1 - relation * 0.55}>
                  <rect x={lerp(560, 600, help) - 50} y={470 - help * 20} width={100} height={70} rx={8} fill="#C98B52" opacity={help} />
                  <line x1={lerp(560, 600, help) - 50} y1={495 - help * 20} x2={lerp(560, 600, help) + 50} y2={495 - help * 20} stroke="#A86F3D" strokeWidth={4} opacity={help} />
                </g>
              )}
              {/* the relation itself */}
              {relation > 0 && (
                <g>
                  <path
                    d={`M ${lerp(300, 520, meet)} 420 C ${600} ${300 - relation * 40} ${680} ${300 - relation * 40} ${lerp(980, 760, meet)} 420`}
                    stroke={MOD.social}
                    strokeWidth={8}
                    fill="none"
                    strokeLinecap="round"
                    strokeDasharray={`${relation * 600} 600`}
                  />
                  <circle cx={640} cy={330 - relation * 30} r={18 * relation} fill={MOD.social} opacity={0.4 + 0.2 * Math.sin(now * 4)} />
                </g>
              )}
              {/* pointing at "here it is" finds nothing */}
              {point > 0 && (
                <g opacity={point}>
                  <g transform={`translate(${lerp(1160, 980, ramp(now, 133.8, 135.4))} 230)`}>
                    {/* a pointing hand: fist with the index finger out to the left */}
                    <rect x={-10} y={-22} width={56} height={44} rx={16} fill={C.skin[0]} />
                    <rect x={-58} y={-20} width={60} height={14} rx={7} fill={C.skin[0]} />
                    <rect x={4} y={-6} width={30} height={10} rx={5} fill="#D9A07A" />
                    <rect x={4} y={6} width={30} height={10} rx={5} fill="#D9A07A" />
                    <rect x={44} y={-16} width={40} height={32} rx={8} fill="#5B6CD8" />
                  </g>
                  <g transform={popT(860, 230, pop(now, 135.6, 0.5))}>
                    <Cross s={0.9} />
                  </g>
                </g>
              )}
            </g>
          )}
        </>
      }
    >
      <Term x={640} y={lerp(300, 80, defUp)} he="מושג" en="Concept" size={lerp(64, 44, defUp)} scale={Math.max(0.001, def)} opacity={clamp(def) * (1 - dogsOut)} />
      <T x={640} y={410} size={30} maxW={760} opacity={win(now, 86.2, 93.4, 0.5, 0.5)}>
        ייצוג מנטלי של ידע שמאפשר להכליל מעבר להתנסות מסוימת
      </T>
      {dogs.map((d, i) => (
        <T key={i} x={row(i) - 40 + (i % 2) * 20} y={600} size={22} color={C.muted} opacity={clamp(pop(now, d.at + 0.1, 0.5)) * (1 - gather)}>
          {d.tag}
        </T>
      ))}
      <T x={lerp(640, 330, toSide)} y={lerp(225, 250, toSide)} size={38} weight={700} color={MOD.amodal} opacity={bubble * (1 - dogsOut)}>
        כלב
      </T>
      {uses.map((u, i) => (
        <T key={i} x={1100} y={300 + i * 120} anchor="right" size={26} opacity={clamp(pop(now, u.at, 0.5)) * (1 - dogsOut)}>
          {u.he}
        </T>
      ))}
      <Term x={640} y={560} he="זיכרון סמנטי" en="Semantic memory" size={44} opacity={mem * (1 - memOut)} />
      <T x={640} y={640} size={24} color={C.muted} opacity={ramp(now, 119.8, 120.8) * (1 - memOut)}>
        מאגר הידע הכללי שלנו על העולם
      </T>
      <T x={640} y={110} size={30} color={C.muted} opacity={win(now, 123.0, 126.4, 0.4, 0.4)}>
        מושגים אינם חייבים לייצג אובייקטים
      </T>
      <Term x={640} y={90} he="חברות" en="Friendship" size={50} opacity={friends} />
      <T x={860} y={300} size={26} weight={600} opacity={point}>
        {"״הנה, זאת חברות״?"}
      </T>
      <T x={640} y={200} size={26} color={MOD.social} opacity={relation}>
        המושג הוא היחס ביניהם – לא האובייקטים שאנחנו רואים
      </T>
      <Note kind="example" opacity={friends} />
    </Stage>
  );
};

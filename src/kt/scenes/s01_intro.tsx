import React from "react";
import { Backdrop, popT } from "../art/Backdrop";
import { Ear, Eye, Hand, Notes, Piano, QMark, Scale, Touch, Weight } from "../art/icons";
import { Person, blinkAt, talk } from "../art/Person";
import { Stage, useClock } from "../engine/scene";
import { EASE, bob, clamp, lerp, pop, ramp, win } from "../engine/time";
import { C, MOD } from "../theme";
import { T, Term } from "../ui/Text";

/**
 * 0:00–0:55. Piano versus compromise: everything we know about a piano comes
 * through the senses and the hands; none of those questions can even be put
 * to "compromise". Then the family of abstract concepts.
 */
export const S01Intro: React.FC = () => {
  const { now } = useClock();

  // Piano and its four kinds of knowledge.
  const pianoIn = pop(now, 2.5, 0.7);
  const toLeft = ramp(now, 19.9, 21.2);
  const pianoOut = ramp(now, 35.6, 36.6);
  const px = lerp(640, 330, toLeft);
  const py = lerp(360, 340, toLeft);
  const ps = lerp(1, 0.62, toLeft);
  const orbit = [
    { at: 7.6, ang: -140, el: (c: string) => <Eye c={c} s={0.62} />, col: MOD.sensory, he: "מראה" },
    { at: 8.6, ang: -40, el: (c: string) => <Ear c={c} s={0.62} />, col: MOD.sensory, he: "צליל" },
    { at: 9.5, ang: 40, el: (c: string) => <Hand c={c} s={0.62} />, col: MOD.motor, he: "נגינה" },
    { at: 12.7, ang: 140, el: (c: string) => <Touch c={c} s={0.62} />, col: MOD.sensory, he: "מגע" },
  ];
  const allPulse = win(now, 15.2, 19.0, 0.4, 0.8);
  const press = now > 9.6 && now < 14.5 && Math.sin(now * 9) > 0 ? 1 : 0;

  // Compromise and the questions that do not fit it.
  const wordIn = pop(now, 23.6, 0.6);
  const wordUp = ramp(now, 36.4, 37.4);
  const qs = [
    { at: 25.6, el: <Eye c={MOD.sensory} s={0.5} /> },
    { at: 26.9, el: <Ear c={MOD.sensory} s={0.5} /> },
    { at: 28.2, el: <Weight c={MOD.sensory} s={0.5} /> },
    { at: 29.4, el: <Touch c={MOD.sensory} s={0.5} /> },
  ];
  const qFail = ramp(now, 33.1, 34.0);
  const qOut = ramp(now, 35.2, 36.2);

  // Two people reach a compromise.
  const peopleIn = ramp(now, 36.6, 37.6, EASE.out);
  const split = ramp(now, 40.4, 42.0);
  const shake = ramp(now, 42.6, 43.4);
  const fair = pop(now, 44.9, 0.7);
  const peopleOut = ramp(now, 45.7, 46.6);

  // The family of abstract concepts.
  const fam = [
    { at: 48.3, he: "ציפייה", x: 300, y: 250 },
    { at: 49.2, he: "חברות", x: 980, y: 240 },
    { at: 50.0, he: "כבוד", x: 360, y: 500 },
    { at: 50.7, he: "מחשבה", x: 920, y: 500 },
    { at: 51.4, he: "תיאוריה", x: 640, y: 560 },
  ];
  const gather = ramp(now, 52.9, 54.0);
  const title = pop(now, 53.0, 0.7);

  const pizzaL = lerp(0, -46, split);
  const pizzaR = lerp(0, 46, split);

  return (
    <Stage
      svg={
        <>
          <Backdrop now={now} />
          {/* piano group */}
          <g opacity={1 - pianoOut} transform={`translate(${px} ${py + bob(now, 1, 2)}) scale(${ps})`}>
            <circle r={210} fill="none" stroke={C.line} strokeWidth={2} strokeDasharray="4 10" opacity={clamp(pianoIn) * 0.8} />
            <circle r={210} fill={MOD.sensory} opacity={allPulse * 0.08} />
            {orbit.map((o, i) => {
              const k = pop(now, o.at, 0.55);
              const r = (o.ang * Math.PI) / 180;
              const ox = Math.cos(r) * 210;
              const oy = Math.sin(r) * 150;
              return (
                <g key={i}>
                  <line x1={0} y1={0} x2={ox * clamp(k)} y2={oy * clamp(k)} stroke={o.col} strokeWidth={3} strokeDasharray="6 8" opacity={0.6 * clamp(k)} />
                  <g transform={popT(ox, oy, k * (1 + allPulse * 0.08 * Math.sin(now * 6 + i)))}>
                    <circle r={50} fill={C.bgLift} stroke={o.col} strokeWidth={3} />
                    {o.el(o.col)}
                  </g>
                </g>
              );
            })}
            <g transform={popT(0, 10, pianoIn)}>
              <Piano s={1.05} press={press} c="#5A4C93" />
              {now > 8.6 && now < 15 && (
                <g opacity={win(now, 8.6, 15, 0.3, 0.6)}>
                  <Notes c={MOD.sensory} s={0.35} x={70 + ((now * 30) % 40)} y={-90 - ((now * 40) % 60)} o={0.8} />
                </g>
              )}
            </g>
          </g>

          {/* compromise: senses that find nothing */}
          {qs.map((q, i) => {
            const k = pop(now, q.at, 0.5);
            if (k <= 0) return null;
            const ang = (-150 + i * 100) * (Math.PI / 180);
            const qx = 930 + Math.cos(ang) * 190;
            const qy = 330 + Math.sin(ang) * 140;
            const wob = qFail * Math.sin(now * 14 + i) * 5;
            return (
              <g key={i} opacity={(1 - qOut) * (1 - qFail * 0.45)} transform={popT(qx + wob, qy, k)}>
                <circle r={44} fill={C.bgLift} stroke={C.line} strokeWidth={3} />
                {q.el}
                <QMark s={0.55} x={30} y={-30} c={C.text} c2={C.warn} />
              </g>
            );
          })}

          {/* the people */}
          {peopleIn > 0 && (
            <g opacity={peopleIn * (1 - peopleOut)}>
              <Person x={420} y={640} s={1.05} body="#5B6CD8" face={1} expr={split > 0.9 ? "happy" : "talk"} mouth={talk(now, 37, 40, 1)} blink={blinkAt(now, 2)} armR={lerp(20, 70, shake)} elbowR={lerp(10, -10, shake)} />
              <Person x={860} y={640} s={1.05} body="#E0567A" skin={C.skin[2]} hairStyle="long" face={-1} expr={split > 0.9 ? "happy" : "talk"} mouth={talk(now, 38.5, 40.4, 2)} blink={blinkAt(now, 4)} armR={lerp(20, 70, shake)} elbowR={lerp(10, -10, shake)} />
              {/* a pizza that gets shared */}
              <g transform="translate(640 520)">
                <g transform={`translate(${pizzaL} 0)`}>
                  <path d="M 0 -60 A 60 60 0 0 0 0 60 Z" fill="#F0B75A" />
                  <path d="M 0 -50 A 50 50 0 0 0 0 50 Z" fill="#E5484D" />
                  {[[-24, -18], [-30, 16], [-12, 30]].map(([cx, cy], i) => (
                    <circle key={i} cx={cx} cy={cy} r={7} fill="#F6E2B0" />
                  ))}
                </g>
                <g transform={`translate(${pizzaR} 0)`}>
                  <path d="M 0 -60 A 60 60 0 0 1 0 60 Z" fill="#F0B75A" />
                  <path d="M 0 -50 A 50 50 0 0 1 0 50 Z" fill="#E5484D" />
                  {[[24, -18], [30, 16], [12, 30]].map(([cx, cy], i) => (
                    <circle key={i} cx={cx} cy={cy} r={7} fill="#F6E2B0" />
                  ))}
                </g>
              </g>
              <g transform={popT(640, 345, fair)}>
                <Scale c={C.text} s={0.9} tilt={Math.sin(now * 3) * 4 * (1 - ramp(now, 45, 46))} />
              </g>
            </g>
          )}
        </>
      }
    >
      <T x={640} y={360} size={52} weight={700} color={C.text} opacity={win(now, 0.05, 2.6, 0.4, 0.5)}>
        ניסוי מחשבתי קטן
      </T>
      <Term
        x={px}
        y={py - 262 * ps}
        he="פסנתר"
        size={46}
        opacity={clamp(pianoIn) * (1 - pianoOut)}
        scale={ps}
      />
      {orbit.map((o, i) => {
        const k = clamp(pop(now, o.at, 0.55));
        const r = (o.ang * Math.PI) / 180;
        return (
          <T key={i} x={px + Math.cos(r) * 210 * ps} y={py + (Math.sin(r) * 150 + 70) * ps} size={20} color={o.col} opacity={k * (1 - pianoOut) * (1 - toLeft * 0.4)}>
            {o.he}
          </T>
        );
      })}
      {/* the word compromise */}
      <div
        style={{
          position: "absolute",
          left: lerp(930, 640, wordUp),
          top: lerp(330, 110, wordUp),
          transform: `translate(-50%, -50%) scale(${Math.max(0.001, wordIn * lerp(1, 0.85, wordUp))})`,
          opacity: clamp(wordIn) * (1 - ramp(now, 45.7, 46.5)),
          fontFamily: "Rubik",
          fontSize: 60,
          fontWeight: 700,
          color: C.text,
          padding: "10px 34px",
          border: `3px dashed ${C.dim}`,
          borderRadius: 22,
        }}
        dir="rtl"
      >
        פשרה
      </div>
      <T x={930} y={470} size={24} color={C.muted} opacity={win(now, 34.9, 36.2, 0.4, 0.5)}>
        פשרה אינה אובייקט פיזי
      </T>
      <T x={640} y={190} size={24} color={C.muted} opacity={win(now, 40.4, 45.7, 0.4, 0.5)}>
        מזהים מתי מתפשרים, ואפילו אם הפשרה הוגנת
      </T>
      {fam.map((f, i) => {
        const k = pop(now, f.at, 0.6);
        const x = lerp(f.x, 640 + (i - 2) * 150, gather);
        const y = lerp(f.y, 470, gather);
        return (
          <T key={i} x={x} y={y + bob(now, i, 4)} size={lerp(40, 30, gather)} weight={600} color={C.text} scale={Math.max(0.001, k)} opacity={clamp(k)}>
            {f.he}
          </T>
        );
      })}
      <T x={640} y={lerp(110, 110, gather)} size={60} weight={700} opacity={win(now, 45.9, 60, 0.3, 0.3) * (1 - title)}>
        פשרה
      </T>
      <Term x={640} y={300} he="מושגים מופשטים" en="Abstract concepts" size={64} scale={Math.max(0.001, title)} opacity={clamp(title)} />
    </Stage>
  );
};

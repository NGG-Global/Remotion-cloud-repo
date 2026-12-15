import React from "react";
import { Backdrop } from "../art/Backdrop";
import { Brain, Glow } from "../art/Brain";
import { Arrow, TableLift } from "../art/d_props";
import { RegionLeader, RegionTag } from "../art/d_labels";
import { Doc, Eye, Notes, Piano, QMark } from "../art/icons";
import { Bubble, Person, blinkAt } from "../art/Person";
import { Stage, useClock } from "../engine/scene";
import { bob, clamp, keys, lerp, pop, ramp } from "../engine/time";
import { C, FONT, MOD } from "../theme";
import { Note, Pill, T, Term } from "../ui/Text";

/**
 * 25:00–26:45. Social-cognition concepts: socialness; what "cooperation"
 * involves and where we experience it; watching a social interaction gives
 * two kinds of information, matched by two subnetworks (visuo-motor and
 * mentalizing); earlier studies stressed amodal hubs (ATL, IFG), newer ones
 * also find mentalizing, motor and social-interaction systems.
 */

const WORDS = [
  { he: "חברות", at: 1504.23, x: 400, y: 250 },
  { he: "פשרה", at: 1504.87, x: 880, y: 236 },
  { he: "שיתוף פעולה", at: 1506.03, x: 530, y: 372 },
  { he: "יחסים בין אנשים", at: 1507.4, x: 840, y: 384 },
];

const PPL = [
  { x: 840, body: "#4E7BD8", skin: C.skin[1], hair: "#2A1C14", hs: "short" as const },
  { x: 640, body: "#D65A5A", skin: C.skin[3], hair: "#1E1830", hs: "long" as const },
  { x: 440, body: "#8A6FD1", skin: C.skin[2], hair: "#3B2A1A", hs: "curly" as const },
];
const GOAL = { x: 640, y: 196 };

/** Premotor cortex is not a named region of the shared brain; drawn here in brain-local units. */
const Premotor: React.FC<{ x: number; y: number; s: number; a: number; color: string }> = ({ x, y, s, a, color }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) translate(-500 -330)`}>
    <Glow x={428} y={196} rx={40} ry={58} rot={18} color={color} a={a} />
  </g>
);

const star = (cx: number, cy: number, r: number) => {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 === 0 ? r : r * 0.45;
    const an = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push(`${(cx + Math.cos(an) * rr).toFixed(1)},${(cy + Math.sin(an) * rr).toFixed(1)}`);
  }
  return pts.join(" ");
};

const LB5 = { x: 420, y: 390, s: 0.52 };
const MB5 = { x: 930, y: 390, s: 0.44 };
const OLD = { x: 950, y: 380, s: 0.46 };
const NEW = { x: 330, y: 380, s: 0.46 };

export const D05SocialConcepts: React.FC = () => {
  const { now } = useClock();
  const pulse = 0.82 + 0.18 * Math.sin(now * 3.1);

  // ---- Beat 1: social concepts and socialness
  const b1Out = ramp(now, 1516.0, 1516.7);
  const title = ramp(now, 1501.0, 1501.7) * (1 - b1Out);
  const gather = ramp(now, 1508.9, 1509.8);
  const soc = pop(now, 1510.51, 0.7);
  const def = ramp(now, 1512.79, 1513.5);
  const gauge = keys(now, [
    [1513.6, 0],
    [1515.4, 0.85],
  ]);

  // ---- Beat 2: what cooperation involves
  const b2 = ramp(now, 1516.6, 1517.4) * (1 - ramp(now, 1528.9, 1529.6));
  const coopWord = pop(now, 1518.13, 0.6);
  const goal = pop(now, 1523.37, 0.6);
  const coord = ramp(now, 1525.07, 1525.9);
  const contrib = ramp(now, 1527.33, 1528.5);

  // ---- Beat 3: where we experience it
  const b3 = ramp(now, 1529.6, 1530.3) * (1 - ramp(now, 1536.9, 1537.6));
  const ex1 = pop(now, 1531.67, 0.6);
  const ex2 = pop(now, 1533.65, 0.6);
  const ex3 = pop(now, 1535.57, 0.6);
  const lift1 = 0.5 + 0.5 * Math.sin((now - 1531.67) * 2.2 - Math.PI / 2);

  // ---- Beat 4: watching an interaction – two kinds of information
  const b4 = ramp(now, 1537.6, 1538.4) * (1 - ramp(now, 1557.0, 1557.8));
  const eye = pop(now, 1537.93, 0.6);
  const two = ramp(now, 1540.55, 1541.3);
  const info1 = pop(now, 1544.43, 0.6);
  const moves = ramp(now, 1545.99, 1546.8);
  const shared = pop(now, 1548.51, 0.6);
  const info2 = pop(now, 1550.83, 0.6);
  const minds = ramp(now, 1551.73, 1552.5);
  const lift4 = keys(now, [
    [1544.6, 0],
    [1546.6, 1],
    [1548.0, 1],
    [1549.4, 0.3],
  ]);
  const verbs = [
    { he: "חושב", at: 1554.13 },
    { he: "רוצה", at: 1554.87 },
    { he: "מתכוון", at: 1555.81 },
  ];

  // ---- Beat 5: two subnetworks + hypothesis
  const b5 = ramp(now, 1557.8, 1558.6) * (1 - ramp(now, 1574.0, 1574.7));
  const subTerm = pop(now, 1558.6, 0.7);
  const envelope = ramp(now, 1559.23, 1560.4);
  const vm = ramp(now, 1563.21, 1564.0);
  const ment = ramp(now, 1564.89, 1565.6);
  const hyp = ramp(now, 1567.25, 1568.0);
  const hypWord = pop(now, 1570.0, 0.6);
  const hypArrows = ramp(now, 1570.7, 1571.8);

  // ---- Beat 6: earlier vs newer studies
  const b6 = ramp(now, 1574.4, 1575.2);
  const oldHead = ramp(now, 1574.51, 1575.2);
  const atl = ramp(now, 1577.71, 1578.4);
  const ifg = ramp(now, 1579.75, 1580.4);
  const amodal = pop(now, 1586.6, 0.6);
  const newHead = ramp(now, 1589.55, 1590.3);
  const nMent = ramp(now, 1594.19, 1594.8);
  const nMot = ramp(now, 1595.35, 1596.0);
  const nSoc = ramp(now, 1596.87, 1597.6);
  const concl = pop(now, 1599.2, 0.6);

  const svg = (
    <>
      <Backdrop now={now} tint="#1F4A45" />

      {/* Beat 1: gauge */}
      <g opacity={soc > 0 ? clamp(soc) * (1 - b1Out) : 0}>
        <rect x={440} y={590} width={400} height={18} rx={9} fill={C.surface2} />
        <rect x={840 - 400 * gauge} y={590} width={400 * gauge} height={18} rx={9} fill={MOD.social} opacity={0.85} />
        <circle cx={840 - 400 * gauge} cy={599} r={13} fill={C.text} opacity={def} />
      </g>

      {/* Beat 2: cooperation */}
      <g opacity={b2}>
        {PPL.map((p, i) => (
          <g key={i}>
            <line x1={p.x} y1={400} x2={p.x + (GOAL.x - p.x) * clamp(goal)} y2={400 + (GOAL.y + 40 - 400) * clamp(goal)} stroke={MOD.social} strokeWidth={3} strokeDasharray="8 7" opacity={0.7} />
            <Person x={p.x} y={590} s={0.8} body={p.body} skin={p.skin} hair={p.hair} hairStyle={p.hs} face={i === 0 ? -1 : i === 2 ? 1 : 0} expr={contrib > 0.5 ? "happy" : "neutral"} blink={blinkAt(now, i * 3)} armL={i === 0 ? 30 + 60 * contrib : 8} armR={i === 2 ? 30 + 60 * contrib : i === 1 ? 8 + 110 * contrib : 8} elbowR={i === 1 ? 10 - 30 * contrib : 10} />
          </g>
        ))}
        <polygon points={star(GOAL.x, GOAL.y, 46 * Math.max(0.001, Math.min(1.1, goal)))} fill={MOD.social} opacity={clamp(goal) * (0.35 + 0.65 * contrib)} />
        <polygon points={star(GOAL.x, GOAL.y, 46 * Math.max(0.001, Math.min(1.1, goal)))} fill="none" stroke={MOD.social} strokeWidth={3} opacity={clamp(goal)} />
        {/* coordination links */}
        <Arrow x1={800} y1={470} x2={680} y2={470} bend={0.25} color={MOD.motor} p={coord} w={3} />
        <Arrow x1={600} y1={470} x2={480} y2={470} bend={0.25} color={MOD.motor} p={coord} w={3} />
        {/* contributions */}
        {PPL.map((p, i) => {
          const k = clamp((contrib - i * 0.15) / 0.7);
          if (k <= 0.001 || k >= 0.999) return null;
          return <rect key={i} x={lerp(p.x, GOAL.x, k) - 8} y={lerp(440, GOAL.y, k) - 8} width={16} height={16} rx={3} fill={MOD.social} />;
        })}
      </g>

      {/* Beat 3: three examples */}
      <g opacity={b3}>
        {[
          { x: 1050, k: ex1 },
          { x: 640, k: ex2 },
          { x: 230, k: ex3 },
        ].map((e, i) => (
          <rect key={i} x={e.x - 185} y={180} width={370} height={340} rx={22} fill={C.surface} stroke={MOD.social} strokeWidth={2} opacity={clamp(e.k)} />
        ))}
        <g opacity={clamp(ex1)}>
          <TableLift x={1050} y={460} s={0.62} lift={now > 1531.67 ? lift1 : 0} now={now} />
        </g>
        <g opacity={clamp(ex2)}>
          <Doc x={640} y={300} s={0.9} />
          <Person x={540} y={470} s={0.55} body="#4E7BD8" skin={C.skin[1]} hair="#2A1C14" hairStyle="short" face={1} expr="talk" mouth={Math.abs(Math.sin(now * 7))} blink={blinkAt(now, 1)} />
          <Person x={640} y={470} s={0.55} body="#D65A5A" skin={C.skin[3]} hair="#1E1830" hairStyle="pony" face={0} expr="happy" blink={blinkAt(now, 4)} />
          <Person x={740} y={470} s={0.55} body="#8A6FD1" skin={C.skin[2]} hair="#3B2A1A" hairStyle="curly" face={-1} expr="think" blink={blinkAt(now, 6)} />
        </g>
        <g opacity={clamp(ex3)}>
          <Piano x={180} y={420} s={0.8} press={(Math.sin(now * 8) + 1) / 2} />
          <Person x={300} y={470} s={0.55} body="#2F8F9D" skin={C.skin[2]} hair="#2A1C14" hairStyle="bun" face={-1} expr="happy" mouth={0.5} blink={blinkAt(now, 2)} />
          <Notes x={200 + bob(now, 2, 6)} y={270 + bob(now, 5, 6)} s={0.6} c={C.text} />
          <Notes x={300 + bob(now, 3, 6)} y={250 + bob(now, 7, 6)} s={0.5} c={C.text} />
        </g>
      </g>

      {/* Beat 4: observing an interaction */}
      <g opacity={b4}>
        <Eye x={640} y={150} s={0.9 * Math.max(0.001, Math.min(1, eye))} c={C.text} o={clamp(eye)} />
        <g stroke={C.muted} strokeWidth={2.5} strokeDasharray="6 8" opacity={0.6 * clamp(eye)}>
          <line x1={600} y1={190} x2={520} y2={330} />
          <line x1={680} y1={190} x2={760} y2={330} />
        </g>
        <TableLift x={640} y={590} s={0.95} lift={lift4} reach={ramp(now, 1544.4, 1545.0)} now={now} exprA={info2 > 0.5 ? "think" : "focus"} exprB={info2 > 0.5 ? "think" : "focus"} />
        {/* motion cue */}
        <g opacity={moves * (1 - ramp(now, 1550.6, 1551.2) * 0.6)}>
          <Arrow x1={420} y1={520} x2={420} y2={430} bend={0} color={MOD.motor} p={moves} w={4} />
          <Arrow x1={860} y1={520} x2={860} y2={430} bend={0} color={MOD.motor} p={moves} w={4} />
        </g>
        <polygon points={star(640, 322, 26 * Math.max(0.001, Math.min(1.1, shared)))} fill={MOD.motor} opacity={clamp(shared) * 0.9} />
        <Bubble x={300} y={250} w={130} h={80} tx={470} ty={378} p={minds} fill={C.bgLift} stroke={MOD.mental}>
          <QMark x={365} y={290} s={0.36} c={MOD.mental} />
        </Bubble>
        <Bubble x={850} y={250} w={130} h={80} tx={810} ty={378} p={minds} fill={C.bgLift} stroke={MOD.mental}>
          <QMark x={915} y={290} s={0.36} c={MOD.mental} />
        </Bubble>
        {/* the two info slots */}
        <rect x={1000} y={160} width={250} height={220} rx={18} fill={C.surface} stroke={MOD.motor} strokeWidth={2} opacity={two * (0.35 + 0.65 * clamp(info1))} strokeDasharray={info1 > 0.5 ? undefined : "8 6"} />
        <rect x={30} y={160} width={250} height={220} rx={18} fill={C.surface} stroke={MOD.mental} strokeWidth={2} opacity={two * (0.35 + 0.65 * clamp(info2))} strokeDasharray={info2 > 0.5 ? undefined : "8 6"} />
      </g>

      {/* Beat 5: two subnetworks */}
      <g opacity={b5}>
        <rect x={130} y={150} width={1020} height={390} rx={34} fill="none" stroke={MOD.social} strokeWidth={3} strokeDasharray="14 10" opacity={envelope} />
        <Brain
          {...LB5}
          acts={[
            { r: "ipl", color: MOD.motor, a: vm * pulse },
            { r: "tpj", color: MOD.mental, a: ment * pulse },
          ]}
        />
        <Premotor x={LB5.x} y={LB5.y} s={LB5.s} a={vm * pulse} color={MOD.motor} />
        <Brain
          {...MB5}
          view="medial"
          acts={[
            { r: "mpfc", color: MOD.mental, a: ment * pulse },
            { r: "precuneus", color: MOD.mental, a: ment * pulse },
          ]}
        />
        <RegionLeader r="ipl" bx={LB5.x} by={LB5.y} bs={LB5.s} p={vm} dx={30} dy={-150} color={MOD.motor} />
        <RegionLeader r="tpj" bx={LB5.x} by={LB5.y} bs={LB5.s} p={ment} dx={90} dy={110} color={MOD.mental} />
        <RegionLeader r="mpfc" bx={MB5.x} by={MB5.y} bs={MB5.s} p={ment} dx={-40} dy={150} color={MOD.mental} />
        <RegionLeader r="precuneus" bx={MB5.x} by={MB5.y} bs={MB5.s} p={ment} dx={40} dy={-130} color={MOD.mental} />
        <Arrow x1={590} y1={600} x2={450} y2={520} bend={-0.2} color={MOD.social} p={hypArrows} w={3.5} dash="9 7" />
        <Arrow x1={690} y1={600} x2={880} y2={520} bend={0.2} color={MOD.social} p={hypArrows} w={3.5} dash="9 7" />
      </g>

      {/* Beat 6: earlier vs newer */}
      <g opacity={b6}>
        <line x1={640} y1={150} x2={640} y2={570} stroke={C.line} strokeWidth={2} opacity={newHead} />
        <Brain
          {...OLD}
          acts={[
            { r: "atl", color: MOD.amodal, a: atl * pulse },
            { r: "ifg", color: MOD.amodal, a: ifg * pulse },
          ]}
        />
        <g opacity={newHead}>
          <Brain
            {...NEW}
            acts={[
              { r: "atl", color: MOD.amodal, a: 0.55 },
              { r: "ifg", color: MOD.amodal, a: 0.45 },
              { r: "tpj", color: MOD.mental, a: nMent * pulse },
              { r: "lpfc", color: MOD.mental, a: nMent * 0.7 },
              { r: "ipl", color: MOD.motor, a: nMot * pulse },
            ]}
          />
          <Premotor x={NEW.x} y={NEW.y} s={NEW.s} a={nMot * pulse} color={MOD.motor} />
          <rect x={NEW.x + (130 - 500) * NEW.s} y={NEW.y + (70 - 330) * NEW.s} width={640 * NEW.s} height={300 * NEW.s} rx={26} fill="none" stroke={MOD.social} strokeWidth={3} strokeDasharray="12 9" opacity={nSoc} />
        </g>
      </g>
    </>
  );

  return (
    <Stage svg={svg}>
      {/* Beat 1 */}
      <Term x={640} y={86} he="מושגים חברתיים" en="Social cognition concepts" size={42} color={MOD.social} opacity={title} />
      {WORDS.map((w, i) => {
        const k = pop(now, w.at, 0.6);
        const tx = lerp(w.x, 330 + i * 207, gather);
        const ty = lerp(w.y, 200, gather);
        return (
          <T key={w.he} x={tx} y={ty + bob(now, i + 2, 4)} size={lerp(40, 28, gather)} weight={700} color={MOD.social} scale={Math.max(0.001, Math.min(1.05, k))} opacity={clamp(k) * (1 - b1Out)}>
            {w.he}
          </T>
        );
      })}
      <Term x={640} y={380} he="חברתיוּת" en="Socialness" size={52} color={MOD.social} opacity={clamp(soc) * (1 - b1Out)} scale={Math.max(0.001, soc)} />
      <T x={640} y={500} size={26} color={C.text} opacity={def * (1 - b1Out)}>
        עד כמה מידע חברתי רלוונטי למשמעות של מושג
      </T>
      <T x={860} y={640} size={18} color={C.muted} anchor="right" opacity={def * (1 - b1Out)}>
        נמוכה
      </T>
      <T x={420} y={640} size={18} color={C.muted} anchor="left" opacity={def * (1 - b1Out)}>
        גבוהה
      </T>

      {/* Beat 2 */}
      <Term x={640} y={72} he="שיתוף פעולה" en="Cooperation" size={40} color={MOD.social} opacity={clamp(coopWord) * b2} scale={Math.max(0.001, coopWord)} />
      <T x={GOAL.x + 150} y={GOAL.y} size={22} weight={600} color={MOD.social} anchor="left" opacity={clamp(goal) * b2}>
        מטרה משותפת
      </T>
      <T x={640} y={645} size={21} weight={600} color={MOD.motor} opacity={coord * b2}>
        תיאום פעולות
      </T>
      <T x={GOAL.x - 150} y={GOAL.y} size={22} weight={600} color={MOD.social} anchor="right" opacity={contrib * b2}>
        כל אחד תורם
      </T>
      <Note kind="illustration" opacity={b2} />
      <Note kind="illustration" text="סרגל להמחשה של המושג" opacity={clamp(soc) * (1 - b1Out)} />

      {/* Beat 3 */}
      <T x={640} y={100} size={28} weight={600} color={C.text} opacity={b3}>
        איפה פוגשים שיתוף פעולה?
      </T>
      <T x={1050} y={555} size={22} weight={600} color={MOD.social} opacity={clamp(ex1) * b3}>
        מרימים שולחן יחד
      </T>
      <T x={640} y={555} size={22} weight={600} color={MOD.social} opacity={clamp(ex2) * b3}>
        פרויקט קבוצתי
      </T>
      <T x={230} y={555} size={22} weight={600} color={MOD.social} opacity={clamp(ex3) * b3}>
        נגינה בהרכב
      </T>
      <Note kind="example" text="דוגמאות להמחשה" opacity={b3} />

      {/* Beat 4 */}
      <T x={640} y={66} size={28} weight={600} color={C.text} opacity={b4 * ramp(now, 1538.0, 1538.6)}>
        צופים באינטראקציה חברתית
      </T>
      <T x={1125} y={140} size={18} color={C.muted} opacity={two * b4}>
        סוג מידע 1
      </T>
      <T x={155} y={140} size={18} color={C.muted} opacity={two * b4}>
        סוג מידע 2
      </T>
      <div dir="rtl" style={{ position: "absolute", left: 1125, top: 270, transform: "translate(-50%,-50%)", width: 220, textAlign: "center", fontFamily: FONT, opacity: clamp(info1) * b4 }}>
        <div style={{ fontSize: 24, fontWeight: 700, color: MOD.motor, opacity: moves }}>תנועות ופעולות</div>
        <div style={{ fontSize: 19, color: C.text, marginTop: 10, opacity: clamp(shared) }}>מהי המטרה המשותפת?</div>
      </div>
      <div dir="rtl" style={{ position: "absolute", left: 155, top: 270, transform: "translate(-50%,-50%)", width: 220, textAlign: "center", fontFamily: FONT, opacity: clamp(info2) * b4 }}>
        <div style={{ fontSize: 24, fontWeight: 700, color: MOD.mental }}>מה בראש של כל אחד?</div>
        <div style={{ fontSize: 20, color: C.text, marginTop: 10 }}>
          {verbs.map((v, i) => (
            <span key={v.he} style={{ opacity: ramp(now, v.at, v.at + 0.4), color: MOD.mental }}>
              {v.he}
              {i < verbs.length - 1 ? " · " : ""}
            </span>
          ))}
        </div>
      </div>
      <Note kind="illustration" opacity={b4} />

      {/* Beat 5 */}
      <Term x={640} y={80} he="שתי תת-רשתות" en="Two subnetworks for social interaction" size={38} opacity={clamp(subTerm) * b5} scale={Math.max(0.001, subTerm)} />
      <T x={1140} y={562} size={18} weight={600} color={MOD.social} anchor="right" opacity={envelope * b5 * (1 - hyp)}>
        רשתות אינטראקציה חברתית
      </T>
      <RegionTag r="ipl" bx={LB5.x} by={LB5.y} bs={LB5.s} p={vm * b5} dx={30} dy={-150} color={MOD.motor} he="רשת חזותית-מוטורית" en="Premotor cortex + IPL" size={19} />
      <RegionTag r="tpj" bx={LB5.x} by={LB5.y} bs={LB5.s} p={ment * b5} dx={90} dy={110} color={MOD.mental} he="TPJ" en="רשת המנטליזציה" size={18} />
      <RegionTag r="mpfc" bx={MB5.x} by={MB5.y} bs={MB5.s} p={ment * b5} dx={-40} dy={150} color={MOD.mental} he="קליפת מצח מדיאלית" en="Medial PFC" size={17} />
      <RegionTag r="precuneus" bx={MB5.x} by={MB5.y} bs={MB5.s} p={ment * b5} dx={40} dy={-130} color={MOD.mental} he="פרקוניאוס" en="Precuneus" size={17} />
      <T x={640} y={612} size={22} color={C.text} opacity={hyp * b5 * (1 - clamp(hypWord))}>
        ההשערה: המערכות האלה תורמות גם להבנת מושגים חברתיים
      </T>
      <Pill x={640} y={622} text="שיתוף פעולה" color={MOD.social} size={24} opacity={clamp(hypWord) * b5} scale={Math.max(0.001, hypWord)} />
      <T x={640} y={672} size={18} color={C.muted} opacity={clamp(hypWord) * b5}>
        השערה – עדיין לא ממצא
      </T>
      <Note kind="schematic" opacity={b5} />

      {/* Beat 6 */}
      <T x={OLD.x} y={120} size={28} weight={700} color={C.text} opacity={oldHead * b6}>
        מחקרים מוקדמים
      </T>
      <T x={NEW.x} y={120} size={28} weight={700} color={C.text} opacity={newHead * b6}>
        מחקרים חדשים יותר
      </T>
      <RegionTag r="atl" bx={OLD.x} by={OLD.y} bs={OLD.s} p={atl * b6} dx={-20} dy={120} color={MOD.amodal} he="האונה הרקתית הקדמית" en="ATL" size={17} />
      <RegionTag r="ifg" bx={OLD.x} by={OLD.y} bs={OLD.s} p={ifg * b6} dx={-90} dy={-120} color={MOD.amodal} he="פיתול מצחי תחתון" en="IFG" size={17} />
      <Pill x={OLD.x} y={600} text="מוקדים סמנטיים א-מודליים" color={MOD.amodal} size={20} opacity={clamp(amodal) * b6} />
      <div dir="rtl" style={{ position: "absolute", left: NEW.x, top: 598, transform: "translate(-50%,-50%)", fontFamily: FONT, fontSize: 19, fontWeight: 600, whiteSpace: "nowrap", opacity: b6 * newHead }}>
        <span style={{ color: MOD.mental, opacity: nMent }}>מנטליזציה</span>
        <span style={{ color: C.muted, opacity: nMot }}> · </span>
        <span style={{ color: MOD.motor, opacity: nMot }}>תנועה</span>
        <span style={{ color: C.muted, opacity: nSoc }}> · </span>
        <span style={{ color: MOD.social, opacity: nSoc }}>אינטראקציה חברתית</span>
      </div>
      <Pill x={640} y={660} text="הייצוג אינו מוגבל למוקדים הסמנטיים בלבד" color={MOD.social} size={21} opacity={clamp(concl) * b6} scale={Math.max(0.001, concl)} />
      <Note kind="schematic" text="סיכום סכמטי של הספרות – לא מחקר יחיד" opacity={b6 * (1 - clamp(concl))} />
    </Stage>
  );
};


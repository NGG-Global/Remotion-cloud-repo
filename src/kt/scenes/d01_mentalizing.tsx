import React from "react";
import { Backdrop } from "../art/Backdrop";
import { Brain } from "../art/Brain";
import { Cupboard, Dresser, Arrow, walkBob } from "../art/d_props";
import { RegionLeader, RegionTag, handPos } from "../art/d_labels";
import { Chocolate, QMark } from "../art/icons";
import { Bubble, Person, blinkAt } from "../art/Person";
import { Stage, useClock } from "../engine/scene";
import { EASE, bob, clamp, keys, lerp, pop, ramp, win } from "../engine/time";
import { C, MOD } from "../theme";
import { Note, Pill, T, Term } from "../ui/Text";

/**
 * 20:49–22:12. From body-and-senses grounding to mental-state concepts:
 * what mentalizing and theory of mind are, the false-belief story with Dana
 * and the chocolate, and the mentalizing network (TPJ, medial PFC,
 * precuneus and further nodes).
 */

const DANA = { body: "#D65A5A", skin: C.skin[1], hair: "#3A2218", hairStyle: "long" as const };
const OTHER = { body: "#4E7BD8", skin: C.skin[3], hair: "#1E1830", hairStyle: "short" as const };

const FLOOR = 610;
const DRESSER = { x: 300, y: FLOOR };
const CUP = { x: 985, y: FLOOR, s: 0.95 };
const PS = 0.92;

export const D01Mentalizing: React.FC = () => {
  const { now } = useClock();

  // ---- Part 1: body & senses → mental words → mentalizing
  const brainIn = ramp(now, 1249.1, 1250.0, EASE.out);
  const brainAside = ramp(now, 1255.4, 1256.6);
  const brainOut = ramp(now, 1260.8, 1261.8);
  const words = [
    { he: "מחשבה", at: 1257.7, y: 230 },
    { he: "אמונה", at: 1258.67, y: 330 },
    { he: "ציפייה", at: 1259.45, y: 430 },
  ];
  const gather = ramp(now, 1261.0, 1262.4);
  const mentIn = pop(now, 1264.3, 0.7);
  const mentUp = ramp(now, 1280.0, 1281.2);
  const tomIn = pop(now, 1280.3, 0.7);
  const defOut = ramp(now, 1283.3, 1284.3);

  // Definition: me and another person
  const pplIn = ramp(now, 1267.1, 1268.0, EASE.out);
  const selfBubble = pop(now, 1269.4, 0.6);
  const otherBubble = pop(now, 1272.45, 0.6);
  const verbs = [
    { he: "חושבים", at: 1273.43 },
    { he: "מרגישים", at: 1274.47 },
    { he: "יודעים", at: 1275.47 },
    { he: "מאמינים", at: 1276.39 },
  ];

  // ---- Part 2: the false-belief story
  const fbTitle = win(now, 1285.5, 1314.8, 0.5, 0.6);
  const roomIn = ramp(now, 1286.6, 1287.4, EASE.out);
  const roomOut = ramp(now, 1314.5, 1315.4);

  // Dana: enters, puts the chocolate in the drawer, leaves, comes back.
  const danaX = keys(now, [
    [1286.8, 1380],
    [1288.5, 470],
    [1289.75, 470],
    [1290.9, 1400],
    [1295.4, 1400],
    [1296.7, 640],
  ]);
  const danaMoving = (now > 1286.8 && now < 1288.5) || (now > 1289.75 && now < 1290.9) || (now > 1295.4 && now < 1296.7);
  const danaFace: -1 | 0 | 1 = now < 1289.75 ? -1 : now < 1295.0 ? 1 : now < 1296.7 ? -1 : 0;
  const reachD = ramp(now, 1288.5, 1288.9) * (1 - ramp(now, 1289.4, 1289.75));
  const drawerOpen1 = ramp(now, 1288.55, 1288.95) * (1 - ramp(now, 1289.35, 1289.7));
  const putIn = ramp(now, 1288.85, 1289.3);

  // The other person moves it to the cupboard.
  const othX = keys(now, [
    [1291.0, -140],
    [1292.25, 180],
    [1292.95, 180],
    [1294.1, 845],
    [1294.85, 845],
    [1296.0, -160],
  ]);
  const othMoving = (now > 1291.0 && now < 1292.25) || (now > 1292.95 && now < 1294.1) || (now > 1294.85 && now < 1296.0);
  const othFace: -1 | 0 | 1 = now < 1294.85 ? 1 : -1;
  const drawerOpen2 = ramp(now, 1292.25, 1292.55) * (1 - ramp(now, 1292.85, 1293.1));
  const takeOut = ramp(now, 1292.45, 1292.8);
  const reachO = ramp(now, 1292.25, 1292.5) * (1 - ramp(now, 1292.8, 1293.0)) + ramp(now, 1294.1, 1294.3) * (1 - ramp(now, 1294.6, 1294.85));
  const cupOpen = ramp(now, 1294.1, 1294.35) * (1 - ramp(now, 1294.6, 1294.9));
  const putCup = ramp(now, 1294.25, 1294.6);

  // Question and answer
  const q = win(now, 1296.9, 1303.6, 0.35, 0.4);
  const weKnow = pop(now, 1298.93, 0.6);
  const xray = ramp(now, 1298.93, 1299.6);
  const danaThinks = pop(now, 1302.3, 0.6);
  const belief = ramp(now, 1303.5, 1304.2);
  const beliefArrow = ramp(now, 1304.3, 1305.3);
  const separate = ramp(now, 1308.6, 1309.4);
  const mentLabel = pop(now, 1312.87, 0.6);

  // chocolate position
  const DanaS = PS;
  const dCarry = handPos(danaX, FLOOR, DanaS, -1, lerp(35, 70, reachD), lerp(40, 10, reachD));
  const drawerSpot = { x: DRESSER.x, y: DRESSER.y - 128 };
  const oCarry = handPos(othX, FLOOR, PS, othFace === 1 ? 1 : -1, lerp(35, 70, reachO), lerp(40, 10, reachO));
  const cupSpot = { x: CUP.x - 22, y: CUP.y - 200 * CUP.s };
  let choc: { x: number; y: number } | null = null;
  let chocIn: "drawer" | "cup" | null = null;
  if (now < 1288.85) choc = dCarry;
  else if (now < 1289.3) choc = { x: lerp(dCarry.x, drawerSpot.x, putIn), y: lerp(dCarry.y, drawerSpot.y, putIn) };
  else if (now < 1292.45) chocIn = "drawer";
  else if (now < 1292.8) choc = { x: lerp(drawerSpot.x, oCarry.x, takeOut), y: lerp(drawerSpot.y, oCarry.y, takeOut) };
  else if (now < 1294.25) choc = oCarry;
  else if (now < 1294.6) choc = { x: lerp(oCarry.x, cupSpot.x, putCup), y: lerp(oCarry.y, cupSpot.y, putCup) };
  else chocIn = "cup";

  const dw = walkBob(now, danaMoving);
  const ow = walkBob(now + 0.3, othMoving);

  // ---- Part 3: the network
  const netIn = ramp(now, 1314.9, 1315.9, EASE.out);
  const netTerm = pop(now, 1318.8, 0.7);
  const L = { x: 360, y: 400, s: 0.56 };
  const M = { x: 920, y: 400, s: 0.56 };
  const aTPJ = pop(now, 1325.4, 0.6);
  const aMPFC = pop(now, 1328.6, 0.6);
  const aPrec = pop(now, 1329.85, 0.6);
  const aMore = ramp(now, 1330.6, 1331.6);

  const story = roomIn * (1 - roomOut);

  return (
    <Stage
      svg={
        <>
          <Backdrop now={now} tint="#2E2A72" />
          {/* part 1 */}
          <Brain
            x={lerp(420, 300, brainAside)}
            y={340}
            s={0.55}
            opacity={brainIn * (1 - brainAside * 0.6) * (1 - brainOut)}
            acts={[
              { r: "visual", color: MOD.sensory, a: 0.9 },
              { r: "motorHand", color: MOD.motor, a: 0.9 },
              { r: "somato", color: MOD.sensory, a: 0.6 },
            ]}
          />
          {pplIn > 0 && (
            <g opacity={pplIn * (1 - defOut)}>
              <Person x={400} y={640} s={0.95} body="#6C7BD8" face={1} expr={selfBubble > 0.5 ? "think" : "neutral"} blink={blinkAt(now, 3)} />
              <Person x={880} y={640} s={0.95} body="#3FA79A" skin={C.skin[2]} hairStyle="bun" face={-1} expr="neutral" blink={blinkAt(now, 7)} />
              <Bubble x={300} y={330} w={140} h={90} tx={392} ty={500} p={selfBubble} fill={C.bgLift} stroke={MOD.mental}>
                <circle cx={370} cy={375} r={16} fill={MOD.mental} opacity={0.8} />
                <circle cx={340} cy={378} r={9} fill={MOD.mental} opacity={0.5} />
                <circle cx={400} cy={370} r={7} fill={MOD.mental} opacity={0.5} />
              </Bubble>
              {otherBubble > 0 && (
                <g opacity={clamp(otherBubble)}>
                  <Arrow x1={470} y1={420} x2={760} y2={400} bend={-0.18} color={MOD.mental} p={ramp(now, 1272.45, 1273.2)} w={4} dash="9 8" />
                </g>
              )}
              <Bubble x={720} y={250} w={330} h={170} tx={880} ty={500} p={otherBubble} fill={C.bgLift} stroke={MOD.mental} />
            </g>
          )}

          {/* part 2: the room */}
          {story > 0 && (
            <g opacity={story}>
              <rect x={0} y={FLOOR - 6} width={1280} height={130} fill="#1B2150" />
              <rect x={0} y={FLOOR - 6} width={1280} height={5} fill="#2C3470" />
              <Dresser x={DRESSER.x} y={DRESSER.y} open={Math.max(drawerOpen1, drawerOpen2)} glow={MOD.mental} glowA={belief * (1 - separate * 0.2)}>
                {chocIn === "drawer" && <Chocolate x={0} y={-128} s={0.55} />}
              </Dresser>
              <Cupboard x={CUP.x} y={CUP.y} s={CUP.s} open={cupOpen} xray={xray}>
                {chocIn === "cup" && <Chocolate x={-22} y={-200} s={0.6} />}
              </Cupboard>
              <g transform={`translate(0 ${dw.dy})`}>
                <Person
                  x={danaX}
                  y={FLOOR}
                  s={DanaS}
                  {...DANA}
                  face={danaFace}
                  lean={dw.lean}
                  armL={danaX < 1290 && now < 1289.75 ? lerp(35, 70, reachD) : 8}
                  elbowL={now < 1289.75 ? lerp(40, 10, reachD) : 10}
                  expr={q > 0.3 ? "think" : "neutral"}
                  blink={blinkAt(now, 11)}
                />
              </g>
              <g transform={`translate(0 ${ow.dy})`}>
                <Person
                  x={othX}
                  y={FLOOR}
                  s={PS}
                  {...OTHER}
                  face={othFace}
                  lean={ow.lean}
                  armR={now < 1294.85 ? lerp(35, 70, reachO) : 8}
                  elbowR={now < 1294.85 ? lerp(40, 10, reachO) : 10}
                  blink={blinkAt(now, 5)}
                />
              </g>
              {choc && <Chocolate x={choc.x} y={choc.y} s={0.55} />}
              {/* where will she look? */}
              {q > 0 && (
                <g opacity={q}>
                  <QMark x={640} y={360 + bob(now, 2, 4)} s={1.3} c={C.text} c2={MOD.mental} />
                  <QMark x={DRESSER.x} y={400 + bob(now, 4, 3)} s={0.7} c={C.text} c2={C.surface2} />
                  <QMark x={CUP.x} y={260 + bob(now, 6, 3)} s={0.7} c={C.text} c2={C.surface2} />
                </g>
              )}
              {xray > 0 && chocIn === "cup" && <circle cx={cupSpot.x} cy={cupSpot.y} r={44} fill="#fff" opacity={0.14 * xray} />}
              <Bubble x={520} y={300} w={200} h={110} tx={628} ty={455} p={danaThinks * (1 - roomOut)} fill={C.bgLift} stroke={MOD.mental}>
                {belief > 0 && (
                  <g opacity={belief}>
                    <g transform="translate(620 405) scale(0.42)">
                      <Dresser x={0} y={0} open={1}>
                        <Chocolate x={0} y={-140} s={0.7} />
                      </Dresser>
                    </g>
                  </g>
                )}
              </Bubble>
              <Arrow x1={560} y1={520} x2={DRESSER.x + 90} y2={470} bend={0.12} color={MOD.mental} p={beliefArrow} w={4} dash="10 8" />
              {separate > 0 && <line x1={760} y1={120 + (1 - separate) * 200} x2={760} y2={560} stroke={C.muted} strokeWidth={3} strokeDasharray="6 10" opacity={separate} />}
            </g>
          )}

          {/* part 3: the mentalizing network */}
          {netIn > 0 && (
            <g opacity={netIn}>
              <Brain
                x={L.x}
                y={L.y}
                s={L.s}
                acts={[
                  { r: "tpj", color: MOD.mental, a: clamp(aTPJ) },
                  { r: "insula", color: MOD.mental, a: 0.55 * aMore },
                  { r: "sfg", color: MOD.mental, a: 0.45 * aMore },
                ]}
              />
              <Brain
                x={M.x}
                y={M.y}
                s={M.s}
                view="medial"
                acts={[
                  { r: "mpfc", color: MOD.mental, a: clamp(aMPFC) },
                  { r: "precuneus", color: MOD.mental, a: clamp(aPrec) },
                  { r: "pcc", color: MOD.mental, a: 0.5 * aMore },
                ]}
              />
              <RegionLeader r="tpj" bx={L.x} by={L.y} bs={L.s} p={aTPJ} dx={40} dy={120} color={MOD.mental} />
              <RegionLeader r="mpfc" bx={M.x} by={M.y} bs={M.s} p={aMPFC} dx={-40} dy={150} color={MOD.mental} />
              <RegionLeader r="precuneus" bx={M.x} by={M.y} bs={M.s} p={aPrec} dx={40} dy={-130} color={MOD.mental} />
            </g>
          )}
        </>
      }
    >
      {/* part 1 text */}
      <T x={420} y={565} size={24} color={C.muted} opacity={brainIn * (1 - brainAside) * (1 - brainOut)}>
        גוף וחושים
      </T>
      {words.map((w, i) => {
        const k = pop(now, w.at, 0.55);
        const x = lerp(900, 640, gather);
        const y = lerp(w.y, 160, gather);
        return (
          <T key={i} x={x} y={y + bob(now, i, 3)} size={46} weight={700} color={MOD.mental} scale={Math.max(0.001, k)} opacity={clamp(k) * (1 - gather)}>
            {w.he}
          </T>
        );
      })}
      {words.map((w, i) => (
        <div
          key={`q${i}`}
          style={{
            position: "absolute",
            left: 1010,
            top: w.y,
            transform: "translate(-50%,-50%)",
            fontFamily: "Rubik",
            fontSize: 30,
            fontWeight: 700,
            color: C.text,
            opacity: clamp(pop(now, w.at + 0.25, 0.5)) * (1 - gather),
          }}
        >
          ?
        </div>
      ))}
      <Term
        x={640}
        y={lerp(150, 62, mentUp)}
        he="מנטליזציה"
        en="Mentalizing"
        size={lerp(58, 34, mentUp)}
        color={MOD.mental}
        scale={Math.max(0.001, mentIn)}
        opacity={clamp(mentIn) * (1 - defOut)}
      />
      <T x={640} y={118} size={18} color={C.muted} opacity={win(now, 1280.3, 1283.4, 0.4, 0.5)}>
        אחד ההיבטים המרכזיים:
      </T>
      <Term x={640} y={170} he="תיאוריית התודעה" en="Theory of Mind" size={46} color={MOD.mental} scale={Math.max(0.001, tomIn)} opacity={clamp(tomIn) * (1 - defOut)} />
      <T x={370} y={280} size={20} color={C.muted} opacity={clamp(selfBubble) * (1 - defOut) * (1 - otherBubble * 0.3)}>
        מה אני חושב?
      </T>
      {verbs.map((v, i) => {
        const k = pop(now, v.at, 0.5);
        const col = i % 2;
        const row = Math.floor(i / 2);
        return (
          <T key={i} x={955 - col * 150} y={305 + row * 62} size={28} weight={600} color={MOD.mental} scale={Math.max(0.001, k)} opacity={clamp(k) * (1 - defOut)}>
            {v.he}
          </T>
        );
      })}
      <T x={890} y={226} size={19} color={C.muted} opacity={clamp(otherBubble) * (1 - defOut) * (1 - tomIn)}>
        ומה הם...
      </T>

      {/* part 2 text */}
      <Term x={640} y={62} he="מטלת אמונת שווא" en="False-belief task" size={34} opacity={fbTitle} />
      <Pill x={CUP.x} y={248} text="הידע שלנו: בארון" color={C.text} opacity={clamp(weKnow) * story} scale={Math.max(0.001, weKnow)} size={19} />
      <Pill x={DRESSER.x} y={395} text="האמונה של דנה: במגירה" color={MOD.mental} opacity={clamp(pop(now, 1310.97, 0.5)) * story} size={19} />
      <T x={1020} y={150} size={22} color={C.muted} opacity={separate * story * (1 - mentLabel)}>
        להפריד בין הידע שלנו לאמונה שלה
      </T>
      <Pill x={1020} y={150} text="זוהי מנטליזציה" color={MOD.mental} opacity={clamp(mentLabel) * story} scale={Math.max(0.001, mentLabel)} size={24} />
      <T x={danaX} y={FLOOR + 48} size={19} color={C.muted} opacity={story * ramp(now, 1287.4, 1288.2) * (1 - ramp(now, 1290.2, 1290.7)) + story * ramp(now, 1296.3, 1296.8)}>
        דנה
      </T>
      <Note kind="example" text="סיפור להמחשה של מטלת אמונת שווא" opacity={story} />

      {/* part 3 text */}
      <Term x={640} y={88} he="רשת המנטליזציה" en="Mentalizing network" size={44} color={MOD.mental} scale={Math.max(0.001, netTerm)} opacity={clamp(netTerm) * netIn} />
      <T x={L.x} y={L.y + 195} size={17} color={C.dim} opacity={netIn}>
        מבט מהצד
      </T>
      <T x={M.x} y={M.y + 195} size={17} color={C.dim} opacity={netIn}>
        מבט על הצד הפנימי (מדיאלי)
      </T>
      <RegionTag r="tpj" bx={L.x} by={L.y} bs={L.s} p={aTPJ} dx={40} dy={120} color={MOD.mental} en="TPJ" />
      <RegionTag r="mpfc" bx={M.x} by={M.y} bs={M.s} p={aMPFC} dx={-40} dy={150} color={MOD.mental} en="Medial prefrontal cortex" />
      <RegionTag r="precuneus" bx={M.x} by={M.y} bs={M.s} p={aPrec} dx={40} dy={-130} color={MOD.mental} />
      <T x={640} y={655} size={21} color={C.muted} opacity={aMore}>
        ואזורים נוספים: קליפה סינגולרית, אינסולה, פיתול מצחי עליון
      </T>
      <Note kind="schematic" opacity={netIn} />
    </Stage>
  );
};

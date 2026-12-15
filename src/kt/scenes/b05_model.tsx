import React from "react";
import { Backdrop } from "../art/Backdrop";
import { Brain, regionAt } from "../art/Brain";
import { LEVELS, Model, NODES, modelLabelPos, type NodeKey } from "../art/Model";
import { Stage, useClock } from "../engine/scene";
import { EASE, bob, clamp, keys, lerp, pop, ramp, win } from "../engine/time";
import { C, MOD } from "../theme";
import { Note, Pill, T, Term } from "../ui/Text";

/**
 * 11:51–13:58. The hierarchical model, built level by level after Fig. 2 of
 * Kiefer & Trumpp (2026): modal → multimodal (piano, argument) → amodal hub
 * with the ATL as a semantic hub → language → one flexible network that does
 * not recruit every system equally each time.
 */

const node = (k: NodeKey) => NODES[k];

// Level labels sit at the left edge, right-aligned at x = 255.
const LEVEL_X = 255;

// Examples feeding the two multimodal nodes (narrator's examples).
const PIANO = [
  { he: "מראה הקלידים", col: MOD.sensory, at: 767.6 },
  { he: "תנועות האצבעות", col: MOD.motor, at: 768.9 },
  { he: "צלילים", col: MOD.sensory, at: 769.8 },
];
const ARGUE = [
  { he: "הבעות פנים", col: MOD.social, at: 774.1 },
  { he: "תנועות גוף", col: MOD.social, at: 775.6 },
  { he: "רגשות", col: MOD.emotion, at: 776.3 },
  { he: "הבנת כוונות", col: MOD.mental, at: 777.7 },
];

export const B05Model: React.FC = () => {
  const { now } = useClock();

  // Intro: kinds of representation → organised in a hierarchy.
  const title = pop(now, 711.6, 0.7);
  const titleOut = ramp(now, 745.6, 746.3);
  const sortP = ramp(now, 719.6, 723.6, EASE.inOut);
  const dotsOut = ramp(now, 724.6, 726.0);
  const axis = ramp(now, 721.4, 724.4);

  // Level 1: modal.
  const lv0 = ramp(now, 724.9, 725.6);
  const show: Partial<Record<NodeKey, number>> = {
    visual: pop(now, 734.6, 0.6),
    motor: pop(now, 737.6, 0.6),
    mental: pop(now, 742.0, 0.6),
    emotion: pop(now, 744.0, 0.6),
    social: pop(now, 744.5, 0.6),
    mmL: pop(now, 759.4, 0.6),
    mmR: pop(now, 760.4, 0.6),
    amodal: pop(now, 786.8, 0.7),
    language: pop(now, 819.9, 0.7),
  };
  const anat = win(now, 746.2, 752.6, 0.6, 0.6);

  // Level 2: multimodal.
  const lv1 = ramp(now, 753.1, 753.8);
  const piano = win(now, 762.6, 784.0, 0.5, 0.6);
  const argue = win(now, 770.8, 784.0, 0.5, 0.6);
  const keep = win(now, 778.6, 785.0, 0.4, 0.4);

  // Level 3: amodal + semantic hubs + ATL.
  const lv3 = ramp(now, 785.4, 786.1);
  const abstractTxt = win(now, 790.6, 797.6, 0.4, 0.4);
  const hubs = pop(now, 797.9, 0.6);
  const atl = ramp(now, 804.6, 805.6);
  const atlTerm = ramp(now, 807.3, 808.0);
  const unify = ramp(now, 812.8, 813.6) * (1 - ramp(now, 819.2, 819.8));

  // Language.
  const lv2 = ramp(now, 821.3, 822.0);

  // Flexible network.
  const net = ramp(now, 826.0, 827.0);
  const notAll = ramp(now, 831.4, 832.2);
  const patA = keys(now, [
    [832.0, 0],
    [832.6, 1],
    [834.2, 1],
    [834.8, 0],
  ]);
  const patB = keys(now, [
    [834.4, 0],
    [835.0, 1],
    [837.0, 1],
    [837.6, 0.4],
  ]);

  const nodeAct = (k: NodeKey): number => {
    let a = 0;
    // modal nodes glow as they are named, then with the brain mapping
    if (k === "visual") a = Math.max(a, win(now, 734.6, 737.0, 0.3, 0.5));
    if (k === "motor") a = Math.max(a, win(now, 737.6, 740.6, 0.3, 0.5));
    if (k === "mental") a = Math.max(a, win(now, 742.0, 746.0, 0.3, 0.5));
    if (k === "visual" || k === "motor" || k === "mental") a = Math.max(a, anat);
    if (k === "mmL") a = Math.max(a, piano * 0.9, keep);
    if (k === "mmR") a = Math.max(a, argue * 0.9, keep);
    if (k === "amodal") a = Math.max(a, win(now, 786.8, 790.4, 0.3, 0.5), hubs * (1 - ramp(now, 819.2, 820)), 0);
    if (k === "language") a = Math.max(a, win(now, 819.9, 824.6, 0.3, 0.5));
    // whole network, then two different patterns
    const all = net * (1 - notAll) * (0.55 + 0.35 * Math.sin(now * 3 + node(k).x * 0.02));
    a = Math.max(a, all);
    const inA = k === "visual" || k === "motor" || k === "mmL" || k === "amodal" || k === "language";
    const inB = k === "emotion" || k === "mental" || k === "social" || k === "mmR" || k === "amodal";
    a = Math.max(a, inA ? patA : 0, inB ? patB : 0);
    return clamp(a);
  };
  const act: Partial<Record<NodeKey, number>> = {};
  (Object.keys(NODES) as NodeKey[]).forEach((k) => (act[k] = nodeAct(k)));

  const flowNet = net * (1 - notAll * 0.6);
  const flow: Record<string, number> = {
    "mmL-visual": Math.max(piano, flowNet, unify, patA),
    "mmL-motor": Math.max(piano, flowNet, unify, patA),
    "mmR-emotion": Math.max(argue, flowNet, unify, patB),
    "mmR-mental": Math.max(argue, flowNet, unify, patB),
    "mmR-social": Math.max(argue, flowNet, unify, patB),
    "amodal-mmL": Math.max(unify, flowNet, patA),
    "amodal-mmR": Math.max(unify, flowNet, patB),
    "amodal-language": Math.max(win(now, 821.0, 825.0), flowNet, patA * 0.6),
    "language-visual": Math.max(win(now, 821.0, 825.0), flowNet, patA),
    "language-motor": Math.max(win(now, 821.0, 825.0), flowNet, patA),
  };
  const dimOthers = Math.max(patA, patB) * 0.9;

  // Brain inset that maps modal nodes onto their systems.
  const BX = 640;
  const BY = 170;
  const BS = 0.34;
  const links: { k: NodeKey; r: "visual" | "motorHand" | "tpj"; col: string }[] = [
    { k: "visual", r: "visual", col: MOD.sensory },
    { k: "motor", r: "motorHand", col: MOD.motor },
    { k: "mental", r: "tpj", col: MOD.mental },
  ];

  // ATL inset, top right.
  const AX = 1090;
  const AY = 190;
  const AS = 0.3;
  const atlPos = regionAt("atl", AX, AY, AS);

  // Floating representation types in the intro, sorted into levels.
  const intro = [
    { col: MOD.sensory, x: 470, y: 330, ly: 540, lx: 380 },
    { col: MOD.motor, x: 560, y: 430, ly: 540, lx: 520 },
    { col: MOD.emotion, x: 800, y: 420, ly: 540, lx: 760 },
    { col: MOD.mental, x: 700, y: 300, ly: 540, lx: 900 },
    { col: MOD.social, x: 870, y: 330, ly: 540, lx: 1060 },
    { col: "#D8D2FF", x: 640, y: 470, ly: 340, lx: 720 },
    { col: MOD.language, x: 520, y: 240, ly: 232, lx: 452 },
    { col: MOD.amodal, x: 760, y: 250, ly: 118, lx: 700 },
  ];

  const lbl = (k: NodeKey, he: string, o: number, col?: string) => {
    const p = modelLabelPos(k);
    return (
      <T key={k} x={p.x} y={p.y} size={18} weight={700} color={col ?? node(k).dots[0]} opacity={o}>
        {he}
      </T>
    );
  };

  return (
    <Stage
      svg={
        <>
          <Backdrop now={now} glowY={340} />
          {/* abstraction axis */}
          {axis > 0 && (
            <g opacity={axis}>
              <line x1={34} y1={610} x2={34} y2={lerp(610, 96, axis)} stroke={C.muted} strokeWidth={3} strokeLinecap="round" />
              <path d={`M 22 ${lerp(610, 96, axis) + 14} L 34 ${lerp(610, 96, axis)} L 46 ${lerp(610, 96, axis) + 14}`} stroke={C.muted} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          )}
          {/* intro dots */}
          {dotsOut < 1 &&
            intro.map((d, i) => {
              const k = pop(now, 711.8 + i * 0.25, 0.5);
              if (k <= 0) return null;
              const x = lerp(d.x + bob(now, i, 14), d.lx, sortP);
              const y = lerp(d.y + bob(now, i + 9, 12), d.ly, sortP);
              return <circle key={i} cx={x} cy={y} r={16 * clamp(k)} fill={d.col} opacity={1 - dotsOut} />;
            })}
          {/* the model */}
          <Model
            now={now}
            show={show}
            act={act}
            flow={flow}
            levelLabels={[Math.max(lv0, axis * 0.6), Math.max(lv1, axis * 0.6), Math.max(lv2, axis * 0.6), Math.max(lv3, axis * 0.6)]}
            dimOthers={dimOthers}
          />
          {/* functional and anatomical link: modal nodes ↔ their brain systems */}
          {anat > 0 && (
            <g opacity={anat}>
              <Brain
                x={BX}
                y={BY}
                s={BS}
                acts={links.map((l) => ({ r: l.r, color: l.col, a: 0.8 + 0.2 * Math.sin(now * 4), scale: 1.3 }))}
              />
              {links.map((l, i) => {
                const n = node(l.k);
                const r = regionAt(l.r, BX, BY, BS);
                const p = clamp((now - 746.6 - i * 0.4) / 0.8);
                return (
                  <line key={l.k} x1={n.x} y1={n.y - 39} x2={lerp(n.x, r.x, p)} y2={lerp(n.y - 39, r.y, p)} stroke={l.col} strokeWidth={3} strokeDasharray="6 7" opacity={0.85} />
                );
              })}
            </g>
          )}
          {/* example cards feeding the multimodal nodes */}
          {piano > 0 && (
            <g opacity={piano}>
              <rect x={60} y={128} width={240} height={176} rx={18} fill={C.bgLift} stroke={C.line} strokeWidth={2} />
              <path d={`M 300 230 C 400 240 470 300 ${node("mmL").x - 64} ${node("mmL").y - 10}`} stroke="#D8D2FF" strokeWidth={3} strokeDasharray="7 7" strokeDashoffset={-now * 30} fill="none" />
            </g>
          )}
          {argue > 0 && (
            <g opacity={argue}>
              <rect x={980} y={120} width={240} height={200} rx={18} fill={C.bgLift} stroke={C.line} strokeWidth={2} />
              <path d={`M 980 240 C 950 250 935 280 ${node("mmR").x + 64} ${node("mmR").y}`} stroke="#D8D2FF" strokeWidth={3} strokeDasharray="7 7" strokeDashoffset={-now * 30} fill="none" />
            </g>
          )}
          {/* ATL inset */}
          {atl > 0 && (
            <g opacity={atl}>
              <Brain x={AX} y={AY} s={AS} />
              <ellipse cx={atlPos.x} cy={atlPos.y} rx={30} ry={17} transform={`rotate(10 ${atlPos.x} ${atlPos.y})`} fill="#DCE0EE" opacity={0.5 + 0.2 * Math.sin(now * 3.5)} />
              <ellipse cx={atlPos.x} cy={atlPos.y} rx={30} ry={17} transform={`rotate(10 ${atlPos.x} ${atlPos.y})`} fill="none" stroke="#FFFFFF" strokeWidth={2.5} />
              <line
                x1={atlPos.x}
                y1={atlPos.y}
                x2={lerp(atlPos.x, node("amodal").x + 64, clamp((now - 805.0) / 0.8))}
                y2={lerp(atlPos.y, node("amodal").y + 10, clamp((now - 805.0) / 0.8))}
                stroke={MOD.amodal}
                strokeWidth={3}
                strokeDasharray="6 7"
              />
            </g>
          )}
        </>
      }
    >
      <Term x={640} y={58} he="מודל היררכי של ייצוגים" en="A hierarchical model of representations" size={36} scale={Math.max(0.001, title)} opacity={clamp(title) * (1 - titleOut)} />
      <T x={640} y={640} size={22} color={C.muted} opacity={win(now, 711.6, 715.2, 0.4, 0.4)}>
        לא רק סוגים שונים של ייצוגים
      </T>
      <T x={640} y={640} size={22} color={C.text} opacity={win(now, 715.3, 724.6, 0.4, 0.4)}>
        אלא גם – איך הם מאורגנים במוח
      </T>
      <T x={34} y={74} size={15} weight={700} color={C.muted} opacity={axis}>
        הפשטה
      </T>

      {/* level labels */}
      {[lv0, lv1, lv2, lv3].map((o, i) => (
        <Term key={i} x={LEVEL_X} y={LEVELS[i].y} he={LEVELS[i].he} en={LEVELS[i].en} size={19} color={LEVELS[i].color} anchor="right" opacity={o} />
      ))}

      {/* node labels */}
      {lbl("visual", "ראייה", clamp(show.visual ?? 0))}
      {lbl("motor", "תנועה", clamp(show.motor ?? 0))}
      {lbl("mental", "מצבים מנטליים", clamp(show.mental ?? 0))}
      {lbl("emotion", "רגשות", clamp(show.emotion ?? 0))}
      {lbl("social", "קוגניציה חברתית", clamp(show.social ?? 0))}
      {lbl("amodal", "מוקד אמודלי", clamp(show.amodal ?? 0), C.text)}
      {lbl("language", "שפה", clamp(show.language ?? 0))}

      <T x={640} y={290} size={19} color={C.text} opacity={anat} style={{ background: "rgba(18,23,51,0.88)", padding: "3px 12px", borderRadius: 10 }}>
        קשר פונקציונלי ואנטומי למערכות ההתנסות
      </T>

      {/* piano card */}
      <T x={180} y={154} size={21} weight={700} opacity={piano}>
        נגינה בפסנתר
      </T>
      {PIANO.map((p, i) => {
        const k = clamp(pop(now, p.at, 0.45));
        return <Pill key={i} x={180} y={200 + i * 38} text={p.he} color={p.col} size={16} dot opacity={k * piano} scale={Math.max(0.001, k)} />;
      })}
      {/* argument card */}
      <T x={1100} y={146} size={21} weight={700} opacity={argue}>
        ויכוח
      </T>
      {ARGUE.map((p, i) => {
        const k = clamp(pop(now, p.at, 0.45));
        return <Pill key={i} x={1100} y={190 + i * 36} text={p.he} color={p.col} size={16} dot opacity={k * argue} scale={Math.max(0.001, k)} />;
      })}
      <T x={640} y={200} size={20} color={C.text} opacity={keep}>
        המידע משולב – אך שומר על מאפייני ההתנסות
      </T>

      {/* level 3 */}
      <T x={430} y={118} size={18} color={C.muted} opacity={abstractTxt}>
        מופשט יותר – לא קשור ישירות למודליות
      </T>
      <Term x={430} y={112} he="מוקדים סמנטיים" en="Semantic hubs" size={26} scale={Math.max(0.001, hubs)} opacity={clamp(hubs) * (1 - ramp(now, 819.0, 819.8))} />
      <Term x={AX} y={292} he="האונה הטמפורלית הקדמית" en="Anterior temporal lobe (ATL)" size={20} opacity={atlTerm * (1 - ramp(now, 824.4, 825.2))} />
      <T x={AX} y={336} size={16} color={C.muted} opacity={win(now, 812.8, 824.4, 0.4, 0.6)} maxW={250}>
        ייצוג מושגי אחיד ממקורות מידע שונים
      </T>

      {/* flexible network */}
      <T x={640} y={694} size={21} weight={600} opacity={win(now, 826.0, 831.2, 0.4, 0.4)}>
        המשמעות נוצרת מפעילות משולבת וגמישה של הרשת
      </T>
      <T x={640} y={694} size={21} weight={600} opacity={notAll * (1 - ramp(now, 837.2, 837.7))}>
        לא כל המערכות מגויסות באותה מידה בכל פעם
      </T>

      <Note kind="schematic" text="סכמה – על פי איור 2 במאמר" opacity={lv0} />
    </Stage>
  );
};

import React from "react";
import { Img, staticFile } from "remotion";
import { Backdrop } from "../art/Backdrop";
import { Brain } from "../art/Brain";
import { Person, blinkAt } from "../art/Person";
import { QMark } from "../art/icons";
import { Stage, useClock } from "../engine/scene";
import { EASE, bob, clamp, lerp, pop, ramp, win } from "../engine/time";
import { C, MOD } from "../theme";
import { Note, Pill, T, Term } from "../ui/Text";
import { StudyCard } from "../ui/StudyCard";

/**
 * 9:44–11:51. Harpaintner, Trumpp & Kiefer (2018): property listing for 296
 * abstract concepts, features coded by type, hierarchical cluster analysis,
 * three clusters (paper's examples), Fig. 1, and the limits of behavioural
 * data. The typed features are the narrator's examples, not data.
 */

type Cat = "SM" | "ISE" | "SC" | "VA";
const CAT_COL: Record<Cat, [string, string]> = {
  SM: [MOD.sensory, MOD.motor],
  ISE: [MOD.mental, MOD.emotion],
  SC: [MOD.social, MOD.social],
  VA: [MOD.language, MOD.language],
};
const CAT_LABEL: Record<Cat, { he: string; en: string }> = {
  SM: { he: "חושי-מוטורי", en: "SM" },
  ISE: { he: "מצב פנימי / רגש", en: "IS/E" },
  SC: { he: "הקשר חברתי", en: "SC" },
  VA: { he: "אסוציאציה לשונית", en: "VA" },
};

const SHEETS: { at: number; he: string; x: number; feats: { at: number; he: string; cat: Cat }[] }[] = [
  {
    at: 611.8,
    he: "כושר גופני",
    x: 640,
    feats: [
      { at: 618.6, he: "ריצה", cat: "SM" },
      { at: 619.4, he: "הזעה", cat: "SM" },
      { at: 620.3, he: "מאמץ", cat: "SM" },
      { at: 621.1, he: "שרירים", cat: "SM" },
      { at: 621.7, he: "פעילות גופנית", cat: "SM" },
    ],
  },
  {
    at: 624.1,
    he: "סיוט",
    x: 410,
    feats: [
      { at: 626.2, he: "פחד", cat: "ISE" },
      { at: 627.0, he: "חלום", cat: "ISE" },
      { at: 627.7, he: "חוסר אונים", cat: "ISE" },
      { at: 628.5, he: "התעוררות", cat: "SM" },
    ],
  },
  {
    at: 630.7,
    he: "תיאוריה",
    x: 180,
    feats: [
      { at: 632.8, he: "רעיון", cat: "VA" },
      { at: 633.6, he: "הסבר", cat: "VA" },
      { at: 634.5, he: "השערה", cat: "VA" },
      { at: 635.0, he: "מחקר", cat: "VA" },
    ],
  },
];

// Dendrogram: three clusters of five leaves, right to left.
const LEAF_Y = 540;
const CLUSTERS = [
  { cx: 660, leaves: [MOD.sensory, MOD.motor, MOD.sensory, MOD.motor, MOD.sensory], col: [MOD.sensory, MOD.motor], he: "חושי-מוטורי", ex: "התבוננות · כושר גופני", at: 657.0, exAt: 662.9 },
  { cx: 420, leaves: [MOD.mental, MOD.emotion, MOD.mental, MOD.social, MOD.social], col: [MOD.mental, MOD.emotion], he: "מצבים פנימיים, רגש, חברתי", ex: "סיוט · ויכוח", at: 665.1, exAt: 672.4 },
  { cx: 180, leaves: [MOD.language, MOD.language, MOD.language, MOD.language, MOD.language], col: [MOD.language, MOD.language], he: "אסוציאציות לשוניות", ex: "תיאוריה · כבוד", at: 674.2, exAt: 680.1 },
];
// Fig. 1 (900 px wide, shown at 408): the box each cluster is named after.
const FIG_S = 408 / 900;
const FIG_HL = [
  { cx: 230, col: MOD.sensory, at: 659.0, to: 665.0 },
  { cx: 450, col: MOD.mental, at: 667.0, to: 674.0 },
  { cx: 858, col: MOD.language, at: 676.0, to: 681.4 },
];
const leafX = (c: number, j: number) => CLUSTERS[c].cx + 80 - j * 40;

export const B04Property: React.FC = () => {
  const { now } = useClock();

  // Question and the study card.
  const q = win(now, 589.8, 597.0, 0.4, 0.5);
  const cardA = win(now, 593.7, 609.6, 0.5, 0.5);
  const cardB = ramp(now, 681.9, 682.8);
  const card = Math.max(cardA, cardB);
  const ptl = pop(now, 605.6, 0.6);
  const ptlOut = ramp(now, 609.4, 610.2);
  const grid = win(now, 601.4, 605.4, 0.3, 0.5);
  const preBrain = win(now, 584.2, 589.5, 0.6, 0.5) * (1 - 0.55 * ramp(now, 587.6, 588.4));
  const qm = pop(now, 589.9, 0.5) * (1 - ramp(now, 596.6, 597.2));

  // Demo.
  const demo = ramp(now, 609.6, 610.6) * (1 - ramp(now, 652.6, 653.6));
  const legend = ramp(now, 637.4, 638.4) * (1 - ramp(now, 652.6, 653.4));
  const hca = pop(now, 642.3, 0.7);
  const collapse = ramp(now, 646.2, 648.0);

  // Dendrogram.
  const tree = ramp(now, 653.6, 656.6, EASE.linear);
  const fig = ramp(now, 656.0, 657.0) * (1 - ramp(now, 681.6, 682.4));
  const notAbs = ramp(now, 683.9, 684.8);
  const splitDim = ramp(now, 685.2, 686.4) * (1 - ramp(now, 698.6, 699.4));
  const brainIn = pop(now, 699.6, 0.7);
  const zoom = ramp(now, 706.8, 710.6, EASE.inOut);
  const treeOut = ramp(now, 699.0, 700.0);

  // Draw an elbow link between two x's joining at height y, from child heights.
  const link = (x1: number, y1: number, x2: number, y2: number, y: number, col: string, p: number, key: string) => {
    if (p <= 0) return null;
    const k = clamp(p);
    return (
      <path
        key={key}
        d={`M ${x1} ${y1} L ${x1} ${lerp(y1, y, k)} ${k >= 1 ? `L ${x2} ${y}` : ""} ${k >= 1 ? `L ${x2} ${y2}` : ""}`}
        stroke={col}
        strokeWidth={3.5}
        fill="none"
        strokeLinejoin="round"
      />
    );
  };

  const clusterTree = (c: number) => {
    const col = CLUSTERS[c].col[0];
    const L = (j: number) => leafX(c, j);
    const t0 = c * 0.15;
    const a = (tree - t0) * 3;
    const b = (tree - t0 - 0.25) * 3;
    const d = (tree - t0 - 0.45) * 3;
    const y1 = 505 - c * 6;
    const y2 = 470 - c * 4;
    const y3 = 432;
    return (
      <g key={c}>
        {link(L(0), LEAF_Y, L(1), LEAF_Y, y1, col, a, "a")}
        {link(L(2), LEAF_Y, L(3), LEAF_Y, y1 + 8, col, a, "b")}
        {link((L(0) + L(1)) / 2, y1, (L(2) + L(3)) / 2, y1 + 8, y2, col, b, "c")}
        {link((L(0) + L(1) + L(2) + L(3)) / 4, y2, L(4), LEAF_Y, y3, col, d, "d")}
      </g>
    );
  };
  const topP = (tree - 0.75) * 4;
  const c1 = (leafX(0, 0) + leafX(0, 1) + leafX(0, 2) + leafX(0, 3)) / 8 + leafX(0, 4) / 2;
  const c2 = (leafX(1, 0) + leafX(1, 1) + leafX(1, 2) + leafX(1, 3)) / 8 + leafX(1, 4) / 2;
  const c3 = (leafX(2, 0) + leafX(2, 1) + leafX(2, 2) + leafX(2, 3)) / 8 + leafX(2, 4) / 2;

  const rows = [
    { q: 0, text: "מאילו סוגי ידע בנויה המשמעות של מושגים מופשטים?", p: ramp(now, 590.0, 590.8) },
    { q: 2, text: "כתבו תכונות ואסוציאציות ל-296 מושגים מופשטים", p: ramp(now, 598.2, 599.0) },
    { q: 4, text: "שכיחות יחסית של כל סוג תכונה", p: cardB > 0 ? 1 : ramp(now, 603.0, 603.8) },
    { q: 5, text: "שלושה אשכולות של מושגים מופשטים", p: cardB },
    { q: 6, text: "המשמעות בנויה מתמהילים שונים של סוגי מידע", p: ramp(now, 693.3, 694.1) },
    { q: 7, text: "האם המידע מיוצג במערכות המוח של ההתנסות", p: ramp(now, 699.3, 700.1) },
  ];
  const active = now > 699.3 ? 5 : now > 693.3 ? 4 : cardB > 0 ? 3 : now > 598.2 ? 1 : 0;

  return (
    <Stage
      svg={
        <>
          <Backdrop now={now} glowX={420} />
          {preBrain > 0 && (
            <Brain
              x={640}
              y={340}
              s={0.42 - 0.06 * ramp(now, 587.6, 588.6)}
              opacity={preBrain}
              acts={[
                { r: "visual", color: MOD.sensory, a: 0.5 + 0.3 * Math.sin(now * 3) },
                { r: "motorHand", color: MOD.motor, a: 0.5 + 0.3 * Math.sin(now * 3 + 2) },
                { r: "tpj", color: MOD.mental, a: 0.5 + 0.3 * Math.sin(now * 3 + 4) },
                { r: "atl", color: MOD.amodal, a: 0.5 + 0.3 * Math.sin(now * 3 + 1) },
                { r: "ifg", color: MOD.language, a: 0.5 + 0.3 * Math.sin(now * 3 + 3) },
              ]}
            />
          )}
          {qm > 0 && <QMark x={640} y={225 + bob(now, 2, 5)} s={1.5 * clamp(qm)} />}
          {/* 296 abstract concepts */}
          {grid > 0 && (
            <g opacity={grid}>
              {Array.from({ length: 296 }, (_, i) => {
                const c = i % 37;
                const r = Math.floor(i / 37);
                const k = clamp(pop(now, 601.5 + (36 - c) * 0.025 + r * 0.03, 0.35));
                const tw = 0.55 + 0.45 * Math.sin(now * 1.7 + i * 1.3);
                return k > 0 ? (
                  <rect key={i} x={420 + (18 - c) * 18 - 6 * k} y={312 + r * 18 - 6 * k} width={12 * k} height={12 * k} rx={3} fill={C.muted} opacity={0.35 + 0.4 * tw} />
                ) : null;
              })}
            </g>
          )}
          {/* Demo sheets */}
          {demo > 0.001 &&
            SHEETS.map((sh, i) => {
              const k = pop(now, sh.at, 0.6);
              if (k <= 0) return null;
              const sx = lerp(sh.x, CLUSTERS[i].cx, collapse);
              const h = lerp(360, 70, collapse);
              return (
                <g key={i} opacity={demo} transform={`translate(${sx} ${lerp(130, 470, collapse)}) scale(${Math.max(0.001, k)})`}>
                  <rect x={-100} y={0} width={200} height={h} rx={18} fill="#F4F0E8" opacity={0.96} />
                  <rect x={-100} y={0} width={200} height={58} rx={18} fill="#E5DFD2" opacity={1 - collapse} />
                  {collapse > 0 && (
                    <g>
                      {/* composition bar */}
                      {(() => {
                        const counts: Record<Cat, number> = { SM: 0, ISE: 0, SC: 0, VA: 0 };
                        sh.feats.forEach((f) => (counts[f.cat] += 1));
                        let x = 90;
                        const tot = sh.feats.length;
                        return (["SM", "ISE", "SC", "VA"] as Cat[]).map((c) => {
                          const w = (180 * counts[c]) / tot;
                          x -= w;
                          return w > 0 ? <rect key={c} x={x} y={40} width={w} height={18} fill={CAT_COL[c][0]} opacity={collapse} /> : null;
                        });
                      })()}
                    </g>
                  )}
                </g>
              );
            })}
          {/* person typing */}
          {demo > 0.001 && (
            <g opacity={demo * (1 - collapse)}>
              <rect x={876} y={522} width={170} height={10} rx={4} fill="#4A5288" />
              <rect x={950} y={532} width={10} height={108} fill="#4A5288" />
              <rect x={902} y={514} width={112} height={8} rx={3} fill="#9AA0BF" />
              <line x1={906} y1={516} x2={882} y2={440} stroke="#2B3366" strokeWidth={9} strokeLinecap="round" />
              <line x1={914} y1={512} x2={891} y2={442} stroke={MOD.sensory} strokeWidth={2} opacity={0.5} />
              <Person x={1040} y={640} s={1.1} body="#7A5BD8" skin={C.skin[4]} hairStyle="pony" face={-1} expr="focus" blink={blinkAt(now, 11)} armL={62 + Math.sin(now * 13) * 5} elbowL={22} armR={-40} elbowR={-60 + Math.sin(now * 11 + 1) * 5} />
            </g>
          )}

          {/* Dendrogram */}
          {tree > 0 && (
            <g opacity={1 - treeOut}>
              {[0, 1, 2].map((c) => clusterTree(c))}
              {link(c1, 432, c2, 432, 330, C.muted, topP, "t1")}
              {link((c1 + c2) / 2, 330, c3, 432, 280, C.muted, (tree - 0.88) * 8, "t2")}
              {[0, 1, 2].map((c) =>
                [0, 1, 2, 3, 4].map((j) => {
                  const lk = pop(now, 653.7 + c * 0.2 + j * 0.06, 0.4);
                  return <circle key={`${c}${j}`} cx={leafX(c, j)} cy={LEAF_Y} r={9 * clamp(lk)} fill={CLUSTERS[c].leaves[j]} />;
                }),
              )}
              {/* cluster brackets */}
              {CLUSTERS.map((cl, c) => {
                const a = ramp(now, cl.at, cl.at + 0.6);
                if (a <= 0) return null;
                const dash = notAbs > 0 ? `${lerp(400, 10, notAbs)} ${lerp(0, 8, notAbs)}` : undefined;
                return (
                  <rect key={c} x={cl.cx - 112} y={LEAF_Y - 30} width={224} height={150} rx={24} fill={cl.col[0]} fillOpacity={0.08 * a} stroke={cl.col[0]} strokeWidth={3} strokeDasharray={dash} opacity={a} />
                );
              })}
              {/* mental vs social could be separate dimensions */}
              {splitDim > 0 && (
                <g opacity={splitDim}>
                  <rect x={CLUSTERS[1].cx + 4} y={LEAF_Y - 22} width={100 * splitDim} height={44} rx={16} fill={MOD.mental} fillOpacity={0.16} stroke={MOD.mental} strokeWidth={3} />
                  <rect x={CLUSTERS[1].cx - 4 - 100 * splitDim} y={LEAF_Y - 22} width={100 * splitDim} height={44} rx={16} fill={MOD.social} fillOpacity={0.16} stroke={MOD.social} strokeWidth={3} />
                </g>
              )}
            </g>
          )}

          {/* the brain question */}
          {brainIn > 0 && (
            <g>
              <Brain x={lerp(420, 640, zoom)} y={lerp(380, 380, zoom)} s={lerp(0.36, 0.62, zoom) * clamp(brainIn)} opacity={1} />
              <QMark x={lerp(420, 640, zoom)} y={lerp(380, 380, zoom)} s={clamp(brainIn) * (1 - zoom)} c={C.text} c2={C.surface2} />
            </g>
          )}
        </>
      }
    >
      <T x={640} y={520} size={22} color={C.muted} opacity={win(now, 584.4, 587.6, 0.4, 0.4)}>
        הפעילות המוחית בעיבוד מושגים
      </T>
      <T x={640} y={520} size={24} weight={600} opacity={win(now, 587.7, 589.6, 0.4, 0.3)}>
        קודם – שאלה פשוטה יותר
      </T>
      {/* question */}
      <T x={640} y={330} size={40} weight={700} opacity={q * (1 - cardA * 0.0)} dy={-40 * ramp(now, 593.7, 594.5)}>
        מאיזה סוג של ידע מורכבת המשמעות?
      </T>
      <T x={420} y={272} size={30} weight={700} opacity={grid}>
        296 מושגים מופשטים
      </T>
      <Term x={420} y={420} he="מטלת הפקת תכונות" en="Property listing task" size={40} scale={Math.max(0.001, ptl)} opacity={clamp(ptl) * (1 - ptlOut)} />

      {/* sheets' headers and features */}
      {SHEETS.map((sh, i) => {
        const k = clamp(pop(now, sh.at, 0.6));
        const sx = lerp(sh.x, CLUSTERS[i].cx, collapse);
        return (
          <React.Fragment key={i}>
            <T x={sh.x} y={159} size={26} weight={700} color={C.ink} opacity={k * demo * (1 - collapse)}>
              {sh.he}
            </T>
            <T x={sx} y={lerp(159, 488, collapse)} size={20} weight={700} color={C.ink} opacity={k * demo * collapse}>
              {sh.he}
            </T>
            {sh.feats.map((f, j) => {
              const fk = clamp(pop(now, f.at, 0.45));
              const col = CAT_COL[f.cat];
              const cAt = 637.0 + i * 0.45 + j * 0.12;
              const isC = now >= cAt;
              const ck = pop(now, cAt, 0.35);
              return (
                <Pill
                  key={j}
                  x={sh.x}
                  y={225 + j * 50}
                  text={f.he}
                  color={isC ? C.ink : "#9AA0BF"}
                  bg={isC ? col[0] : "rgba(20,24,51,0)"}
                  fg={C.ink}
                  size={18}
                  opacity={fk * demo * (1 - collapse)}
                  scale={isC ? Math.max(0.001, ck) : fk}
                />
              );
            })}
          </React.Fragment>
        );
      })}
      {/* legend of the four feature types */}
      {(["SM", "ISE", "SC", "VA"] as Cat[]).map((c, i) => (
        <Pill key={c} x={720 - i * 175} y={610} text={`${CAT_LABEL[c].he} (${CAT_LABEL[c].en})`} color={CAT_COL[c][0]} size={15} opacity={legend * (1 - collapse * 0.0)} />
      ))}
      <Term x={420} y={78} he="ניתוח אשכולות היררכי" en="Hierarchical cluster analysis" size={34} scale={Math.max(0.001, hca)} opacity={clamp(hca) * (1 - treeOut)} />
      <T x={420} y={135} size={19} color={C.muted} opacity={win(now, 646.2, 653.4, 0.4, 0.4)}>
        מקבצים מושגים לפי הדמיון בהרכב התכונות שלהם
      </T>
      <T x={420} y={135} size={22} weight={600} opacity={ramp(now, 655.0, 655.8) * (1 - ramp(now, 681.6, 682.4))}>
        שלושה אשכולות
      </T>
      {/* cluster captions */}
      {CLUSTERS.map((cl, c) => {
        const a = ramp(now, cl.at, cl.at + 0.6) * (1 - treeOut);
        const ex = ramp(now, cl.exAt, cl.exAt + 0.5) * (1 - treeOut);
        return (
          <React.Fragment key={c}>
            <T x={cl.cx} y={585} size={17} weight={700} color={cl.col[0]} opacity={a}>
              {cl.he}
            </T>
            <T x={cl.cx} y={614} size={18} weight={500} color={C.text} opacity={ex}>
              {cl.ex}
            </T>
          </React.Fragment>
        );
      })}
      <T x={420} y={190} size={22} weight={600} opacity={win(now, 683.9, 699.0, 0.4, 0.4)}>
        החלוקה אינה מוחלטת
      </T>
      <T x={CLUSTERS[1].cx} y={684} size={17} color={C.text} opacity={splitDim}>
        מנטלי וחברתי – אולי ממדים נפרדים
      </T>
      <T x={420} y={560} size={22} color={C.text} opacity={win(now, 699.6, 706.6, 0.4, 0.4)}>
        האם המידע מיוצג במערכות ההתנסות במוח?
      </T>
      <T x={640} y={610} size={26} weight={700} opacity={ramp(now, 706.9, 707.8)}>
        צריך להסתכל על המוח עצמו
      </T>

      {/* Fig. 1 of the paper */}
      {fig > 0.001 && (
        <div style={{ position: "absolute", left: 830, top: 150, width: 420, opacity: fig, fontFamily: "Rubik" }}>
          <div dir="rtl" style={{ fontSize: 17, color: C.text, fontWeight: 600, marginBottom: 6 }}>
            איור 1 במאמר: שכיחות יחסית של כל סוג תכונה, בכל אשכול
          </div>
          <div style={{ position: "relative", background: "#fff", borderRadius: 10, padding: 6 }}>
            <Img src={staticFile("kt/figs/fig1_clusters.png")} style={{ width: 408, display: "block" }} />
            {FIG_HL.map((h, i) => {
              const a = win(now, h.at, h.to, 0.4, 0.4);
              return a > 0 ? (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    left: 6 + h.cx * FIG_S - 16,
                    top: 6 + 30 * FIG_S,
                    width: 32,
                    height: 500 * FIG_S,
                    border: `3px solid ${h.col}`,
                    borderRadius: 8,
                    opacity: a,
                  }}
                />
              ) : null;
            })}
          </div>
          <div dir="rtl" style={{ display: "flex", flexWrap: "wrap", gap: "2px 14px", fontSize: 14, color: C.muted, marginTop: 7 }}>
            {(["SM", "ISE", "SC", "VA"] as Cat[]).map((c) => (
              <span key={c}>
                <span dir="ltr" style={{ color: CAT_COL[c][0], fontWeight: 700 }}>
                  {CAT_LABEL[c].en}
                </span>{" "}
                {CAT_LABEL[c].he}
              </span>
            ))}
          </div>
          <div dir="ltr" style={{ fontSize: 12, color: C.dim, marginTop: 3, textAlign: "right" }}>
            Kiefer & Trumpp (2026), Fig. 1 (data: Harpaintner et al., 2018)
          </div>
        </div>
      )}
      <Note kind="paper" text="מתוך המאמר – איור 1" opacity={fig} />
      <Note kind="example" text={now > 636.8 ? "דוגמה להמחשה – גם הקידוד" : undefined} opacity={win(now, 611.8, 646.0, 0.4, 0.4)} />
      <Note kind="illustration" text="המחשה – הדנדרוגרמה אינה הנתונים המקוריים" opacity={tree * (1 - fig) * (1 - treeOut)} />

      <StudyCard
        title="מטלת הפקת תכונות"
        cite="Harpaintner, Trumpp & Kiefer (2018)"
        rows={rows}
        active={active}
        opacity={card}
        accent={MOD.language}
        w={400}
        y={60}
      />
    </Stage>
  );
};


import React from "react";
import { Backdrop, popT } from "../art/Backdrop";
import { Brain, RegionKey, regionAt } from "../art/Brain";
import { QMark } from "../art/icons";
import { Person, blinkAt } from "../art/Person";
import { Stage, useClock } from "../engine/scene";
import { EASE, clamp, lerp, pop, ramp, win } from "../engine/time";
import { C, MOD } from "../theme";
import { Note, Pill, T, Term } from "../ui/Text";

/**
 * 36:28–38:00. Mentalizing network vs default mode network: the overlap,
 * two readings of it (specialised mentalizing vs domain-general conceptual
 * work), the regions more selective for theory of mind (right TPJ, medial
 * PFC, right precuneus), and the methodological lesson about inferring a
 * process from activity in a region.
 */

const DMN_COL = "#C9D3FF";

/** Right-hemisphere lateral view: the shared lateral brain mirrored about its own x. */
const RightLateral: React.FC<{ x: number; y: number; s: number; acts: { r: RegionKey; color: string; a: number; ring?: boolean }[]; opacity?: number }> = ({
  x,
  y,
  s,
  acts,
  opacity = 1,
}) => (
  <g transform={`translate(${2 * x} 0) scale(-1 1)`}>
    <Brain x={x} y={y} s={s} view="lateral" acts={acts} opacity={opacity} />
  </g>
);
const mirrorAt = (r: RegionKey, x: number, y: number, s: number) => {
  const p = regionAt(r, x, y, s);
  return { x: 2 * x - p.x, y: p.y };
};

/** Rounded option card drawn in SVG; its text goes in the HTML layer. */
const Card: React.FC<{ x: number; y: number; w: number; h: number; color: string; p: number; on?: number }> = ({ x, y, w, h, color, p, on = 1 }) =>
  p <= 0.001 ? null : (
    <g transform={popT(x, y, p)} opacity={clamp(p)}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={18} fill={C.bgLift} stroke={color} strokeWidth={2 + on} />
    </g>
  );

export const E05Dmn: React.FC = () => {
  const { now } = useClock();

  // ── Beat 1: the open question (2187.7–2208.4)
  const b1 = win(now, 2187.8, 2208.8, 0.5, 0.6);
  const brains1 = ramp(now, 2188.0, 2189.0);
  const glow1 = ramp(now, 2188.6, 2189.6);
  const concepts = pop(now, 2191.9, 0.6);
  const q1 = pop(now, 2194.6, 0.6);
  const optA = pop(now, 2199.6, 0.6);
  const orT = ramp(now, 2201.7, 2202.3);
  const optB = pop(now, 2203.6, 0.6);

  // ── Beat 2: DMN and the overlap (2208.6–2227.1)
  const b2 = win(now, 2208.6, 2245.4, 0.5, 0.6);
  const mentC = ramp(now, 2208.8, 2209.8, EASE.out);
  const dmnC = ramp(now, 2210.2, 2211.2, EASE.out);
  const merge = ramp(now, 2216.4, 2218.6, EASE.inOut);
  const overlap = ramp(now, 2218.0, 2219.0);
  const rest = win(now, 2220.7, 2227.6, 0.5, 0.5);
  // Venn shrinks up for beat 3
  const up = ramp(now, 2227.4, 2228.6, EASE.inOut);
  const vx = 640;
  const vy = lerp(360, 225, up);
  const vs = lerp(1, 0.62, up);
  const sep = lerp(260, 95, merge);

  // ── Beat 3: two readings (2227.7–2245)
  const readA = ramp(now, 2228.6, 2229.4);
  const selfOthers = ramp(now, 2230.9, 2231.7);
  const readB = ramp(now, 2234.9, 2235.7);
  const chips = [ramp(now, 2239.7, 2240.4), ramp(now, 2242.0, 2242.7), ramp(now, 2243.4, 2244.1)];

  // ── Beat 4: more selective regions (2245.2–2268.8)
  const b4 = win(now, 2245.4, 2269.2, 0.5, 0.6);
  const tpj = ramp(now, 2249.8, 2250.6);
  const mpfc = ramp(now, 2251.4, 2252.2);
  const prec = ramp(now, 2254.5, 2255.3);
  const sel = ramp(now, 2257.1, 2257.9);
  const more = ramp(now, 2262.9, 2263.7);
  const qs = [pop(now, 2264.4, 0.5), pop(now, 2264.8, 0.5), pop(now, 2265.2, 0.5)];

  // ── Beat 5: the lesson (2269.2–end)
  const b5 = ramp(now, 2269.2, 2270.0);
  const lesson = pop(now, 2269.4, 0.6);
  const whichQ = pop(now, 2272.9, 0.6);
  const lit = ramp(now, 2275.9, 2276.7);
  const cand = [ramp(now, 2276.8, 2277.4), ramp(now, 2277.3, 2277.9), ramp(now, 2277.8, 2278.4)];
  const neq = pop(now, 2278.9, 0.6);

  const L4 = { x: 410, y: 330, s: 0.44 };
  const M4 = { x: 880, y: 330, s: 0.44 };
  const pTpj = mirrorAt("tpj", L4.x, L4.y, L4.s);
  const pMpfc = regionAt("mpfc", M4.x, M4.y, M4.s);
  const pPrec = regionAt("precuneus", M4.x, M4.y, M4.s);

  const pulse = (k: number) => 0.75 + 0.25 * Math.sin(now * 2.6 + k);

  return (
    <Stage
      svg={
        <>
          <Backdrop now={now} tint="#2D2A66" />

          {/* Beat 1 */}
          {b1 > 0.001 && (
            <g opacity={b1}>
              <Brain
                x={500}
                y={270}
                s={0.32}
                view="medial"
                opacity={brains1}
                acts={[
                  { r: "mpfc", color: MOD.mental, a: glow1 * pulse(0) },
                  { r: "precuneus", color: MOD.mental, a: glow1 * pulse(1) },
                ]}
              />
              <RightLateral x={860} y={270} s={0.32} opacity={brains1} acts={[{ r: "tpj", color: MOD.mental, a: glow1 * pulse(2) }]} />
              <QMark x={680} y={450} s={0.9 * clamp(q1)} o={clamp(q1)} />
              <Card x={930} y={565} w={420} h={96} color={MOD.mental} p={optA} />
              <Card x={350} y={565} w={420} h={96} color={MOD.amodal} p={optB} />
            </g>
          )}

          {/* Beats 2–3: Venn */}
          {b2 > 0.001 && (
            <g opacity={b2} transform={`translate(${vx} ${vy}) scale(${vs})`}>
              <g opacity={mentC}>
                <circle cx={sep} cy={0} r={150} fill={MOD.mental} fillOpacity={0.16} stroke={MOD.mental} strokeWidth={4} />
              </g>
              <g opacity={dmnC}>
                <circle cx={-sep} cy={0} r={150} fill={DMN_COL} fillOpacity={0.1} stroke={DMN_COL} strokeWidth={4} strokeDasharray="12 8" />
              </g>
              {overlap > 0.001 && (
                <g opacity={overlap}>
                  <clipPath id="e05ov">
                    <circle cx={sep} cy={0} r={150} />
                  </clipPath>
                  <circle cx={-sep} cy={0} r={150} fill="#fff" fillOpacity={0.22 + 0.08 * Math.sin(now * 3)} clipPath="url(#e05ov)" />
                </g>
              )}
            </g>
          )}
          {b2 > 0.001 && rest > 0.001 && (
            <g opacity={b2 * rest}>
              <rect x={140} y={650} width={84} height={12} rx={6} fill="#3A4170" />
              <Person x={180} y={650} s={0.72} body="#5B6CD8" sitting face={0} expr="think" blink={blinkAt(now, 5)} />
              {[0, 1, 2].map((i) => (
                <circle key={i} cx={204 + i * 26} cy={515 - i * 32} r={6 + i * 4} fill="#F6F2EA" opacity={0.85} />
              ))}
              <ellipse cx={300} cy={400} rx={80} ry={46} fill="#F6F2EA" opacity={0.92} />
              {[0, 1, 2].map((i) => (
                <circle key={i} cx={270 + i * 30} cy={400} r={8} fill={[MOD.mental, MOD.social, MOD.emotion][i]} opacity={0.4 + 0.6 * Math.abs(Math.sin(now * 1.6 + i))} />
              ))}
            </g>
          )}
          {/* beat-3 connectors */}
          {b2 > 0.001 && up > 0.001 && (
            <g opacity={b2 * up}>
              <path d="M 640 290 C 640 330, 930 320, 930 380" fill="none" stroke={MOD.mental} strokeWidth={3} strokeDasharray="8 7" opacity={readA} />
              <path d="M 640 290 C 640 330, 350 320, 350 380" fill="none" stroke={MOD.amodal} strokeWidth={3} strokeDasharray="8 7" opacity={readB} />
            </g>
          )}

          {/* Beat 4 */}
          {b4 > 0.001 && (
            <g opacity={b4}>
              <RightLateral x={L4.x} y={L4.y} s={L4.s} acts={[{ r: "tpj", color: MOD.mental, a: tpj * pulse(0) }]} />
              <Brain
                x={M4.x}
                y={M4.y}
                s={M4.s}
                view="medial"
                acts={[
                  { r: "mpfc", color: MOD.mental, a: mpfc * pulse(1) },
                  { r: "precuneus", color: MOD.mental, a: prec * pulse(2) },
                ]}
              />
              {[
                { p: pTpj, a: tpj, x2: pTpj.x },
                { p: pMpfc, a: mpfc, x2: pMpfc.x },
                { p: pPrec, a: prec, x2: pPrec.x + 20 },
              ].map((l, i) => (
                <line key={`l${i}`} x1={l.p.x} y1={l.p.y + 24} x2={l.x2} y2={512} stroke={MOD.mental} strokeWidth={2} strokeDasharray="4 5" opacity={0.8 * l.a} />
              ))}
              {[pTpj, pMpfc, pPrec].map((p, i) => (
                <QMark key={i} x={p.x} y={p.y - 70} s={0.5 * clamp(qs[i])} o={clamp(qs[i]) * more} />
              ))}
            </g>
          )}

          {/* Beat 5 */}
          {b5 > 0.001 && (
            <g opacity={b5}>
              <Brain x={930} y={360} s={0.42} view="medial" acts={[{ r: "mpfc", color: MOD.mental, a: 0.25 + 0.75 * lit * pulse(0) }]} />
              <g opacity={clamp(whichQ)}>
                <line x1={760} y1={360} x2={560} y2={360} stroke="#fff" strokeWidth={5} strokeDasharray="12 9" strokeDashoffset={now * 24} />
                <path d="M 546 360 L 566 348 L 566 372 Z" fill="#fff" />
              </g>
              <QMark x={400} y={360} s={1.3 * clamp(whichQ)} o={clamp(whichQ)} c="#FFD23F" />
            </g>
          )}
        </>
      }
    >
      {/* Beat 1 */}
      <Pill x={680} y={90} text="מושגים של מצבים מנטליים" color={MOD.mental} size={22} opacity={b1 * clamp(concepts)} scale={Math.max(0.001, concepts)} />
      <T x={680} y={385} size={20} color={MOD.mental} weight={600} opacity={b1 * glow1}>
        פעילות ברשת המנטליזציה
      </T>
      <T x={930} y={565} size={21} weight={600} maxW={380} opacity={b1 * clamp(optA)}>
        מעורבים באופן ספציפי בעיבוד מצבים מנטליים?
      </T>
      <T x={640} y={565} size={24} weight={700} color={C.muted} opacity={b1 * orT}>
        או
      </T>
      <T x={350} y={565} size={21} weight={600} maxW={380} opacity={b1 * clamp(optB)}>
        משתתפים בתהליכים קונספטואליים כלליים יותר?
      </T>
      <Note kind="schematic" opacity={b1 * brains1} />

      {/* Beat 2 */}
      <Term x={640} y={78} he="רשת ברירת המחדל" en="Default Mode Network (DMN)" size={36} opacity={b2 * ramp(now, 2210.4, 2211.2) * (1 - up)} />
      <T x={vx + sep * vs + 40 * vs} y={vy} size={22 * (1 - 0.25 * up)} weight={700} color={MOD.mental} opacity={b2 * mentC * (1 - overlap)}>
        רשת המנטליזציה
      </T>
      <T x={vx + sep * vs + 70 * vs} y={vy} size={20 * (1 - 0.25 * up)} weight={700} color={MOD.mental} opacity={b2 * overlap}>
        מנטליזציה
      </T>
      <T x={vx - sep * vs - 70 * vs} y={vy} size={20 * (1 - 0.25 * up)} weight={700} color={DMN_COL} opacity={b2 * dmnC}>
        DMN
      </T>
      <T x={vx} y={vy + 190 * vs} size={19} color="#fff" opacity={b2 * overlap * (1 - up)}>
        אזורים משותפים
      </T>
      <T x={300} y={318} size={18} maxW={260} opacity={b2 * rest * ramp(now, 2225.6, 2226.3)}>
        פעילות כשלא נדרשת מטלה חיצונית
      </T>

      {/* Beat 3 */}
      <T x={930} y={410} size={24} weight={700} color={MOD.mental} opacity={b2 * readA}>
        התמחות במנטליזציה
      </T>
      <T x={930} y={452} size={19} opacity={b2 * selfOthers}>
        חשיבה על עצמנו ועל אחרים
      </T>
      <T x={350} y={410} size={24} weight={700} color={MOD.amodal} opacity={b2 * readB}>
        תהליכים כלליים יותר
      </T>
      {["בניית מודלים מנטליים של סיטואציות", "אינטגרציה של מידע", "הבנת משמעות"].map((t, i) => (
        <Pill key={i} x={350} y={462 + i * 52} text={t} color={MOD.amodal} size={18} opacity={b2 * chips[i]} />
      ))}

      {/* Beat 4 */}
      <T x={640} y={70} size={26} weight={700} opacity={b4}>
        מצד שני: אזורים שמגויסים באופן סלקטיבי יותר
      </T>
      <Pill x={pTpj.x} y={530} text="TPJ ימני" color={MOD.mental} size={18} opacity={b4 * tpj} />
      <Pill x={pMpfc.x} y={530} text="קורטקס קדם-מצחי מדיאלי" color={MOD.mental} size={17} opacity={b4 * mpfc} />
      <Pill x={pPrec.x + 20} y={530} text="פרקוניאוס ימני" color={MOD.mental} size={17} opacity={b4 * prec} />
      <T x={L4.x} y={150} size={15} color={C.muted} opacity={b4}>
        המיספרה ימנית – מבט צידי
      </T>
      <T x={M4.x} y={150} size={15} color={C.muted} opacity={b4}>
        המיספרה ימנית – מבט מדיאלי
      </T>
      <Term x={640} y={590} he="במטלות של תאוריית התודעה" en="Theory of Mind tasks" size={26} opacity={b4 * sel * (1 - more)} />
      <T x={640} y={590} size={22} weight={600} maxW={760} opacity={b4 * more}>
        נדרש מחקר נוסף כדי להגדיר במדויק את התפקיד של כל אזור ברשת
      </T>
      <Pill x={640} y={640} text="Balgova et al., 2024 · מתוך המאמר" color="#9FE3B8" size={15} opacity={b4 * sel} dot={false} />
      <Note kind="schematic" opacity={b4} />

      {/* Beat 5 */}
      <Term x={640} y={80} he="הלקח המתודולוגי" en="The methodological lesson" size={36} opacity={b5 * clamp(lesson)} scale={Math.max(0.001, lesson)} />
      <T x={930} y={530} size={19} color={MOD.mental} opacity={b5 * lit}>
        ראינו פעילות באזור
      </T>
      {["מנטליזציה", "מודל של סיטואציה", "אינטגרציה של מידע"].map((t, i) => (
        <Pill key={i} x={400 + [-150, 0, 150][i]} y={480 + [0, 40, 0][i]} text={t} color={[MOD.mental, MOD.amodal, MOD.amodal][i]} size={17} opacity={b5 * cand[i]} />
      ))}
      <T x={400} y={250} size={22} weight={600} opacity={b5 * clamp(whichQ)}>
        איזה תהליך התרחש?
      </T>
      <T x={640} y={630} size={24} weight={700} color="#FFD23F" maxW={900} opacity={b5 * clamp(neq)}>
        פעילות באזור אינה מספיקה כדי לדעת איזה תהליך קוגניטיבי התרחש
      </T>
    </Stage>
  );
};

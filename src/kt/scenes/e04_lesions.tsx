import React from "react";
import { Backdrop, popT } from "../art/Backdrop";
import { Brain } from "../art/Brain";
import { ConceptBars, Orchestra, TYPE_COLORS, TYPE_HE } from "../art/e_lesion";
import { QMark } from "../art/icons";
import { LEVELS, Model, NODES, NodeKey, modelLabelPos } from "../art/Model";
import { Stage, useClock } from "../engine/scene";
import { EASE, clamp, keys, lerp, pop, ramp, win } from "../engine/time";
import { C, MOD } from "../theme";
import { Note, Pill, T, Term } from "../ui/Text";

/**
 * 34:58–36:28. The hierarchical model predicts different deficit patterns
 * for damage at different levels: a modal node (motor) → selective deficit;
 * a semantic hub (ATL) → broad deficit. Orchestra analogy. Evidence from
 * semantic dementia vs modal lesions. Clinical predictions (autism
 * spectrum, schizophrenia) framed as predictions for future research.
 */

// Model placement (left two thirds); the deficit profile sits on the right.
const MY = 150;
const MS = 0.62;
const atX = (k: NodeKey, mx: number) => ({ x: mx + NODES[k].x * MS, y: MY + NODES[k].y * MS });

/** Jagged crack over a damaged node. */
const Crack: React.FC<{ x: number; y: number; p: number }> = ({ x, y, p }) => {
  if (p <= 0.001) return null;
  return (
    <g transform={popT(x, y, p)} opacity={clamp(p)}>
      <rect x={-44} y={-28} width={88} height={56} rx={12} fill={C.warn} opacity={0.22} />
      <path d="M -30 -24 L -8 -6 L -18 4 L 10 12 L 2 20 L 26 26" fill="none" stroke={C.warn} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

const BARS_X = 1010;
const BARS_Y = 470;

export const E04Lesions: React.FC = () => {
  const { now } = useClock();

  // ── Model beats (2098.2–2137.8)
  const mA = win(now, 2098.3, 2137.9, 0.4, 0.6);
  const MX = now > 2150 ? 10 : lerp(194, 10, ramp(now, 2106.0, 2107.4, EASE.inOut));
  const at = (k: NodeKey) => atX(k, MX);
  const lvlShow = (lvl: number) => ramp(now, 2098.6 + lvl * 0.4, 2099.4 + lvl * 0.4, EASE.out);
  const levelsOn = win(now, 2103.2, 2108.6, 0.5, 0.6);
  const prediction = pop(now, 2100.4, 0.6);
  const panel = win(now, 2106.9, 2137.9, 0.5, 0.6);

  const motorHit = win(now, 2110.5, 2121.9, 0.3, 0.6) * clamp(pop(now, 2110.5, 0.5));
  const hubHit = ramp(now, 2123.4, 2123.9) * clamp(pop(now, 2123.4, 0.5));
  const integ = ramp(now, 2133.9, 2134.9);

  const motorVal = keys(now, [
    [2115.5, 1],
    [2117.0, 0.28],
    [2121.6, 0.28],
    [2122.6, 1],
    [2126.8, 1],
    [2128.6, 0.48],
  ]);
  const broad = [0.52, 0.48, 0.56, 0.5, 0.46];
  const barVals = TYPE_COLORS.map((_, i) =>
    i === 1 ? motorVal : 1 - (1 - broad[i]) * ramp(now, 2126.8 + i * 0.18, 2128.4 + i * 0.18, EASE.inOut),
  );
  const selWarn = win(now, 2116.6, 2121.6, 0.3, 0.4);
  const broadWarn = ramp(now, 2128.2, 2128.8);
  const warn = TYPE_COLORS.map((_, i) => (i === 1 ? Math.max(selWarn, broadWarn) : broadWarn));

  // ── Orchestra (2137.8–2146.0)
  const orch = win(now, 2137.9, 2146.5, 0.6, 0.5);
  const muteOne = win(now, 2140.5, 2142.6, 0.3, 0.4);
  const lost = ramp(now, 2143.0, 2143.8);

  // ── Evidence (2146.0–2164.4)
  const ev = win(now, 2146.0, 2164.6, 0.5, 0.5);
  const sdIn = ramp(now, 2147.6, 2148.6);
  const atrophy = ramp(now, 2150.7, 2151.6);
  const sdBars = ramp(now, 2153.0, 2153.8);
  const sdDrop = ramp(now, 2154.6, 2156.4, EASE.inOut);
  const modIn = ramp(now, 2157.6, 2158.6);
  const modLes = ramp(now, 2160.2, 2161.0);
  const modDrop = ramp(now, 2161.4, 2163.0, EASE.inOut);

  // ── Clinical predictions (2164.5–end)
  const fP = win(now, 2164.3, 2188.4, 0.6, 0.4);
  const mentOn = ramp(now, 2168.0, 2169.2);
  const asd = pop(now, 2172.8, 0.6);
  const scz = pop(now, 2174.4, 0.6);
  const links = ramp(now, 2176.0, 2177.2);
  const stamp = pop(now, 2180.0, 0.6);
  const notAll = ramp(now, 2181.5, 2182.3);

  const modelOp = Math.max(mA, fP);
  const inF = now > 2150;
  const show: Partial<Record<NodeKey, number>> = {};
  (Object.keys(NODES) as NodeKey[]).forEach((k) => {
    const base = inF ? 1 : lvlShow(NODES[k].level);
    const dmg = (k === "motor" ? motorHit : 0) + (k === "amodal" ? hubHit : 0);
    show[k] = base * (1 - 0.35 * clamp(dmg));
  });
  const act: Partial<Record<NodeKey, number>> = inF
    ? { mental: mentOn * (0.75 + 0.25 * Math.sin(now * 3)), social: mentOn * (0.75 + 0.25 * Math.sin(now * 3 + 1)), mmR: mentOn * 0.5 }
    : { amodal: integ };
  const flow: Partial<Record<string, number>> = inF
    ? { "mmR-mental": mentOn, "mmR-social": mentOn }
    : { "amodal-language": integ, "amodal-mmL": integ, "amodal-mmR": integ, "mmL-visual": integ, "mmL-motor": integ, "mmR-emotion": integ, "mmR-mental": integ, "mmR-social": integ, "language-visual": integ, "language-motor": integ };

  const pMental = at("mental");
  const pSocial = at("social");

  return (
    <Stage
      svg={
        <>
          <Backdrop now={now} tint="#2A2F66" />

          {modelOp > 0.001 && (
            <g opacity={modelOp}>
              <Model
                now={now}
                x={MX}
                y={MY}
                s={MS}
                show={show}
                act={act}
                flow={flow}
                levelLabels={[levelsOn, levelsOn, levelsOn, levelsOn]}
                dimOthers={inF ? mentOn : 0}
              />
              {!inF && <Crack x={at("motor").x} y={at("motor").y} p={motorHit} />}
              {!inF && <Crack x={at("amodal").x} y={at("amodal").y} p={hubHit} />}
              {inF &&
                [
                  { p: asd, y: 330 },
                  { p: scz, y: 400 },
                ].map((r, i) => (
                  <g key={i} opacity={links * clamp(r.p)}>
                    <path
                      d={`M 880 ${r.y} C 800 ${r.y}, 790 ${(pSocial.y + pMental.y) / 2}, ${i === 0 ? pSocial.x + 46 : pMental.x + 46} ${i === 0 ? pSocial.y : pMental.y}`}
                      fill="none"
                      stroke={C.muted}
                      strokeWidth={3}
                      strokeDasharray="8 8"
                      strokeDashoffset={-now * 16}
                    />
                  </g>
                ))}
              {inF && <QMark x={800} y={366} s={0.6 * links} o={links} />}
            </g>
          )}

          {/* deficit profile (prediction) */}
          <ConceptBars x={BARS_X} y={BARS_Y} vals={barVals} p={panel} warn={warn} />

          {/* orchestra analogy */}
          <Orchestra x={640} y={400} now={now} p={orch} muteOne={muteOne} lost={lost} />

          {/* evidence: semantic dementia (right) vs modal lesion (left) */}
          {ev > 0.001 && (
            <g opacity={ev}>
              <g opacity={sdIn}>
                <Brain x={930} y={270} s={0.4} acts={atrophy > 0 ? [{ r: "atl", color: C.warn, a: 0.9 * atrophy, ring: true }] : []} />
              </g>
              <ConceptBars x={930} y={600} h={100} vals={TYPE_COLORS.map((_, i) => 1 - (1 - broad[i]) * sdDrop)} p={sdBars} warn={TYPE_COLORS.map(() => sdDrop)} />
              <g opacity={modIn}>
                <Brain x={350} y={270} s={0.4} acts={modLes > 0 ? [{ r: "motorHand", color: C.warn, a: 0.9 * modLes, ring: true }] : []} />
              </g>
              <ConceptBars
                x={350}
                y={600}
                h={100}
                vals={TYPE_COLORS.map((_, i) => (i === 1 ? 1 - 0.7 * modDrop : 1))}
                p={modIn}
                warn={TYPE_COLORS.map((_, i) => (i === 1 ? modDrop : 0))}
              />
              <line x1={640} y1={150} x2={640} y2={650} stroke={C.line} strokeWidth={2} opacity={modIn} />
            </g>
          )}

          {/* "prediction, not conclusion" stamp */}
          {fP > 0.001 && stamp > 0.001 && (
            <g transform={`${popT(1010, 500, stamp)} rotate(-3)`} opacity={fP * clamp(stamp)}>
              <rect x={-170} y={-32} width={340} height={64} rx={14} fill="none" stroke="#FFD23F" strokeWidth={4} />
            </g>
          )}
        </>
      }
    >
      {/* Model beats */}
      <Pill x={640} y={48} text="תחזית של המודל ההיררכי" color="#FFD23F" size={21} opacity={mA * clamp(prediction)} scale={Math.max(0.001, prediction)} />
      <T x={640} y={100} size={24} weight={600} opacity={mA * ramp(now, 2104.8, 2105.6) * (1 - ramp(now, 2108.4, 2109.0))}>
        פגיעה ברמות שונות ← דפוסי ליקוי שונים
      </T>
      {LEVELS.map((L, i) => (
        <T key={i} x={MX + 155} y={MY + L.y * MS} size={15} color={L.color} anchor="right" opacity={mA * levelsOn}>
          {L.he}
        </T>
      ))}
      {(["visual", "motor", "emotion", "mental", "social", "language", "amodal"] as NodeKey[]).map((k) => {
        const pos = modelLabelPos(k, MX, MY, MS);
        const hurt = (k === "motor" && motorHit > 0.3) || (k === "amodal" && hubHit > 0.3);
        const hideHub = k === "amodal" ? 1 - clamp(hubHit) : 1;
        const op = inF ? fP * (k === "mental" || k === "social" ? 1 : 0.35 * (1 - mentOn) + 0.0) : mA * lvlShow(NODES[k].level) * 0.85;
        return (
          <T key={k} x={pos.x} y={pos.y} size={15} weight={hurt ? 700 : 500} color={hurt ? C.warn : C.muted} opacity={op * hideHub}>
            {NODES[k].he}
          </T>
        );
      })}
      <T x={at("amodal").x + 60} y={at("amodal").y} size={18} weight={700} color={C.warn} anchor="left" opacity={mA * clamp(hubHit)}>
        {now < 2125.3 ? "מוקד סמנטי" : "מוקד סמנטי · ATL"}
      </T>

      {/* right panel */}
      <T x={BARS_X} y={250} size={20} weight={700} color={MOD.motor} opacity={panel * win(now, 2110.5, 2121.8, 0.4, 0.4)}>
        פגיעה באזור מודלי (מוטורי)
      </T>
      <T x={BARS_X} y={250} size={20} weight={700} color={MOD.amodal} opacity={panel * ramp(now, 2123.4, 2124.0)}>
        פגיעה במוקד סמנטי גבוה (ATL)
      </T>
      <T x={BARS_X} y={250} size={18} color={C.muted} opacity={panel * (1 - ramp(now, 2110.2, 2110.6))}>
        הבנה לפי סוג מושג
      </T>
      {TYPE_HE.map((h, i) => (
        <T key={i} x={BARS_X + (2 - i) * 58} y={516} size={14} color={TYPE_COLORS[i]} opacity={panel}>
          {h}
        </T>
      ))}
      <T x={BARS_X} y={570} size={24} weight={700} color={C.warn} opacity={panel * win(now, 2117.6, 2121.8, 0.4, 0.4)}>
        ליקוי סלקטיבי
      </T>
      <T x={BARS_X} y={570} size={24} weight={700} color={C.warn} opacity={panel * ramp(now, 2128.8, 2129.5)}>
        ליקוי רחב
      </T>
      <T x={BARS_X} y={618} size={18} maxW={400} opacity={panel * integ}>
        מוקדים סמנטיים: אינטגרציה כללית של כל סוגי התוכן
      </T>
      <Note kind="illustration" text="תחזית המודל – המחשה, לא נתונים" opacity={mA * panel} />

      {/* orchestra */}
      <T x={640} y={70} size={26} weight={700} opacity={orch * muteOne}>
        פגיעה בכלי אחד ← ליקוי סלקטיבי
      </T>
      <T x={640} y={70} size={26} weight={700} opacity={orch * lost}>
        פגיעה ביכולת לתאם בין כל הכלים ← ליקוי רחב
      </T>
      <T x={640} y={660} size={18} color={C.muted} opacity={orch * ramp(now, 2138.6, 2139.4)}>
        כלי נגינה ≈ אזור מודלי · תיאום ≈ מוקד סמנטי
      </T>
      <Note kind="illustration" text="אנלוגיה להמחשה" opacity={orch} />

      {/* evidence */}
      <Term x={930} y={100} he="דימנציה סמנטית" en="Semantic dementia" size={30} opacity={ev * sdIn} />
      <T x={930} y={425} size={17} color={C.warn} opacity={ev * atrophy}>
        ניוון באונה הטמפורלית הקדמית (ATL)
      </T>
      <T x={930} y={658} size={19} weight={600} opacity={ev * ramp(now, 2155.0, 2155.8)}>
        קשיים במגוון רחב של מטלות סמנטיות
      </T>
      <Term x={350} y={100} he="פגיעה באזורים מודליים" en="Modal-area lesions" size={30} opacity={ev * modIn} />
      <T x={350} y={425} size={17} color={C.warn} opacity={ev * modLes}>
        לדוגמה: אזור מוטורי
      </T>
      <T x={350} y={658} size={19} weight={600} opacity={ev * ramp(now, 2163.0, 2163.8)}>
        ליקויים סלקטיביים יותר
      </T>
      <Note kind="schematic" text="סכמה – דפוס הממצאים כפי שהמאמר מתאר, לא נתונים" opacity={ev} />

      {/* clinical predictions */}
      <T x={1010} y={250} size={22} weight={700} opacity={fP * ramp(now, 2165.9, 2166.7)}>
        החוקרים מציעים לבחון
      </T>
      <Pill x={1010} y={330} text="הספקטרום האוטיסטי" color={C.muted} size={20} opacity={fP * clamp(asd)} scale={Math.max(0.001, asd)} dot={false} />
      <Pill x={1010} y={400} text="סכיזופרניה" color={C.muted} size={20} opacity={fP * clamp(scz)} scale={Math.max(0.001, scz)} dot={false} />
      <T x={1010} y={500} size={24} weight={700} color="#FFD23F" opacity={fP * clamp(stamp)}>
        תחזית למחקר עתידי
      </T>
      <T x={1010} y={585} size={19} maxW={420} opacity={fP * notAll}>
        ולא מסקנה שכלל האנשים באוכלוסיות האלה מתקשים בהבנת מושגים מופשטים
      </T>
      <T x={640} y={70} size={22} color={C.text} maxW={900} opacity={fP * mentOn}>
        מערכות מנטליזציה וקוגניציה חברתית ← עיבוד מושגים חברתיים ומנטליים?
      </T>
    </Stage>
  );
};

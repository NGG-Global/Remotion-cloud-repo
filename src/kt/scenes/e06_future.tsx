import React from "react";
import { Backdrop, popT } from "../art/Backdrop";
import { Book, Coil, Hand, QMark } from "../art/icons";
import { Model, NODES, NodeKey } from "../art/Model";
import { Stage, useClock } from "../engine/scene";
import { EASE, clamp, hash, pop, ramp, win } from "../engine/time";
import { C, MOD } from "../theme";
import { Note, Pill, T, Term } from "../ui/Text";

/**
 * 38:00–39:14. Not a full explanation yet: an incomplete mosaic, then the
 * five directions for future research as a list that builds item by item,
 * each marked on a small copy of the model.
 */

const MX = -14;
const MY = 196;
const MS = 0.55;
const nodeAt = (k: NodeKey) => ({ x: MX + NODES[k].x * MS, y: MY + NODES[k].y * MS });

const ITEMS = [
  { at: 2292.4, end: 2301.2, title: "סיבתיות", sub: "האם המערכות המודליות הכרחיות להבנה – ובאיזו מידה?" },
  { at: 2301.3, end: 2313.5, title: "התנסות ישירה ועיגון עקיף", sub: "איך התנסויות שונות מעצבות את הייצוג – ישירות או דרך השפה" },
  { at: 2313.6, end: 2324.2, title: "השוואה בין סוגי מושגים מופשטים", sub: "אילו מערכות משותפות להם ואילו ייחודיות לכל סוג" },
  { at: 2324.3, end: 2339.8, title: "התפקיד המדויק של כל רכיב ברשת", sub: "" },
  { at: 2339.9, end: 2355.0, title: "פגיעות מוחיות ואוכלוסיות קליניות", sub: "איך פגיעה ברמות שונות של ההיררכיה משפיעה על סוגי מושגים" },
];
const ROW_Y = [176, 270, 364, 458, 584];
const ROLE_CHIPS = [
  { at: 2331.6, he: "מייצג מידע", right: 1030 },
  { at: 2333.2, he: "משלב מידע", right: 905 },
  { at: 2335.8, he: "מסייע בשליפה", right: 780 },
  { at: 2338.3, he: "תהליך כללי", right: 630 },
];

/** Item icons, drawn at the origin. */
const ItemIcon: React.FC<{ i: number; now: number }> = ({ i, now }) => {
  if (i === 0) return <Coil s={0.36} y={10} />;
  if (i === 1)
    return (
      <g>
        <Hand c={MOD.motor} s={0.3} x={-16} />
        <Book c={MOD.language} s={0.28} x={18} y={6} />
      </g>
    );
  if (i === 2)
    return (
      <g>
        <circle cx={-10} cy={0} r={20} fill={MOD.mental} fillOpacity={0.35} stroke={MOD.mental} strokeWidth={3} />
        <circle cx={10} cy={0} r={20} fill={MOD.social} fillOpacity={0.35} stroke={MOD.social} strokeWidth={3} />
      </g>
    );
  if (i === 3)
    return (
      <g>
        <rect x={-22} y={-14} width={34} height={26} rx={6} fill={C.bgLift} stroke="#D8D2FF" strokeWidth={2.5} />
        <circle cx={8} cy={4} r={13} fill="none" stroke="#fff" strokeWidth={3.5} />
        <line x1={17} y1={13} x2={27} y2={23} stroke="#fff" strokeWidth={4} strokeLinecap="round" />
      </g>
    );
  return (
    <g>
      <rect x={-8} y={-26} width={16} height={12} rx={3} fill={MOD.amodal} />
      <rect x={-24} y={-4} width={16} height={12} rx={3} fill="#D8D2FF" />
      <rect x={8} y={-4} width={16} height={12} rx={3} fill="#D8D2FF" />
      <rect x={-24} y={16} width={16} height={12} rx={3} fill={MOD.motor} />
      <path d={`M -2 -22 L 4 -16 L -1 -12 L 5 -6`} stroke={C.warn} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.6 + 0.4 * Math.sin(now * 4)} />
    </g>
  );
};

/** The incomplete mosaic: coloured tiles with gaps. */
const MOSAIC = Array.from({ length: 15 }, (_, i) => {
  const cols = [MOD.sensory, MOD.motor, MOD.emotion, MOD.mental, MOD.social, MOD.language, MOD.amodal];
  const missing = [2, 6, 8, 13].includes(i);
  return { col: cols[Math.floor(hash(i * 3 + 1) * cols.length)], missing };
});

export const E06Future: React.FC = () => {
  const { now } = useClock();

  const intro = win(now, 2280.3, 2289.0, 0.5, 0.7);
  const evid = ramp(now, 2281.2, 2282.6);
  const notFull = ramp(now, 2284.0, 2285.0);
  const list = ramp(now, 2288.4, 2289.4);

  const active = ITEMS.findIndex((it) => now >= it.at && now < it.end);
  const itemP = ITEMS.map((it) => pop(now, it.at, 0.6));
  const itemOn = ITEMS.map((it) => win(now, it.at, it.end, 0.3, 0.4));

  // Model highlight per item.
  const on = (i: number) => itemOn[i];
  const act: Partial<Record<NodeKey, number>> = {
    motor: Math.max(on(0), on(1) * 0.9),
    visual: on(1) * 0.9,
    language: on(1),
    mmL: on(2),
    mmR: on(2),
    amodal: Math.max(on(3), on(4)),
  };
  const flow: Partial<Record<string, number>> = { "language-motor": on(1), "language-visual": on(1) };
  const dimO = Math.max(...itemOn) * 0.9;

  const mot = nodeAt("motor");
  const amo = nodeAt("amodal");
  const mmL = nodeAt("mmL");
  const mmR = nodeAt("mmR");

  return (
    <Stage
      svg={
        <>
          <Backdrop now={now} tint="#26306A" />

          {/* intro mosaic */}
          {intro > 0.001 && (
            <g opacity={intro}>
              {MOSAIC.map((m, i) => {
                const cx = 640 + ((i % 5) - 2) * 96;
                const cy = 330 + (Math.floor(i / 5) - 1) * 96;
                const k = ramp(now, 2280.6 + i * 0.07, 2281.3 + i * 0.07, EASE.out);
                if (m.missing)
                  return (
                    <g key={i} opacity={notFull}>
                      <rect x={cx - 42} y={cy - 42} width={84} height={84} rx={12} fill="none" stroke={C.muted} strokeWidth={2.5} strokeDasharray="7 7" />
                      <QMark x={cx} y={cy} s={0.55} c={C.muted} c2={C.bgLift} />
                    </g>
                  );
                return <rect key={i} x={cx - 42} y={cy - 42} width={84} height={84} rx={12} fill={m.col} opacity={0.85 * k * (0.4 + 0.6 * evid)} transform={`translate(0 ${(1 - k) * 20})`} />;
              })}
            </g>
          )}

          {/* model as a map of the open questions */}
          {list > 0.001 && (
            <g opacity={list}>
              <Model now={now} x={MX} y={MY} s={MS} show={Object.fromEntries((Object.keys(NODES) as NodeKey[]).map((k) => [k, 1]))} act={act} flow={flow} dimOthers={dimO} />
              <g opacity={on(0)}>
                <Coil x={mot.x} y={mot.y - 52} s={0.34} />
              </g>
              <g opacity={on(2)}>
                <path d={`M ${mmL.x + 12} ${mmL.y - 26} Q ${(mmL.x + mmR.x) / 2} ${mmL.y - 70} ${mmR.x - 12} ${mmR.y - 26}`} fill="none" stroke="#fff" strokeWidth={3} strokeDasharray="6 6" />
                <circle cx={mmL.x + 12} cy={mmL.y - 26} r={5} fill="#fff" />
                <circle cx={mmR.x - 12} cy={mmR.y - 26} r={5} fill="#fff" />
              </g>
              <g opacity={on(3)}>
                <circle cx={amo.x + 14} cy={amo.y + 6} r={26} fill="none" stroke="#fff" strokeWidth={4} />
                <line x1={amo.x + 32} y1={amo.y + 24} x2={amo.x + 48} y2={amo.y + 40} stroke="#fff" strokeWidth={6} strokeLinecap="round" />
              </g>
              <g opacity={on(4)}>
                {[amo, mot].map((p, i) => (
                  <path key={i} d={`M ${p.x - 18} ${p.y - 14} L ${p.x - 4} ${p.y - 2} L ${p.x - 10} ${p.y + 4} L ${p.x + 8} ${p.y + 14}`} stroke={C.warn} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                ))}
              </g>

              {/* list rows */}
              {ITEMS.map((it, i) => {
                const p = itemP[i];
                if (p <= 0.001) return null;
                const y = ROW_Y[i];
                const live = active === i ? 1 : 0;
                return (
                  <g key={i} opacity={clamp(p) * (live ? 1 : 0.55)}>
                    <g transform={popT(1160, y, p)}>
                      <circle r={30} fill={live ? "#2E3778" : C.bgLift} stroke={live ? "#fff" : C.line} strokeWidth={live ? 3 : 2} />
                      <ItemIcon i={i} now={now} />
                    </g>
                  </g>
                );
              })}
            </g>
          )}
        </>
      }
    >
      {/* intro */}
      <T x={640} y={120} size={26} weight={700} opacity={intro * evid}>
        הרבה ראיות
      </T>
      <T x={640} y={560} size={24} weight={700} color="#FFD23F" opacity={intro * notFull}>
        אבל עדיין לא הסבר מלא של ייצוג מושגים מופשטים
      </T>

      {/* list */}
      <Term x={640} y={68} he="כיוונים למחקר עתידי" en="Future directions" size={36} opacity={list} />
      {ITEMS.map((it, i) => {
        const p = clamp(itemP[i]) * list;
        const dim = active === i ? 1 : 0.55;
        const y = ROW_Y[i];
        return (
          <React.Fragment key={i}>
            <T x={1112} y={y - (it.sub || i === 3 ? 14 : 0)} size={24} weight={700} anchor="right" opacity={p * dim}>
              {`${i + 1}. ${it.title}`}
            </T>
            {it.sub && (
              <T x={1112} y={y + 18} size={17} color={C.muted} anchor="right" opacity={p * dim}>
                {it.sub}
              </T>
            )}
          </React.Fragment>
        );
      })}
      {ROLE_CHIPS.map((c, i) => (
        <Pill
          key={i}
          x={c.right + 82}
          y={ROW_Y[3] + 22}
          anchor="right"
          text={`${c.he}?`}
          color={MOD.amodal}
          size={16}
          opacity={list * ramp(now, c.at, c.at + 0.5) * (active === 3 ? 1 : 0.55)}
        />
      ))}
      <Note kind="illustration" text="המודל כמפה של השאלות הפתוחות – המחשה" opacity={list} />
    </Stage>
  );
};

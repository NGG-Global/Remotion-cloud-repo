import React from "react";
import { Backdrop, popT } from "../art/Backdrop";
import { Brain, regionAt } from "../art/Brain";
import { Check, Coil, QMark } from "../art/icons";
import { Person, blinkAt } from "../art/Person";
import { Stage, useClock } from "../engine/scene";
import { EASE, clamp, keys, lerp, pop, ramp, win } from "../engine/time";
import { C, FONT, MOD } from "../theme";
import { Note, Pill, T, Term } from "../ui/Text";

/**
 * 32:58–34:58. Correlation is not causation. Three roles motor activity
 * could play in understanding "fight"; TMS as a way to disrupt a region on
 * purpose; a hypothetical experiment and how to read its three possible
 * outcomes; the point evidence that exists (Catricalà et al., 2020;
 * Dreyer et al., 2015) and how much is still missing.
 */

const CARD_W = 340;
const CARD_X = [1010, 640, 270];

/** Motor activity (orange, right) and understanding (white, left), linked three ways. */
const RoleCard: React.FC<{ x: number; y: number; p: number; kind: number; on: number }> = ({ x, y, p, kind, on }) => {
  if (p <= 0.001) return null;
  const ax = -90;
  const bx = 90;
  const cy = -10;
  return (
    <g transform={popT(x, y, p)} opacity={clamp(p) * (0.5 + 0.5 * on)}>
      <rect x={-CARD_W / 2} y={-120} width={CARD_W} height={240} rx={22} fill={C.bgLift} stroke={on > 0.5 ? "#fff" : C.line} strokeWidth={on > 0.5 ? 3 : 2} />
      <circle cx={bx} cy={cy} r={36} fill={MOD.motor} />
      <circle cx={ax} cy={cy} r={36} fill="#F6F2EA" />
      {kind === 0 && (
        <g>
          <line x1={bx - 40} y1={cy} x2={ax + 54} y2={cy} stroke="#fff" strokeWidth={9} />
          <path d={`M ${ax + 56} ${cy - 16} L ${ax + 56} ${cy + 16} L ${ax + 38} ${cy} Z`} fill="#fff" />
        </g>
      )}
      {kind === 1 && (
        <g>
          <line x1={bx - 40} y1={cy} x2={ax + 52} y2={cy} stroke="#fff" strokeWidth={4} strokeDasharray="8 7" />
          <path d={`M ${ax + 54} ${cy - 11} L ${ax + 54} ${cy + 11} L ${ax + 40} ${cy} Z`} fill="#fff" />
        </g>
      )}
      {kind === 2 && (
        <g>
          <line x1={ax + 40} y1={cy} x2={bx - 52} y2={cy} stroke={C.muted} strokeWidth={4} />
          <path d={`M ${bx - 54} ${cy - 12} L ${bx - 54} ${cy + 12} L ${bx - 40} ${cy} Z`} fill={C.muted} />
        </g>
      )}
    </g>
  );
};

/** Expanding rings under the coil while it pulses. */
const Pulses: React.FC<{ x: number; y: number; now: number; t0: number; t1: number; s?: number }> = ({ x, y, now, t0, t1, s = 1 }) => {
  if (now < t0 || now > t1) return null;
  const fade = win(now, t0, t1, 0.2, 0.4);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={fade}>
      {[0, 0.5].map((off) => {
        const f = ((now - t0) * 1.4 + off) % 1;
        return <circle key={off} r={12 + f * 64} fill="none" stroke="#FFD23F" strokeWidth={4} opacity={1 - f} />;
      })}
    </g>
  );
};

export const E03Causal: React.FC = () => {
  const { now } = useClock();

  // ── Beat 1: a link, not yet a cause (1977.7–1992.6)
  const b1 = win(now, 1977.8, 1992.8, 0.5, 0.6);
  const challenge = pop(now, 1978.3, 0.6);
  const chUp = ramp(now, 1981.6, 1982.6, EASE.inOut);
  const link = ramp(now, 1982.4, 1983.4, EASE.out);
  const corr = ramp(now, 1985.0, 1986.0, EASE.out);
  const notCause = pop(now, 1989.7, 0.7);
  const causeQ = pop(now, 1990.9, 0.6);

  // ── Beat 2: three possible roles (1992.4–2015.0)
  const b2 = win(now, 1992.4, 2015.4, 0.5, 0.6);
  const intro = win(now, 1992.4, 2000.0, 0.5, 0.6);
  const motorOn = ramp(now, 1995.0, 1995.8);
  const roles = [pop(now, 1999.9, 0.6), pop(now, 2003.2, 0.6), pop(now, 2009.5, 0.6)];
  const roleOn = [win(now, 1999.9, 2003.1, 0.3, 0.3), win(now, 2003.2, 2009.3, 0.3, 0.3), win(now, 2009.5, 2015.4, 0.3, 0.3)];
  const sub1 = ramp(now, 2006.5, 2007.2);

  // ── Beat 3: TMS (2015.0–2035.6)
  const b3 = win(now, 2015.0, 2035.8, 0.5, 0.6);
  const coilIn = ramp(now, 2022.0, 2023.4, EASE.out);
  const disrupt = win(now, 2031.4, 2035.4, 0.4, 0.6);
  const tBar = 1 - ramp(now, 2031.6, 2035.0, EASE.linear);

  // ── Beats 4–5: hypothetical experiment and its outcomes (2035.8–2081.4)
  const b4 = win(now, 2035.8, 2081.8, 0.6, 0.6);
  const question = win(now, 2036.3, 2054.4, 0.5, 0.4);
  const exCoil = ramp(now, 2042.4, 2043.4);
  const bars = ramp(now, 2048.1, 2049.3);
  const motorTms = keys(now, [
    [2054.6, 0],
    [2056.2, 0.9],
    [2064.3, 0.9],
    [2065.6, 0.6],
    [2071.5, 0.6],
    [2072.8, 0.5],
  ]);
  const otherTms = keys(now, [
    [2054.6, 0],
    [2056.2, 0.5],
  ]);
  const outP = [win(now, 2055.0, 2064.2, 0.4, 0.3), win(now, 2064.5, 2071.3, 0.4, 0.3), win(now, 2071.7, 2081.6, 0.4, 0.4)];
  const outSub = [ramp(now, 2060.0, 2060.6), ramp(now, 2066.4, 2067.0), ramp(now, 2073.0, 2073.6)];
  const ruleOut = [pop(now, 2077.5, 0.5), pop(now, 2079.1, 0.5)];

  // ── Beat 6: point evidence vs the systematic gap (2081.6–end)
  const b6 = ramp(now, 2081.6, 2082.4);
  const ev = [pop(now, 2082.75, 0.6), pop(now, 2084.7, 0.6)];
  const gap = ramp(now, 2089.4, 2090.6);
  const gapTxt = ramp(now, 2090.2, 2091.0);

  // Beat-3 brain and coil
  const BX = 640;
  const BY = 410;
  const BS = 0.5;
  const mp = regionAt("motorHand", BX, BY, BS);
  // Beat-4 small brain
  const SX = 260;
  const SY = 330;
  const SS = 0.3;
  const sp = regionAt("motorHand", SX, SY, SS);

  // Bars: x offsets from the group centre. Motor on the right, others on the left.
  const BAR_X = 820;
  const BAR_Y = 540;
  const BAR_H = 200;
  const barDefs = [
    { dx: 150, v: 0.5, col: MOD.motor, tms: false },
    { dx: 90, v: motorTms, col: MOD.motor, tms: true },
    { dx: -90, v: 0.5, col: MOD.amodal, tms: false },
    { dx: -150, v: otherTms, col: MOD.amodal, tms: true },
  ];

  // Grid cells for beat 6 (schematic): rows = brain systems, cols = concept types.
  const G = { x: 330, y: 410, dx: 70, dy: 62 };
  const lit: Record<string, number> = { "1-3": ev[0], "3-0": ev[1] };

  return (
    <Stage
      svg={
        <>
          <Backdrop now={now} tint="#2B3168" />

          {/* Beat 1 */}
          {b1 > 0.001 && (
            <g opacity={b1}>
              <g opacity={link}>
                <Brain
                  x={430}
                  y={400}
                  s={0.42}
                  acts={[
                    { r: "motorHand", color: MOD.motor, a: 0.55 + 0.35 * Math.sin(now * 2.2) },
                    { r: "visual", color: MOD.sensory, a: 0.55 + 0.35 * Math.sin(now * 2.2 + 1.4) },
                  ]}
                />
              </g>
              <g transform={popT(880, 400, link)}>
                <circle r={62} fill="#F6F2EA" />
                <circle r={62} fill="none" stroke="#D8D2FF" strokeWidth={4} />
              </g>
              <g opacity={corr}>
                <line x1={672} y1={420} x2={790} y2={420} stroke="#fff" strokeWidth={4} strokeDasharray="10 8" strokeDashoffset={-now * 20} />
                <path d="M 664 420 L 680 410 L 680 430 Z" fill="#fff" />
                <path d="M 798 420 L 782 410 L 782 430 Z" fill="#fff" />
              </g>
              <g opacity={clamp(causeQ)}>
                <line x1={672} y1={366} x2={776} y2={366} stroke="#FFD23F" strokeWidth={7} />
                <path d="M 796 366 L 776 354 L 776 378 Z" fill="#FFD23F" />
                <QMark x={734} y={316} s={0.75 * clamp(causeQ)} c="#FFD23F" />
              </g>
            </g>
          )}

          {/* Beat 2 */}
          {b2 > 0.001 && (
            <g opacity={b2}>
              <g opacity={intro}>
                <Person x={470} y={660} s={0.9} body="#5B6CD8" face={1} expr="think" blink={blinkAt(now, 2)} />
                <Brain x={830} y={440} s={0.36} acts={[{ r: "motorHand", color: MOD.motor, a: motorOn * (0.65 + 0.3 * Math.sin(now * 3)) }]} />
              </g>
              {CARD_X.map((cx, i) => (
                <RoleCard key={i} x={cx} y={370} p={roles[i]} kind={i} on={roleOn[i]} />
              ))}
            </g>
          )}

          {/* Beat 3 */}
          {b3 > 0.001 && (
            <g opacity={b3}>
              <Brain
                x={BX}
                y={BY}
                s={BS}
                acts={[
                  {
                    r: "motorHand",
                    color: disrupt > 0.3 ? MOD.amodal : MOD.motor,
                    a: 0.9 - 0.55 * disrupt + (disrupt > 0.3 ? 0.15 * Math.sin(now * 18) : 0),
                    ring: disrupt > 0.3,
                  },
                ]}
              />
              <Pulses x={mp.x} y={mp.y - 20} now={now} t0={2028.8} t1={2035.4} />
              <g opacity={coilIn}>
                <Coil x={mp.x} y={lerp(mp.y - 300, mp.y - 76, coilIn)} s={0.9} />
              </g>
              {disrupt > 0.01 && (
                <g transform={`translate(${BX + 330} ${BY + 120})`} opacity={disrupt}>
                  <rect x={-90} y={-9} width={180} height={18} rx={9} fill={C.surface} />
                  <rect x={-90} y={-9} width={180 * tBar} height={18} rx={9} fill="#FFD23F" />
                </g>
              )}
            </g>
          )}

          {/* Beats 4–5 */}
          {b4 > 0.001 && (
            <g opacity={b4}>
              <Brain
                x={SX}
                y={SY}
                s={SS}
                acts={[{ r: "motorHand", color: exCoil > 0.5 ? MOD.amodal : MOD.motor, a: 0.85, ring: exCoil > 0.5 && now < 2081 }]}
              />
              <Pulses x={sp.x} y={sp.y - 12} now={now} t0={2043.4} t1={2048.2} s={0.6} />
              <g opacity={exCoil}>
                <Coil x={sp.x} y={sp.y - 48} s={0.55} />
              </g>
              <g opacity={bars}>
                <line x1={BAR_X - 220} y1={BAR_Y} x2={BAR_X + 220} y2={BAR_Y} stroke={C.muted} strokeWidth={2} />
                <line x1={BAR_X - 220} y1={BAR_Y} x2={BAR_X - 220} y2={BAR_Y - 226} stroke={C.muted} strokeWidth={2} />
                <path d={`M ${BAR_X - 228} ${BAR_Y - 220} L ${BAR_X - 220} ${BAR_Y - 236} L ${BAR_X - 212} ${BAR_Y - 220} Z`} fill={C.muted} />
                {barDefs.map((b, i) => {
                  const h = BAR_H * b.v * (b.tms ? 1 : bars);
                  if (h < 0.5) return null;
                  return (
                    <g key={i}>
                      <rect x={BAR_X + b.dx - 24} y={BAR_Y - h} width={48} height={h} rx={6} fill={b.col} opacity={b.tms ? 1 : 0.35} />
                      {b.tms && <rect x={BAR_X + b.dx - 24} y={BAR_Y - h} width={48} height={5} rx={2.5} fill="#FFD23F" />}
                    </g>
                  );
                })}
              </g>
            </g>
          )}

          {/* Beat 6 */}
          {b6 > 0.001 && (
            <g opacity={b6}>
              {[0, 1].map((i) => (
                <g key={i} transform={popT(910, 200 + i * 134, ev[i])} opacity={clamp(ev[i])}>
                  <rect x={-215} y={-58} width={430} height={116} rx={16} fill={C.bgLift} stroke="#9FE3B8" strokeWidth={2} />
                  <Check x={176} y={0} s={0.7} />
                </g>
              ))}
              {[0, 1, 2, 3, 4].map((i) =>
                [0, 1, 2, 3, 4].map((j) => {
                  const k = lit[`${i}-${j}`] ?? 0;
                  const gx = G.x + (2 - j) * G.dx;
                  const gy = G.y + (i - 2) * G.dy;
                  const cellA = Math.max(clamp(k), 0.35 + 0.65 * clamp(gap * 1.2 - (i + j) * 0.05));
                  return (
                    <g key={`${i}-${j}`}>
                      <rect x={gx - 30} y={gy - 26} width={60} height={52} rx={10} fill={k > 0.5 ? "#1E4A3A" : C.bgLift} stroke={C.line} strokeWidth={2} opacity={cellA} />
                      {k > 0.01 ? (
                        <Check x={gx} y={gy} s={0.62 * clamp(k)} />
                      ) : (
                        <QMark x={gx} y={gy} s={0.5} c={C.muted} c2={C.surface} o={clamp(gap * 1.4 - (i + j) * 0.06) * 0.8} />
                      )}
                    </g>
                  );
                }),
              )}
              <line x1={G.x - 175} y1={G.y - 190} x2={G.x + 175} y2={G.y - 190} stroke={C.muted} strokeWidth={2} opacity={0.6} />
              <line x1={G.x + 200} y1={G.y - 155} x2={G.x + 200} y2={G.y + 155} stroke={C.muted} strokeWidth={2} opacity={0.6} />
            </g>
          )}
        </>
      }
    >
      {/* Beat 1 */}
      <Pill x={640} y={lerp(330, 56, chUp)} text="האתגר המחקרי החשוב ביותר" color="#FFD23F" size={22} opacity={b1 * clamp(challenge)} scale={Math.max(0.001, challenge) * lerp(1.7, 1, chUp)} />
      <Term x={640} y={170} he="קשר אינו בהכרח סיבתיות" en="Correlation ≠ causation" size={42} opacity={b1 * clamp(notCause)} scale={Math.max(0.001, notCause)} />
      <T x={430} y={560} size={22} color={C.muted} opacity={b1 * link}>
        פעילות במערכות מוחיות
      </T>
      <T x={880} y={400} size={22} weight={700} color={C.ink} opacity={b1 * link}>
        עיבוד מושג
      </T>
      <T x={731} y={452} size={19} color={C.text} opacity={b1 * corr}>
        קשר
      </T>

      {/* Beat 2 */}
      <Pill x={470} y={400} text="מאבק" color={MOD.motor} size={28} opacity={b2 * intro} dot={false} />
      <T x={830} y={600} size={20} color={MOD.motor} opacity={b2 * intro * motorOn}>
        פעילות במערכת המוטורית
      </T>
      <T x={640} y={130} size={30} weight={700} opacity={b2 * ramp(now, 1997.2, 1998.0)}>
        כמה הסברים אפשריים
      </T>
      {CARD_X.map((cx, i) => {
        const p = clamp(roles[i]) * b2;
        const title = ["הכרחית להבנה", "תורמת ומשפרת", "תוצר לוואי"][i];
        const sub = ["בלעדיה אין הבנה", "אבל אפשר להבין גם בלעדיה", "ללא תרומה פונקציונלית ישירה"][i];
        return (
          <React.Fragment key={i}>
            <T x={cx} y={296} size={27} weight={700} opacity={p * (0.5 + 0.5 * roleOn[i])}>
              {title}
            </T>
            <T x={cx + 90} y={360} size={15} weight={700} color={C.ink} opacity={p}>
              מוטורי
            </T>
            <T x={cx - 90} y={360} size={15} weight={700} color={C.ink} opacity={p}>
              הבנה
            </T>
            <T x={cx} y={438} size={18} color={C.muted} opacity={p * (i === 1 ? sub1 : 1) * (0.6 + 0.4 * roleOn[i])}>
              {sub}
            </T>
          </React.Fragment>
        );
      })}

      {/* Beat 3 */}
      <Term x={640} y={78} he="גירוי מגנטי מוחי" en="Transcranial Magnetic Stimulation (TMS)" size={38} opacity={b3 * ramp(now, 2022.4, 2023.2)} />
      <T x={640} y={640} size={23} color={C.text} opacity={b3 * win(now, 2018.4, 2022.6, 0.5, 0.4)}>
        לשבש באופן מבוקר את הפעילות המוחית
      </T>
      <T x={640} y={640} size={23} color={C.text} opacity={b3 * ramp(now, 2029.0, 2029.8)}>
        סליל ← שדה מגנטי ← השפעה זמנית על אזור מוחי מסוים
      </T>
      <T x={BX + 330} y={BY + 86} size={19} color="#FFD23F" opacity={b3 * disrupt}>
        השפעה זמנית
      </T>

      {/* Beats 4–5 */}
      <Pill x={640} y={40} text="ניסוי היפותטי" color={C.muted} size={19} opacity={b4} dot={false} />
      <T x={820} y={180} size={25} weight={600} maxW={600} opacity={b4 * question}>
        האם המערכת המוטורית תורמת להבנת מושגים מופשטים בעלי תוכן מוטורי?
      </T>
      <T x={SX} y={480} size={20} maxW={360} opacity={b4 * exCoil}>
        שיבוש זמני של האזור המוטורי
      </T>
      <T x={SX} y={522} size={19} color={C.muted} maxW={360} opacity={b4 * bars}>
        ואז: זמני תגובה ודיוק
      </T>
      <T x={BAR_X + 120} y={572} size={20} weight={600} color={MOD.motor} opacity={b4 * bars}>
        מושגים מופשטים מוטוריים
      </T>
      <T x={BAR_X - 120} y={572} size={20} weight={600} color={MOD.amodal} opacity={b4 * bars}>
        מושגים מופשטים אחרים
      </T>
      <T x={BAR_X - 232} y={BAR_Y - 236} size={16} color={C.muted} anchor="right" opacity={b4 * bars}>
        זמן תגובה
      </T>
      <T x={BAR_X} y={616} size={16} color={C.muted} opacity={b4 * bars}>
        בהיר = ללא שיבוש · מלא = עם שיבוש
      </T>
      {[
        { t: "האטה או ירידה בדיוק – רק במושגים המוטוריים", s: "תמיכה בתרומה סיבתית של המערכת המוטורית", col: "#9FE3B8" },
        { t: "רק האטה קטנה", s: "אולי תורמת ליעילות העיבוד – אבל אינה הכרחית", col: "#FFD23F" },
        { t: "אין הבדל", s: "אולי אינה הכרחית – אבל צריך לשלול:", col: C.warn },
      ].map((o, i) => (
        <React.Fragment key={i}>
          <T x={BAR_X} y={150} size={25} weight={700} color={o.col} opacity={b4 * outP[i]}>
            {o.t}
          </T>
          <T x={BAR_X} y={194} size={20} opacity={b4 * outP[i] * outSub[i]}>
            {o.s}
          </T>
        </React.Fragment>
      ))}
      <Pill x={BAR_X + 110} y={248} text="שיבוש לא יעיל" color={C.warn} size={18} opacity={b4 * outP[2] * clamp(ruleOut[0])} scale={Math.max(0.001, ruleOut[0])} />
      <Pill x={BAR_X - 110} y={248} text="פיצוי ממערכות אחרות" color={C.warn} size={18} opacity={b4 * outP[2] * clamp(ruleOut[1])} scale={Math.max(0.001, ruleOut[1])} />
      <Note kind="illustration" text="ניסוי היפותטי – הערכים להמחשה בלבד" opacity={b4} />

      {/* Beat 6 */}
      <T x={640} y={66} size={28} weight={700} opacity={b6}>
        ראיות סיבתיות נקודתיות כבר קיימות
      </T>
      {[
        { tag: "TMS", body: "TMS על ה-ATL: תפקיד סיבתי בעיבוד מושגים חברתיים", cite: "Catricalà et al., 2020" },
        { tag: "פגיעה מוחית", body: "פגיעה בקליפה המוטורית: ליקוי ספציפי במושגי רגש", cite: "Dreyer et al., 2015" },
      ].map((c, i) => (
        <div
          key={i}
          dir="rtl"
          style={{
            position: "absolute",
            left: 715,
            top: 200 + i * 134 - 52,
            width: 340,
            height: 104,
            opacity: b6 * clamp(ev[i]),
            fontFamily: FONT,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 4,
          }}
        >
          <div style={{ fontSize: 15, color: "#9FE3B8", fontWeight: 600 }}>{c.tag}</div>
          <div style={{ fontSize: 19, color: C.text, fontWeight: 600, lineHeight: 1.2 }}>{c.body}</div>
          <div dir="ltr" style={{ fontSize: 14, color: C.muted, textAlign: "right" }}>
            {c.cite}
          </div>
        </div>
      ))}
      <T x={910} y={485} size={24} weight={700} color={C.warn} maxW={440} opacity={b6 * gapTxt}>
        עדיין חסרות ראיות סיבתיות שיטתיות
      </T>
      <T x={910} y={530} size={19} maxW={440} opacity={b6 * ramp(now, 2093.8, 2094.6)}>
        עבור חלק גדול מסוגי המושגים והמערכות המוחיות
      </T>
      <T x={G.x} y={G.y - 212} size={18} color={C.muted} opacity={b6 * gap}>
        סוגי מושגים
      </T>
      <T x={G.x + 216} y={G.y} size={18} color={C.muted} anchor="left" opacity={b6 * gap}>
        מערכות מוחיות
      </T>
      <Note kind="paper" text="מחקרים מתוך המאמר" x={1125} y={418} opacity={b6 * clamp(ev[1])} />
      <Note kind="schematic" text="סכמה להמחשה – לא מיפוי של המחקרים הקיימים" opacity={b6 * gap} />
    </Stage>
  );
};

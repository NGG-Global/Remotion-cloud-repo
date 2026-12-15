import React from "react";
import { Backdrop, popT } from "../art/Backdrop";
import { Brain } from "../art/Brain";
import { Apple, Book, Check, Doc, Ear, Eye, Hand, Monitor, Photo, Wave } from "../art/icons";
import { Person, blinkAt } from "../art/Person";
import { Stage, useClock } from "../engine/scene";
import { EASE, bob, clamp, hash, lerp, pop, ramp, win } from "../engine/time";
import { C, MOD } from "../theme";
import { Note, T, Term } from "../ui/Text";

/** 2:25–2:42. In what format is this knowledge coded? Four candidate answers. */
export const A04Format: React.FC = () => {
  const { now } = useClock();
  const q = pop(now, 145.8, 0.6);
  const opts = [
    { at: 153.2, he: "סמלים מופשטים", col: MOD.amodal, kind: 0 },
    { at: 154.3, he: "מילים", col: MOD.language, kind: 1 },
    { at: 156.5, he: "הפעלה מחודשת של חוויות", col: MOD.sensory, kind: 2 },
    { at: 159.8, he: "שילוב של כולם", col: "#FFFFFF", kind: 3 },
  ];
  const three = ramp(now, 162.6, 163.8);
  const ox = (i: number) => 1080 - i * 266;
  return (
    <Stage
      svg={
        <>
          <Backdrop now={now} />
          {opts.map((o, i) => {
            const k = pop(now, o.at, 0.55);
            if (k <= 0) return null;
            const x = ox(i);
            const y = 380 + bob(now, i, 4);
            return (
              <g key={i} transform={popT(x, y, k)} opacity={1 - three * 0.6}>
                <rect x={-115} y={-110} width={230} height={220} rx={26} fill={C.bgLift} stroke={o.col} strokeWidth={3} />
                {o.kind === 0 && (
                  <g fill={MOD.amodal}>
                    <rect x={-50} y={-60} width={36} height={36} rx={6} />
                    <circle cx={30} cy={-42} r={20} />
                    <polygon points="-40,40 -10,-10 20,40" />
                    <rect x={30} y={0} width={30} height={40} rx={15} />
                  </g>
                )}
                {o.kind === 1 && (
                  <text x={0} y={-6} textAnchor="middle" fontSize={56} fontWeight={700} fill={MOD.language} fontFamily="Rubik">
                    א ב ג
                  </text>
                )}
                {o.kind === 2 && (
                  <g>
                    <Eye c={MOD.sensory} s={0.5} x={-40} y={-40} />
                    <Ear c={MOD.sensory} s={0.5} x={40} y={-40} />
                    <Hand c={MOD.motor} s={0.5} x={0} y={30} />
                  </g>
                )}
                {o.kind === 3 && (
                  <g>
                    {[MOD.amodal, MOD.language, MOD.sensory, MOD.motor, MOD.emotion, MOD.social].map((c, j) => (
                      <circle key={j} cx={Math.cos(j * 1.047 + now) * 48} cy={-10 + Math.sin(j * 1.047 + now) * 48} r={16} fill={c} />
                    ))}
                  </g>
                )}
              </g>
            );
          })}
        </>
      }
    >
      <T x={640} y={130} size={40} weight={700} scale={Math.max(0.001, q)} opacity={clamp(q) * (1 - three)}>
        באיזה פורמט הידע הזה מקודד במוח?
      </T>
      {opts.map((o, i) => (
        <T key={i} x={ox(i)} y={530} size={22} weight={600} color={o.col} opacity={clamp(pop(now, o.at + 0.1, 0.5)) * (1 - three * 0.6)}>
          {o.he}
        </T>
      ))}
      <T x={640} y={130} size={44} weight={700} opacity={three}>
        שלוש גישות מרכזיות
      </T>
    </Stage>
  );
};

/** 2:42–4:34. The amodal view, distributional semantics, amodal ≠ linguistic. */
export const A05Amodal: React.FC = () => {
  const { now } = useClock();

  const title = pop(now, 166.6, 0.6);
  const titleUp = ramp(now, 172.6, 173.6);

  // Computer analogy.
  const pc = ramp(now, 173.4, 174.4, EASE.out);
  const ins = [
    { at: 176.2, el: <Photo s={0.9} />, y: 230 },
    { at: 176.8, el: <Wave s={0.9} t={now} />, y: 360 },
    { at: 177.8, el: <Doc s={0.9} />, y: 490 },
  ];
  const into = ramp(now, 181.2, 183.6);
  const bits = ramp(now, 182.6, 184.4);
  const pcOut = ramp(now, 184.8, 185.8);

  // Brain analogue.
  const br = ramp(now, 185.4, 186.6, EASE.out);
  const senses = [
    { el: <Eye c={MOD.sensory} s={0.55} />, col: MOD.sensory, y: 230 },
    { el: <Ear c={MOD.sensory} s={0.55} />, col: MOD.sensory, y: 360 },
    { el: <Hand c={MOD.motor} s={0.55} />, col: MOD.motor, y: 490 },
  ];
  const convert = ramp(now, 188.4, 192.0);
  const brOut = ramp(now, 195.6, 196.6);

  // Apple.
  const ap = ramp(now, 196.2, 197.4, EASE.out);
  const notNeeded = ramp(now, 199.6, 201.0);
  const token = pop(now, 206.1, 0.6);
  const apOut = ramp(now, 210.8, 211.8);

  // Convenient for abstract words.
  const conv = ramp(now, 211.4, 212.4);
  const abs = [
    { at: 223.5, he: "צדק" },
    { at: 224.3, he: "חופש" },
    { at: 225.4, he: "אמונה" },
  ];
  const convOut = ramp(now, 226.0, 227.0);

  // Distributional semantics.
  const ds = ramp(now, 226.6, 227.6);
  const dsWords = [
    { at: 242.5, he: "חברות", x: 640, y: 330 },
    { at: 243.3, he: "אמון", x: 470, y: 240 },
    { at: 244.4, he: "תמיכה", x: 820, y: 230 },
    { at: 245.3, he: "נאמנות", x: 460, y: 440 },
    { at: 246.2, he: "קרבה", x: 830, y: 440 },
  ];
  const lang = win(now, 226.8, 234.8, 0.6, 0.6);
  const sentences = [
    { at: 235.2, y: 250 },
    { at: 236.5, y: 330 },
    { at: 237.8, y: 410 },
  ];
  const sentOut = ramp(now, 241.0, 241.9);
  const links = ramp(now, 247.9, 250.0);
  const model = ramp(now, 255.8, 257.2);
  const dsOut = ramp(now, 259.2, 260.2);

  // Amodal is not the same as linguistic.
  const cmp = ramp(now, 259.8, 261.0, EASE.out);
  const cmpA = ramp(now, 264.8, 266.0);
  const cmpL = ramp(now, 269.0, 270.2);

  const hub = { x: 790, y: 360 };

  return (
    <Stage
      svg={
        <>
          <Backdrop now={now} tint="#3A3F5E" />
          {/* computer */}
          {pc > 0 && pcOut < 1 && (
            <g opacity={pc * (1 - pcOut)}>
              <Monitor x={720} y={340} w={300} h={190} />
              {ins.map((it, i) => {
                const k = pop(now, it.at, 0.5);
                if (k <= 0) return null;
                const x = lerp(260, 700, into);
                const y = lerp(it.y, 340, into);
                return (
                  <g key={i} transform={popT(x, y, k * (1 - into * 0.9))} opacity={1 - into * 0.8}>
                    {it.el}
                  </g>
                );
              })}
              {bits > 0 && (
                <g opacity={bits}>
                  {Array.from({ length: 5 }).map((_, r) => (
                    <text key={r} x={720} y={284 + r * 30} textAnchor="middle" fontFamily="monospace" fontSize={24} fill={MOD.amodal}>
                      {Array.from({ length: 12 })
                        .map((__, c) => (hash(r * 13 + c + Math.floor(now * 6)) > 0.5 ? "1" : "0"))
                        .join(" ")}
                    </text>
                  ))}
                </g>
              )}
            </g>
          )}
          {/* brain converts experience into a common code */}
          {br > 0 && brOut < 1 && (
            <g opacity={br * (1 - brOut)}>
              <Brain x={hub.x} y={hub.y} s={0.5} dim={0.35} />
              {senses.map((s, i) => {
                const k = pop(now, 186.4 + i * 0.4, 0.5);
                const px = lerp(260, hub.x - 30, convert);
                const py = lerp(s.y, hub.y, convert);
                return (
                  <g key={i}>
                    <line x1={300} y1={s.y} x2={lerp(300, hub.x - 60, convert)} y2={lerp(s.y, hub.y, convert)} stroke={s.col} strokeWidth={4} strokeDasharray="10 10" strokeDashoffset={-now * 40} opacity={0.6} />
                    <g transform={popT(260, s.y, k)}>
                      <circle r={48} fill={C.bgLift} stroke={s.col} strokeWidth={3} />
                      {s.el}
                    </g>
                    {convert > 0.05 && <circle cx={px} cy={py} r={10} fill={convert > 0.9 ? MOD.amodal : s.col} />}
                  </g>
                );
              })}
              {convert > 0.85 && (
                <g transform={popT(hub.x, hub.y, pop(now, 191.6, 0.6))}>
                  <rect x={-80} y={-55} width={160} height={110} rx={20} fill={C.bgLift} stroke={MOD.amodal} strokeWidth={4} />
                  {[[-34, -18], [0, -26], [34, -14], [-20, 20], [22, 22]].map(([x, y], i) => (
                    <circle key={i} cx={x} cy={y} r={13} fill={MOD.amodal} />
                  ))}
                </g>
              )}
            </g>
          )}
          {/* thinking about an apple */}
          {ap > 0 && apOut < 1 && (
            <g opacity={ap * (1 - apOut)}>
              <Person x={250} y={640} s={1.2} body="#5B6CD8" face={1} expr="think" blink={blinkAt(now, 2)} />
              <g transform={`translate(330 210)`}>
                <circle r={60} fill="#F6F2EA" opacity={0.95} />
                <circle cx={-60} cy={70} r={12} fill="#F6F2EA" />
                <circle cx={-78} cy={100} r={7} fill="#F6F2EA" />
                <Apple s={0.7} />
              </g>
              <Brain
                x={800}
                y={330}
                s={0.55}
                acts={[
                  { r: "visual", color: MOD.sensory, a: 1 - notNeeded * 0.75, ring: notNeeded > 0.5 },
                  { r: "insula", color: MOD.sensory, a: 1 - notNeeded * 0.75, ring: notNeeded > 0.5 },
                  { r: "motorHand", color: MOD.motor, a: 1 - notNeeded * 0.75, ring: notNeeded > 0.5 },
                ]}
              />
              {token > 0 && (
                <g transform={popT(800, 330, token)}>
                  <rect x={-70} y={-44} width={140} height={88} rx={18} fill={C.bgLift} stroke={MOD.amodal} strokeWidth={4} />
                  <text x={0} y={14} textAnchor="middle" fontSize={40} fontWeight={700} fill={MOD.amodal} fontFamily="monospace">
                    #A17
                  </text>
                </g>
              )}
            </g>
          )}
          {/* abstract words slot into the code easily */}
          {conv > 0 && convOut < 1 && (
            <g opacity={conv * (1 - convOut)}>
              <rect x={460} y={250} width={360} height={220} rx={30} fill={C.bgLift} stroke={MOD.amodal} strokeWidth={4} />
              {abs.map((a, i) => {
                const k = pop(now, a.at, 0.5);
                return k > 0 ? <Check key={i} x={500 + i * 140} y={500} s={0.7} o={clamp(k)} /> : null;
              })}
            </g>
          )}
          {/* distributional semantics: words that keep the same company */}
          {lang > 0 && (
            <g opacity={lang} transform={`translate(640 330) scale(${1.3 + 0.05 * clamp(pop(now, 227.2, 0.6))})`}>
              <Book c={MOD.language} c2="#E0B52E" />
            </g>
          )}
          {sentOut < 1 &&
            sentences.map((t, i) => {
              const k = ramp(now, t.at, t.at + 0.5, EASE.out);
              if (k <= 0) return null;
              return (
                <rect key={i} x={330 + (1 - k) * 40} y={t.y - 30} width={620} height={60} rx={14} fill={C.bgLift} stroke={C.line} strokeWidth={2} opacity={k * (1 - sentOut)} />
              );
            })}
          {ds > 0 && dsOut < 1 && (
            <g opacity={ds * (1 - dsOut)}>
              {dsWords.map((w, i) =>
                dsWords.slice(i + 1).map((v, j) => {
                  const l = clamp(links * 1.4 - (i + j) * 0.08);
                  if (l <= 0) return null;
                  return <line key={`${i}-${j}`} x1={w.x} y1={w.y} x2={lerp(w.x, v.x, l)} y2={lerp(w.y, v.y, l)} stroke={MOD.language} strokeWidth={3} opacity={0.55} />;
                }),
              )}
              {dsWords.map((w, i) => {
                const k = pop(now, w.at, 0.5);
                return k > 0 ? <rect key={i} x={w.x - 70} y={w.y - 28} width={140} height={56} rx={28} fill={C.bgLift} stroke={MOD.language} strokeWidth={3} transform={`translate(${w.x} ${w.y}) scale(${k}) translate(${-w.x} ${-w.y})`} /> : null;
              })}
              {model > 0 && (
                <g opacity={model} transform="translate(1100 560)">
                  <rect x={-80} y={-60} width={160} height={120} rx={18} fill={C.bgLift} stroke={MOD.language} strokeWidth={3} />
                  {[-40, 0, 40].map((x, i) =>
                    [-30, 0, 30].map((y, j) => <circle key={`${i}${j}`} cx={x} cy={y} r={7} fill={MOD.language} opacity={0.5 + 0.5 * Math.sin(now * 4 + i + j)} />),
                  )}
                </g>
              )}
            </g>
          )}
          {/* amodal vs linguistic */}
          {cmp > 0 && (
            <g opacity={cmp}>
              <g transform={`translate(880 380)`} opacity={0.35 + 0.65 * cmpA}>
                <rect x={-200} y={-150} width={400} height={300} rx={30} fill={C.bgLift} stroke={MOD.amodal} strokeWidth={4} />
                {[[-40, -20], [0, -40], [40, -16], [-24, 24], [26, 28]].map(([x, y], i) => (
                  <circle key={i} cx={x} cy={y - 20} r={18} fill={MOD.amodal} />
                ))}
              </g>
              <g transform={`translate(400 380)`} opacity={0.35 + 0.65 * cmpL}>
                <rect x={-200} y={-150} width={400} height={300} rx={30} fill={C.bgLift} stroke={MOD.language} strokeWidth={4} />
                <text x={0} y={-10} textAnchor="middle" fontSize={64} fontWeight={700} fill={MOD.language} fontFamily="Rubik">
                  א ב ג
                </text>
              </g>
              <text x={640} y={396} textAnchor="middle" fontSize={56} fontWeight={700} fill={C.text} fontFamily="Rubik">
                ≠
              </text>
            </g>
          )}
        </>
      }
    >
      <Term
        x={640}
        y={lerp(330, 70, titleUp)}
        he="הגישה האמודלית"
        en="Amodal approach"
        size={lerp(60, 40, titleUp)}
        color={MOD.amodal}
        scale={Math.max(0.001, title)}
        opacity={clamp(title) * (1 - ramp(now, 226.0, 227.0))}
      />
      <T x={260} y={600} size={22} color={C.muted} opacity={win(now, 176.0, 184.8, 0.4, 0.5) * (1 - into)}>
        תמונה · קול · טקסט
      </T>
      <T x={720} y={560} size={24} color={MOD.amodal} opacity={win(now, 182.6, 185.4, 0.4, 0.4)}>
        פורמט משותף אחד
      </T>
      <T x={790} y={580} size={24} maxW={620} opacity={win(now, 189.6, 196.0, 0.5, 0.4)}>
        ייצוג שאינו תלוי באופן שבו המידע נרכש
      </T>
      <T x={800} y={560} size={24} color={C.muted} opacity={win(now, 199.8, 206.0, 0.4, 0.4) * ap}>
        ראייה, טעם, אחיזה – לא בהכרח מופעלות מחדש
      </T>
      <T x={800} y={560} size={24} color={MOD.amodal} opacity={win(now, 206.2, 211.4, 0.4, 0.4)}>
        המשמעות כקוד מופשט ועצמאי
      </T>
      <T x={640} y={200} size={28} opacity={win(now, 211.6, 226.0, 0.4, 0.5)}>
        פתרון נוח לכאורה לבעיית המושגים המופשטים
      </T>
      {abs.map((a, i) => (
        <T key={i} x={540 + i * 100} y={330 + (i % 2) * 70} size={36} weight={700} color={C.text} opacity={clamp(pop(now, a.at, 0.5)) * (1 - convOut)}>
          {a.he}
        </T>
      ))}
      <Term x={640} y={80} he="סמנטיקה התפלגותית" en="Distributional semantics" size={40} color={MOD.language} opacity={ramp(now, 230.6, 231.4) * (1 - dsOut)} />
      <T x={640} y={450} size={26} color={MOD.language} opacity={lang}>
        תפקידה של השפה
      </T>
      {sentences.map((t, i) => {
        const k = ramp(now, t.at, t.at + 0.5, EASE.out);
        const hi = { color: MOD.language, fontWeight: 600 } as const;
        const key = { color: C.text, fontWeight: 700 } as const;
        const lines = [
          <><span style={key}>חברות</span> אמיתית נבנית על <span style={hi}>אמון</span></>,
          <>בזמן משבר, <span style={key}>חברות</span> היא מקור ל<span style={hi}>תמיכה</span></>,
          <><span style={key}>חברות</span> נמדדת ב<span style={hi}>נאמנות</span> וב<span style={hi}>קרבה</span></>,
        ];
        return (
          <T key={i} x={640 + (1 - k) * 40} y={t.y} size={25} color={C.muted} opacity={k * (1 - sentOut)}>
            {lines[i]}
          </T>
        );
      })}
      <T x={640} y={590} size={24} maxW={760} color={C.muted} opacity={win(now, 234.8, 242.0, 0.5, 0.5)}>
        משמעות של מילה נלמדת מהמילים שמופיעות לצידה
      </T>
      {dsWords.map((w, i) => (
        <T key={i} x={w.x} y={w.y} size={26} weight={600} opacity={clamp(pop(now, w.at, 0.5)) * (1 - dsOut)}>
          {w.he}
        </T>
      ))}
      <T x={640} y={590} size={24} color={MOD.language} opacity={win(now, 248.0, 255.6, 0.4, 0.4)}>
        הקשרים דומים ← משמעות קרובה
      </T>
      <T x={1100} y={650} size={20} color={C.muted} opacity={model * (1 - dsOut)}>
        מודלים חישוביים של שפה
      </T>
      <Term x={880} y={590} he="ייצוג אמודלי" en="Amodal" size={30} color={MOD.amodal} opacity={cmp} />
      <Term x={400} y={590} he="ייצוג לשוני" en="Linguistic" size={30} color={MOD.language} opacity={cmp} />
      <T x={880} y={650} size={19} color={C.muted} maxW={380} opacity={cmpA}>
        אינו תלוי במודליות מסוימת
      </T>
      <T x={400} y={650} size={19} color={C.muted} maxW={380} opacity={cmpL}>
        מבוסס על מידע שמקורו בשפה
      </T>
      <Note kind="illustration" opacity={Math.max(pc * (1 - pcOut), br * (1 - brOut)) * (1 - ap)} />
      <Note kind="example" opacity={Math.max(ap * (1 - apOut), ramp(now, 235.0, 235.6) * (1 - dsOut))} />
    </Stage>
  );
};

import React from "react";
import { MONO } from "../fonts";
import { C } from "../kit/Code";
import { Icon } from "../kit/Icon";
import { Notebook } from "../kit/Notebook";
import {
  Arrow,
  At,
  Badge,
  Chip,
  FileCard,
  Heading,
  Note,
  Panel,
  Term,
  Travel,
  VarBox,
} from "../kit/Parts";
import { W2 } from "../theme";
import { Appear, Beat, fade, pulse, useT } from "../time";

/** 1. Google Colab: where does the code run? (0:00 - 2:01) */
export const Ch01: React.FC = () => (
  <>
    <LastWeekThisWeek />
    <NotebookAnatomy />
    <Kitchen />
    <Runtime />
    <ThreePlaces />
    <Demo />
  </>
);

const LastWeekThisWeek: React.FC = () => (
  <Beat from={4.3} to={21.3}>
    <Heading at={4.5}>דרך נוספת לעבוד עם קוד</Heading>

    <At x={1030} y={270} w={810} h={400}>
      <Panel at={4.6} title="שבוע 1 · על המחשב שלנו" color={W2.muted} icon="laptop" height="100%">
        <div style={{ display: "flex", gap: 18, marginTop: 14, alignItems: "center" }}>
          <Appear at={5.6} scale>
            <Chip color={W2.py} mono size={34}>Python</Chip>
          </Appear>
          <Appear at={6.2} scale>
            <Chip color={W2.r} mono size={34}>R</Chip>
          </Appear>
          <Appear at={6.6}>
            <span style={{ fontSize: 32, color: W2.muted }}>התקנה</span>
          </Appear>
        </div>
        <Appear at={7.4} style={{ marginTop: 34 }}>
          <div
            dir="ltr"
            style={{
              fontFamily: MONO,
              fontSize: 32,
              background: "#05070d",
              borderRadius: 16,
              padding: "20px 26px",
              border: `1.5px solid ${W2.line}`,
              textAlign: "left",
            }}
          >
            <span style={{ color: W2.good }}>$</span> python hello.py
            <div style={{ color: W2.muted, fontSize: 24, marginTop: 6 }}>
              הרצה דרך הטרמינל
            </div>
          </div>
        </Appear>
      </Panel>
    </At>

    <Arrow from={[1010, 470]} to={[930, 470]} at={9.7} color={W2.accent} width={7} />

    <At x={80} y={270} w={830} h={400}>
      <Panel at={9.9} title="שבוע 2 · בדפדפן" color={W2.accent} icon="browser" height="100%">
        <Appear at={13.8} scale style={{ marginTop: 20 }}>
          <div dir="ltr" style={{ fontSize: 84, fontWeight: 800, textAlign: "center" }}>
            Google <span style={{ color: W2.accent }}>Colab</span>
          </div>
        </Appear>
        <div style={{ display: "flex", justifyContent: "center", gap: 20, marginTop: 30 }}>
          <Appear at={12.5} scale>
            <Chip color={W2.good} size={32}>בלי להתקין תוכנות</Chip>
          </Appear>
          <Appear at={15.6} scale>
            <Chip color={W2.accent} size={32}>יש גרסה חינמית</Chip>
          </Appear>
        </div>
      </Panel>
    </At>

    <At x={0} w={1920} y={730} style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 46, direction: "rtl" }}>
      <Appear at={17.6}>
        <span style={{ fontSize: 40, color: W2.muted }}>כל מה שצריך:</span>
      </Appear>
      <Badge icon="browser" label="דפדפן" at={18.6} size={130} />
      <Appear at={19.3}>
        <span style={{ fontSize: 80, fontWeight: 300, color: W2.muted }}>+</span>
      </Appear>
      <Badge icon="user" label="חשבון Google" at={19.6} size={130} />
    </At>
  </Beat>
);

const NotebookAnatomy: React.FC = () => (
  <Beat from={21.3} to={34.1}>
    <At x={70} y={190}>
      <Notebook
        lang="py"
        name="my_notebook.ipynb"
        width={1130}
        size={36}
        cells={[
          { kind: "text", md: "# Experiment notes", focus: [[28.9, 30.1]] },
          { kind: "text", md: "Text cells hold headings and explanations.", focus: [[28.9, 30.1]] },
          {
            lines: [{ code: 'print("hello")' }],
            focus: [[27.9, 28.9], [30.3, 33.9]],
            run: 31.1,
            count: 1,
            out: [{ at: 32.2, text: "hello" }],
          },
          { lines: [{ code: "2 + 2" }], focus: [[24.6, 27.8]] },
        ]}
      />
    </At>
    <At x={1250} y={220} w={600} style={{ display: "flex", flexDirection: "column", gap: 34, alignItems: "flex-start" }}>
      <Term he="מחברת" en="Notebook" at={21.9} size={42} />
      <Term he="תאים" en="Cells" at={25.0} size={42} color={W2.r} />
      <div style={{ display: "flex", flexDirection: "column", gap: 20, marginRight: 30 }}>
        <Term he="תא קוד" en="Code" at={27.9} size={34} color={W2.teal} />
        <Term he="תא טקסט" en="Text" at={28.9} size={34} color={W2.violet} />
      </div>
      <Note at={30.4} tone="good" icon="play" size={32} width={580}>
        מריצים תא קוד ← <b>הפלט מופיע מתחתיו</b>
      </Note>
    </At>
  </Beat>
);

const Kitchen: React.FC = () => {
  const t = useT();
  return (
    <Beat from={34.1} to={45.0}>
      <Heading at={34.2}>אבל איפה הקוד באמת רץ?</Heading>
      <At x={1150} y={300} w={650}>
        <Panel at={38.8} title="המטבח הביתי" color={W2.muted} icon="home" height={420}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, marginTop: 20 }}>
            <Icon name="pot" size={170} color={W2.muted} />
            <span style={{ fontSize: 34, color: W2.muted }}>לבשל לבד, אצלכם</span>
          </div>
        </Panel>
      </At>
      <At x={120} y={300} w={650}>
        <Panel at={41.2} title="מטבח במסעדה אחרת" color={W2.accent} icon="dish" height={420}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, marginTop: 20 }}>
            <Icon
              name="pot"
              size={170}
              color={W2.accent}
              style={{ transform: `rotate(${Math.sin(t * 9) * 3 * pulse(t, 42.6, 1.2)}deg)` }}
            />
            <span style={{ fontSize: 34 }}>מבשלים בשבילכם</span>
          </div>
        </Panel>
      </At>
      <Arrow from={[1130, 450]} to={[790, 450]} at={41.3} out={44.9} color={W2.accentSoft} dashed />
      <Arrow from={[790, 590]} to={[1130, 590]} at={43.0} out={44.9} color={W2.good} dashed />
      <Travel from={[1100, 450]} to={[820, 450]} start={41.4} end={42.7} hold={42.9}>
        <Chip color={W2.accentSoft} solid size={32}>
          <Icon name="note" size={36} color={W2.ink} /> הוראות
        </Chip>
      </Travel>
      <Travel from={[820, 590]} to={[1100, 590]} start={43.1} end={44.4} hold={45}>
        <Chip color={W2.good} solid size={32}>
          <Icon name="dish" size={36} color={W2.ink} /> התוצאה
        </Chip>
      </Travel>
      <At x={0} w={1920} y={800} center>
        <Note at={41.6} size={34}>
          שולחים <b>הוראות</b> למטבח אחר, ומקבלים בחזרה את <b>התוצאה</b>
        </Note>
      </At>
    </Beat>
  );
};

const Runtime: React.FC = () => {
  const t = useT();
  const work = pulse(t, 59.7, 2.4);
  return (
    <Beat from={45.0} to={64.4}>
      <Heading at={45.1}>הקוד רץ על מחשב מרוחק</Heading>

      {/* Your side */}
      <At x={1380} y={330} w={440}>
        <Panel at={45.2} title="המחשב שלכם" color={W2.muted} icon="laptop" height={380}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, marginTop: 10 }}>
            <Icon name="browser" size={150} color={W2.text} />
            <span style={{ fontSize: 34 }}>הדפדפן</span>
            <span style={{ fontSize: 26, color: W2.muted }}>רק מציג ושולח</span>
          </div>
        </Panel>
      </At>

      {/* Internet */}
      <At x={1010} y={400} w={300} center style={{ flexDirection: "column", gap: 8 }}>
        <Appear at={57.2} scale>
          <Icon name="globe" size={120} color={W2.r} />
        </Appear>
        <Appear at={57.4}>
          <span style={{ fontSize: 30, color: W2.r, fontWeight: 600 }}>אינטרנט</span>
        </Appear>
      </At>

      {/* Google's side */}
      <At x={100} y={250} w={850}>
        <Panel
          at={46.8}
          title={
            <span>
              מחשב וירטואלי של Google
            </span>
          }
          color={W2.accent}
          icon="server"
          height={560}
          style={{ boxShadow: `0 0 ${work * 60}px ${W2.accent}88, 0 18px 50px rgba(0,0,0,0.32)` }}
        >
          <div style={{ marginTop: 4, marginBottom: 26 }}>
            <Term he="סביבת ההרצה" en="Runtime" at={48.7} size={38} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-around", direction: "rtl" }}>
            <Badge icon="cpu" label="מעבד" at={51.2} size={118} color={W2.teal} />
            <Badge icon="ram" label="זיכרון עבודה" at={52.8} size={118} color={W2.violet} />
            <Badge icon="disk" label="אחסון" at={53.6} size={118} color={W2.pink} />
            <Badge icon="linux" label="Linux" sub="מערכת ההפעלה" at={55.4} size={118} color={W2.accent} />
          </div>
          <Appear at={59.7} style={{ marginTop: 20, display: "flex", justifyContent: "center" }}>
            <Chip color={W2.good} size={30}>
              <Icon name="bolt" size={32} color={W2.good} /> המפרש מבצע את הקוד
            </Chip>
          </Appear>
        </Panel>
      </At>

      <Arrow from={[1370, 440]} to={[970, 440]} at={57.2} color={W2.accentSoft} dashed />
      <Arrow from={[970, 600]} to={[1370, 600]} at={62.2} color={W2.good} dashed />
      <Travel from={[1340, 440]} to={[1000, 440]} start={57.4} end={59.4} hold={59.7}>
        <Chip color={W2.accentSoft} solid mono size={30}>print(2 + 2)</Chip>
      </Travel>
      <Travel from={[1000, 600]} to={[1340, 600]} start={62.3} end={63.6} hold={64.4}>
        <Chip color={W2.good} solid mono size={34}>4</Chip>
      </Travel>
      <At x={1010} y={350} w={300} center>
        <Appear at={57.4} out={59.8}>
          <span style={{ fontSize: 26, color: W2.accentSoft }}>הקוד נשלח</span>
        </Appear>
      </At>
      <At x={1010} y={630} w={300} center>
        <Appear at={62.3}>
          <span style={{ fontSize: 26, color: W2.good }}>התוצאה חוזרת</span>
        </Appear>
      </At>
    </Beat>
  );
};

const ThreePlaces: React.FC = () => {
  const t = useT();
  const wiped = fade(t, 87.0, 0.6);
  return (
    <Beat from={64.4} to={90.5}>
      <Heading at={64.5}>מה נשמר, ואיפה?</Heading>

      {/* Drive: the notebook itself */}
      <At x={1300} y={270} w={540}>
        <Panel at={64.6} title="Google Drive" color={W2.good} icon="drive" height={520}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
            <Appear at={68.7}>
              <Chip color={W2.good} mono size={26}>
                <Icon name="folder" size={30} color={W2.good} /> Colab Notebooks
              </Chip>
            </Appear>
            <FileCard name="week2.ipynb" at={65.9} color={W2.good} size={150} />
            <Appear at={70.6} scale>
              <Chip color={W2.good} solid size={30}>המחברת נשמרת</Chip>
            </Appear>
          </div>
        </Panel>
      </At>

      {/* Remote disk: files the code creates */}
      <At x={690} y={270} w={540}>
        <Panel at={73.0} title="האחסון המרוחק" color={W2.pink} icon="disk" height={520}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
            <Appear at={75.9}>
              <Chip color={W2.pink} mono size={26}>
                <Icon name="folder" size={30} color={W2.pink} /> /content
              </Chip>
            </Appear>
            <FileCard name="results.csv" at={73.9} color={W2.pink} size={150} ghostAt={80.2} />
            <Appear at={81.1} scale>
              <Chip color={W2.bad} solid size={30}>זמני: עלול להיעלם</Chip>
            </Appear>
          </div>
        </Panel>
      </At>

      {/* Remote memory: variables */}
      <At x={80} y={270} w={540}>
        <Panel at={82.7} title="זיכרון העבודה המרוחק" color={W2.violet} icon="ram" height={520}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 44,
              marginTop: 40,
              opacity: 1 - wiped * 0.85,
            }}
          >
            <VarBox name="age" values={[{ v: "24", at: 83.6 }]} at={83.4} color={W2.violet} size={50} />
            <div style={{ height: 0 }} />
          </div>
          <div style={{ display: "flex", justifyContent: "center", marginTop: 50 }}>
            <Appear at={86.6} scale>
              <Chip color={W2.bad} solid size={30}>
                <Icon name="refresh" size={32} color={W2.ink} /> Restart ← נמחק
              </Chip>
            </Appear>
          </div>
        </Panel>
      </At>

      <At x={80} w={1150} y={810} center>
        <Appear at={73.4}>
          <div
            style={{
              width: 1150,
              borderTop: `3px dashed ${W2.accent}`,
              paddingTop: 10,
              textAlign: "center",
              fontSize: 30,
              color: W2.accent,
              fontWeight: 600,
            }}
          >
            במחשב המרוחק (Runtime)
          </div>
        </Appear>
      </At>
      <At x={0} w={1920} y={900} center>
        <Note at={88.0} tone="violet" icon="repeat" size={32}>
          אחרי <C>Restart</C> מריצים שוב את הקוד שיוצר את המשתנים
        </Note>
      </At>
    </Beat>
  );
};

const Demo: React.FC = () => (
  <Beat from={90.5} to={121.5}>
    <At x={70} y={190}>
      <Notebook
        lang="py"
        name="week2_python.ipynb"
        width={1130}
        size={40}
        cells={[
          {
            lines: [{ code: "!pwd", at: 94.6, dur: 1.4, hl: [[117.2, 119.3]] }],
            run: 99.6,
            count: 1,
            out: [{ at: 100.9, text: "/content" }],
            focus: [[94.4, 103.6]],
          },
          {
            at: 103.9,
            lines: [{ code: "!ls", at: 105.4, dur: 1.0, hl: [[119.3, 121.2]] }],
            run: 107.2,
            count: 2,
            out: [{ at: 108.4, text: "sample_data" }],
            focus: [[103.9, 115.0]],
          },
        ]}
      />
    </At>
    <At x={1250} y={210} w={610} style={{ display: "flex", flexDirection: "column", gap: 30 }}>
      <Heading at={90.7} y={0} size={44}>בואו נראה זאת בפועל</Heading>
      <div style={{ height: 80 }} />
      <Note at={97.5} size={32} icon="terminal">
        <C>!</C> בתחילת שורה = <b>פקודת טרמינל</b>
      </Note>
      <Note at={100.9} tone="info" size={32} icon="folder">
        תיקיית העבודה: <C>/content</C>
      </Note>
      <Note at={109.6} tone="info" size={32} icon="list">
        <C>!ls</C> מציג את הקבצים שם, למשל <C>sample_data</C>
      </Note>
      <Note at={112.5} tone="warn" size={32} icon="warning">
        אלה קבצים <b>במחשב המרוחק</b>, לא במחשב האישי שלנו
      </Note>
    </At>
  </Beat>
);

import { W2 } from "./theme";

/**
 * The lesson's chapters. Every time is a second of the narration track
 * (public/audio/week2-narration.mp3), measured from the audio: chapter starts
 * sit in the pause before the narrator reads the chapter number, and
 * `content` is where the first sentence after the title begins.
 */
export type Part = "A" | "B" | "C" | "S";

export const PARTS: Record<Part, { label: string; color: string }> = {
  A: { label: "חלק א׳ · Colab ויסודות", color: W2.accent },
  B: { label: "חלק ב׳ · R", color: W2.r },
  C: { label: "חלק ג׳ · Python", color: W2.py },
  S: { label: "סיכום", color: W2.teal },
};

export type Chapter = {
  n: number;
  title: string;
  /** Second the chapter's sequence starts. */
  start: number;
  /** Second the title card starts. Later than `start` only after a part card. */
  card: number;
  /** Second the title card gives way to the chapter's content. */
  content: number;
  part: Part;
};

export const CHAPTERS: Chapter[] = [
  { n: 1, title: "Google Colab: איפה הקוד רץ?", start: 0, card: 0, content: 4.3, part: "A" },
  { n: 2, title: "פתיחת מחברות Python ו-R", start: 121.5, card: 121.5, content: 125.5, part: "A" },
  { n: 3, title: "הערות, כותרות וקוד קריא", start: 254.6, card: 254.6, content: 258.9, part: "A" },
  { n: 4, title: "משתנים: שם, ערך וסוג", start: 380.3, card: 380.3, content: 385.3, part: "A" },
  { n: 5, title: "היסטוריה וחבילות", start: 491.1, card: 494.5, content: 498.2, part: "B" },
  { n: 6, title: "הערות וסוגי אובייקטים ב-R", start: 550.4, card: 550.4, content: 555.0, part: "B" },
  { n: 7, title: "פעולות חשבון ב-R", start: 605.5, card: 605.5, content: 608.8, part: "B" },
  { n: 8, title: "מחרוזות ב-R", start: 650.8, card: 650.8, content: 653.6, part: "B" },
  { n: 9, title: "וקטורים ב-R", start: 681.4, card: 681.4, content: 684.4, part: "B" },
  { n: 10, title: "יצירת טבלת נתונים ב-R", start: 753.7, card: 753.7, content: 757.5, part: "B" },
  { n: 11, title: "שמירת טבלת נתונים ב-R", start: 821.1, card: 821.1, content: 824.8, part: "B" },
  { n: 12, title: "היסטוריה ופקודת print", start: 908.3, card: 912.0, content: 916.0, part: "C" },
  { n: 13, title: "חלוקה לתאים והערות", start: 960.6, card: 960.6, content: 964.1, part: "C" },
  { n: 14, title: "סוגי אובייקטים ופעולות חשבון", start: 1026.0, card: 1026.0, content: 1030.5, part: "C" },
  { n: 15, title: "רשימות ומתודות", start: 1093.3, card: 1093.3, content: 1097.2, part: "C" },
  { n: 16, title: "אינדקסים וחיתוך רשימות", start: 1173.2, card: 1173.2, content: 1177.1, part: "C" },
  { n: 17, title: "מילונים", start: 1232.8, card: 1232.8, content: 1235.9, part: "C" },
  { n: 18, title: "היכרות עם Pandas", start: 1302.8, card: 1302.8, content: 1306.2, part: "C" },
  { n: 19, title: "יצירת DataFrame בפייתון", start: 1347.2, card: 1347.2, content: 1351.1, part: "C" },
  { n: 20, title: "שמירה בפורמט CSV", start: 1408.6, card: 1408.6, content: 1412.6, part: "C" },
  { n: 21, title: "סיכום", start: 1481.2, card: 1481.2, content: 1484.1, part: "S" },
];

/**
 * The narration track carries on past this point with the script's production
 * notes, read aloud. They are instructions to whoever makes the video, not
 * lesson content, so the lesson ends here and a closing card follows.
 */
export const NARRATION_END = 1525.9;
export const LESSON_END = 1531;

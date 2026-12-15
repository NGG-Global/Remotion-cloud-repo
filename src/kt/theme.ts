/**
 * Format and visual language for the Kiefer & Trumpp (2026) explainer.
 *
 * 720p at 25 fps on purpose: the film is 41 minutes long, and every frame is a
 * headless-browser screenshot. Flat vector shapes, no CSS/SVG filters, no
 * 3D and no full-frame bitmaps keep a frame cheap without costing the
 * animation anything it needs to explain.
 */

export const W = 1280;
export const H = 720;
export const FPS = 25;

/**
 * One colour per kind of information, fixed for the whole film, so a viewer
 * who has seen the mixer once can read every later diagram from colour alone.
 */
export const MOD = {
  sensory: "#5CC8F2", // תכלת – מידע חושי
  motor: "#FF9B3D", // כתום – מידע מוטורי
  emotion: "#FF6FA6", // ורוד – מידע רגשי
  mental: "#A97CF2", // סגול – מצבים מנטליים ומנטליזציה
  social: "#4FD88B", // ירוק – מידע חברתי
  language: "#FFD23F", // צהוב – מידע לשוני
  amodal: "#A9AFC2", // אפור – ייצוגים אמודליים ומוקדים סמנטיים
} as const;

export type ModKey = keyof typeof MOD;

export const MOD_LABEL: Record<ModKey, { he: string; en: string }> = {
  sensory: { he: "חושי", en: "Sensory" },
  motor: { he: "מוטורי", en: "Motor" },
  emotion: { he: "רגשי", en: "Emotional" },
  mental: { he: "מנטלי", en: "Mental states" },
  social: { he: "חברתי", en: "Social" },
  language: { he: "לשוני", en: "Linguistic" },
  amodal: { he: "אמודלי", en: "Amodal" },
};

export const C = {
  bg: "#121733",
  bgDeep: "#0B0F26",
  bgLift: "#1A2045",
  surface: "#222A55",
  surface2: "#2E3768",
  line: "#3C4682",
  text: "#F6F2EA",
  muted: "#A3AACB",
  dim: "#6D76A3",
  white: "#FFFFFF",
  ink: "#141833",
  brain: "#3A4377",
  brainLine: "#5A64A0",
  brainHi: "#4A548C",
  skin: ["#F2C7A5", "#D9A07A", "#B97A56", "#8D5A3C", "#F7D9C0"],
  /** Overlap between two activation maps. The paper's figures use yellow;
   * yellow is taken by language here, so overlap is a white-hot core. */
  overlap: "#FFFFFF",
  warn: "#FF8A7A",
} as const;

export const FONT = "Rubik";

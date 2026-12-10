import type { Look } from "../gacy/rig/Person";

/**
 * Everyone in the film. Mays changes over three ages (the trip, the
 * lesson, the bar); the narrator over four.
 */

const MAYS_FACE: Look = {
  build: "average",
  skin: "#dcae88",
  hair: "short",
  hairColor: "#3a2618",
  beard: "#3a2618",
  shoes: "#2a2018",
};

/** The teacher, about 38: corduroy blazer over a flannel shirt. */
export const MAYS: Look = {
  ...MAYS_FACE,
  top: "#3e5238",
  jacket: true,
  topTrim: "#33452e",
  shirt: "#8a5a40",
  pants: "#2e3036",
  age: 38,
};

/** His birthday sweater, worn in class once a year and in the bar. */
export const MAYS_SWEATER: Look = {
  ...MAYS_FACE,
  top: "#2f5a50",
  topTrim: "#d8c8a0",
  shirt: "#d8c8a0",
  pants: "#2e3036",
  age: 38,
};

/** Six years on, in the bar: heavier, greyer, flushed. */
export const MAYS_BAR: Look = {
  ...MAYS_SWEATER,
  build: "stocky",
  skin: "#e2a088",
  beard: "#5a4a40",
  hairColor: "#4a3a30",
  jowls: 0.6,
  age: 45,
};

/** At twenty-two, on the road. */
export const YOUNG_MAYS: Look = {
  build: "average",
  skin: "#dcae88",
  hair: "mop",
  hairColor: "#3a2618",
  top: "#46628a",
  topTrim: "#3a5478",
  jacket: true,
  shirt: "#e8e2d4",
  pants: "#3a3a40",
  shoes: "#3a2a20",
  age: 22,
};

/** The friend who knocked on the door. */
export const KNOCKER: Look = {
  build: "slim",
  skin: "#e8c0a0",
  hair: "curly",
  hairColor: "#d8b060",
  top: "#b08a30",
  shirt: "#3a3a3a",
  pants: "#45403a",
  shoes: "#2a2420",
  age: 22,
};

/** The friend whose grandparents' farm they were looking for. */
export const GRANDSON: Look = {
  build: "stocky",
  skin: "#e0b090",
  hair: "short",
  hairColor: "#5a3a22",
  cap: "#2e4a3a",
  mustache: true,
  top: "#5a4a3a",
  shirt: "#c8b8a0",
  pants: "#3a4048",
  shoes: "#2a2420",
  age: 23,
};

export const FRIEND_C: Look = {
  build: "average",
  skin: "#7a5038",
  hair: "afro",
  hairColor: "#1a1410",
  top: "#5a6a7a",
  shirt: "#d8d0c0",
  pants: "#2a2a30",
  shoes: "#1a1816",
  age: 22,
};

export const FRIEND_D: Look = {
  build: "slim",
  skin: "#e6c4a4",
  hair: "short",
  hairColor: "#2a2420",
  glasses: true,
  top: "#7a8a6a",
  shirt: "#e0d8c8",
  pants: "#4a4a50",
  shoes: "#2a2420",
  age: 22,
};

export const FRIEND_E: Look = {
  build: "average",
  skin: "#d8a888",
  hair: "long",
  hairColor: "#1e1814",
  top: "#24201e",
  topTrim: "#1a1716",
  jacket: true,
  shirt: "#6a2a2a",
  pants: "#2a2c34",
  shoes: "#151311",
  age: 22,
};

export const FRIENDS: readonly Look[] = [YOUNG_MAYS, KNOCKER, GRANDSON, FRIEND_C, FRIEND_D, FRIEND_E];

// ---------------------------------------------------------------- Jack

const JACK_FACE: Look = {
  skin: "#e8c2a2",
  hair: "mop",
  hairColor: "#2e2218",
  shoes: "#2a2a2e",
};

export const JACK_KID: Look = {
  ...JACK_FACE,
  build: "child",
  top: "#6a7a8a",
  shirt: "#d8d0c0",
  pants: "#3a4658",
  age: 11,
};

export const JACK_TEEN: Look = {
  ...JACK_FACE,
  build: "slim",
  top: "#6e6e72",
  shirt: "#2a2a2e",
  pants: "#34405a",
  age: 15,
};

export const JACK_COLLEGE: Look = {
  ...JACK_FACE,
  build: "slim",
  hair: "short",
  top: "#5a3e34",
  topTrim: "#4a322a",
  shirt: "#2a2a2e",
  pants: "#2e3648",
  age: 21,
};

export const JACK_NOW: Look = {
  ...JACK_FACE,
  build: "slim",
  hair: "short",
  top: "#56606e",
  shirt: "#1e2024",
  pants: "#24262c",
  age: 28,
};

export const ANNIE: Look = {
  fem: true,
  build: "slim",
  skin: "#eac8aa",
  hair: "ponytail",
  hairColor: "#8a4a2a",
  glasses: true,
  top: "#8a7a9a",
  shirt: "#e8e0d0",
  pants: "#3a3e4a",
  shoes: "#2a2420",
  age: 15,
};

const SKINS = ["#e8c2a2", "#d8a888", "#a87858", "#7a5038", "#eac8aa", "#c89878"];
const HAIRS = ["#2a2018", "#5a3a22", "#c8a060", "#1a1410", "#8a4a2a", "#3a2a20"];
const TOPS = ["#6a5a7a", "#4a6a5a", "#8a6a4a", "#5a6a8a", "#7a4a4a", "#6a6a5a", "#3a4a5a", "#8a8a7a"];
const STYLES = ["short", "long", "mop", "ponytail", "bob", "curly", "afro", "buzz"] as const;

/** A classroom of fifteen-year-olds, deterministic by index. */
export const student = (i: number): Look => {
  const fem = i % 2 === 1;
  const style = fem ? (["long", "ponytail", "bob", "curly"] as const)[i % 4] : (["short", "mop", "buzz", "afro", "curly"] as const)[i % 5];
  return {
    fem,
    build: i % 5 === 3 ? "average" : "slim",
    skin: SKINS[(i * 7) % SKINS.length],
    hair: style === "afro" && (i * 7) % SKINS.length < 2 ? "short" : style,
    hairColor: HAIRS[(i * 5) % HAIRS.length],
    top: TOPS[(i * 3) % TOPS.length],
    shirt: "#e0d8c8",
    pants: ["#34405a", "#3a3a40", "#4a4a50"][i % 3],
    shoes: "#2a2420",
    glasses: i % 7 === 4,
    age: 15,
  };
};
void STYLES;

/** The children in the room. Nightgowns, hair to the waist, no faces. */
export const CHILD = (i: number): Look => ({
  build: "child",
  skin: "#c8beb0",
  hair: "veil",
  hairColor: ["#1c1814", "#2a221a", "#16130f", "#30261c"][i % 4],
  top: ["#c8c0b0", "#b8b0a0", "#d0c8b8", "#aaa294"][i % 4],
  coat: 118,
  shirt: "#c8c0b0",
  pants: "#a8a090",
  shoes: "#8a8070",
  age: 9,
});

/** Kids at sleepovers, in the cafeteria, at the campfire. */
export const kid = (i: number): Look => ({ ...student(i + 3), build: "child", age: 10 });

/** Grown-ups: parents, villagers, bar regulars. */
export const adult = (i: number): Look => ({
  ...student(i + 11),
  build: (["average", "stocky", "slim", "heavy"] as const)[i % 4],
  hair: (["short", "long", "receding", "short", "bob"] as const)[i % 5],
  age: 40,
});

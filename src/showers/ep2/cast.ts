import type { Look } from "../../gacy/rig/Person";
import { JACK_NOW, adult } from "../cast";

/**
 * Part two's people. Jack is twenty-three, a year out of college; Steve is
 * his college friend. The narrator at the laptop is still JACK_NOW.
 */

/** Jack on the trip: a plain T-shirt and jeans, which is all he has on in the cellar. */
export const JACK_TRIP: Look = {
  ...JACK_NOW,
  top: "#4e5e72",
  shirt: "#4e5e72",
  sleeves: "short",
  pants: "#34405a",
  shoes: "#3a3028",
  jacket: false,
  topTrim: undefined,
  age: 23,
};

/** Jack after the cellar: dirt and worse on everything. */
export const JACK_DIRTY: Look = {
  ...JACK_TRIP,
  top: "#3a3a34",
  shirt: "#3a3a34",
  pants: "#2a2a28",
  skin: "#c8a48a",
};

/** Jack in a gown, graduating. */
export const JACK_GOWN: Look = {
  ...JACK_NOW,
  top: "#1e2430",
  shirt: "#1e2430",
  coat: 112,
  jacket: false,
  age: 22,
};

/** Steve: a canvas jacket, a ball cap, a beard. Easy to pick out in the dark. */
export const STEVE: Look = {
  build: "average",
  skin: "#e2b494",
  hair: "curly",
  hairColor: "#7a5030",
  beard: "#6a4428",
  cap: "#24466a",
  top: "#7a5a34",
  topTrim: "#6a4c2c",
  jacket: true,
  shirt: "#c8c0b0",
  pants: "#3a3e48",
  shoes: "#2a2420",
  age: 23,
};

/** The woman at the gas station: cardigan, glasses, a ready smile. */
export const GAS_LADY: Look = {
  fem: true,
  build: "heavy",
  skin: "#e8c4a8",
  hair: "bob",
  hairColor: "#dcd8d0",
  glasses: true,
  top: "#8a4a5a",
  topTrim: "#7a3e4e",
  jacket: true,
  shirt: "#e8e0d0",
  pants: "#4a4a52",
  shoes: "#2a2420",
  age: 68,
};

/** Locals: Colorado bar regulars, Broken Bow townspeople. */
export const local = (i: number): Look => {
  const a = adult(i + 20);
  const caps = ["#8a2a24", "#2a4a2a", "#c8b890", undefined, "#3a3a3a"];
  const flannel = ["#8a3a2a", "#3a5a7a", "#6a6a3a", "#5a3a5a", "#7a5a3a"];
  return { ...a, age: 30 + (i % 4) * 9, cap: caps[i % 5], top: flannel[(i * 2) % 5], jacket: i % 3 === 0 };
};

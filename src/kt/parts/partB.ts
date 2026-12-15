import type { SceneDef } from "../timeline";
import { B01Experience } from "../scenes/b01_experience";
import { B02Mixer } from "../scenes/b02_mixer";
import { B03Hetero } from "../scenes/b03_hetero";
import { B04Property } from "../scenes/b04_property";
import { B05Model } from "../scenes/b05_model";
import { B06Flex } from "../scenes/b06_flex";

/** Part B: 6:30–14:28 – widened experience, the mixer, property listing, the hierarchical model. */
export const PART_B: SceneDef[] = [
  { id: "b01-experience", at: 389.8, C: B01Experience },
  { id: "b02-mixer", at: 482.3, C: B02Mixer },
  { id: "b03-hetero", at: 569.1, C: B03Hetero },
  { id: "b04-property", at: 583.8, C: B04Property },
  { id: "b05-model", at: 710.9, C: B05Model },
  { id: "b06-flex", at: 837.6, C: B06Flex },
];

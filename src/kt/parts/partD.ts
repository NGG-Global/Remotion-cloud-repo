import type { SceneDef } from "../timeline";
import { D01Mentalizing } from "../scenes/d01_mentalizing";
import { D02MentalStudy } from "../scenes/d02_mentalStudy";
import { D03MentalTiming } from "../scenes/d03_mentalTiming";
import { D04InnerSpeech } from "../scenes/d04_innerSpeech";
import { D05SocialConcepts } from "../scenes/d05_socialConcepts";

/** Part D: 20:49–30:24 – mental-state and social concepts, expertise. */
export const PART_D: SceneDef[] = [
  { id: "d01-mentalizing", at: 1249.0, C: D01Mentalizing },
  { id: "d02-mental-fmri", at: 1332.0, C: D02MentalStudy },
  { id: "d03-mental-timing", at: 1404.2, C: D03MentalTiming },
  { id: "d04-inner-speech", at: 1434.8, C: D04InnerSpeech },
  { id: "d05-social-concepts", at: 1500.5, C: D05SocialConcepts },
];

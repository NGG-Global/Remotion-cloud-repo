import { makeProject } from "@motion-canvas/core";
import { remotionBridge } from "../lib/bridge";
import { loadFonts } from "../lib/fonts";
import timeline from "../scenes/timeline-1888?scene";

await loadFonts();

/**
 * The autumn of 1888 as a timeline, spaced by the real gaps between the
 * dates. Rendered with a transparent background so it can sit over a plate
 * in Remotion: `npm run mc:render -- timeline-1888`.
 */
export default makeProject({
  scenes: [timeline],
  plugins: [remotionBridge()],
});

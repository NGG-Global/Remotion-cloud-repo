/**
 * Render-cost bench: renders a short frame range of a composition from an
 * existing bundle with given input props and prints frames per second.
 *   node tools/bench.mjs <bundleDir> <compId> <from> <to> '<inputPropsJson>' [gl]
 */
import { renderMedia, selectComposition } from "@remotion/renderer";
const [serveUrl, id, from, to, props, gl] = process.argv.slice(2);
const inputProps = JSON.parse(props || "{}");
const chromiumOptions = gl ? { gl } : { gl: "swangle" };
const composition = await selectComposition({ serveUrl, id, inputProps, chromiumOptions });
const t0 = Date.now();
await renderMedia({
  serveUrl, composition, inputProps, codec: "h264", outputLocation: "out/bench.mp4",
  frameRange: [Number(from), Number(to)], scale: 2 / 3, muted: true, concurrency: 4, chromiumOptions, imageFormat: "jpeg",
});
const s = (Date.now() - t0) / 1000;
console.log(`${props} gl=${chromiumOptions.gl}: ${(Number(to) - Number(from) + 1) / s} fps (${s.toFixed(1)} s)`);

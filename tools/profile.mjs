/**
 * Finds where a composition is expensive to render, without rendering all of it.
 *
 * Renders every Nth frame (one browser, one bundle, real concurrency) and
 * reports the time each frame took: the slowest frames, and the average per
 * window of the timeline, so a slow scene shows up by where it sits. Use it
 * before and after a change that is meant to make rendering faster.
 *
 * Usage:
 *   node tools/profile.mjs <compositionId> [--every=150] [--scale=0.6666666666666666]
 *        [--concurrency=4] [--gl=default|swangle|angle|...] [--window=30]
 *        [--from=0] [--to=<last frame>] [--bundle=.cache/bundle] [--json=out/profile.json]
 *
 * --every   sample one frame every N frames (150 = every 5 s at 30 fps)
 * --window  report averages per window of this many seconds
 * --gl      "default" lets Chrome choose (right for SVG/CSS); pass "swangle"
 *           for compositions that use WebGL (Three.js)
 *
 * remotion.config.ts does not apply to the Node APIs, so the bundler settings
 * (rspack, Tailwind) are repeated here. REBUNDLE=1 rebuilds a cached bundle.
 */
import { bundle } from "@remotion/bundler";
import { openBrowser, renderFrames, selectComposition } from "@remotion/renderer";
import { enableTailwind } from "@remotion/tailwind-v4";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const [compId, ...rest] = process.argv.slice(2);
if (!compId || compId.startsWith("--")) {
  console.error("usage: node tools/profile.mjs <compositionId> [--every=150] [--scale=0.667] [--concurrency=4] [--gl=default] [--window=30] [--from=0] [--to=N] [--bundle=dir] [--json=file]");
  process.exit(1);
}
const opt = Object.fromEntries(
  rest.map((a) => {
    const [k, v] = a.replace(/^--/, "").split("=");
    return [k, v ?? "true"];
  }),
);
const every = Number(opt.every ?? 150);
const scale = Number(opt.scale ?? 2 / 3);
const concurrency = Number(opt.concurrency ?? 4);
const windowS = Number(opt.window ?? 30);
const gl = opt.gl && opt.gl !== "default" ? opt.gl : null;

let serveUrl = opt.bundle;
if (!serveUrl || !fs.existsSync(path.join(serveUrl, "index.html")) || process.env.REBUNDLE) {
  serveUrl = await bundle({
    entryPoint: path.resolve("src/index.ts"),
    outDir: opt.bundle ? path.resolve(opt.bundle) : undefined,
    webpackOverride: (c) => enableTailwind(c),
    rspack: true,
  });
}

const chromiumOptions = { gl };
const browser = await openBrowser("chrome", { chromiumOptions });
const composition = await selectComposition({ serveUrl, id: compId, puppeteerInstance: browser });
const from = Number(opt.from ?? 0);
const to = Number(opt.to ?? composition.durationInFrames - 1);
const outputDir = fs.mkdtempSync(path.join(os.tmpdir(), "remotion-profile-"));

const times = new Map();
const started = Date.now();
await renderFrames({
  serveUrl,
  composition,
  inputProps: {},
  puppeteerInstance: browser,
  chromiumOptions,
  concurrency,
  scale,
  imageFormat: "jpeg",
  jpegQuality: 80,
  outputDir,
  frameRange: [from, to],
  everyNthFrame: every,
  onStart: () => undefined,
  onFrameUpdate: (_done, frame, ms) => {
    times.set(frame, ms);
  },
});
const wall = (Date.now() - started) / 1000;
await browser.close({ silent: true });
fs.rmSync(outputDir, { recursive: true, force: true });

const fps = composition.fps;
const rows = [...times.entries()].sort((a, b) => a[0] - b[0]);
const mean = rows.reduce((s, [, ms]) => s + ms, 0) / rows.length;
const fmt = (f) => {
  const s = f / fps;
  return `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, "0")}`;
};

console.log(`\n${compId}: ${rows.length} frames sampled (every ${every}), scale ${scale}, gl ${gl ?? "default"}, concurrency ${concurrency}`);
console.log(`wall ${wall.toFixed(1)} s, ${(wall / rows.length).toFixed(3)} s per frame with ${concurrency} in parallel; mean time in the browser ${(mean / 1000).toFixed(3)} s`);
console.log(`estimated full render at these settings: ${((wall / rows.length) * (to - from + 1) / 60).toFixed(1)} min (frames only, before encoding)`);

console.log("\nslowest frames:");
for (const [f, ms] of [...rows].sort((a, b) => b[1] - a[1]).slice(0, 12)) {
  console.log(`  frame ${String(f).padStart(6)}  ${fmt(f).padStart(8)}  ${(ms / 1000).toFixed(3)} s`);
}

console.log(`\nmean per ${windowS} s window (# = 0.1 s):`);
const win = windowS * fps;
for (let w = Math.floor(from / win) * win; w <= to; w += win) {
  const inWin = rows.filter(([f]) => f >= w && f < w + win);
  if (inWin.length === 0) {
    continue;
  }
  const m = inWin.reduce((s, [, ms]) => s + ms, 0) / inWin.length;
  console.log(`  ${fmt(w).padStart(8)}  ${(m / 1000).toFixed(3)} s  ${"#".repeat(Math.round(m / 100))}`);
}

if (opt.json) {
  fs.mkdirSync(path.dirname(opt.json), { recursive: true });
  fs.writeFileSync(opt.json, JSON.stringify({ compId, every, scale, gl, concurrency, wall, frames: Object.fromEntries(rows) }, null, 2));
}

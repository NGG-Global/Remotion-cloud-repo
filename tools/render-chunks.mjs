/**
 * Renders a long composition as a series of silent H.264 chunks, so a long
 * film can be rendered in pieces, resumed after an interruption, and joined
 * with FFmpeg's concat demuxer without re-encoding.
 *
 * Usage:
 *   node tools/render-chunks.mjs <compositionId> <outDir> [chunkFrames] [bundleDir]
 *
 * Environment:
 *   SCALE=0.6666666666666666   output scale (1920x1080 -> 1280x720)
 *   CRF=20                     x264 quality
 *   GL=egl                     Chromium GL backend
 *   CONCURRENCY=4              frames rendered in parallel
 *   FROM / TO                  restrict to a frame range (inclusive)
 *   REBUNDLE=1                 rebuild the bundle after code changes
 *
 * Each chunk is written to a temporary name and renamed when complete, so a
 * chunk file that exists is a finished chunk and is skipped on the next run.
 * A list.txt for `ffmpeg -f concat` is written alongside.
 */
import { bundle } from "@remotion/bundler";
import { openBrowser, renderMedia, selectComposition } from "@remotion/renderer";
import { enableTailwind } from "@remotion/tailwind-v4";
import fs from "node:fs";
import path from "node:path";

const [compId, outDir, chunkStr = "1200", bundleDir] = process.argv.slice(2);
if (!compId || !outDir) {
  console.error("usage: node tools/render-chunks.mjs <compositionId> <outDir> [chunkFrames] [bundleDir]");
  process.exit(1);
}
fs.mkdirSync(outDir, { recursive: true });

let serveUrl = bundleDir;
if (!serveUrl || !fs.existsSync(path.join(serveUrl, "index.html")) || process.env.REBUNDLE) {
  serveUrl = await bundle({
    entryPoint: path.resolve("src/index.ts"),
    outDir: bundleDir ? path.resolve(bundleDir) : undefined,
    webpackOverride: (c) => enableTailwind(c),
    rspack: true,
  });
}

const chromiumOptions = { gl: process.env.GL ?? "egl" };
const browser = await openBrowser("chrome", { chromiumOptions });
const composition = await selectComposition({ serveUrl, id: compId, puppeteerInstance: browser });
const total = composition.durationInFrames;
const chunk = Number(chunkStr);
const from = Number(process.env.FROM ?? 0);
const to = Math.min(total - 1, Number(process.env.TO ?? total - 1));
const scale = Number(process.env.SCALE ?? 2 / 3);

const names = [];
for (let a = 0; a < total; a += chunk) {
  const b = Math.min(total - 1, a + chunk - 1);
  const name = `c${String(a).padStart(6, "0")}.mp4`;
  names.push(name);
  if (b < from || a > to) {
    continue;
  }
  const done = path.join(outDir, name);
  if (fs.existsSync(done)) {
    continue;
  }
  const tmp = path.join(outDir, `tmp-${name}`);
  const t0 = Date.now();
  await renderMedia({
    serveUrl,
    composition,
    codec: "h264",
    outputLocation: tmp,
    frameRange: [a, b],
    scale,
    muted: true,
    crf: Number(process.env.CRF ?? 20),
    pixelFormat: "yuv420p",
    colorSpace: "bt709",
    imageFormat: "jpeg",
    jpegQuality: 92,
    concurrency: Number(process.env.CONCURRENCY ?? 4),
    puppeteerInstance: browser,
    chromiumOptions,
    overwrite: true,
  });
  fs.renameSync(tmp, done);
  const secs = (Date.now() - t0) / 1000;
  console.log(`${name} frames ${a}-${b} in ${secs.toFixed(0)} s (${((b - a + 1) / secs).toFixed(1)} fps)`);
}
fs.writeFileSync(path.join(outDir, "list.txt"), names.map((n) => `file '${n}'`).join("\n") + "\n");
await browser.close({ silent: true });
console.log(`done: ${names.length} chunks listed in ${path.join(outDir, "list.txt")}`);

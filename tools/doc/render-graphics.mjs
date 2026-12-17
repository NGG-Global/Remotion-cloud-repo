#!/usr/bin/env node
/**
 * Renders the graphic shots of a documentary timeline through one Remotion
 * composition, reusing a single browser, then passes each render through the
 * same FFmpeg finish and encoder profile as the photographic shots
 * (tools/doc/shots.py), so every segment can be joined with stream copy.
 *
 * Usage:
 *   node tools/doc/render-graphics.mjs <timeline.json> --bundle <dir> [--only id,id] [--composition DocGraphic]
 *
 * Make the bundle once with:  npx remotion bundle src/index.ts --out-dir <dir>
 *
 * A graphic shot looks like:
 *   {"id": "g012", "start": 90.8, "end": 99.3, "type": "graphic",
 *    "scene": "network", "params": {...}, "fadeIn": 0, "fadeOut": 0}
 * Its props become {scene, seconds: end - start (snapped to frames), params}.
 * Each segment is cached under a hash of its props, the bundle's code and the
 * encoder profile, and named by that hash, so re-ordering shots keeps the cache.
 */
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { openBrowser, renderMedia, selectComposition } from "@remotion/renderer";

const VERSION = "graphics-2";

// Must match ENCODE and finish_filter in tools/doc/shots.py.
const ENCODE = [
  "-c:v", "libx264", "-preset", "medium", "-crf", "16", "-pix_fmt", "yuv420p",
  "-profile:v", "high", "-level", "4.0", "-g", "48", "-bf", "2",
  "-x264-params", "ref=3:open-gop=0:scenecut=0",
  "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv",
  "-video_track_timescale", "12288", "-an",
];
const finish = (fps, frames, fadeIn = 0, fadeOut = 0, grain = 0) => {
  const f = grain > 0 ? [`noise=c0s=${grain}:c0f=t`] : [];
  if (fadeIn > 0) f.push(`fade=t=in:st=0:d=${fadeIn.toFixed(3)}`);
  if (fadeOut > 0) f.push(`fade=t=out:st=${Math.max(0, frames / fps - fadeOut).toFixed(3)}:d=${fadeOut.toFixed(3)}`);
  f.push("setsar=1");
  return f.join(",");
};

const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : def;
};
const timelinePath = args[0];
const bundle = path.resolve(opt("--bundle", ""));
const only = new Set((opt("--only", "") || "").split(",").filter(Boolean));
const compositionId = opt("--composition", "DocGraphic");
if (!timelinePath || !fs.existsSync(path.join(bundle, "index.html"))) {
  console.error("usage: render-graphics.mjs <timeline.json> --bundle <dir> [--only ids]");
  process.exit(1);
}

const tl = JSON.parse(fs.readFileSync(timelinePath, "utf8"));
const fps = tl.fps;
fs.mkdirSync(tl.out, { recursive: true });

// Code identity for the cache key. If the timeline lists the source files
// behind each scene ("graphicSources": {"*": [shared files], "<scene>": [files]}),
// a scene's key covers only its own files plus the shared ones, so fixing one
// component re-renders only that component's shots. Otherwise the whole
// bundle's JavaScript is hashed. Either way the bundle must be newer than
// the sources it was built from.
const hashFiles = (files) => {
  const h = createHash("sha256");
  // Contents only, so moving or renaming a source file keeps the cache.
  for (const f of files) h.update(createHash("sha256").update(fs.readFileSync(f)).digest());
  return h.digest("hex").slice(0, 12);
};
const bundleJs = fs.readdirSync(bundle).filter((f) => f.endsWith(".js")).sort().map((f) => path.join(bundle, f));
const bundleHash = hashFiles(bundleJs);
const remotionVersion = JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "../../node_modules/remotion/package.json"), "utf8")).version;
const sources = tl.graphicSources ?? null;
if (sources) {
  const built = Math.min(...bundleJs.map((f) => fs.statSync(f).mtimeMs));
  const stale = Object.values(sources).flat().filter((f) => fs.statSync(f).mtimeMs > built);
  if (stale.length) {
    console.error(`bundle is older than ${stale.join(", ")}: re-bundle first`);
    process.exit(1);
  }
}
const codeHashFor = (scene) => (sources ? hashFiles([...(sources["*"] ?? []), ...(sources[scene] ?? [])]) + remotionVersion : bundleHash);

const countFrames = (file) => {
  const out = execFileSync("ffprobe", ["-v", "error", "-count_packets", "-select_streams", "v:0", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", file]).toString();
  return parseInt(out.trim().replace(/,$/, ""), 10) || 0;
};

const shots = tl.shots.filter((s) => s.type === "graphic" && (only.size === 0 || only.has(s.id)));
const indexPath = path.join(tl.out, "graphic-segments.json");
const index = fs.existsSync(indexPath) ? JSON.parse(fs.readFileSync(indexPath, "utf8")) : {};

let browser = null;
for (const s of shots) {
  const frames = Math.round(s.end * fps) - Math.round(s.start * fps);
  const props = { scene: s.scene, seconds: frames / fps, params: s.params };
  const key = createHash("sha256")
    .update(JSON.stringify([VERSION, codeHashFor(s.scene), props, s.fadeIn ?? 0, s.fadeOut ?? 0, ENCODE, tl.width, tl.height, fps]))
    .digest("hex")
    .slice(0, 16);
  // Named by content, not by shot id: re-ordering the edit keeps the cache.
  const out = path.join(tl.out, `g-${key}.mp4`);
  if (fs.existsSync(out) && countFrames(out) === frames) {
    index[s.id] = out;
    console.log(`${s.id} cached`);
    continue;
  }
  browser = browser ?? (await openBrowser("chrome"));
  const raw = path.join(tl.out, `g-${key}.raw.mp4`);
  const t0 = Date.now();
  const composition = await selectComposition({ serveUrl: bundle, id: compositionId, inputProps: props, puppeteerInstance: browser, logLevel: "error" });
  await renderMedia({
    composition,
    serveUrl: bundle,
    codec: "h264",
    crf: 10,
    pixelFormat: "yuv420p",
    imageFormat: "jpeg",
    jpegQuality: 95,
    outputLocation: raw,
    inputProps: props,
    puppeteerInstance: browser,
    concurrency: Number(opt("--concurrency", "4")),
    logLevel: "error",
  });
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", raw, "-vf", finish(fps, frames, s.fadeIn ?? 0, s.fadeOut ?? 0), "-frames:v", String(frames), ...ENCODE, out]);
  fs.rmSync(raw);
  const got = countFrames(out);
  if (got !== frames) {
    console.error(`${s.id}: ${got} frames, expected ${frames}`);
    process.exit(1);
  }
  index[s.id] = out;
  fs.writeFileSync(indexPath, JSON.stringify(index, null, 1));
  console.log(`${s.id} rendered ${frames} frames in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
}
fs.writeFileSync(indexPath, JSON.stringify(index, null, 1));
if (browser) await browser.close({ silent: true });

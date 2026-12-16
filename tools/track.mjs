/**
 * Tracks a subject through a video clip with SAM 2 and writes it out as a
 * transparent video: the subject's own pixels, everything else clear.
 *
 * Usage:
 *   npm run track -- <video> --point x,y [--neg x,y] [--box x1,y1,x2,y2]
 *                   [--from seconds] [--duration seconds] [--out path/without/extension]
 *                   [--model tiny|small|base-plus|large] [--keep-masks]
 *
 * The prompts describe the subject on the first frame tracked (the frame at
 * --from), in pixels of the source video. Tracking runs forward from there.
 *
 * Writes:
 *   <out>.matte.webm   VP9 with an alpha channel, starting at --from. In
 *                      Remotion, play it with <OffthreadVideo transparent>
 *                      over the same footage (trimmed to the same start) to
 *                      put type or graphics between the background and the
 *                      subject. See <SubjectInFront> in src/media/AlphaVideo.tsx.
 *   <out>.track.json   source, start, frame rate, frame count, prompts.
 *   <out>.masks/       one grayscale PNG matte per frame (with --keep-masks).
 *
 * Default <out>: next to the video. Needs `npm run ml:setup -- sam2` once.
 * Cost: on a 4-core CPU the tiny model tracked 720p footage at about 0.36
 * frames per second (60 frames in 168 s, 2.4 GB peak): roughly 85 seconds per
 * second of 30 fps footage. Keep clips to the seconds the effect is on screen,
 * or run on a machine with an NVIDIA GPU.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { ffmpeg, ffprobeJson } from "./ml/ffmpeg.mjs";
import { runInEnv } from "./ml/env.mjs";

const argv = process.argv.slice(2);
const opts = { point: [], neg: [] };
let video = null;
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === "--keep-masks") {
    opts.keepMasks = true;
  } else if (a === "--point" || a === "--neg") {
    opts[a.slice(2)].push(argv[++i]);
  } else if (a.startsWith("--")) {
    opts[a.slice(2)] = argv[++i];
  } else {
    video = a;
  }
}
if (!video || !fs.existsSync(video) || (!opts.point.length && !opts.box)) {
  console.error("Usage: npm run track -- <video> --point x,y [--box x1,y1,x2,y2] [--from s] [--duration s] [--out path]");
  process.exit(1);
}

const out = opts.out ?? path.join(path.dirname(video), path.basename(video, path.extname(video)));
const from = Number(opts.from ?? 0);
const probe = ffprobeJson(video);
const stream = probe.streams.find((s) => s.codec_type === "video");
const [num, den] = stream.avg_frame_rate.split("/").map(Number);
const fps = num / (den || 1);

const work = fs.mkdtempSync(path.join(os.tmpdir(), "track-"));
const framesDir = path.join(work, "frames");
const rgbaDir = path.join(work, "rgba");
const masksDir = opts.keepMasks ? `${out}.masks` : null;
fs.mkdirSync(framesDir, { recursive: true });
if (masksDir) {
  fs.rmSync(masksDir, { recursive: true, force: true });
}

console.log(`Extracting frames (${stream.width}x${stream.height}, ${fps.toFixed(3)} fps) from ${from}s...`);
ffmpeg([
  "-ss",
  String(from),
  "-i",
  video,
  ...(opts.duration ? ["-t", String(opts.duration)] : []),
  "-an",
  "-vsync",
  "passthrough",
  path.join(framesDir, "%06d.png"),
]);
const count = fs.readdirSync(framesDir).length;
console.log(`  ${count} frames`);

const status = runInEnv("sam2", "tools/ml/segment.py", [
  "track",
  "--frames",
  framesDir,
  "--rgba",
  rgbaDir,
  ...(masksDir ? ["--masks", masksDir] : []),
  ...opts.point.flatMap((p) => ["--point", p]),
  ...opts.neg.flatMap((p) => ["--neg", p]),
  ...(opts.box ? ["--box", opts.box] : []),
  ...(opts.model ? ["--model", opts.model] : []),
  ...(opts.device ? ["--device", opts.device] : []),
]);
if (status !== 0) {
  fs.rmSync(work, { recursive: true, force: true });
  process.exit(status);
}

console.log("Encoding the transparent matte (VP9 with alpha)...");
const rate = String(fps);
ffmpeg([
  "-framerate",
  rate,
  "-i",
  path.join(rgbaDir, "%06d.png"),
  "-c:v",
  "libvpx-vp9",
  "-pix_fmt",
  "yuva420p",
  "-crf",
  "28",
  "-b:v",
  "0",
  "-auto-alt-ref",
  "0",
  "-row-mt",
  "1",
  `${out}.matte.webm`,
  "-y",
]);

fs.writeFileSync(
  `${out}.track.json`,
  JSON.stringify(
    {
      version: 1,
      source: video.split(path.sep).join("/"),
      fromSeconds: from,
      fps,
      frames: count,
      width: stream.width,
      height: stream.height,
      prompts: { point: opts.point, neg: opts.neg, box: opts.box ?? null },
      model: opts.model ?? "default",
    },
    null,
    2,
  ),
);
fs.rmSync(work, { recursive: true, force: true });
console.log(`Wrote ${out}.matte.webm and ${out}.track.json`);

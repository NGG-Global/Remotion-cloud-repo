/**
 * Turns a capture directory (video.mp4, session.wav, frames.json from
 * driver.cjs) into one footage clip for the gameplay ads:
 *
 *   public/tiny-tempo/gameplay/footage/<id>.mp4   frames + the game's own mix
 *   src/tiny-tempo/gameplay/footage/<id>.json      duration, taps, phase timeline
 *
 * Usage: node tools/tiny-tempo-capture/export-footage.mjs <captureDir> <id> [from] [to]
 *
 * The session audio is the whole OfflineAudioContext render, from the moment
 * the game made its context; `audioOffsetSec` is where the first captured
 * frame sits in it. The game's mix is normalised to -21 LUFS so the ads can
 * duck every clip by the same amount under a voice at about -18.
 *
 * Needs ffmpeg on PATH (the capture already does).
 */
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const [dir, id, fromArg, toArg] = process.argv.slice(2);
if (!dir || !id) {
  console.error("Usage: export-footage.mjs <captureDir> <id> [from] [to]");
  process.exit(1);
}
const log = JSON.parse(fs.readFileSync(path.join(dir, "frames.json"), "utf8"));
const fps = log.fps;
const total = log.frames.length / fps;
const from = Number(fromArg ?? 0);
const to = Math.min(total, Number(toArg ?? total));
const length = to - from;
const audioStart = log.audioOffsetSec + from;

const outVideo = path.resolve(
  "public/tiny-tempo/gameplay/footage",
  `${id}.mp4`,
);
const outMeta = path.resolve("src/tiny-tempo/gameplay/footage", `${id}.json`);
fs.mkdirSync(path.dirname(outVideo), { recursive: true });
fs.mkdirSync(path.dirname(outMeta), { recursive: true });

const TARGET = -21;
// loudnorm prints its measurement to stderr.
const measure = spawnSync(
  "ffmpeg",
  [
    "-hide_banner",
    "-ss",
    String(audioStart),
    "-t",
    String(length),
    "-i",
    path.join(dir, "session.wav"),
    "-af",
    `loudnorm=I=${TARGET}:TP=-2:LRA=11:print_format=json`,
    "-f",
    "null",
    "-",
  ],
  { encoding: "utf8" },
).stderr;
const stats = JSON.parse((measure.match(/\{[\s\S]*?\}/g) ?? []).pop() ?? "{}");
const norm = `loudnorm=I=${TARGET}:TP=-2:LRA=11:measured_I=${stats.input_i}:measured_TP=${stats.input_tp}:measured_LRA=${stats.input_lra}:measured_thresh=${stats.input_thresh}:offset=${stats.target_offset}:linear=true`;

execFileSync("ffmpeg", [
  "-v",
  "error",
  "-y",
  "-ss",
  String(from),
  "-t",
  String(length),
  "-i",
  path.join(dir, "video.mp4"),
  "-ss",
  String(audioStart),
  "-t",
  String(length),
  "-i",
  path.join(dir, "session.wav"),
  "-map",
  "0:v",
  "-map",
  "1:a",
  "-c:v",
  "libx264",
  "-preset",
  "slow",
  "-crf",
  "19",
  "-pix_fmt",
  "yuv420p",
  "-r",
  String(fps),
  "-af",
  `${norm},aresample=48000`,
  "-c:a",
  "aac",
  "-b:a",
  "160k",
  "-movflags",
  "+faststart",
  outVideo,
]);

const taps = log.taps
  .map((tap) => +(tap.ctx - log.audioOffsetSec - from).toFixed(3))
  .filter((t) => t >= 0 && t < length);
const timeline = [];
let previous = "";
for (const frame of log.frames) {
  const t = frame.t - from;
  if (t < 0 || t >= length) continue;
  const key = [
    frame.scenes.join("+"),
    frame.level ?? "",
    frame.phase ?? "",
    frame.planId ?? "",
    frame.bpm ?? "",
    frame.summary ? "summary" : "",
  ].join("|");
  if (key !== previous) {
    timeline.push({
      t: +t.toFixed(3),
      scenes: frame.scenes,
      level: frame.level,
      phase: frame.phase,
      plan: frame.planId,
      bpm: frame.bpm,
      summary: frame.summary,
    });
    previous = key;
  }
}
fs.writeFileSync(
  outMeta,
  JSON.stringify(
    {
      id,
      src: `tiny-tempo/gameplay/footage/${id}.mp4`,
      duration: +length.toFixed(3),
      taps,
      timeline,
    },
    null,
    1,
  ) + "\n",
);
console.log(
  `${id}: ${length.toFixed(2)} s, ${taps.length} taps, audio ${stats.input_i} LUFS -> ${TARGET}`,
);

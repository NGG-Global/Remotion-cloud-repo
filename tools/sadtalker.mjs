/**
 * Animates a still portrait to a narration track with SadTalker, producing a
 * talking-head clip a composition can play.
 *
 * Everything runs locally: the portrait and the audio never leave the machine.
 * Only the code and the model weights are downloaded, once, into
 * .cache/sadtalker.
 *
 * Usage:
 *   node tools/sadtalker.mjs setup [--size 512] [--full]
 *   node tools/sadtalker.mjs <portrait> <audio> <output.mp4> [options]
 *
 * Options:
 *   --from <s>, --to <s>  Use only this stretch of the audio, in seconds.
 *   --size <256|512>      Face resolution. Default 256, and without --full the
 *                         clip is that size too, so use 512 for anything large.
 *   --full                Keep the whole picture and animate the face in place.
 *                         Default is a clip cropped to the head.
 *   --still               Hold the head nearly still. Implied by --full, where
 *                         a moving head would tear away from its neck.
 *   --cpu                 Ignore a GPU even if there is one.
 *   -- <args>             Anything after a bare -- goes to SadTalker's own
 *                         inference.py, e.g. -- --pose_style 12
 *
 * SadTalker can also sharpen the face with GFPGAN (--enhancer gfpgan). That is
 * left out on purpose: GFPGAN contains code licensed for non-commercial use
 * only.
 *
 * Needs git, uv, ffmpeg, ffprobe, curl and shasum on the PATH. SadTalker's
 * setup supports Linux x86_64 and Apple Silicon only.
 */

import fs from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { fail, fetchCode, fetchWeights, run } from "./model-cache.mjs";

// Pinned so that a clip rendered next year comes from the same code. Upstream
// has no release tag for the Python 3.11 setup this relies on.
const REPO = "https://github.com/OpenTalker/SadTalker.git";
const COMMIT = "ede53c597821f74383b1e5d4d217b1a18d36197d";

const CACHE = path.resolve(".cache/sadtalker");
const CODE = path.join(CACHE, "repo");
const PYTHON = path.join(CODE, ".venv-py311/bin/python");

const MODELS =
  "https://github.com/OpenTalker/SadTalker/releases/download/v0.0.2-rc";
const FACEXLIB = "https://github.com/xinntao/facexlib/releases/download/v0.1.0";

const WEIGHTS = {
  256: {
    file: "checkpoints/SadTalker_V0.0.2_256.safetensors",
    url: `${MODELS}/SadTalker_V0.0.2_256.safetensors`,
    sha256: "c211f5d6de003516bf1bbda9f47049a4c9c99133b1ab565c6961e5af16477bff",
  },
  512: {
    file: "checkpoints/SadTalker_V0.0.2_512.safetensors",
    url: `${MODELS}/SadTalker_V0.0.2_512.safetensors`,
    sha256: "0e063f7ff5258240bdb0f7690783a7b1374e6a4a81ce8fa33456f4cd49694340",
  },
  crop: {
    file: "checkpoints/mapping_00229-model.pth.tar",
    url: `${MODELS}/mapping_00229-model.pth.tar`,
    sha256: "62a1e06006cc963220f6477438518ed86e9788226c62ae382ddc42fbcefb83f1",
  },
  full: {
    file: "checkpoints/mapping_00109-model.pth.tar",
    url: `${MODELS}/mapping_00109-model.pth.tar`,
    sha256: "84a8642468a3fcfdd9ab6be955267043116c2bec2284686a5262f1eaf017f64c",
  },
  landmarks: {
    file: "gfpgan/weights/alignment_WFLW_4HG.pth",
    url: `${FACEXLIB}/alignment_WFLW_4HG.pth`,
    sha256: "bbfd137307a4c7debd5c283b9b0ce539466cee417ac0a155e184d857f9f2899c",
  },
  detector: {
    file: "gfpgan/weights/detection_Resnet50_Final.pth",
    url: `${FACEXLIB}/detection_Resnet50_Final.pth`,
    sha256: "6d1de9c2944f2ccddca5f5e010ea5ae64a39845a86311af6fdf30841b0a5a16d",
  },
};

const install = async () => {
  fetchCode({ repo: REPO, commit: COMMIT, folder: CODE });
  // The setup script writes .ready last, so an interrupted run is retried.
  if (!fs.existsSync(path.join(CODE, ".venv-py311/.ready"))) {
    console.log("Installing SadTalker's Python environment (several GB)...");
    run("bash", ["scripts/setup-py311.sh"], { cwd: CODE });
  }
  await fetchWeights(
    [
      WEIGHTS[options.size],
      options.full ? WEIGHTS.full : WEIGHTS.crop,
      WEIGHTS.landmarks,
      WEIGHTS.detector,
    ],
    CODE,
  );
};

// Everything after a bare -- belongs to SadTalker, not to this script.
const argv = process.argv.slice(2);
const split = argv.indexOf("--");
const passThrough = split === -1 ? [] : argv.slice(split + 1);
const { values: options, positionals } = parseArgs({
  args: split === -1 ? argv : argv.slice(0, split),
  allowPositionals: true,
  options: {
    from: { type: "string" },
    to: { type: "string" },
    size: { type: "string", default: "256" },
    full: { type: "boolean", default: false },
    still: { type: "boolean", default: false },
    cpu: { type: "boolean", default: false },
  },
});

const setupOnly = positionals.length === 1 && positionals[0] === "setup";
const [image, audio, output] = positionals;

// Check everything cheap before starting a download measured in gigabytes.
if (!["256", "512"].includes(options.size)) fail("--size must be 256 or 512.");
for (const key of ["from", "to"]) {
  if (options[key] !== undefined && !(Number(options[key]) >= 0)) {
    fail(`--${key} must be a number of seconds.`);
  }
}
if (
  options.to !== undefined &&
  Number(options.to) <= Number(options.from ?? 0)
) {
  fail("--to must be later than --from.");
}
if (!setupOnly) {
  if (positionals.length !== 3) {
    fail(
      "Usage: node tools/sadtalker.mjs <portrait> <audio> <output.mp4> [options]",
    );
  }
  for (const file of [image, audio]) {
    if (!fs.existsSync(file)) fail(`No such file: ${file}`);
  }
  if (!/\.(png|jpe?g)$/i.test(image)) fail("The portrait must be PNG or JPEG.");
  if (!/\.mp4$/i.test(output)) fail("The output must be an .mp4 file.");
  if (fs.existsSync(output)) {
    fail(`${output} already exists. Choose another name.`);
  }
}

await install();

if (setupOnly) {
  console.log("SadTalker is ready.");
  process.exit(0);
}

const work = fs.mkdtempSync(path.join(CACHE, "job-"));
try {
  // SadTalker treats an upper-case .JPG as a video, so normalise the name.
  const portrait = path.join(
    work,
    `portrait${path.extname(image).toLowerCase()}`,
  );
  fs.copyFileSync(image, portrait);

  const speech = path.join(work, "speech.wav");
  run("ffmpeg", [
    ...["-nostdin", "-v", "error", "-i", path.resolve(audio)],
    ...(options.from !== undefined ? ["-ss", options.from] : []),
    ...(options.to !== undefined ? ["-to", options.to] : []),
    ...["-vn", "-ac", "1", "-ar", "16000", "-c:a", "pcm_s16le", speech],
  ]);

  run(
    PYTHON,
    [
      "inference.py",
      ...["--source_image", portrait, "--driven_audio", speech],
      ...["--result_dir", work, "--result_name", "clip"],
      ...["--size", options.size],
      ...["--preprocess", options.full ? "full" : "crop"],
      ...(options.still || options.full ? ["--still"] : []),
      ...(options.cpu ? ["--cpu"] : []),
      ...passThrough,
    ],
    { cwd: CODE },
  );

  // SadTalker can report a face it could not read and still exit cleanly.
  const clip = path.join(work, "clip.mp4");
  if (!fs.existsSync(clip)) {
    throw new Error("SadTalker produced no clip. Is the face clearly visible?");
  }
  fs.mkdirSync(path.dirname(path.resolve(output)), { recursive: true });
  // With --full SadTalker writes MPEG-4 Part 2, which Chrome cannot play, so
  // the clip is always converted to H.264.
  run("ffmpeg", [
    ...["-nostdin", "-v", "error", "-n", "-i", clip],
    ...["-vf", "pad=ceil(iw/2)*2:ceil(ih/2)*2"],
    ...["-c:v", "libx264", "-crf", "14", "-pix_fmt", "yuv420p"],
    ...["-c:a", "copy", path.resolve(output)],
  ]);
  console.log(`Wrote ${output}`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  fs.rmSync(work, { recursive: true, force: true });
}

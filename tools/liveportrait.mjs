/**
 * Animates a still portrait with LivePortrait: the head movement, expression
 * and lip movement of a driving video, played by the face in the picture.
 *
 * Everything runs locally: the portrait and the video never leave the machine.
 * Only the code and the model weights are downloaded, once, into
 * .cache/liveportrait.
 *
 * Usage:
 *   node tools/liveportrait.mjs setup
 *   node tools/liveportrait.mjs <portrait> <driving> <output.mp4> [-- <args>]
 *
 *   portrait  PNG or JPEG. The largest face in it is animated.
 *   driving   A video of someone performing the lines, or a .pkl motion
 *             template. Some templates come with LivePortrait, in
 *             .cache/liveportrait/repo/assets/examples/driving.
 *
 * Anything after a bare -- goes to LivePortrait's own inference.py, e.g.
 *   -- --animation-region lip
 *
 * Needs git, uv, curl, ffmpeg and ffprobe on the PATH.
 *
 * Notes:
 *
 * - LivePortrait does not listen to audio. The lips follow the driving video,
 *   so to match a narration, film someone speaking along to it.
 * - Only open a .pkl you made or that came with LivePortrait. It is a Python
 *   pickle, and a malicious one can run code.
 */

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

// Pinned so that a clip rendered next year comes from the same code and models.
const REPO = "https://github.com/KwaiVGI/LivePortrait.git";
const COMMIT = "9b294b3d0536135442ea73cb01e6cb3ca7029dd3";
const LIVEPORTRAIT =
  "https://huggingface.co/KlingTeam/LivePortrait/resolve/82a4fa6735ca58432b6ce39301b4b9ee066dea47/liveportrait";
const YUNET =
  "https://huggingface.co/opencv/face_detection_yunet/resolve/3cc26e7f1014a5ee5d74a42acee58bafc9d0a310";

// The published weights also include InsightFace models. They are left out on
// purpose: their licence rules out commercial use. See liveportrait_runner.py.
const WEIGHTS = [
  {
    file: "liveportrait/base_models/appearance_feature_extractor.pth",
    url: `${LIVEPORTRAIT}/base_models/appearance_feature_extractor.pth`,
    sha256: "5279bb8654293dbdf327030b397f107237dd9212fb11dd75b83dfb635211ceb5",
  },
  {
    file: "liveportrait/base_models/motion_extractor.pth",
    url: `${LIVEPORTRAIT}/base_models/motion_extractor.pth`,
    sha256: "251e6a94ad667a1d0c69526d292677165110ef7f0cf0f6d199f0e414e8aa0ca5",
  },
  {
    file: "liveportrait/base_models/spade_generator.pth",
    url: `${LIVEPORTRAIT}/base_models/spade_generator.pth`,
    sha256: "4780afc7909a9f84e24c01d73b31a555ef651521a1fe3b2429bd04534d992aee",
  },
  {
    file: "liveportrait/base_models/warping_module.pth",
    url: `${LIVEPORTRAIT}/base_models/warping_module.pth`,
    sha256: "2f61a6f265fe344f14132364859a78bdbbc2068577170693da57fb96d636e282",
  },
  {
    file: "liveportrait/retargeting_models/stitching_retargeting_module.pth",
    url: `${LIVEPORTRAIT}/retargeting_models/stitching_retargeting_module.pth`,
    sha256: "3652d5a3f95099141a56986aaddec92fadf0a73c87a20fac9a2c07c32b28b611",
  },
  {
    file: "liveportrait/landmark.onnx",
    url: `${LIVEPORTRAIT}/landmark.onnx`,
    sha256: "31d22a5041326c31f19b78886939a634a5aedcaa5ab8b9b951a1167595d147db",
  },
  {
    file: "yunet/face_detection_yunet_2023mar.onnx",
    url: `${YUNET}/face_detection_yunet_2023mar.onnx`,
    sha256: "8f2383e4dd3cfbb4553ea8718107fc0423210dc964f9f4280604804ed2552fa4",
  },
];

const CACHE = path.resolve(".cache/liveportrait");
const CODE = path.join(CACHE, "repo");
const RUNNER = path.join(import.meta.dirname, "liveportrait_runner.py");

const fail = (message) => {
  console.error(message);
  process.exit(1);
};

const run = (command, args, options = {}) =>
  execFileSync(command, args, { stdio: "inherit", ...options });

const runLivePortrait = (args) =>
  run("uv", ["run", "--locked", "--script", RUNNER, ...args], {
    cwd: CODE,
    env: { ...process.env, PYTORCH_ENABLE_MPS_FALLBACK: "1" },
  });

const sha256 = async (file) => {
  const hash = createHash("sha256");
  for await (const chunk of fs.createReadStream(file)) hash.update(chunk);
  return hash.digest("hex");
};

const installCode = () => {
  // A detached checkout leaves the bare commit id in .git/HEAD.
  const head = path.join(CODE, ".git/HEAD");
  if (fs.existsSync(head) && fs.readFileSync(head, "utf8").trim() === COMMIT) {
    return;
  }
  console.log("Fetching LivePortrait...");
  fs.mkdirSync(CODE, { recursive: true });
  run("git", ["init", "-q"], { cwd: CODE });
  run("git", ["fetch", "-q", "--depth", "1", REPO, COMMIT], { cwd: CODE });
  run("git", ["checkout", "-q", "--detach", COMMIT], { cwd: CODE });
};

const installWeights = async () => {
  for (const { file, url, sha256: expected } of WEIGHTS) {
    const target = path.join(CODE, "pretrained_weights", file);
    if (fs.existsSync(target)) continue;

    console.log(`Downloading ${path.basename(file)}...`);
    const part = `${target}.part`;
    fs.mkdirSync(path.dirname(target), { recursive: true });
    run("curl", ["-fL#", "--retry", "3", "-o", part, url]);
    // Most of these are pickles too, so check before LivePortrait opens them.
    if ((await sha256(part)) !== expected) {
      fs.rmSync(part);
      fail(`${path.basename(file)} does not match its checksum. Try again.`);
    }
    fs.renameSync(part, target);
  }
};

const argv = process.argv.slice(2);
const split = argv.indexOf("--");
const passThrough = split === -1 ? [] : argv.slice(split + 1);
const positionals = split === -1 ? argv : argv.slice(0, split);
const setupOnly = positionals.length === 1 && positionals[0] === "setup";
const [image, driving, output] = positionals;

// Check everything cheap before starting a download measured in gigabytes.
if (!setupOnly) {
  if (positionals.length !== 3) {
    fail(
      "Usage: node tools/liveportrait.mjs <portrait> <driving> <output.mp4> [-- <args>]",
    );
  }
  for (const file of [image, driving]) {
    if (!fs.existsSync(file)) fail(`No such file: ${file}`);
  }
  if (!/\.(png|jpe?g)$/i.test(image)) fail("The portrait must be PNG or JPEG.");
  if (!/\.mp4$/i.test(output)) fail("The output must be an .mp4 file.");
  if (fs.existsSync(output)) {
    fail(`${output} already exists. Choose another name.`);
  }
}

installCode();
await installWeights();

if (setupOnly) {
  // Installs the Python environment as a side effect.
  runLivePortrait(["--help"]);
  console.log("LivePortrait is ready.");
  process.exit(0);
}

// LivePortrait writes next to its inputs and names files after them, so it
// gets copies with plain names in a folder of its own.
const work = fs.mkdtempSync(path.join(CACHE, "job-"));
try {
  const portrait = path.join(
    work,
    `portrait${path.extname(image).toLowerCase()}`,
  );
  fs.copyFileSync(image, portrait);

  const isTemplate = /\.pkl$/i.test(driving);
  const motion = path.join(work, isTemplate ? "motion.pkl" : "motion.mp4");
  if (isTemplate) {
    fs.copyFileSync(driving, motion);
  } else {
    // LivePortrait rounds the frame rate down to a whole number, so 29.97 fps
    // footage would drift from its own audio. The project's 30 fps is safe.
    run("ffmpeg", [
      ...["-nostdin", "-v", "error", "-i", path.resolve(driving)],
      ...["-map", "0:v:0", "-map", "0:a:0?", "-r", "30"],
      ...["-c:v", "libx264", "-crf", "12", "-pix_fmt", "yuv420p"],
      ...["-vf", "pad=ceil(iw/2)*2:ceil(ih/2)*2", "-c:a", "aac", motion],
    ]);
  }

  runLivePortrait([
    ...["--source", portrait, "--driving", motion, "--output-dir", work],
    // The default shrinks the picture to 1280 px, below the video's 1920.
    ...["--source-max-dim", "1920"],
    ...passThrough,
  ]);

  fs.mkdirSync(path.dirname(path.resolve(output)), { recursive: true });
  fs.copyFileSync(
    path.join(work, "portrait--motion.mp4"),
    output,
    fs.constants.COPYFILE_EXCL,
  );
  console.log(`Wrote ${output}`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  fs.rmSync(work, { recursive: true, force: true });
}

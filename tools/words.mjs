/**
 * Word-level timing for a narration track (WhisperX).
 *
 * Usage:
 *   npm run words -- <audio> [language] [--script narration.txt] [--model large-v3]
 *                    [--out path/without/extension] [--min-pause 0.3] [--device cpu|cuda]
 *                    [--batch-size n]
 *
 * Examples:
 *   npm run words -- public/audio/gacy-narration.mp3 he
 *   npm run words -- public/audio/gacy-narration.mp3 he --script docs/gacy-script.txt
 *
 * Writes <audio without extension>.words.json next to the input (see
 * tools/ml/words.py for the format). Needs `npm run ml:setup -- whisperx` once.
 *
 * Compared with tools/transcribe.mjs (whisper.cpp, sentence-level): this gives
 * a start and end for every word, measured by forced alignment, which is what
 * captions, word-synced type and cut placement need. Both run locally.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { ffmpeg } from "./ml/ffmpeg.mjs";
import { runInEnv } from "./ml/env.mjs";

const argv = process.argv.slice(2);
const positional = [];
const passThrough = [];
let out = null;
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === "--out") {
    out = argv[++i];
  } else if (a.startsWith("--")) {
    passThrough.push(a, argv[++i]);
  } else {
    positional.push(a);
  }
}
const [input, language] = positional;
if (!input || !fs.existsSync(input)) {
  console.error("Usage: npm run words -- <audio> [language] [--script file.txt] [--model name] [--out path]");
  process.exit(1);
}
const scriptIdx = passThrough.indexOf("--script");
if (scriptIdx !== -1 && !fs.existsSync(passThrough[scriptIdx + 1])) {
  console.error(`Script not found: ${passThrough[scriptIdx + 1]}`);
  process.exit(1);
}

out ??= path.join(path.dirname(input), path.basename(input, path.extname(input)));
const work = fs.mkdtempSync(path.join(os.tmpdir(), "words-"));
const wav = path.join(work, "audio.16k.wav");

console.log("Converting audio to 16 kHz mono...");
ffmpeg(["-i", input, "-ar", "16000", "-ac", "1", "-c:a", "pcm_s16le", wav, "-y"]);

const status = runInEnv("whisperx", "tools/ml/words.py", [
  "--wav",
  wav,
  "--out",
  out,
  "--source",
  input.split(path.sep).join("/"),
  ...(language ? ["--language", language] : []),
  ...passThrough,
]);
fs.rmSync(work, { recursive: true, force: true });
process.exit(status);

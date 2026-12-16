/**
 * Shared paths and helpers for the Python-based tools (WhisperX, SAM 2).
 *
 * Each tool gets its own virtual environment under .cache/ml/<name>, because
 * their dependency trees conflict: WhisperX pins torch 2.8 and caps
 * huggingface-hub below 1.0, while the transformers release that carries
 * SAM 2 needs huggingface-hub 2.x. Keeping them apart also keeps both out of
 * the Node install, so `npm ci` and the render workflow are unaffected.
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const ML_CACHE = path.join(ROOT, ".cache/ml");

/** The environments this repo knows how to build. */
export const ENVS = {
  whisperx: {
    requirements: "tools/ml/requirements/whisperx.txt",
    torch: ["torch==2.8.0", "torchaudio==2.8.0", "torchvision==0.23.0"],
    python: { min: [3, 10], max: [3, 13] },
    // WhisperX splits sentences with NLTK's punkt tables, which are data, not
    // a pip package. Fetched into the environment so alignment works offline.
    postInstall: [
      "import nltk, sys, os",
      "d = os.path.join(sys.prefix, 'nltk_data')",
      "try:",
      "    nltk.data.find('tokenizers/punkt_tab/english/', paths=[d])",
      "    sys.exit(0)",
      "except LookupError:",
      "    pass",
      "ok = nltk.download('punkt_tab', download_dir=d, quiet=True)",
      "sys.exit(0 if ok else 3)",
    ].join("\n"),
    postInstallHelp:
      "Could not download NLTK's punkt_tab data. Behind an HTTP proxy, NLTK refuses to download unless\n" +
      "you opt in, because it cannot rule out the proxy redirecting to internal addresses. If the proxy\n" +
      "is your organisation's own, set NLTK_ALLOW_PROXIED_URLOPEN=1 and run the setup again.",
  },
  sam2: {
    requirements: "tools/ml/requirements/sam2.txt",
    torch: ["torch==2.8.0", "torchvision==0.23.0"],
    python: { min: [3, 12], max: [3, 13] },
  },
};

export const venvDir = (name) => path.join(ML_CACHE, name);

export const venvPython = (name) =>
  process.platform === "win32"
    ? path.join(venvDir(name), "Scripts", "python.exe")
    : path.join(venvDir(name), "bin", "python");

export const isReady = (name) => fs.existsSync(path.join(venvDir(name), ".ready"));

/**
 * Runs a Python script inside one of the environments, streaming its output,
 * and returns its exit code.
 */
export const runInEnv = (name, script, args) => {
  if (!isReady(name)) {
    console.error(`The "${name}" environment is not set up. Run:\n  npm run ml:setup -- ${name}`);
    process.exit(1);
  }
  const result = spawnSync(venvPython(name), [path.join(ROOT, script), ...args], {
    stdio: "inherit",
    env: { ...process.env, PYTHONUNBUFFERED: "1" },
  });
  return result.status ?? 1;
};

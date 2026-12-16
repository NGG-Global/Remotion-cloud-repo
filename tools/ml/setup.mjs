/**
 * Builds the Python environments for the machine-learning tools.
 *
 * Usage:
 *   node tools/ml/setup.mjs <whisperx|sam2|all> [--cpu|--cuda] [--force]
 *
 * Creates .cache/ml/<name> (git-ignored), installs a pinned torch build for
 * the machine, then the tool's pinned requirements. The models themselves are
 * downloaded on first use and cached by Hugging Face under ~/.cache/huggingface.
 *
 * Torch build:
 *   --cuda   CUDA 12.8 wheels, for an NVIDIA GPU (Linux or Windows).
 *   --cpu    CPU-only wheels. Far smaller than the default Linux wheels, which
 *            pull several GB of CUDA libraries whether or not there is a GPU.
 *   (none)   macOS: the standard PyPI wheels (CPU, with Apple GPU support).
 *            Elsewhere: CUDA if `nvidia-smi` runs, otherwise CPU.
 *
 * Python: the first of $PYTHON, python3.13, python3.12, python3.11,
 * python3.10, python3, python (or `py -3.x` on Windows) whose version suits
 * the environment. WhisperX supports 3.10-3.13; SAM 2 needs 3.12-3.13 here
 * because the pinned numpy release requires 3.12.
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { ENVS, ROOT, venvDir, venvPython } from "./env.mjs";

const args = process.argv.slice(2);
const target = args.find((a) => !a.startsWith("--"));
const force = args.includes("--force");
const flagBackend = args.includes("--cuda") ? "cuda" : args.includes("--cpu") ? "cpu" : null;

if (!target || (target !== "all" && !ENVS[target])) {
  console.error(`Usage: node tools/ml/setup.mjs <${[...Object.keys(ENVS), "all"].join("|")}> [--cpu|--cuda] [--force]`);
  process.exit(1);
}

const TORCH_INDEX = {
  cpu: "https://download.pytorch.org/whl/cpu",
  cuda: "https://download.pytorch.org/whl/cu128",
  pypi: null,
};

const hasNvidiaGpu = () => spawnSync("nvidia-smi", ["-L"], { stdio: "ignore" }).status === 0;

const backend = flagBackend ?? (process.platform === "darwin" ? "pypi" : hasNvidiaGpu() ? "cuda" : "cpu");
if (process.platform === "darwin" && backend === "cuda") {
  console.error("CUDA wheels are not published for macOS. Omit --cuda.");
  process.exit(1);
}

const run = (cmd, cmdArgs, opts = {}) => {
  console.log(`$ ${[cmd, ...cmdArgs].join(" ")}`);
  const r = spawnSync(cmd, cmdArgs, { stdio: "inherit", cwd: ROOT, ...opts });
  if (r.status !== 0) {
    console.error(`\nFailed: ${cmd} ${cmdArgs.join(" ")}`);
    process.exit(r.status ?? 1);
  }
};

const pythonVersion = (cmd, pre) => {
  const r = spawnSync(cmd, [...pre, "-c", "import sys; print(sys.version_info[0], sys.version_info[1])"], {
    encoding: "utf8",
  });
  if (r.status !== 0 || !r.stdout) {
    return null;
  }
  return r.stdout.trim().split(" ").map(Number);
};

const cmp = (a, b) => (a[0] !== b[0] ? a[0] - b[0] : a[1] - b[1]);

const findPython = ({ min, max }) => {
  const candidates = [];
  if (process.env.PYTHON) {
    candidates.push([process.env.PYTHON, []]);
  }
  for (const minor of [13, 12, 11, 10]) {
    candidates.push([`python3.${minor}`, []]);
    if (process.platform === "win32") {
      candidates.push(["py", [`-3.${minor}`]]);
    }
  }
  candidates.push(["python3", []], ["python", []]);
  for (const [cmd, pre] of candidates) {
    const v = pythonVersion(cmd, pre);
    if (v && cmp(v, min) >= 0 && cmp(v, max) <= 0) {
      return { cmd, pre, version: v.join(".") };
    }
  }
  return null;
};

const build = (name) => {
  const spec = ENVS[name];
  const dir = venvDir(name);
  const py = findPython(spec.python);
  if (!py) {
    console.error(
      `No Python ${spec.python.min.join(".")}-${spec.python.max.join(".")} found for "${name}". ` +
        "Install one, or point $PYTHON at it.",
    );
    process.exit(1);
  }

  if (force && fs.existsSync(dir)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }

  console.log(`\n== ${name}: Python ${py.version}, torch build "${backend}", in ${path.relative(ROOT, dir)}`);
  if (!fs.existsSync(venvPython(name))) {
    fs.mkdirSync(path.dirname(dir), { recursive: true });
    run(py.cmd, [...py.pre, "-m", "venv", dir]);
  }
  fs.rmSync(path.join(dir, ".ready"), { force: true });

  const pip = (...pipArgs) => run(venvPython(name), ["-m", "pip", ...pipArgs, "--disable-pip-version-check"]);
  pip("install", "--upgrade", "pip");

  // torch first, from the index that matches the hardware, so the requirements
  // step finds it satisfied instead of pulling the default (CUDA) build.
  const index = TORCH_INDEX[backend];
  pip("install", ...spec.torch, ...(index ? ["--index-url", index] : []));
  pip("install", "-r", spec.requirements);

  if (spec.postInstall) {
    const r = spawnSync(venvPython(name), ["-c", spec.postInstall], { stdio: "inherit" });
    if (r.status !== 0) {
      console.error(`\n${spec.postInstallHelp ?? "Post-install step failed."}`);
      process.exit(1);
    }
  }

  // Record exactly what was installed, for diagnosing a later difference
  // between two machines.
  const freeze = spawnSync(venvPython(name), ["-m", "pip", "freeze"], { encoding: "utf8" });
  fs.writeFileSync(path.join(dir, "installed.txt"), freeze.stdout ?? "");
  fs.writeFileSync(
    path.join(dir, ".ready"),
    JSON.stringify({ python: py.version, backend, builtAt: new Date().toISOString() }, null, 2),
  );
  console.log(`== ${name}: ready`);
};

for (const name of target === "all" ? Object.keys(ENVS) : [target]) {
  build(name);
}

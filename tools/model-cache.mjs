/**
 * Shared by the tools that run a published AI model locally: fetches the
 * model's code at a pinned commit, and its weights checked against a hash.
 */

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

export const fail = (message) => {
  console.error(message);
  process.exit(1);
};

export const run = (command, args, options = {}) =>
  execFileSync(command, args, { stdio: "inherit", ...options });

const sha256 = async (file) => {
  const hash = createHash("sha256");
  for await (const chunk of fs.createReadStream(file)) hash.update(chunk);
  return hash.digest("hex");
};

export const fetchCode = ({ repo, commit, folder }) => {
  // A detached checkout leaves the bare commit id in .git/HEAD.
  const head = path.join(folder, ".git/HEAD");
  if (fs.existsSync(head) && fs.readFileSync(head, "utf8").trim() === commit) {
    return;
  }
  console.log(`Fetching ${repo}...`);
  fs.mkdirSync(folder, { recursive: true });
  run("git", ["init", "-q"], { cwd: folder });
  run("git", ["fetch", "-q", "--depth", "1", repo, commit], { cwd: folder });
  run("git", ["checkout", "-q", "--detach", commit], { cwd: folder });
};

export const fetchWeights = async (weights, folder) => {
  for (const { file, url, sha256: expected } of weights) {
    const target = path.join(folder, file);
    if (fs.existsSync(target)) continue;

    console.log(`Downloading ${path.basename(file)}...`);
    const part = `${target}.part`;
    fs.mkdirSync(path.dirname(target), { recursive: true });
    run("curl", ["-fL#", "--retry", "3", "-o", part, url]);
    // Many weights are pickles, which can run code when loaded, so they are
    // checked before anything opens them.
    if ((await sha256(part)) !== expected) {
      fs.rmSync(part);
      fail(`${path.basename(file)} does not match its checksum. Try again.`);
    }
    fs.renameSync(part, target);
  }
};

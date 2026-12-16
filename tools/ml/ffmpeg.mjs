/**
 * Runs the ffmpeg that ships with Remotion, so the ML tools need no separate
 * install. Calls the CLI's JavaScript entry through Node rather than `npx`,
 * which keeps it working on Windows (Node refuses to spawn .cmd shims without
 * a shell).
 */
import { spawnSync } from "node:child_process";
import path from "node:path";
import { ROOT } from "./env.mjs";

const CLI = path.join(ROOT, "node_modules/@remotion/cli/remotion-cli.js");

export const ffmpeg = (args, { quiet = true } = {}) => {
  const r = spawnSync(process.execPath, [CLI, "ffmpeg", "-hide_banner", "-loglevel", "error", ...args], {
    stdio: quiet ? ["ignore", "ignore", "inherit"] : "inherit",
    cwd: ROOT,
  });
  if (r.status !== 0) {
    console.error(`ffmpeg failed: ${args.join(" ")}`);
    process.exit(r.status ?? 1);
  }
};

export const ffprobeJson = (file) => {
  const r = spawnSync(
    process.execPath,
    [CLI, "ffprobe", "-v", "error", "-print_format", "json", "-show_streams", "-show_format", file],
    { encoding: "utf8", cwd: ROOT },
  );
  if (r.status !== 0) {
    console.error(`ffprobe failed on ${file}:\n${r.stderr}`);
    process.exit(r.status ?? 1);
  }
  return JSON.parse(r.stdout);
};

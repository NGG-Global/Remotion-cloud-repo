/**
 * Cuts the subject out of a still with SAM 2, for 2.5D parallax.
 *
 * Usage:
 *   npm run cutout -- <image> --point x,y [--point x,y] [--neg x,y]
 *                    [--box x1,y1,x2,y2] [--out dir] [--model tiny|small|base-plus|large]
 *                    [--feather px] [--plate-grow fraction]
 *
 * Example (the standing woman in Dorset Street, 1902):
 *   npm run cutout -- public/archive/dorset-street-1902.jpg --point 335,600 --point 335,430
 *
 * Coordinates are pixels of the source image. Writes subject.png, plate.png,
 * mask.png, preview.jpg and cutout.json to public/cutouts/<image name>/ unless
 * --out says otherwise; check preview.jpg before using the result. Render it
 * with <ParallaxStill> from src/media/Parallax.tsx.
 *
 * Needs `npm run ml:setup -- sam2` once. The default model is SAM 2.1 large,
 * which gives the most accurate edges; on a 4-core CPU it took 15 to 45
 * seconds per image, model loading included.
 */
import fs from "node:fs";
import path from "node:path";
import { ROOT, runInEnv } from "./ml/env.mjs";

const argv = process.argv.slice(2);
const image = argv.find((a, i) => !a.startsWith("--") && (i === 0 || !argv[i - 1].startsWith("--")));
if (!image || !fs.existsSync(image)) {
  console.error("Usage: npm run cutout -- <image> --point x,y [--neg x,y] [--box x1,y1,x2,y2] [--out dir]");
  process.exit(1);
}
const rest = argv.filter((a) => a !== image);
if (!rest.includes("--out")) {
  rest.push("--out", path.join(ROOT, "public/cutouts", path.basename(image, path.extname(image))));
}

process.exit(
  runInEnv("sam2", "tools/ml/segment.py", ["cutout", image, "--source", image.split(path.sep).join("/"), ...rest]),
);

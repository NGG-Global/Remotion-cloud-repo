/**
 * Configuration for the Remotion CLI and Studio.
 *
 * Note: these settings do not apply when rendering through the Node APIs
 * (@remotion/renderer, @remotion/lambda). Pass the equivalent options to those
 * functions directly (tools/stills.mjs and tools/profile.mjs do).
 *
 * All options: https://remotion.dev/docs/config
 * Measurements behind these choices: docs/RENDER_PERFORMANCE.md
 */

import { Config } from "@remotion/cli/config";
import { enableTailwind } from "@remotion/tailwind-v4";

Config.setRspack(true);
Config.setOverwriteOutput(true);

// Output is 720p unless a render asks for more. Every video composition is
// authored on a 1920x1080 (or 1080x1920) canvas; scaling by 2/3 renders it at
// 1280x720 through the browser's device scale factor, so layout stays the
// same and only the pixel count drops. For a 1080p file, pass --scale=1
// (`npm run render:1080p`).
Config.setScale(2 / 3);

// H.264 in an MP4 container: the safest default for review and for most
// downstream editors. Switch to "prores" for mastering (`npm run render:master`).
Config.setCodec("h264");

// Tag and convert as Rec. 709, the colour space HD players assume. The
// default (BT.601) shifts colours slightly on most players; bt709 is also
// Remotion 5's default.
Config.setColorSpace("bt709");

// Frames are captured as JPEG (much faster than PNG). At the default quality
// of 80 the JPEG step smears the documentaries' film grain and blocks dark
// gradients before H.264 ever sees them; 92 is visually equal to PNG frames
// at about 7% more render time.
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(92);

// Remotion's default is half the CPU threads. Measured on a 4-thread
// container, 3 tabs rendered about 10% faster than 2, and 4 tabs no faster
// than 3. Override per render with --concurrency, or measure with
// `npx remotion benchmark`.
Config.setConcurrency("75%");

// The OpenGL backend is left to Chrome (Remotion's default). Do not force
// "swangle" here: it routes every frame through SwiftShader's software GL
// and made every composition 6 to 9 times slower, WebGL or not. The Three.js
// scenes in JackTheRipper still render, through Chrome's own software
// fallback. On a machine where WebGL fails to start, pass --gl=swangle for
// that render only.

Config.overrideBundlerConfig(enableTailwind);

import { makePlugin } from "@motion-canvas/core";

/**
 * Reports a headless render's progress, log and result to render.mjs over
 * Vite's HMR channel, which is how the render script knows when the frames
 * are all written. Inert in the editor: it only speaks when the page was
 * opened with `?render`, which is what render.mjs does.
 *
 * The `renderer` hook is one of Motion Canvas's experimental editor hooks, so
 * the editor logs a notice that this plugin uses it. That notice is expected.
 */
const headless = () =>
  new URLSearchParams(window.location.search).has("render");

const send = (event: string, data: unknown) => {
  import.meta.hot?.send(`remotion-bridge:${event}`, data);
};

export const remotionBridge = makePlugin({
  name: "remotion-bridge",
  project(project) {
    if (!headless()) {
      return;
    }
    project.logger.onLogged.subscribe((payload) => {
      send("log", {
        level: payload.level,
        message: String(payload.message),
        stack: payload.stack,
      });
    });
  },
  renderer(renderer) {
    if (!headless()) {
      return;
    }
    send("ready", {});
    let last = -Infinity;
    renderer.onFrameChanged.subscribe((frame) => {
      if (frame - last >= 15) {
        last = frame;
        send("frame", { frame });
      }
    });
    // 0 = success, 1 = error, 2 = aborted (RendererResult).
    renderer.onFinished.subscribe((result) => send("finished", { result }));
  },
});

import { useEffect, useState } from "react";
import { staticFile, useDelayRender } from "remotion";

/**
 * Loads a JSON file from `public/` and holds the render until it has arrived,
 * so no frame is captured before the data is there.
 *
 * Used for the files the ML tools write (`*.words.json`, `cutout.json`). They
 * stay in `public/` as data rather than being imported into the bundle, so a
 * re-run of the tool is picked up without touching code.
 */
export const useStaticJson = <T>(path: string): T | null => {
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const [handle] = useState(() => delayRender(`Loading ${path}`));
  const [data, setData] = useState<T | null>(null);

  useEffect(() => {
    let live = true;
    fetch(staticFile(path))
      .then((res) => {
        if (!res.ok) {
          throw new Error(
            `${path}: HTTP ${res.status}. Was the tool that writes it run?`,
          );
        }
        return res.json() as Promise<T>;
      })
      .then((json) => {
        if (live) {
          setData(json);
          continueRender(handle);
        }
      })
      .catch((err: unknown) => cancelRender(err));
    return () => {
      live = false;
    };
  }, [path, handle, continueRender, cancelRender]);

  return data;
};

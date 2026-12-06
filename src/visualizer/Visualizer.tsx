import React from "react";
import { Film } from "./Film";
import { directScenes } from "./scenes";

/**
 * An audio-reactive film for "GBB21 Elimination" in sixteen scenes. No footage
 * and no type: every frame is drawn by shaders from the analysed track.
 */
export const Visualizer: React.FC = () => <Film director={directScenes} />;

import React from "react";
import { Film } from "../Film";
import { directBlob } from "./story";

/**
 * "GBB21 Elimination" as the life of one blob: it wakes, finds its voice,
 * gathers a crew, melts, takes off, becomes enormous and goes back to sleep.
 */
export const BlobStory: React.FC = () => <Film director={directBlob} />;

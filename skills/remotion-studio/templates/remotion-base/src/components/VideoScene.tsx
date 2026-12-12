import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile, useVideoConfig } from "remotion";
import { VideoScene as VideoSceneT } from "../lib/types";

export const VideoScene: React.FC<{ scene: VideoSceneT }> = ({ scene }) => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill>
      <OffthreadVideo
        src={staticFile(scene.src)}
        startFrom={Math.round((scene.startFromSec ?? 0) * fps)}
        muted={scene.muted ?? true}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
    </AbsoluteFill>
  );
};

import React from "react";
import { CalculateMetadataFunction, Composition, staticFile } from "remotion";
import { Main } from "./Main";
import { dims } from "./lib/formats";
import { MainProps, Project } from "./lib/types";
import projectJson from "../public/project.json";

const project = projectJson as unknown as Project;

// Width, height, fps and duration are derived from props, so any aspect/resolution/fps
// combination renders without code changes:  --props='{"aspect":"16:9","resolution":"1440p","fps":60}'
const calculateMetadata: CalculateMetadataFunction<MainProps> = async ({ props }) => {
  const { width, height } = dims(props.aspect, props.resolution);
  let captions = props.captions;
  const capFile = props.project.audio.captions;
  if (capFile) {
    try { captions = await (await fetch(staticFile(capFile))).json(); } catch { /* captions optional */ }
  }
  const lyricData: NonNullable<MainProps["lyricData"]> = {};
  for (const sc of props.project.scenes) {
    if (sc.type !== "lyrics") continue;
    try {
      const lines = await (await fetch(staticFile(sc.lines))).json();
      const words = sc.words ? await (await fetch(staticFile(sc.words))).json() : [];
      lyricData[sc.id] = { lines, words };
    } catch { /* lyrics optional */ }
  }
  const sceneEnd = Math.max(1, ...props.project.scenes.map((s) => s.startSec + s.durationSec));
  const capEnd = captions.length ? captions[captions.length - 1].endMs / 1000 + 0.6 : 0;
  const seconds = Math.max(sceneEnd, capEnd);
  return { width, height, fps: props.fps, durationInFrames: Math.round(seconds * props.fps), props: { ...props, captions, lyricData } };
};

export const Root: React.FC = () => (
  <Composition
    id="Main"
    component={Main}
    width={1080}
    height={1920}
    fps={30}
    durationInFrames={300}
    defaultProps={{ aspect: project.meta.aspect, resolution: project.meta.resolution, fps: project.meta.fps, project, captions: [] } as MainProps}
    calculateMetadata={calculateMetadata}
  />
);

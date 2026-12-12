import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useVideoConfig } from "remotion";
import { Background } from "./components/Background";
import { CtaScene } from "./components/CtaScene";
import { Hook } from "./components/Hook";
import { LyricsScene } from "./components/LyricsScene";
import { ScreenshotScene } from "./components/ScreenshotScene";
import { Subtitles } from "./components/Subtitles";
import { TextScene } from "./components/TextScene";
import { VideoScene } from "./components/VideoScene";
import { secToFrames } from "./lib/formats";
import { getTheme, Theme } from "./lib/theme";
import { MainProps, Scene } from "./lib/types";

const renderScene = (s: Scene, theme: Theme, lyricData?: MainProps["lyricData"]) => {
  switch (s.type) {
    case "hook": return <Hook scene={s} theme={theme} />;
    case "text": return <TextScene scene={s} theme={theme} />;
    case "screenshot": return <ScreenshotScene scene={s} theme={theme} />;
    case "video": return <VideoScene scene={s} />;
    case "lyrics": return <LyricsScene scene={s} theme={theme} data={lyricData?.[s.id]} />;
    case "cta": return <CtaScene scene={s} theme={theme} />;
    default: return null;
  }
};

export const Main: React.FC<MainProps> = ({ project, captions, lyricData }) => {
  const { fps, durationInFrames } = useVideoConfig();
  const theme = getTheme(project.meta);
  const a = project.audio;
  const subs = { enabled: true, ...(project.subtitles ?? {}) };
  const musicVol = a.musicVolume ?? 0.12;

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Background theme={theme} />
      {project.scenes.map((s) => (
        <Sequence key={s.id} from={secToFrames(s.startSec, fps)} durationInFrames={Math.max(1, secToFrames(s.durationSec, fps))}>
          {renderScene(s, theme, lyricData)}
        </Sequence>
      ))}
      {subs.enabled && captions.length > 0 && <Subtitles words={captions} settings={subs} theme={theme} />}
      {a.narration && <Audio src={staticFile(a.narration)} />}
      {a.music && (
        <Audio
          src={staticFile(a.music)}
          loop
          volume={(f) => interpolate(f, [0, fps * 0.6, durationInFrames - fps * 1.5, durationInFrames], [0, musicVol, musicVol, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
        />
      )}
      {(a.sfx ?? []).map((x, i) => (
        <Sequence key={i} from={secToFrames(x.atSec, fps)}>
          <Audio src={staticFile(x.file)} volume={x.volume ?? 0.8} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

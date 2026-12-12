export type AspectKey = "9:16" | "16:9" | "1:1" | "4:5";
export type ResKey = "480p" | "720p" | "1080p" | "1440p" | "2160p";
export type FpsKey = 30 | 60 | 120;

export type Word = { text: string; startMs: number; endMs: number };

export type SceneBase = { id: string; startSec: number; durationSec: number };
export type FocusBox = { x: number; y: number; w: number; h: number; atSec: number };

export type HookScene = SceneBase & {
  type: "hook";
  lines: string[];
  variant?: "punch" | "glitch" | "countdown";
};
export type TextScene = SceneBase & { type: "text"; text: string; sub?: string };
export type ScreenshotScene = SceneBase & {
  type: "screenshot";
  image: string;
  device?: "phone" | "laptop" | "desktop";
  favicon?: string;
  url?: string;
  focus?: FocusBox[];
};
export type VideoScene = SceneBase & { type: "video"; src: string; startFromSec?: number; muted?: boolean };
export type CtaScene = SceneBase & { type: "cta"; headline: string; sub?: string; logo?: string; button?: string };
export type Scene = HookScene | TextScene | ScreenshotScene | VideoScene | CtaScene;

export type Project = {
  meta: {
    title: string;
    aspect: AspectKey;
    resolution: ResKey;
    fps: FpsKey;
    theme?: string;
    colors?: { bg?: string[]; accent?: string; accent2?: string; highlight?: string };
  };
  audio: {
    narration?: string;
    captions?: string;
    music?: string;
    musicVolume?: number;
    sfx?: { file: string; atSec: number; volume?: number }[];
  };
  subtitles?: {
    enabled?: boolean;
    style?: "karaoke" | "pop" | "glow";
    position?: "lower" | "center" | "upper";
    maxWordsPerPage?: number;
    uppercase?: boolean;
  };
  scenes: Scene[];
};

export type MainProps = {
  aspect: AspectKey;
  resolution: ResKey;
  fps: FpsKey;
  project: Project;
  captions: Word[];
};

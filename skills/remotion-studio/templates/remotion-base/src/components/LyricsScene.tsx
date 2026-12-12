import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { useUnits, useSafeArea, deviceBox } from "../lib/formats";
import { prog } from "../lib/anim";
import { Theme } from "../lib/theme";
import { LyricLine, LyricsScene as LyricsSceneT, Word } from "../lib/types";
import { DeviceMockup } from "./DeviceMockup";

/**
 * Song lyrics on a realistic device screen (phone | tablet | laptop | desktop), synced to the song.
 * style "plain": big glowing karaoke lines. style "vscode": lyrics as code in an editor with a blinking cursor.
 * Timing comes from lyrics.lines.json / lyrics.words.json (media-intake), never from guesses.
 */
export const LyricsScene: React.FC<{ scene: LyricsSceneT; theme: Theme; data?: { lines: LyricLine[]; words: Word[] } }> = ({ scene, theme, data }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { u, width, height, isVertical } = useUnits();
  const safe = useSafeArea();
  const device = scene.device ?? (isVertical ? "phone" : "laptop");
  const style = scene.style ?? "plain";
  const box = deviceBox(device, width, height, u, isVertical, safe.top, safe.bottom);
  const enter = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const exit = 1 - prog(frame / fps, scene.durationSec - 0.25, scene.durationSec, (x) => x);
  const lines = data?.lines ?? [];
  const words = data?.words ?? [];
  const tMs = (scene.startSec + frame / fps) * 1000 - (scene.offsetMs ?? 0);

  let active = -1;
  lines.forEach((l, i) => { if (tMs >= l.startMs) active = i; });
  const lineH = (style === "vscode" ? 54 : 110) * u * (device === "phone" ? 0.95 : 1);
  const scrollTarget = Math.max(0, active) * lineH;
  const fontPlain = (device === "phone" ? 46 : device === "tablet" ? 52 : 56) * u;
  const fontCode = (device === "phone" ? 24 : 28) * u;

  const wordProgress = (l: LyricLine, i: number): { text: string; state: "done" | "now" | "next" }[] => {
    const ws = words.filter((w) => w.startMs >= l.startMs - 50 && w.endMs <= l.endMs + 400);
    const parts = ws.length ? ws : l.text.split(/\s+/).map((t, k, arr) => ({ text: t, startMs: l.startMs + ((l.endMs - l.startMs) * k) / arr.length, endMs: 0 }));
    return parts.map((w) => ({ text: w.text, state: i < active ? "done" : i > active ? "next" : tMs >= w.startMs ? "done" : "next" }));
  };

  const screen = (
    <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", background: style === "vscode" ? "#0d1117" : `linear-gradient(160deg, ${theme.bg[0]}, ${theme.bg[1]})` }}>
      {(scene.title || scene.artist) && style === "plain" && (
        <div style={{ position: "absolute", top: 18 * u, left: 0, right: 0, textAlign: "center", fontFamily: theme.fontBody, color: "#fff9", fontWeight: 700, fontSize: 20 * u, zIndex: 2 }}>
          {scene.title} {scene.artist ? `· ${scene.artist}` : ""}
        </div>
      )}
      {style === "vscode" && (
        <div style={{ height: 38 * u, background: "#161b22", display: "flex", alignItems: "center", padding: `0 ${14 * u}px`, gap: 10 * u, fontFamily: "Consolas, monospace", fontSize: 18 * u, color: "#8b949e", borderBottom: "1px solid #30363d" }}>
          <span style={{ color: "#58a6ff" }}>{scene.codeLang ?? "lyrics.ts"}</span><span>{scene.title ? `· ${scene.title}` : ""}</span>
        </div>
      )}
      <div style={{ position: "absolute", left: 0, right: 0, top: style === "vscode" ? 38 * u : 0, bottom: 0, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: "42%", transform: `translateY(${-scrollTarget}px)`, transition: "none" }}>
          {lines.map((l, i) => {
            const dist = Math.abs(i - active);
            const isNow = i === active;
            const op = Math.max(0.12, 1 - dist * 0.32);
            if (style === "vscode") {
              return (
                <div key={i} style={{ height: lineH, display: "flex", alignItems: "center", padding: `0 ${18 * u}px`, fontFamily: "Consolas, 'Cascadia Code', monospace", fontSize: fontCode, opacity: op, background: isNow ? "#1f6feb22" : "transparent", borderLeft: isNow ? `${3 * u}px solid ${theme.accent}` : `${3 * u}px solid transparent` }}>
                  <span style={{ color: "#484f58", width: 54 * u }}>{String(i + 1).padStart(2, "0")}</span>
                  <span style={{ color: "#ff7b72" }}>const&nbsp;</span><span style={{ color: "#d2a8ff" }}>l{i + 1}</span><span style={{ color: "#c9d1d9" }}>&nbsp;=&nbsp;</span>
                  <span style={{ color: "#a5d6ff" }}>"{wordProgress(l, i).map((w, k) => <span key={k} style={{ color: w.state === "done" && isNow ? theme.accent : undefined, textShadow: w.state === "done" && isNow ? `0 0 ${14 * u}px ${theme.accent}` : "none" }}>{w.text}{" "}</span>)}"</span>
                  {isNow && Math.floor((frame / fps) * 2) % 2 === 0 && <span style={{ width: 3 * u, height: fontCode * 1.1, background: theme.accent, marginLeft: 6 * u }} />}
                </div>
              );
            }
            return (
              <div key={i} style={{ height: lineH, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", padding: `0 ${28 * u}px`, fontFamily: theme.fontBody, fontWeight: 900, fontSize: fontPlain, lineHeight: 1.1, opacity: op, transform: `scale(${isNow ? 1 : 0.88})` }}>
                <span>
                  {wordProgress(l, i).map((w, k) => (
                    <span key={k} style={{ color: w.state === "done" ? (isNow ? theme.accent : "#fff") : "#ffffff77", textShadow: isNow && w.state === "done" ? `0 0 ${24 * u}px ${theme.accent}` : "none" }}>{w.text}{" "}</span>
                  ))}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: exit, paddingBottom: safe.bottom * 0.3 }}>
      <div style={{ transform: `scale(${0.9 + 0.1 * enter}) translateY(${(1 - enter) * 70 * u}px)` }}>
        <DeviceMockup device={device} width={box.outerW} height={box.outerH} u={u} theme={theme}>
          {screen}
        </DeviceMockup>
      </div>
    </AbsoluteFill>
  );
};

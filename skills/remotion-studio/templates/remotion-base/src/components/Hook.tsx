import React from "react";
import { AbsoluteFill, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { useUnits, useSafeArea } from "../lib/formats";
import { prog } from "../lib/anim";
import { Theme } from "../lib/theme";
import { HookScene } from "../lib/types";

/**
 * The first 10 seconds. Each line is one beat: flash + punch-in + shake, colour change,
 * background zoom pulse and a progress bar. All timing is in seconds (fps independent).
 */
export const Hook: React.FC<{ scene: HookScene; theme: Theme }> = ({ scene, theme }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const { u } = useUnits();
  const safe = useSafeArea();
  const t = frame / fps;
  const n = Math.max(1, scene.lines.length);
  const beatLen = scene.durationSec / n;
  const i = Math.min(n - 1, Math.floor(t / beatLen));
  const bt = t - i * beatLen; // time inside the beat
  const line = scene.lines[i] ?? "";
  const variant = scene.variant ?? "punch";
  const colors = [theme.text, theme.accent, theme.highlight, theme.accent2];
  const color = colors[i % colors.length];

  const pop = spring({ frame: Math.round(bt * fps), fps, config: { damping: 9, stiffness: 190, mass: 0.7 } });
  const scale = 0.55 + 0.45 * pop + (1 - prog(bt, 0, 0.18)) * 0.12;
  const shakeAmt = (1 - prog(bt, 0, 0.35)) * 26 * u;
  const seed = Math.floor(bt * 60);
  const sx = (random(`sx${i}-${seed}`) - 0.5) * shakeAmt;
  const sy = (random(`sy${i}-${seed}`) - 0.5) * shakeAmt;
  const rot = (random(`r${i}`) - 0.5) * 5 * (1 - prog(bt, 0, 0.5));
  const flash = (1 - prog(bt, 0, 0.14)) * (i === 0 ? 0.9 : 0.55);
  const pulse = 1 + 0.06 * Math.sin(t * Math.PI * 2 * 2) + prog(t, 0, scene.durationSec) * 0.08;
  const out = 1 - prog(bt, beatLen - 0.12, beatLen, (x) => x);
  const size = Math.max(70, Math.min(150, 150 - (line.length - 8) * 3.2)) * u;
  const glitch = variant === "glitch" && bt < 0.4;
  const textStyle: React.CSSProperties = {
    fontFamily: theme.fontDisplay, fontSize: size, lineHeight: 1.05, textAlign: "center", textTransform: "uppercase",
    color, WebkitTextStroke: `${5 * u}px rgba(0,0,0,0.85)`, paintOrder: "stroke fill",
    textShadow: glitch
      ? `${8 * u}px 0 ${theme.accent2}, ${-8 * u}px 0 ${theme.accent}`
      : `0 ${10 * u}px ${40 * u}px ${color}88, 0 ${6 * u}px 0 rgba(0,0,0,0.5)`,
    letterSpacing: 2 * u,
  };
  const remaining = Math.max(0, Math.ceil(scene.durationSec - t));

  return (
    <AbsoluteFill style={{ transform: `scale(${pulse})` }}>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: `0 ${safe.left}px` }}>
        <div style={{ ...textStyle, opacity: out, transform: `translate(${sx}px, ${sy - 40 * u}px) scale(${scale}) rotate(${rot}deg)` }}>
          {line}
        </div>
      </AbsoluteFill>
      {variant === "countdown" && (
        <div style={{ position: "absolute", top: safe.top, right: safe.right, fontFamily: theme.fontDisplay, fontSize: 120 * u, color: theme.highlight, WebkitTextStroke: `${4 * u}px #000`, paintOrder: "stroke fill" }}>
          {remaining}
        </div>
      )}
      <AbsoluteFill style={{ backgroundColor: "#fff", opacity: flash, mixBlendMode: "overlay" }} />
      <div style={{ position: "absolute", left: safe.left, right: safe.right, bottom: safe.bottom * 0.55, height: 12 * u, borderRadius: 99, background: "rgba(255,255,255,0.18)" }}>
        <div style={{ width: `${(t / scene.durationSec) * 100}%`, height: "100%", borderRadius: 99, background: `linear-gradient(90deg, ${theme.accent}, ${theme.accent2})` }} />
      </div>
      <div style={{ position: "absolute", width, height, pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};

import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { useUnits, useSafeArea } from "../lib/formats";
import { prog } from "../lib/anim";
import { Theme } from "../lib/theme";
import { TextScene as TextSceneT } from "../lib/types";

/** Kinetic text. Wrap a word in *asterisks* to highlight it with the accent colour. */
export const TextScene: React.FC<{ scene: TextSceneT; theme: Theme }> = ({ scene, theme }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { u, isVertical } = useUnits();
  const safe = useSafeArea();
  const t = frame / fps;
  const words = scene.text.split(/\s+/).filter(Boolean);
  const size = (isVertical ? 112 : 96) * u * (words.length > 6 ? 0.8 : 1);
  const exit = 1 - prog(t, scene.durationSec - 0.2, scene.durationSec, (x) => x);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: `0 ${safe.left}px`, opacity: exit }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: `${12 * u}px ${24 * u}px`, maxWidth: "100%" }}>
        {words.map((w, i) => {
          const hl = /^\*.*\*[.,!?]*$/.test(w);
          const label = w.replace(/\*/g, "");
          const s = spring({ frame: Math.max(0, frame - Math.round(i * 0.07 * fps)), fps, config: { damping: 11, stiffness: 170 } });
          return (
            <span key={i} style={{
              fontFamily: theme.fontBody, fontWeight: 900, fontSize: size, textTransform: "uppercase",
              color: hl ? theme.highlight : theme.text, transform: `translateY(${(1 - s) * 60 * u}px) scale(${0.6 + 0.4 * s})`,
              opacity: Math.min(1, s * 1.5), WebkitTextStroke: `${4 * u}px rgba(0,0,0,0.7)`, paintOrder: "stroke fill",
              textShadow: hl ? `0 0 ${36 * u}px ${theme.highlight}99` : "none",
            }}>{label}</span>
          );
        })}
      </div>
      {scene.sub && (
        <div style={{ marginTop: 40 * u, fontFamily: theme.fontBody, fontWeight: 600, fontSize: 44 * u, color: theme.accent, opacity: prog(t, 0.5, 0.9), textAlign: "center" }}>
          {scene.sub}
        </div>
      )}
    </AbsoluteFill>
  );
};

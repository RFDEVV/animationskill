import React from "react";
import { AbsoluteFill, Img, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { useUnits, useSafeArea } from "../lib/formats";
import { prog } from "../lib/anim";
import { Theme } from "../lib/theme";
import { CtaScene as CtaSceneT } from "../lib/types";

export const CtaScene: React.FC<{ scene: CtaSceneT; theme: Theme }> = ({ scene, theme }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { u } = useUnits();
  const safe = useSafeArea();
  const t = frame / fps;
  const pop = spring({ frame, fps, config: { damping: 10, stiffness: 150 } });
  const breathe = 1 + 0.035 * Math.sin(t * Math.PI * 2 * 1.2);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", gap: 44 * u, padding: `0 ${safe.left}px` }}>
      {scene.logo && (
        <div style={{ width: 280 * u, height: 280 * u, borderRadius: 64 * u, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${pop})`, boxShadow: `0 0 ${90 * u}px ${theme.accent}99` }}>
          <Img src={staticFile(scene.logo)} style={{ width: "62%", height: "62%", objectFit: "contain" }} />
        </div>
      )}
      <div style={{ fontFamily: theme.fontDisplay, fontSize: 130 * u, color: theme.text, textTransform: "uppercase", textAlign: "center", lineHeight: 1.05, opacity: prog(t, 0.15, 0.5), transform: `translateY(${(1 - prog(t, 0.15, 0.5)) * 50 * u}px)`, WebkitTextStroke: `${5 * u}px rgba(0,0,0,.7)`, paintOrder: "stroke fill" }}>
        {scene.headline}
      </div>
      <div style={{ transform: `scale(${breathe})`, opacity: prog(t, 0.45, 0.8), padding: `${22 * u}px ${58 * u}px`, borderRadius: 999, background: `linear-gradient(90deg, ${theme.accent}, ${theme.accent2})`, color: "#0b0b12", fontFamily: theme.fontBody, fontWeight: 900, fontSize: 60 * u }}>
        {scene.button ?? scene.sub ?? ""}
      </div>
      {scene.button && scene.sub && (
        <div style={{ fontFamily: theme.fontBody, fontWeight: 800, fontSize: 52 * u, color: theme.accent, opacity: prog(t, 0.7, 1.0) }}>{scene.sub}</div>
      )}
    </AbsoluteFill>
  );
};

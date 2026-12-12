import React from "react";
import { AbsoluteFill, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { useUnits } from "../lib/formats";
import { prog } from "../lib/anim";
import { Theme } from "../lib/theme";
import { IconName, SvgIcon } from "./SvgIcon";

export type GagKind = "jumpscare" | "record_scratch" | "meme_zoom" | "plot_twist";

/**
 * Short, punchy comedic / jumpscare pattern-interrupt overlay.
 * Place inside a <Sequence from={...} durationInFrames={Math.round(0.65 * fps)}>
 */
export const GagOverlay: React.FC<{
  kind: GagKind;
  label: string;
  icon?: IconName;
  theme: Theme;
  durationSec?: number;
}> = ({ kind, label, icon = "skull", theme, durationSec = 0.65 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { u } = useUnits();
  const t = frame / fps;

  const pop = spring({ frame, fps, config: { damping: 8, stiffness: 280, mass: 0.6 } });
  const exit = 1 - prog(t, durationSec - 0.12, durationSec, (x) => x);
  const seed = Math.floor(t * 60);
  const shake = kind === "jumpscare" ? (1 - prog(t, 0, 0.4)) * 34 * u : 0;
  const sx = (random(`gx-${seed}`) - 0.5) * shake;
  const sy = (random(`gy-${seed}`) - 0.5) * shake;
  const flash = kind === "jumpscare" ? (1 - prog(t, 0, 0.12)) * 0.78 : 0;

  const bg =
    kind === "jumpscare"
      ? "rgba(180, 12, 36, 0.28)"
      : kind === "record_scratch"
        ? "rgba(10, 10, 18, 0.55)"
        : "transparent";

  return (
    <AbsoluteFill
      style={{
        backgroundColor: bg,
        justifyContent: "center",
        alignItems: "center",
        opacity: exit,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 18 * u,
          transform: `translate(${sx}px, ${sy}px) scale(${0.6 + 0.55 * pop}) rotate(${kind === "record_scratch" ? -4 : 0}deg)`,
          background: kind === "jumpscare" ? "#190710" : "#160d29",
          border: `${5 * u}px solid ${kind === "jumpscare" ? "#ff2d55" : theme.accent}`,
          borderRadius: 36 * u,
          padding: `${26 * u}px ${38 * u}px`,
          boxShadow: `0 ${20 * u}px ${70 * u}px rgba(0,0,0,0.8)`,
        }}
      >
        <SvgIcon name={icon} size={86 * u} color={kind === "jumpscare" ? "#ff2d55" : theme.accent} />
        <div
          style={{
            fontFamily: theme.fontDisplay,
            fontSize: 54 * u,
            color: "#ffffff",
            textAlign: "center",
            textTransform: "uppercase",
            letterSpacing: 1.5 * u,
          }}
        >
          {label}
        </div>
      </div>
      {flash > 0.01 && <AbsoluteFill style={{ backgroundColor: "#fff", opacity: flash, mixBlendMode: "overlay" }} />}
    </AbsoluteFill>
  );
};

import React from "react";
import { AbsoluteFill, random, useCurrentFrame, useVideoConfig } from "remotion";
import { Theme } from "../lib/theme";

/** Animated gradient + drifting glow orbs. Pure transform/opacity, cheap at 4K/120fps. */
export const Background: React.FC<{ theme: Theme }> = ({ theme }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const angle = 160 + Math.sin(t * 0.4) * 25;
  const orbs = [0, 1, 2, 3].map((i) => {
    const r = random(`orb-${i}`);
    const size = Math.min(width, height) * (0.6 + r * 0.5);
    const x = width * (0.15 + 0.7 * random(`ox-${i}`)) + Math.sin(t * (0.3 + r * 0.3) + i) * width * 0.08;
    const y = height * (0.1 + 0.8 * random(`oy-${i}`)) + Math.cos(t * (0.25 + r * 0.3) + i) * height * 0.05;
    return { size, x, y, color: i % 2 ? theme.accent2 : theme.accent };
  });
  return (
    <AbsoluteFill style={{ background: `linear-gradient(${angle}deg, ${theme.bg.join(", ")})` }}>
      {orbs.map((o, i) => (
        <div
          key={i}
          style={{
            position: "absolute", left: o.x - o.size / 2, top: o.y - o.size / 2, width: o.size, height: o.size,
            borderRadius: "50%", opacity: 0.22,
            background: `radial-gradient(circle, ${o.color} 0%, transparent 65%)`,
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

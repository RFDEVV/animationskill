import React, { useEffect, useState } from "react";
import { AbsoluteFill, cancelRender, continueRender, delayRender, Img, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { useUnits, useSafeArea } from "../lib/formats";
import { easeInOut, prog } from "../lib/anim";
import { Theme } from "../lib/theme";
import { ScreenshotScene as ScreenshotSceneT } from "../lib/types";
import { DeviceMockup } from "./DeviceMockup";

type Cam = { t: number; s: number; cx: number; cy: number };
const clampAxis = (v: number, viewport: number, content: number) =>
  content <= viewport ? (viewport - content) / 2 : Math.min(0, Math.max(viewport - content, v));

const useImageSize = (src: string) => {
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const [handle] = useState(() => delayRender(`image size ${src}`));
  useEffect(() => {
    const img = new window.Image();
    img.onload = () => { setSize({ w: img.naturalWidth, h: img.naturalHeight }); continueRender(handle); };
    img.onerror = () => cancelRender(new Error(`Cannot load ${src}`));
    img.src = src;
  }, [src, handle]);
  return size;
};

/**
 * Shows a REAL captured screenshot inside a realistic Phone, Tablet, Laptop, or Desktop PC frame.
 */
export const ScreenshotScene: React.FC<{ scene: ScreenshotSceneT; theme: Theme }> = ({ scene, theme }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { u, width, height, isVertical } = useUnits();
  const safe = useSafeArea();
  const t = frame / fps;
  const src = staticFile(scene.image);
  const size = useImageSize(src);
  const enter = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const exit = 1 - prog(t, scene.durationSec - 0.25, scene.durationSec, (x) => x);

  const device = scene.device ?? (isVertical ? "phone" : "laptop");
  const maxH = Math.min(height - safe.top - safe.bottom * 0.7, height * 0.8);
  const outerW =
    device === "phone" ? (isVertical ? 520 * u : 420 * u)
    : device === "tablet" ? (isVertical ? width * 0.86 : Math.min(width * 0.5, maxH * 0.76))
    : isVertical ? width * 0.92 : width * 0.78;
  const outerH =
    device === "phone" ? (isVertical ? 900 * u : 760 * u)
    : device === "tablet" ? Math.min(maxH, outerW * 1.34)
    : Math.min(height - safe.top - safe.bottom * 0.7, isVertical ? 640 * u : height * 0.78);
  const vw = device === "phone" ? outerW - 26 * u : device === "tablet" ? outerW - 48 * u : device === "laptop" ? outerW * 0.88 - 24 * u : outerW - 28 * u;
  const vh = device === "phone" ? outerH - 104 * u : device === "tablet" ? outerH - 48 * u - 72 * u : outerH * 0.82 - 70 * u;

  if (!size) return null;
  const W = vw, H = (size.h / size.w) * W;

  const cyTop = vh / 2 / H, cyBot = 1 - vh / 2 / H;
  const cams: Cam[] = [{ t: 0.4, s: 1, cx: 0.5, cy: Math.min(cyTop, 0.5) }];
  if (scene.focus?.length) {
    for (const f of [...scene.focus].sort((a, b) => a.atSec - b.atSec)) {
      const s = Math.min(3.0, Math.max(1, 0.85 * Math.min(vw / (f.w * W), vh / (f.h * H))));
      cams.push({ t: f.atSec, s, cx: f.x + f.w / 2, cy: f.y + f.h / 2 });
    }
  } else if (H > vh) {
    cams.push({ t: Math.max(1, scene.durationSec - 0.8), s: 1, cx: 0.5, cy: Math.max(cyTop, cyBot) });
  }
  let cam = cams[0];
  for (let i = 0; i < cams.length - 1; i++) {
    if (t >= cams[i].t) {
      const a = cams[i], b = cams[i + 1];
      const p = prog(t, a.t, b.t - 0.001 > a.t ? b.t : a.t + 0.8, easeInOut);
      cam = { t, s: a.s + (b.s - a.s) * p, cx: a.cx + (b.cx - a.cx) * p, cy: a.cy + (b.cy - a.cy) * p };
    }
  }
  if (cams.length > 1 && t >= cams[cams.length - 1].t) cam = cams[cams.length - 1];
  const tx = clampAxis(vw / 2 - cam.cx * W * cam.s, vw, W * cam.s);
  const ty = clampAxis(vh / 2 - cam.cy * H * cam.s, vh, H * cam.s);

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: exit, paddingBottom: safe.bottom * 0.35 }}>
      <div style={{ transform: `scale(${0.9 + 0.1 * enter}) translateY(${(1 - enter) * 70 * u}px)` }}>
        <DeviceMockup device={device} width={outerW} height={outerH} u={u} url={scene.url} favicon={scene.favicon} theme={theme}>
          <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", background: "#fff" }}>
            <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: "0 0", transform: `translate(${tx}px, ${ty}px) scale(${cam.s})`, willChange: "transform" }}>
              <Img src={src} style={{ width: W, height: H, display: "block" }} />
              {scene.focus?.map((f, i) => {
                const p = prog(t, f.atSec - 0.2, f.atSec + 0.25);
                return <div key={i} style={{ position: "absolute", left: f.x * W, top: f.y * H, width: f.w * W, height: f.h * H, border: `${6 * u / cam.s}px solid ${theme.accent2}`, borderRadius: 14 * u / cam.s, opacity: p * (1 - prog(t, f.atSec + 2.2, f.atSec + 2.6)), boxShadow: `0 0 ${30 * u / cam.s}px ${theme.accent2}` }} />;
              })}
            </div>
          </div>
        </DeviceMockup>
      </div>
    </AbsoluteFill>
  );
};

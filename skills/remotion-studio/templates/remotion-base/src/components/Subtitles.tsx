import React, { useMemo } from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { useUnits, useSafeArea } from "../lib/formats";
import { Theme } from "../lib/theme";
import { Project, Word } from "../lib/types";

type Page = { words: Word[]; startMs: number; endMs: number };

export const buildPages = (words: Word[], maxWords: number): Page[] => {
  const pages: Word[][] = [];
  let cur: Word[] = [];
  words.forEach((w, i) => {
    const prev = words[i - 1];
    if (cur.length && prev && w.startMs - prev.endMs > 450) { pages.push(cur); cur = []; }
    cur.push(w);
    if (cur.length >= maxWords || (/[.!?,;:]$/.test(w.text) && cur.length >= 2)) { pages.push(cur); cur = []; }
  });
  if (cur.length) pages.push(cur);
  return pages.map((ws, i) => {
    const next = pages[i + 1]?.[0];
    const last = ws[ws.length - 1];
    return { words: ws, startMs: ws[0].startMs, endMs: next ? Math.min(next.startMs, last.endMs + 600) : last.endMs + 400 };
  });
};

/**
 * Word-synced captions. styles: karaoke (pill on active word), pop (words pop in), glow (neon).
 * Timing comes from captions.json (real word timestamps), never estimated.
 */
export const Subtitles: React.FC<{ words: Word[]; settings: NonNullable<Project["subtitles"]>; theme: Theme }> = ({ words, settings, theme }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { u, isVertical } = useUnits();
  const safe = useSafeArea();
  const style = settings.style ?? "karaoke";
  const maxWords = settings.maxWordsPerPage ?? (isVertical ? 4 : 7);
  const upper = settings.uppercase ?? true;
  const pages = useMemo(() => buildPages(words, maxWords), [words, maxWords]);
  const tMs = (frame / fps) * 1000;
  const page = pages.find((p) => tMs >= p.startMs - 40 && tMs < p.endMs);
  if (!page) return null;
  const pos = settings.position ?? "lower";
  const topPct = pos === "center" ? 50 : pos === "upper" ? 24 : isVertical ? 72 : 85;
  const pageFrame = Math.max(0, frame - Math.round(((page.startMs - 40) / 1000) * fps));
  const pageIn = spring({ frame: pageFrame, fps, config: { damping: 13, stiffness: 220 } });
  const fontSize = (isVertical ? 76 : 60) * u;
  let active = -1;
  page.words.forEach((w, i) => { if (tMs >= w.startMs) active = i; });

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: safe.left, right: safe.right, top: `${topPct}%`, transform: `translateY(-50%) scale(${0.85 + 0.15 * pageIn})`, opacity: Math.min(1, pageIn * 1.4), display: "flex", flexWrap: "wrap", justifyContent: "center", gap: `${8 * u}px ${18 * u}px` }}>
        {page.words.map((w, i) => {
          const isActive = i === active;
          const spoken = i < active;
          if (style === "pop" && i > active) return null;
          const wp = spring({ frame: Math.max(0, frame - Math.round((w.startMs / 1000) * fps)), fps, config: { damping: 9, stiffness: 260, mass: 0.6 } });
          const base: React.CSSProperties = {
            fontFamily: theme.fontBody, fontWeight: 900, fontSize, lineHeight: 1.12,
            textTransform: upper ? "uppercase" : "none", display: "inline-block",
            WebkitTextStroke: `${(style === "glow" ? 3 : 7) * u}px rgba(0,0,0,0.9)`, paintOrder: "stroke fill",
            textShadow: `0 ${6 * u}px ${18 * u}px rgba(0,0,0,.6)`,
          };
          if (style === "karaoke") {
            Object.assign(base, {
              color: isActive ? "#0b0b12" : spoken ? theme.text : `${theme.text}99`,
              background: isActive ? theme.accent : "transparent", borderRadius: 18 * u, padding: `0 ${14 * u}px`,
              WebkitTextStroke: isActive ? "0px transparent" : base.WebkitTextStroke,
              transform: `scale(${isActive ? 1.1 : 1})`, textShadow: isActive ? "none" : base.textShadow,
            });
          } else if (style === "pop") {
            Object.assign(base, { color: isActive ? theme.highlight : theme.text, transform: `scale(${0.5 + 0.5 * wp + (isActive ? 0.12 : 0)})` });
          } else {
            Object.assign(base, {
              color: isActive ? theme.accent : theme.text,
              textShadow: isActive ? `0 0 ${14 * u}px ${theme.accent}, 0 0 ${38 * u}px ${theme.accent}, 0 0 ${80 * u}px ${theme.accent2}` : base.textShadow,
              transform: `scale(${isActive ? 1.08 : 1})`,
            });
          }
          return <span key={i} style={base}>{w.text}</span>;
        })}
      </div>
    </AbsoluteFill>
  );
};

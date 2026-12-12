import { loadFont as loadPoppins } from "@remotion/google-fonts/Poppins";
import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import { Project } from "./types";

const poppins = loadPoppins("normal", { weights: ["600", "800", "900"], subsets: ["latin", "latin-ext"] });
const anton = loadAnton();

export type Theme = {
  bg: string[]; accent: string; accent2: string; highlight: string; text: string;
  fontBody: string; fontDisplay: string;
};

const THEMES: Record<string, Omit<Theme, "fontBody" | "fontDisplay">> = {
  neon: { bg: ["#0b0620", "#1a0b4d", "#3b0f6e"], accent: "#00f0ff", accent2: "#ff2d95", highlight: "#ffe600", text: "#ffffff" },
  sunset: { bg: ["#1a0a14", "#4a1230", "#b8341f"], accent: "#ffb703", accent2: "#ff4d6d", highlight: "#ffffff", text: "#ffffff" },
  mint: { bg: ["#041a17", "#0a3d36", "#0f6b5c"], accent: "#7cffcb", accent2: "#fffb7a", highlight: "#ff6b9d", text: "#ffffff" },
  gold: { bg: ["#0a0a0a", "#1a1405", "#2b2108"], accent: "#ffd166", accent2: "#ffffff", highlight: "#ff5d73", text: "#ffffff" },
};

export const getTheme = (meta: Project["meta"]): Theme => {
  const base = THEMES[meta.theme ?? "neon"] ?? THEMES.neon;
  const c = meta.colors ?? {};
  return {
    ...base,
    bg: c.bg ?? base.bg,
    accent: c.accent ?? base.accent,
    accent2: c.accent2 ?? base.accent2,
    highlight: c.highlight ?? base.highlight,
    fontBody: poppins.fontFamily,
    fontDisplay: `${anton.fontFamily}, ${poppins.fontFamily}`,
  };
};

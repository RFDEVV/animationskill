import { useVideoConfig } from "remotion";
import { AspectKey, ResKey } from "./types";

const SHORT_SIDE: Record<ResKey, number> = { "480p": 480, "720p": 720, "1080p": 1080, "1440p": 1440, "2160p": 2160 };
const even = (n: number) => Math.round(n / 2) * 2;

/** resolution = short side of the frame, so it works for every aspect ratio. */
export const dims = (aspect: AspectKey, res: ResKey) => {
  const short = SHORT_SIDE[res];
  const [aw, ah] = aspect.split(":").map(Number);
  return aw >= ah
    ? { width: even((short * aw) / ah), height: short }
    : { width: short, height: even((short * ah) / aw) };
};

/** Scale unit: 1u = 1px on a 1080-short-side frame. Multiply design sizes by u. */
export const useUnits = () => {
  const { width, height } = useVideoConfig();
  const u = Math.min(width, height) / 1080;
  return { u, width, height, isVertical: height > width * 1.05 };
};

/** Platform-UI safe area in px (9:16 keeps top 12%, bottom 22%, right 12% free). */
export const useSafeArea = () => {
  const { width, height, isVertical } = useUnits();
  return isVertical
    ? { top: height * 0.12, bottom: height * 0.22, left: width * 0.06, right: width * 0.12 }
    : { top: height * 0.06, bottom: height * 0.08, left: width * 0.05, right: width * 0.05 };
};

export const secToFrames = (sec: number, fps: number) => Math.max(0, Math.round(sec * fps));

export type DeviceName = "phone" | "tablet" | "laptop" | "desktop";

/** Outer size of a device frame and the size of its usable screen area (px). */
export const deviceBox = (device: DeviceName, width: number, height: number, u: number, isVertical: boolean, safeTop: number, safeBottom: number) => {
  const maxH = Math.min(height - safeTop - safeBottom * 0.7, height * 0.8);
  const outerW =
    device === "phone" ? (isVertical ? 520 * u : 420 * u)
    : device === "tablet" ? (isVertical ? width * 0.86 : Math.min(width * 0.5, maxH * 0.76))
    : isVertical ? width * 0.92 : width * 0.78;
  const outerH =
    device === "phone" ? (isVertical ? 900 * u : 760 * u)
    : device === "tablet" ? Math.min(maxH, outerW * 1.34)
    : Math.min(height - safeTop - safeBottom * 0.7, isVertical ? 640 * u : height * 0.78);
  const vw = device === "phone" ? outerW - 26 * u : device === "tablet" ? outerW - 48 * u : device === "laptop" ? outerW * 0.88 - 24 * u : outerW - 28 * u;
  const vh = device === "phone" ? outerH - 104 * u : device === "tablet" ? outerH - 48 * u - 72 * u : outerH * 0.82 - 70 * u;
  return { outerW, outerH, vw, vh };
};

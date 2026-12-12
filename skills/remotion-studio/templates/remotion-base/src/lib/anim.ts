import { Easing, interpolate } from "remotion";

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Progress 0..1 between two times in seconds, with easing. */
export const prog = (tSec: number, from: number, to: number, ease: (n: number) => number = Easing.out(Easing.cubic)) =>
  interpolate(tSec, [from, to], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });

export const easeInOut = Easing.inOut(Easing.cubic);
export const overshoot = Easing.out(Easing.back(2.2));

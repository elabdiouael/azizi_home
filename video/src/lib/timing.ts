import beats from "../data/beats.json";

export type Beats = { bpm: number; beats: number[]; downbeats: number[]; duration: number };
export const BEATS = beats as Beats;
const B = BEATS.beats.filter((b) => b >= -0.05).map((b) => Math.max(0, b));
const D = BEATS.downbeats.filter((b) => b >= -0.05).map((b) => Math.max(0, b));
export const BEAT_SEC = 60 / BEATS.bpm;

const nearest = (arr: number[], t: number) => arr.reduce((a, b) => (Math.abs(b - t) < Math.abs(a - t) ? b : a), arr[0]);

/** Snap a time (s) to the nearest bar line when close, otherwise the nearest beat. */
export function snap(t: number, preferBar = true): number {
  if (t <= 0) return 0;
  const d = nearest(D, t);
  if (preferBar && Math.abs(d - t) <= BEAT_SEC * 1.2) return d;
  return nearest(B, t);
}

/** nearest beat at/after t (s) */
export const beatAtOrAfter = (t: number) => B.find((b) => b >= t - 1e-3) ?? t;
export const nearestBeat = (t: number) => nearest(B, t);

export const sec = (s: number, fps: number) => Math.round(s * fps);

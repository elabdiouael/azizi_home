import manifest from "../data/clips.json";

export type Click = { f: number; x: number; y: number; label?: string };
export type ClipMeta = {
  name: string;
  fps: number;
  frames: number;
  seconds: number;
  viewport: { width: number; height: number };
  dpr: number;
  mobile: boolean;
  capture: string;
  cursor: [number, number, number][];
  clicks: Click[];
  keys: { f: number; ch: string }[];
  scrolls: { f: number; frames: number; dy: number }[];
  marks: Record<string, number>;
};

export const CLIPS = manifest as unknown as Record<string, ClipMeta>;
export const CLIP_FPS = 60;

/** placeholder meta for a clip that has not been captured yet (Footage draws a slate) */
function stub(name: string): ClipMeta {
  const mobile = name.startsWith("11-");
  return {
    name,
    fps: 60,
    frames: 1200,
    seconds: 20,
    viewport: mobile ? { width: 390, height: 844 } : { width: 1600, height: 900 },
    dpr: 2,
    mobile,
    capture: "missing",
    cursor: [],
    clicks: [],
    keys: [],
    scrolls: [],
    marks: {},
  };
}

export const hasClip = (name: string) => Boolean(CLIPS[name]);

export function clip(name: string): ClipMeta {
  return CLIPS[name] ?? stub(name);
}

/** a named mark (clip frame) with fallback */
export const mark = (name: string, label: string, fallback = 0) => clip(name).marks[label] ?? fallback;

/** frame of the n-th recorded click (0-based) at or after a mark, with fallback */
export const clickAfter = (name: string, label: string, n = 0, fallback = 0) => {
  const m = clip(name).marks[label];
  if (m === undefined) return fallback;
  const c = clip(name).clicks.filter((k) => k.f >= m)[n];
  return c ? c.f : fallback;
};

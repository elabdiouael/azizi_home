/**
 * Edit decision list helpers: shots of captured footage placed on the
 * composition timeline, with click moments snapped to the music beat.
 */
import type { Cam } from "../components/Footage";
import type { Rect } from "../components/Callout";
import { CLIP_FPS, clip } from "./clips";
import { BEATS } from "./timing";

export type Hi = { rect: Rect; from: number; to: number; spotlight?: boolean; radius?: number; dim?: number };

export type Shot = {
  clip: string;
  /** clip frame displayed at the shot's first frame */
  from: number;
  /** composition frame (absolute) where the shot starts / its length (comp frames) */
  start: number;
  dur: number;
  cams?: Cam[];
  hi?: Hi[];
  /** freeze the footage on this clip frame (e.g. the last FR frame before the RTL flip) */
  hold?: number;
  /** how this shot comes in over the previous one (default: 4-frame cross-fade) */
  enter?: { type: "arch"; frames: number };
};

export type Cap = { eyebrow?: string; title: string; start: number; end: number; pos?: "bl" | "br" | "tl" | "tr" | "bc" };

export type SceneEdl = {
  id: string;
  start: number;
  end: number;
  shots: Shot[];
  caps: Cap[];
};

export type Sfx = { frame: number; src: string; volume: number };

/**
 * Builds a shot. `anchor` (clip frame, e.g. a click) is shifted onto the
 * nearest beat by sliding the in-point; `cams` use frames relative to `from`.
 */
export function shot(
  fps: number,
  o: {
    clip: string;
    from: number;
    start: number;
    dur: number;
    anchor?: number;
    cams?: [number, number, number, number, Cam["ease"]?][];
    hi?: Hi[];
    hold?: number;
    enter?: Shot["enter"];
  },
): Shot {
  const meta = clip(o.clip);
  const ratio = CLIP_FPS / fps;
  let from = o.from;
  if (o.anchor !== undefined) {
    const natural = (o.start + (o.anchor - from) / ratio) / fps;
    const beats = BEATS.beats;
    const b = beats.reduce((a, x) => (Math.abs(x - natural) < Math.abs(a - natural) ? x : a), beats[0]);
    const shift = Math.round((natural - b) * fps * ratio); // positive: anchor late → start later in clip
    from = from + shift;
  }
  // a held shot may run past the end of its clip (it freezes on `hold`)
  const maxFrom = o.hold !== undefined ? Infinity : meta.frames - 1 - Math.ceil(o.dur * ratio);
  const delta = Math.min(Math.max(0, from), Math.max(0, maxFrom)) - o.from;
  from = o.from + delta;
  const cams = o.cams?.map(([f, x, y, z, ease]) => ({ f: o.from + f, x, y, z, ease }));
  return { clip: o.clip, from, start: o.start, dur: o.dur, cams, hi: o.hi, hold: o.hold, enter: o.enter };
}

/** SFX derived from what is actually on screen in a shot */
export function shotSfx(s: Shot, fps: number, opts: { clicks?: boolean; keys?: boolean } = {}): Sfx[] {
  const meta = clip(s.clip);
  const ratio = CLIP_FPS / fps;
  const out: Sfx[] = [];
  const inShot = (cf: number) => cf >= s.from && cf < s.from + s.dur * ratio;
  const toComp = (cf: number) => Math.round(s.start + (cf - s.from) / ratio);
  if (opts.clicks !== false) {
    meta.clicks.forEach((c, i) => {
      if (!inShot(c.f) || c.label === "drag") return;
      out.push({ frame: toComp(c.f), src: i % 2 ? "sfx/click2.wav" : "sfx/click.wav", volume: 0.55 });
    });
  }
  if (opts.keys !== false) {
    meta.keys.forEach((k, i) => {
      if (!inShot(k.f)) return;
      out.push({ frame: toComp(k.f), src: `sfx/tick${i % 4}.wav`, volume: 0.22 });
    });
  }
  return out;
}

export const compFrameOf = (s: Shot, cf: number, fps: number) => Math.round(s.start + (cf - s.from) / (CLIP_FPS / fps));

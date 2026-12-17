import React from "react";
import { Easing, interpolate, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CLIP_FPS, clip, type ClipMeta } from "../lib/clips";
import { C, EASE_IN_OUT } from "../theme";
import { Cursor, Finger } from "./Cursor";

/** camera keyframe: at clip frame f, look at (x,y) (viewport css px) with zoom z */
export type Cam = { f: number; x: number; y: number; z: number; ease?: "inout" | "out" | "cut" };

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export function cameraAt(cams: Cam[] | undefined, cf: number, vp: { width: number; height: number }) {
  const def = { x: vp.width / 2, y: vp.height / 2, z: 1 };
  if (!cams || cams.length === 0) return def;
  if (cf <= cams[0].f) return cams[0];
  const last = cams[cams.length - 1];
  if (cf >= last.f) return last;
  let i = 0;
  while (i < cams.length - 2 && cf >= cams[i + 1].f) i++;
  const a = cams[i];
  const b = cams[i + 1];
  const raw = (cf - a.f) / Math.max(1, b.f - a.f);
  const t =
    b.ease === "cut" ? (raw < 1 ? 0 : 1) : b.ease === "out" ? Easing.bezier(0.16, 1, 0.3, 1)(raw) : EASE_IN_OUT(raw);
  const z = Math.exp(Math.log(a.z) + (Math.log(b.z) - Math.log(a.z)) * t);
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z };
}

/** smoothed (Catmull-Rom between samples, 5-tap) cursor position at fractional clip frame */
export function cursorAt(meta: ClipMeta, cf: number) {
  const tr = meta.cursor;
  const n = tr.length;
  if (n === 0) return { x: -100, y: -100, down: false };
  const get = (i: number) => tr[clamp(i, 0, n - 1)];
  const smooth = (i: number) => {
    const w = [1, 4, 6, 4, 1];
    let x = 0;
    let y = 0;
    for (let k = -2; k <= 2; k++) {
      const p = get(i + k);
      x += p[0] * w[k + 2];
      y += p[1] * w[k + 2];
    }
    return [x / 16, y / 16];
  };
  const i = Math.floor(cf);
  const t = cf - i;
  const p0 = smooth(i - 1);
  const p1 = smooth(i);
  const p2 = smooth(i + 1);
  const p3 = smooth(i + 2);
  const cr = (a: number, b: number, c: number, d: number) =>
    0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
  return { x: cr(p0[0], p1[0], p2[0], p3[0]), y: cr(p0[1], p1[1], p2[1], p3[1]), down: get(Math.round(cf))[2] === 1 };
}

/** 1 → 1.03 → 1 camera punch around each click */
export function punchAt(meta: ClipMeta, cf: number) {
  let s = 1;
  for (const c of meta.clicks) {
    const d = cf - c.f;
    if (d < 0 || d > 26) continue;
    const up = interpolate(d, [0, 5], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
    const down = interpolate(d, [5, 26], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
    s = Math.max(s, 1 + 0.03 * Math.min(up, down));
  }
  return s;
}

export const Footage: React.FC<{
  name: string;
  /** clip frame shown at local frame 0 */
  from: number;
  /** rendered size (px); the clip viewport is scaled to fit width */
  width: number;
  cams?: Cam[];
  cursor?: boolean;
  punch?: boolean;
  /** extra per-frame transform callback (e.g. whip pans) */
  style?: React.CSSProperties;
  children?: (info: { cf: number; meta: ClipMeta }) => React.ReactNode;
}> = ({ name, from, width, cams, cursor = true, punch = true, style, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const meta = clip(name);
  const vp = meta.viewport;
  const ratio = CLIP_FPS / fps;
  const cf = Math.min(meta.frames - 1, from + frame * ratio);
  const k = width / vp.width;
  const height = vp.height * k;

  const cam = cameraAt(cams, cf, vp);
  const z = cam.z * (punch ? punchAt(meta, cf) : 1);
  const cx = clamp(cam.x, vp.width / (2 * z), vp.width - vp.width / (2 * z));
  const cy = clamp(cam.y, vp.height / (2 * z), vp.height - vp.height / (2 * z));
  const tx = vp.width / 2 - cx * z;
  const ty = vp.height / 2 - cy * z;

  const trimBefore = Math.round(from / ratio);

  return (
    <div style={{ position: "relative", width, height, overflow: "hidden", background: C.cream, ...style }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: vp.width,
          height: vp.height,
          transformOrigin: "0 0",
          transform: `scale(${k}) translate(${tx}px, ${ty}px) scale(${z})`,
        }}
      >
        {meta.capture === "missing" ? (
          <div style={{ width: vp.width, height: vp.height, display: "grid", placeItems: "center", background: "#d9cbb7", color: "#15110F", fontSize: 48, fontFamily: "sans-serif" }}>
            {name} — not captured yet
          </div>
        ) : (
          <OffthreadVideo
            src={staticFile(`clips/${name}.mp4`)}
            trimBefore={trimBefore}
            muted
            style={{ width: vp.width, height: vp.height, display: "block" }}
          />
        )}
        {children?.({ cf, meta })}
        {cursor && (meta.mobile ? <Finger meta={meta} cf={cf} /> : <Cursor meta={meta} cf={cf} zoom={z} />)}
      </div>
    </div>
  );
};

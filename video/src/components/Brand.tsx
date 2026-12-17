import React from "react";
import { getLength } from "@remotion/paths";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { C, EASE, EASE_IN_OUT, F } from "../theme";

const OUTER = "M8.5 24.5V15.2C8.5 10.7 11.85 7.2 16 7.2C20.15 7.2 23.5 10.7 23.5 15.2V24.5";
const INNER = "M11.6 24.5V15.6C11.6 12.95 13.55 10.8 16 10.8C18.45 10.8 20.4 12.95 20.4 15.6V24.5";
const L_OUT = getLength(OUTER);
const L_IN = getLength(INNER);

/** The Azizi Home arch monogram, drawn in gold. progress 0..1 */
export const ArchEmblem: React.FC<{ size: number; progress: number; ring?: number }> = ({ size, progress, ring = 1 }) => {
  const p1 = EASE_IN_OUT(Math.min(1, progress / 0.75));
  const p2 = EASE_IN_OUT(Math.min(1, Math.max(0, (progress - 0.2) / 0.7)));
  const dot = EASE(Math.min(1, Math.max(0, (progress - 0.7) / 0.3)));
  const R = 15.2;
  const ringLen = 2 * Math.PI * R;
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" style={{ overflow: "visible" }}>
      <circle
        cx="16"
        cy="16"
        r={R}
        stroke={C.gold}
        strokeOpacity={0.45 * ring}
        strokeWidth="0.45"
        strokeDasharray={ringLen}
        strokeDashoffset={ringLen * (1 - p2)}
        transform="rotate(-90 16 16)"
      />
      <path d={OUTER} stroke={C.cream} strokeWidth="1.25" strokeLinecap="round" strokeDasharray={L_OUT} strokeDashoffset={L_OUT * (1 - p1)} />
      <path d={INNER} stroke={C.gold} strokeWidth="1.05" strokeLinecap="round" strokeDasharray={L_IN} strokeDashoffset={L_IN * (1 - p2)} />
      <circle cx="16" cy="16.4" r={1.45 * dot} fill={C.gold} />
    </svg>
  );
};

/** "Azizi Home" wordmark (Home in terracotta italic), masked rise */
export const Wordmark: React.FC<{ size: number; start: number }> = ({ size, start }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = (d: number) => EASE(interpolate(frame - start - d * fps, [0, 0.75 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const word = (t: string, d: number, accent: boolean) => (
    <span style={{ display: "inline-block", overflow: "hidden", verticalAlign: "top", paddingBottom: size * 0.16, marginBottom: -size * 0.16, paddingRight: size * 0.05 }}>
      <span
        style={{
          display: "inline-block",
          transform: `translateY(${(1 - p(d)) * 105}%)`,
          fontFamily: F.serif,
          fontWeight: accent ? 500 : 600,
          fontStyle: accent ? "italic" : "normal",
          color: accent ? C.terracotta : C.cream,
          fontSize: size,
          letterSpacing: "-0.02em",
        }}
      >
        {t}
      </span>
    </span>
  );
  return (
    <div style={{ whiteSpace: "nowrap", lineHeight: 1 }}>
      {word("Azizi", 0, false)}
      <span style={{ display: "inline-block", width: size * 0.22 }} />
      {word("Home", 0.08, true)}
    </div>
  );
};

/** Moroccan horseshoe/pointed arch outline for masks, centered at (cx, bottom). */
export function archPath(cx: number, bottom: number, w: number, h: number): string {
  const r = w / 2;
  const shoulder = bottom - Math.max(0, h - r * 1.25);
  const top = bottom - h;
  // pointed (ogee-ish) crown: two arcs meeting at the apex
  return [
    `M ${cx - r} ${bottom}`,
    `L ${cx - r} ${shoulder}`,
    `C ${cx - r} ${shoulder - r * 0.62}, ${cx - r * 0.42} ${top + r * 0.2}, ${cx} ${top}`,
    `C ${cx + r * 0.42} ${top + r * 0.2}, ${cx + r} ${shoulder - r * 0.62}, ${cx + r} ${shoulder}`,
    `L ${cx + r} ${bottom}`,
    "Z",
  ].join(" ");
}

/**
 * Arch-shaped wipe: children are revealed through a growing arch (progress 0→1).
 * A gold rim traces the arch edge while it grows.
 */
export const ArchReveal: React.FC<{ progress: number; children: React.ReactNode; rim?: boolean; size?: { w: number; h: number } }> = ({
  progress,
  children,
  rim = true,
  size,
}) => {
  const vc = useVideoConfig();
  const width = size?.w ?? vc.width;
  const height = size?.h ?? vc.height;
  const p = EASE_IN_OUT(Math.min(1, Math.max(0, progress)));
  if (p >= 1) return <AbsoluteFill>{children}</AbsoluteFill>;
  const maxW = Math.hypot(width, height) * 1.25;
  const w = interpolate(p, [0, 1], [width * 0.04, maxW]);
  const h = interpolate(p, [0, 1], [height * 0.1, height * 2.4]);
  const d = archPath(width / 2, height + 2, w, h);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: `path('${d}')` }}>{children}</AbsoluteFill>
      {rim && p > 0 && (
        <svg width={width} height={height} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          <path d={d} fill="none" stroke={C.gold} strokeWidth={3} strokeOpacity={0.9 * (1 - p)} style={{ filter: "drop-shadow(0 0 12px rgba(201,163,106,0.8))" }} />
        </svg>
      )}
    </AbsoluteFill>
  );
};

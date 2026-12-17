import React from "react";
import { Easing, interpolate } from "remotion";
import type { ClipMeta } from "../lib/clips";
import { C } from "../theme";
import { cursorAt } from "./Footage";

const RIPPLE = 30; // clip frames

function Ripples({ meta, cf, color = C.terracotta, size = 1 }: { meta: ClipMeta; cf: number; color?: string; size?: number }) {
  return (
    <>
      {meta.clicks.map((c, i) => {
        const d = cf - c.f;
        if (d < 0 || d > RIPPLE || c.label === "drag") return null;
        const p = Easing.out(Easing.cubic)(d / RIPPLE);
        const r = (10 + 34 * p) * size;
        return (
          <div key={i} style={{ position: "absolute", left: c.x - r, top: c.y - r, width: r * 2, height: r * 2, pointerEvents: "none" }}>
            <div
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: "50%",
                border: `${2.4 * size}px solid ${color}`,
                opacity: interpolate(d, [0, 4, RIPPLE], [0, 0.95, 0], { extrapolateRight: "clamp" }),
              }}
            />
            <div
              style={{
                position: "absolute",
                inset: r * 0.3,
                borderRadius: "50%",
                background: color,
                opacity: interpolate(d, [0, 3, 16], [0, 0.22, 0], { extrapolateRight: "clamp" }),
              }}
            />
          </div>
        );
      })}
    </>
  );
}

/** macOS-style arrow cursor with soft shadow, squash on press and terracotta ripple */
export const Cursor: React.FC<{ meta: ClipMeta; cf: number; zoom: number }> = ({ meta, cf, zoom }) => {
  const p = cursorAt(meta, cf);
  // squash: ease toward 0.85 while the button is down
  let press = 0;
  for (let k = 0; k < 6; k++) {
    const q = cursorAt(meta, cf - k);
    if (q.down) press = Math.max(press, 1 - k / 6);
  }
  const s = interpolate(press, [0, 1], [1, 0.85]);
  const size = 26 / Math.sqrt(zoom);
  return (
    <>
      <Ripples meta={meta} cf={cf} size={1 / Math.sqrt(zoom)} />
      <svg
        width={size}
        height={size * 1.4}
        viewBox="0 0 20 28"
        style={{
          position: "absolute",
          left: p.x - size * 0.12,
          top: p.y - size * 0.08,
          transformOrigin: "12% 8%",
          transform: `scale(${s})`,
          overflow: "visible",
          filter: "drop-shadow(0 2px 3px rgba(0,0,0,0.28)) drop-shadow(0 6px 12px rgba(0,0,0,0.18))",
        }}
      >
        <path
          d="M1.5 1.5 L1.5 22.2 L6.6 17.4 L9.9 25.4 L13.4 23.9 L10.1 16.1 L17.1 16.1 Z"
          fill="#111"
          stroke="#fff"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
    </>
  );
};

/** touch indicator for the mobile clips (visible around taps only) */
export const Finger: React.FC<{ meta: ClipMeta; cf: number }> = ({ meta, cf }) => {
  const near = meta.clicks.map((c) => cf - c.f).find((d) => d > -14 && d < 22);
  const c = meta.clicks.find((k) => cf - k.f > -14 && cf - k.f < 22);
  return (
    <>
      <Ripples meta={meta} cf={cf} color={C.terracotta} size={1.1} />
      {c && near !== undefined && (
        <div
          style={{
            position: "absolute",
            left: c.x - 22,
            top: c.y - 22,
            width: 44,
            height: 44,
            borderRadius: "50%",
            background: "rgba(255,255,255,0.45)",
            border: "2px solid rgba(255,255,255,0.9)",
            boxShadow: "0 4px 14px rgba(0,0,0,0.25)",
            opacity: interpolate(near, [-14, -4, 8, 22], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            transform: `scale(${interpolate(near, [-14, 0, 6, 22], [1.25, 0.86, 0.9, 1.1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })})`,
          }}
        />
      )}
    </>
  );
};

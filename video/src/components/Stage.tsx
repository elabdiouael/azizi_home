import React from "react";
import { AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C } from "../theme";

/** Dark warm stage: espresso base, slow radial warm glow, blurred arch colonnade (depth of field). */
export const Stage: React.FC<{ glow?: number; arches?: number }> = ({ glow = 1, arches = 1 }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const t = frame / fps;
  const gx = 50 + Math.sin(t * 0.21) * 9;
  const gy = 42 + Math.cos(t * 0.17) * 6;
  const archW = Math.min(width, height) * 0.36;
  return (
    <AbsoluteFill style={{ background: C.espresso, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(60% 55% at ${gx}% ${gy}%, rgba(196,98,60,${0.2 * glow}) 0%, rgba(201,163,106,${0.07 * glow}) 38%, rgba(21,17,15,0) 72%)`,
        }}
      />
      {arches > 0 && (
        <AbsoluteFill style={{ filter: "blur(7px)", opacity: 0.18 * arches, transform: `translateX(${Math.sin(t * 0.12) * 20}px)` }}>
          <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
            {[-2, -1, 0, 1, 2].map((i) => {
              const cx = width / 2 + i * archW * 1.25;
              const w = archW * (1 - Math.abs(i) * 0.08);
              const top = height * 0.18 + Math.abs(i) * 30;
              const r = w / 2;
              return (
                <path
                  key={i}
                  d={`M ${cx - r} ${height + 10} L ${cx - r} ${top + r} A ${r} ${r} 0 0 1 ${cx + r} ${top + r} L ${cx + r} ${height + 10}`}
                  fill="none"
                  stroke={C.gold}
                  strokeWidth={3}
                />
              );
            })}
          </svg>
        </AbsoluteFill>
      )}
      <AbsoluteFill
        style={{ background: "radial-gradient(120% 95% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }}
      />
    </AbsoluteFill>
  );
};

/** Animated film grain (~3% opacity), cycling pre-generated noise tiles. */
export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.03 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const step = Math.floor(frame / Math.max(1, Math.round(fps / 24))); // grain refresh ~24 Hz
  const i = Math.floor(random(`g${step}`) * 8);
  const ox = Math.floor(random(`x${step}`) * 320);
  const oy = Math.floor(random(`y${step}`) * 320);
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        opacity: opacity * 3.2,
        mixBlendMode: "overlay",
        backgroundImage: `url(${staticFile(`grain/g${i}.png`)})`,
        backgroundPosition: `${ox}px ${oy}px`,
        backgroundSize: "320px 320px",
      }}
    />
  );
};

/** Gentle warm light leak, used across transitions. progress 0..1 (bell). */
export const LightLeak: React.FC<{ progress: number; seed?: number; side?: "left" | "right" }> = ({ progress, seed = 1, side = "left" }) => {
  const a = Math.sin(Math.PI * Math.min(1, Math.max(0, progress)));
  if (a <= 0.001) return null;
  const x = side === "left" ? interpolate(progress, [0, 1], [-10, 70]) : interpolate(progress, [0, 1], [110, 30]);
  const y = 30 + random(seed) * 40;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen", opacity: 0.4 * a }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(45% 70% at ${x}% ${y}%, rgba(255,170,90,0.95) 0%, rgba(196,98,60,0.55) 35%, rgba(196,98,60,0) 70%)`,
          filter: "blur(30px)",
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(30% 40% at ${x + 18}% ${y + 12}%, rgba(255,226,170,0.8) 0%, rgba(255,226,170,0) 70%)`,
          filter: "blur(40px)",
        }}
      />
    </AbsoluteFill>
  );
};

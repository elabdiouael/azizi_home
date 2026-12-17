import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { BAR, BrowserFrame } from "./Devices";

/**
 * A browser floating on the stage in 3D perspective that flattens into the
 * screen. flat: 0 = tilted device on stage, 1 = its content fills the frame.
 * Assumes a 16:9 composition; content is laid out at 1600x900.
 */
export const DeviceShot: React.FC<{
  flat: number;
  url?: string;
  tilt?: { x: number; y: number };
  baseScale?: number;
  children: React.ReactNode;
}> = ({ flat, url, tilt = { x: 9, y: -12 }, baseScale = 0.74, children }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const t = frame / fps;
  const full = width / 1600;
  const p = Math.min(1, Math.max(0, flat));
  const s = interpolate(p, [0, 1], [baseScale * full, full]);
  // slow drift while tilted
  const drift = 1 - p;
  const rx = tilt.x * (1 - p) + Math.sin(t * 0.6) * 1.2 * drift;
  const ry = tilt.y * (1 - p) + Math.sin(t * 0.43 + 1) * 2.2 * drift;
  const ty = interpolate(p, [0, 1], [26, 0]);
  return (
    <AbsoluteFill style={{ perspective: 2400, perspectiveOrigin: "50% 45%" }}>
      <div
        style={{
          position: "absolute",
          left: width / 2 - 800,
          top: height / 2 - 450 - BAR,
          width: 1600,
          height: 900 + BAR,
          transformOrigin: `800px ${BAR + 450}px`,
          transform: `translateY(${ty}px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${s})`,
          transformStyle: "preserve-3d",
        }}
      >
        <BrowserFrame url={url} shadow={1 - p * 0.9} radius={18 * (1 - p) + 0.01}>
          {children}
        </BrowserFrame>
      </div>
    </AbsoluteFill>
  );
};

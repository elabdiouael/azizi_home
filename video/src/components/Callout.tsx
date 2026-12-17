import React from "react";
import { interpolate } from "remotion";
import { C, EASE } from "../theme";

export type Rect = { x: number; y: number; w: number; h: number };

/**
 * Highlight in footage (viewport) coordinates: animated gold outline and an
 * optional spotlight that dims the rest of the UI. cf = clip frame,
 * [from, to] = clip frames when it is shown.
 */
export const Callout: React.FC<{
  rect: Rect;
  cf: number;
  from: number;
  to: number;
  radius?: number;
  spotlight?: boolean;
  dim?: number;
  pad?: number;
}> = ({ rect, cf, from, to, radius = 14, spotlight = false, dim = 0.45, pad = 8 }) => {
  if (cf < from - 2 || cf > to + 24) return null;
  const pin = EASE(interpolate(cf, [from, from + 26], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const pout = EASE(interpolate(cf, [to, to + 22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const a = pin * (1 - pout);
  const x = rect.x - pad;
  const y = rect.y - pad;
  const w = rect.w + pad * 2;
  const h = rect.h + pad * 2;
  const per = 2 * (w + h);
  const draw = EASE(interpolate(cf, [from, from + 34], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  return (
    <>
      {spotlight && (
        <div
          style={{
            position: "absolute",
            left: x,
            top: y,
            width: w,
            height: h,
            borderRadius: radius,
            boxShadow: `0 0 0 6000px rgba(21,17,15,${dim * a})`,
            pointerEvents: "none",
          }}
        />
      )}
      <svg style={{ position: "absolute", left: x - 4, top: y - 4, overflow: "visible", pointerEvents: "none" }} width={w + 8} height={h + 8}>
        <rect
          x={4}
          y={4}
          width={w}
          height={h}
          rx={radius}
          fill="none"
          stroke={C.gold}
          strokeWidth={2.4}
          strokeDasharray={per}
          strokeDashoffset={per * (1 - draw)}
          opacity={a}
          style={{ filter: "drop-shadow(0 0 8px rgba(201,163,106,0.75))" }}
        />
      </svg>
    </>
  );
};

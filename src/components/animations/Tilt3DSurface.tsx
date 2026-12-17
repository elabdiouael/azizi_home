"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";
import { computeTilt3DPose } from "@/lib/motion/micro-interaction-math";
import styles from "./Tilt3DSurface.module.css";

export function Tilt3DSurface({
  children,
  intensity = 5.5,
  radiusClassName = "rounded-[24px]",
  className = "",
}: {
  children: ReactNode;
  intensity?: number;
  radiusClassName?: string;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const root = rootRef.current;
    const surface = surfaceRef.current;
    if (!root || !surface) return;

    const rect = root.getBoundingClientRect();
    const pose = computeTilt3DPose({
      clientX: e.clientX,
      clientY: e.clientY,
      rectLeft: rect.left,
      rectTop: rect.top,
      rectWidth: rect.width,
      rectHeight: rect.height,
      maxTiltDeg: intensity,
    });

    root.setAttribute("data-tilting", "true");
    surface.style.setProperty("--tilt-rx", `${pose.rotateX}deg`);
    surface.style.setProperty("--tilt-ry", `${pose.rotateY}deg`);
    surface.style.setProperty("--glare-x", `${pose.glareX}%`);
    surface.style.setProperty("--glare-y", `${pose.glareY}%`);
    surface.style.setProperty("--glare-o", "1");
  };

  const onPointerLeave = () => {
    const root = rootRef.current;
    const surface = surfaceRef.current;
    if (!root || !surface) return;
    root.removeAttribute("data-tilting");
    surface.style.setProperty("--tilt-rx", "0deg");
    surface.style.setProperty("--tilt-ry", "0deg");
    surface.style.setProperty("--glare-o", "0");
  };

  return (
    <div
      ref={rootRef}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className={`${styles.tiltRoot} ${className}`.trim()}
    >
      <div ref={surfaceRef} className={`${styles.tiltSurface} ${radiusClassName}`.trim()}>
        {children}
        <div aria-hidden="true" className={styles.glareLayer} />
      </div>
    </div>
  );
}

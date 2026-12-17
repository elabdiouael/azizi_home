"use client";

import {
  useEffect,
  useRef,
  type PointerEvent,
  type ReactNode,
  type TouchEvent,
} from "react";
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
  const releaseTimerRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      window.clearTimeout(releaseTimerRef.current);
    };
  }, []);

  const applyTiltAt = (clientX: number, clientY: number, scale = 1) => {
    const root = rootRef.current;
    const surface = surfaceRef.current;
    if (!root || !surface) return;

    window.clearTimeout(releaseTimerRef.current);
    const rect = root.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const pose = computeTilt3DPose({
      clientX,
      clientY,
      rectLeft: rect.left,
      rectTop: rect.top,
      rectWidth: rect.width,
      rectHeight: rect.height,
      maxTiltDeg: intensity * scale,
    });

    root.setAttribute("data-tilting", "true");
    surface.style.setProperty("--tilt-rx", `${pose.rotateX}deg`);
    surface.style.setProperty("--tilt-ry", `${pose.rotateY}deg`);
    surface.style.setProperty("--glare-x", `${pose.glareX}%`);
    surface.style.setProperty("--glare-y", `${pose.glareY}%`);
    surface.style.setProperty("--glare-o", "1");
  };

  const resetTilt = (delayMs = 0) => {
    window.clearTimeout(releaseTimerRef.current);
    const run = () => {
      const root = rootRef.current;
      const surface = surfaceRef.current;
      if (!root || !surface) return;
      root.removeAttribute("data-tilting");
      surface.style.setProperty("--tilt-rx", "0deg");
      surface.style.setProperty("--tilt-ry", "0deg");
      surface.style.setProperty("--glare-o", "0");
    };
    if (delayMs > 0) {
      releaseTimerRef.current = window.setTimeout(run, delayMs);
    } else {
      run();
    }
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse") return;
    applyTiltAt(e.clientX, e.clientY, 0.85);
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" && e.buttons === 0) return;
    applyTiltAt(e.clientX, e.clientY, e.pointerType === "mouse" ? 1 : 0.85);
  };

  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse") return;
    resetTilt(220);
  };

  const onTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    const t = e.touches[0];
    if (!t) return;
    applyTiltAt(t.clientX, t.clientY, 0.85);
  };

  const onTouchMove = (e: TouchEvent<HTMLDivElement>) => {
    const t = e.touches[0];
    if (!t) return;
    applyTiltAt(t.clientX, t.clientY, 0.85);
  };

  return (
    <div
      ref={rootRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={() => resetTilt(0)}
      onPointerLeave={() => resetTilt(0)}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={() => resetTilt(220)}
      onTouchCancel={() => resetTilt(0)}
      className={`${styles.tiltRoot} ${className}`.trim()}
    >
      <div ref={surfaceRef} className={`${styles.tiltSurface} ${radiusClassName}`.trim()}>
        {children}
        <div aria-hidden="true" className={styles.glareLayer} />
      </div>
    </div>
  );
}

"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";
import { m, useMotionValue, useSpring } from "framer-motion";
import { computeMagneticOffset } from "@/lib/motion/micro-interaction-math";
import styles from "./MagneticPull.module.css";

export function MagneticPull({
  children,
  strength = 0.28,
  maxShiftPx = 11,
  className = "",
}: {
  children: ReactNode;
  strength?: number;
  maxShiftPx?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 320, damping: 22, mass: 0.45 });
  const y = useSpring(rawY, { stiffness: 320, damping: 22, mass: 0.45 });

  const applyAt = (clientX: number, clientY: number, scale = 1) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const offset = computeMagneticOffset({
      clientX,
      clientY,
      rectLeft: rect.left,
      rectTop: rect.top,
      rectWidth: rect.width,
      rectHeight: rect.height,
      strength: strength * scale,
      maxShiftPx: maxShiftPx * scale,
    });
    rawX.set(offset.x);
    rawY.set(offset.y);
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse") return;
    applyAt(e.clientX, e.clientY, 0.6);
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" && e.buttons === 0) return;
    applyAt(e.clientX, e.clientY, e.pointerType === "mouse" ? 1 : 0.6);
  };

  const reset = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <m.div
      ref={ref}
      style={{ x, y }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={reset}
      onPointerCancel={reset}
      onPointerLeave={reset}
      className={`${styles.magneticWrap} ${className}`.trim()}
    >
      {children}
    </m.div>
  );
}

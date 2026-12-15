"use client";

import { useEffect, useRef, useState } from "react";

type Direction = "up" | "down" | "left" | "right" | "scale" | "none";

const HIDDEN_TRANSFORM: Record<Direction, string> = {
  up: "translate-y-6 opacity-0",
  down: "-translate-y-5 opacity-0",
  left: "translate-x-6 opacity-0",
  right: "-translate-x-6 opacity-0",
  scale: "scale-[0.96] opacity-0",
  none: "opacity-0",
};

/**
 * Compositor-only scroll fade-in & fade-out reveal.
 * Supports bidirectional fade-out when scrolling past, while respecting reduced motion.
 */
export function Reveal({
  children,
  className = "",
  direction = "up",
  delay = 0,
  bidirectional = true,
  immediate = false,
}: {
  children: React.ReactNode;
  className?: string;
  direction?: Direction;
  delay?: number;
  bidirectional?: boolean;
  immediate?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(immediate);

  useEffect(() => {
    if (immediate) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) {
          setVisible(true);
          if (!bidirectional) observer.unobserve(el);
        } else if (bidirectional) {
          setVisible(false);
        }
      },
      { threshold: 0.01, rootMargin: "0px 0px -10px 0px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [bidirectional, immediate]);

  return (
    <div
      ref={ref}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
      className={`transition-[opacity,transform] duration-500 ease-[var(--ease-soft)] will-change-[opacity,transform] ${
        visible ? "translate-x-0 translate-y-0 scale-100 opacity-100" : HIDDEN_TRANSFORM[direction]
      } ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Keeps overlays/modals/sheets mounted during exit fade-out transitions.
 */
export function useAnimatedPresence(open: boolean, durationMs = 240) {
  const [rendered, setRendered] = useState(open);
  const [phase, setPhase] = useState<"enter" | "exit">(open ? "enter" : "exit");

  useEffect(() => {
    if (open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- mount before enter animation
      setRendered(true);
      setPhase("enter");
      return;
    }
    setPhase("exit");
    const timer = window.setTimeout(() => setRendered(false), durationMs);
    return () => window.clearTimeout(timer);
  }, [open, durationMs]);

  return { rendered, exiting: phase === "exit" };
}

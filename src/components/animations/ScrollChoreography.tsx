"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "./ScrollChoreography.module.css";

let pluginRegistered = false;

export function ScrollChoreography({
  children,
  className = "",
  staggerSelector,
  delay = 0,
  optimizeBelowFold = false,
}: {
  children: ReactNode;
  className?: string;
  /** Optional descendant CSS selector to cascade in staggered editorial rhythm */
  staggerSelector?: string;
  delay?: number;
  /** Applies CSS content-visibility: auto for below-the-fold performance */
  optimizeBelowFold?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    if (!pluginRegistered) {
      gsap.registerPlugin(ScrollTrigger);
      pluginRegistered = true;
    }

    const ctx = gsap.context(() => {
      const targets = staggerSelector
        ? Array.from(root.querySelectorAll<HTMLElement>(staggerSelector))
        : [root];

      if (targets.length === 0) return;

      // Only animate elements that start below the initial viewport so above-the-fold paint is 0ms latency
      const rect = root.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92) {
        return;
      }

      gsap.fromTo(
        targets,
        {
          y: 26,
          opacity: 0,
          scale: 0.985,
        },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.72,
          delay,
          stagger: targets.length > 1 ? 0.065 : 0,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: root,
            start: "top 88%",
            once: true,
          },
        },
      );
    }, root);

    return () => ctx.revert();
  }, [delay, staggerSelector]);

  return (
    <div
      ref={containerRef}
      className={`${styles.choreographyRoot} ${optimizeBelowFold ? styles.belowFoldOptimize : ""} ${className}`.trim()}
    >
      {children}
    </div>
  );
}

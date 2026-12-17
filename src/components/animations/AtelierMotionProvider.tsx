"use client";

import type { ReactNode } from "react";
import { domAnimation, LazyMotion, MotionConfig } from "framer-motion";
import { TouchHoverBridge } from "./TouchHoverBridge";

export function AtelierMotionProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={domAnimation}>
      <MotionConfig reducedMotion="user">
        <TouchHoverBridge />
        {children}
      </MotionConfig>
    </LazyMotion>
  );
}

"use client";

import { m, useScroll, useSpring } from "framer-motion";
import styles from "./ScrollProgressThread.module.css";

export function ScrollProgressThread() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <div aria-hidden="true" className={styles.threadTrack}>
      <m.div className={styles.threadFill} style={{ scaleX }} />
    </div>
  );
}

"use client";

import dynamic from "next/dynamic";
import styles from "./RiadArchitectureCanvas.module.css";

function RiadBackdropFallback() {
  return (
    <div aria-hidden="true" className={styles.backdropRoot}>
      <div className={styles.instantFallback} />
      <div className={styles.clarityVeil} />
    </div>
  );
}

const LazyRiadArchitectureCanvas = dynamic(
  () => import("./RiadArchitectureCanvas").then((mod) => mod.RiadArchitectureCanvas),
  {
    ssr: false,
    loading: () => <RiadBackdropFallback />,
  },
);

export function RiadArchitectureLoader() {
  return <LazyRiadArchitectureCanvas />;
}

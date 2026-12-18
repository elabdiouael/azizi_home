"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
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
  // the home page has its own night backdrop and live 3D hero: skip the daylight riad there
  const pathname = usePathname();
  if (pathname === "/") return null;
  return <LazyRiadArchitectureCanvas />;
}

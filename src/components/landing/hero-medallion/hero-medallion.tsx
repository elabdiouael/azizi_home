"use client";

import { useEffect, useRef, useState } from "react";
import type { MedallionHandle } from "./scene";

function detectLowPower(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    if (!gl) return true;
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const gpu = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) ?? "");
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    const cores = navigator.hardwareConcurrency || 4;
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu) || cores <= 4;
  } catch {
    return true;
  }
}

/** Same-origin, right-sized copy of the photo through the Next image optimizer. */
function textureUrl(src: string | null): string | null {
  if (!src) return null;
  return `/_next/image?url=${encodeURIComponent(src)}&w=1080&q=75`;
}

/**
 * Mounts the WebGL medallion over the static star (which stays as the fallback
 * and fades out only once the 3D version has its photo).
 */
export function HeroMedallion({ imageUrl, children }: { imageUrl: string | null; children: React.ReactNode }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;
    let handle: MedallionHandle | null = null;
    let cancelled = false;
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    import("./scene").then(({ createMedallion }) => {
      if (cancelled) return;
      handle = createMedallion(el, {
        imageUrl: textureUrl(imageUrl),
        reducedMotion,
        lowPower: detectLowPower(),
        onReady: () => !cancelled && setReady(true),
      });
    });
    return () => {
      cancelled = true;
      handle?.dispose();
    };
  }, [imageUrl]);

  return (
    <div className="relative aspect-square w-full">
      <div
        aria-hidden={ready}
        className={`absolute inset-[27%] transition-opacity duration-700 ${ready ? "opacity-0" : "opacity-100"}`}
      >
        {children}
      </div>
      <div
        ref={mountRef}
        aria-hidden="true"
        className={`absolute inset-0 transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}
      />
    </div>
  );
}

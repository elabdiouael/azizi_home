"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useStore } from "@/components/store/store-provider";
import {
  clampValue,
  computeRiadCameraTrajectory,
  expDamp,
  resolveRiadQuality,
} from "@/lib/three/riad-architecture-math";
import { createRiadArchitectureScene } from "./RiadArchitectureScene";
import styles from "./RiadArchitectureCanvas.module.css";

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    if (!gl) return true;
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? "");
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function RiadArchitectureCanvas() {
  const { previewProduct } = useStore();
  const mountRef = useRef<HTMLDivElement>(null);
  const pausedByModalRef = useRef(false);
  const resumeTriggerRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    pausedByModalRef.current = Boolean(previewProduct);
    if (!previewProduct) {
      resumeTriggerRef.current?.();
    }
  }, [previewProduct]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let width = Math.max(window.innerWidth, 320);
    let height = Math.max(window.innerHeight, 320);

    const quality = resolveRiadQuality({
      viewportWidth: width,
      devicePixelRatio: window.devicePixelRatio || 1,
      isSoftwareGl,
      prefersReducedMotion,
    });

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: quality.antialias,
        powerPreference: "high-performance",
        alpha: false,
        depth: true,
        stencil: false,
      });
    } catch {
      return;
    }

    renderer.setSize(width, height, false);
    renderer.setPixelRatio(quality.pixelRatio);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = false;
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    renderer.domElement.setAttribute("aria-hidden", "true");

    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const rig = createRiadArchitectureScene(renderer, width, height, quality);

    const targetPointer = { x: 0, y: 0 };
    const smoothPointer = { x: 0, y: 0 };
    let targetScroll = 0;
    let smoothScroll = 0;
    let elapsed = 0;
    let lastNow = performance.now();
    let frameId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;

    const readScrollProgress = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      return clampValue(window.scrollY / maxScroll, 0, 1);
    };
    targetScroll = readScrollProgress();
    smoothScroll = targetScroll;

    const applyFrame = (dt: number) => {
      const isMobile = width < 768;
      if (isSoftwareGl) {
        smoothPointer.x = targetPointer.x;
        smoothPointer.y = targetPointer.y;
        smoothScroll = targetScroll;
      } else {
        smoothPointer.x = expDamp(smoothPointer.x, targetPointer.x, 4.4, dt);
        smoothPointer.y = expDamp(smoothPointer.y, targetPointer.y, 4.4, dt);
        smoothScroll = expDamp(smoothScroll, targetScroll, 5.2, dt);
        elapsed += dt;
      }

      const pose = computeRiadCameraTrajectory({
        pointerX: smoothPointer.x,
        pointerY: smoothPointer.y,
        scrollProgress: smoothScroll,
        elapsed,
        isMobile,
      });

      rig.update(
        pose,
        elapsed,
        smoothPointer.x,
        smoothPointer.y,
        !isSoftwareGl && !prefersReducedMotion,
      );
    };

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === "function") {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        let polls = 0;
        const poll = () => {
          if (disposed) return;
          polls++;
          const st = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
          if (st === gl.UNSIGNALED && polls < 18) {
            frameId = window.setTimeout(poll, 6);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 6);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    function requestSingleRender() {
      if (disposed || document.hidden || pausedByModalRef.current) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        if (disposed) return;
        const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
        lastNow = now;
        renderDirty = false;
        applyFrame(dt);
        renderer.render(rig.scene, rig.camera);
        const done = () => {
          if (disposed) return;
          renderBusy = false;
          if (renderDirty) requestSingleRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    let loopRunning = false;
    function tick(now: number) {
      if (disposed || document.hidden || pausedByModalRef.current) {
        loopRunning = false;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;
      applyFrame(dt);
      renderer.render(rig.scene, rig.camera);
      frameId = requestAnimationFrame(tick);
    }

    const startOrRender = () => {
      if (disposed || document.hidden || pausedByModalRef.current) return;
      if (quality.continuousLoop) {
        if (!loopRunning) {
          loopRunning = true;
          lastNow = performance.now();
          frameId = requestAnimationFrame(tick);
        }
      } else {
        requestSingleRender();
      }
    };
    resumeTriggerRef.current = startOrRender;

    const onPointerMove = (e: PointerEvent) => {
      targetPointer.x = clampValue((e.clientX / Math.max(width, 1)) * 2 - 1, -1, 1);
      targetPointer.y = clampValue((e.clientY / Math.max(height, 1)) * 2 - 1, -1, 1);
      if (!quality.continuousLoop) requestSingleRender();
    };

    const onTouchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t) return;
      targetPointer.x = clampValue((t.clientX / Math.max(width, 1)) * 2 - 1, -1, 1);
      targetPointer.y = clampValue((t.clientY / Math.max(height, 1)) * 2 - 1, -1, 1);
      if (!quality.continuousLoop) requestSingleRender();
    };

    const onScroll = () => {
      targetScroll = readScrollProgress();
      if (!quality.continuousLoop) requestSingleRender();
    };

    const onResize = () => {
      const nextWidth = Math.max(window.innerWidth, 320);
      const nextHeight = Math.max(container.clientHeight || window.innerHeight, 320);
      // Ignore minor mobile URL-bar height-only shifts so vertical scroll stays rock-steady
      if (Math.abs(nextWidth - width) < 2 && Math.abs(nextHeight - height) < 120) {
        return;
      }
      width = nextWidth;
      height = nextHeight;
      const nextQuality = resolveRiadQuality({
        viewportWidth: width,
        devicePixelRatio: window.devicePixelRatio || 1,
        isSoftwareGl,
        prefersReducedMotion,
      });
      rig.setViewport(width, height);
      renderer.setPixelRatio(nextQuality.pixelRatio);
      renderer.setSize(width, height, false);
      if (!quality.continuousLoop) requestSingleRender();
    };

    const onVisibilityChange = () => {
      if (!document.hidden) startOrRender();
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);

    if (!isSoftwareGl) {
      renderer.compile(rig.scene, rig.camera);
    }
    applyFrame(0.016);
    renderer.render(rig.scene, rig.camera);
    container.classList.add(styles.canvasMountReady);
    startOrRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      rig.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div data-testid="riad-3d-bg" aria-hidden="true" className={styles.backdropRoot}>
      <div className={styles.instantFallback} />
      <div ref={mountRef} className={styles.canvasMount} />
      <div className={styles.clarityVeil} />
    </div>
  );
}

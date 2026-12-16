"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { useStore } from "@/components/store/store-provider";
import {
  clamp,
  computeParallaxPose,
  dampScalar,
  resolveAmbientQuality,
} from "@/lib/three/ambient-bg-math";

const _dummy = new THREE.Object3D();
const _moteColor = new THREE.Color();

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

/** Procedural warm travertine micro-grain bump texture (zero external requests). */
function createTravertineBumpTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, size, size);
    // Soft horizontal stone veining
    for (let y = 0; y < size; y += 3) {
      const shade = 114 + Math.round(Math.sin(y * 0.17) * 14 + Math.cos(y * 0.43) * 8);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(0, y, size, 2);
    }
    // Subtle organic pores
    for (let i = 0; i < 420; i++) {
      const x = (i * 73) % size;
      const y = (i * 137) % size;
      const w = 2 + (i % 7);
      const v = i % 2 === 0 ? 96 : 156;
      ctx.fillStyle = `rgba(${v},${v},${v},0.35)`;
      ctx.fillRect(x, y, w, 1.5);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = Math.min(maxAnisotropy, 4);
  return tex;
}

/**
 * Composite Moroccan architectural arch monolith (ExtrudeGeometry + inlaid brass arch + stepped plinth).
 */
function buildMoroccanArchSculpture(
  travertineMat: THREE.MeshPhysicalMaterial,
  brassMat: THREE.MeshPhysicalMaterial,
  clayMat: THREE.MeshPhysicalMaterial,
  segments: number,
): THREE.Group {
  const group = new THREE.Group();

  // Outer arch silhouette with horseshoe interior cutout
  const shape = new THREE.Shape();
  const w = 1.32;
  const h = 2.05;
  shape.moveTo(-w, 0);
  shape.lineTo(w, 0);
  shape.lineTo(w, h);
  shape.absarc(0, h, w, 0, Math.PI, false);
  shape.closePath();

  const hole = new THREE.Path();
  const iw = 0.72;
  const ih = 1.88;
  hole.moveTo(-iw, 0.24);
  hole.lineTo(iw, 0.24);
  hole.lineTo(iw, ih);
  hole.absarc(0, ih, iw, 0, Math.PI, false);
  hole.closePath();
  shape.holes.push(hole);

  const archGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.28,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.038,
    bevelSegments: 3,
    curveSegments: segments,
  });
  archGeo.translate(0, -1.35, -0.14);
  const archMesh = new THREE.Mesh(archGeo, travertineMat);
  group.add(archMesh);

  // Recessed brushed-brass halo inlay framing the arch opening
  const inlayGeo = new THREE.TorusGeometry(0.84, 0.022, 12, segments, Math.PI);
  const inlayMesh = new THREE.Mesh(inlayGeo, brassMat);
  inlayMesh.position.set(0, 0.53, 0.16);
  group.add(inlayMesh);

  // Sculpted stepped stone plinth anchored at bottom
  const plinthGeo = new THREE.BoxGeometry(3.05, 0.16, 0.54);
  const plinthMesh = new THREE.Mesh(plinthGeo, travertineMat);
  plinthMesh.position.set(0, -1.43, 0);
  group.add(plinthMesh);

  // Subtle terracotta architectural bar accent along plinth edge
  const accentGeo = new THREE.BoxGeometry(2.6, 0.045, 0.58);
  const accentMesh = new THREE.Mesh(accentGeo, clayMat);
  accentMesh.position.set(0, -1.33, 0);
  group.add(accentMesh);

  return group;
}

/**
 * Kinetic brushed-brass architectural orbital astrolabe (intertwined rings + faceted medallion).
 */
function buildBrassOrbitalSculpture(
  brassMat: THREE.MeshPhysicalMaterial,
  clayMat: THREE.MeshPhysicalMaterial,
  darkWoodMat: THREE.MeshPhysicalMaterial,
  ringSegments: number,
): { group: THREE.Group; innerRing: THREE.Mesh; coreMedallion: THREE.Mesh } {
  const group = new THREE.Group();

  const outerRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.48, 0.036, 16, ringSegments),
    brassMat,
  );
  outerRing.rotation.set(0.45, 0.3, 0.1);
  group.add(outerRing);

  const innerRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.06, 0.024, 14, ringSegments),
    clayMat,
  );
  innerRing.rotation.set(-0.62, 0.48, 0.25);
  group.add(innerRing);

  // Slender smoked-walnut counterbalance arc
  const woodArc = new THREE.Mesh(
    new THREE.TorusGeometry(1.74, 0.018, 12, ringSegments, Math.PI * 1.15),
    darkWoodMat,
  );
  woodArc.rotation.set(0.22, -0.5, 0.72);
  group.add(woodArc);

  // Sculpted lathe finial medallion in the center
  const coreProfile = [
    new THREE.Vector2(0.001, -0.34),
    new THREE.Vector2(0.18, -0.18),
    new THREE.Vector2(0.32, 0),
    new THREE.Vector2(0.18, 0.18),
    new THREE.Vector2(0.001, 0.34),
  ];
  const coreMedallion = new THREE.Mesh(new THREE.LatheGeometry(coreProfile, 24), brassMat);
  group.add(coreMedallion);

  return { group, innerRing, coreMedallion };
}

/**
 * Sculpted ceramic amphora & fluted travertine plinth silhouette (LatheGeometry).
 */
function buildAtelierVesselSculpture(
  travertineMat: THREE.MeshPhysicalMaterial,
  clayMat: THREE.MeshPhysicalMaterial,
  brassMat: THREE.MeshPhysicalMaterial,
): THREE.Group {
  const group = new THREE.Group();

  // Ceramic amphora silhouette via LatheGeometry
  const vesselPts = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(0.26, 0),
    new THREE.Vector2(0.44, 0.32),
    new THREE.Vector2(0.48, 0.66),
    new THREE.Vector2(0.32, 1.02),
    new THREE.Vector2(0.16, 1.24),
    new THREE.Vector2(0.21, 1.44),
    new THREE.Vector2(0.15, 1.44),
  ];
  const vessel = new THREE.Mesh(new THREE.LatheGeometry(vesselPts, 28), clayMat);
  vessel.position.y = 0.18;
  group.add(vessel);

  // Brushed brass neck collar
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.022, 12, 32), brassMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 1.38;
  group.add(collar);

  // Cylindrical travertine pedestal base
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.72, 0.34, 28), travertineMat);
  pedestal.position.y = 0.01;
  group.add(pedestal);

  // Brass base trim ring
  const baseTrim = new THREE.Mesh(new THREE.TorusGeometry(0.69, 0.015, 10, 36), brassMat);
  baseTrim.rotation.x = Math.PI / 2;
  baseTrim.position.y = 0.17;
  group.add(baseTrim);

  return group;
}

export function AmbientAtelierBackground() {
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

    const quality = resolveAmbientQuality({
      viewportWidth: window.innerWidth,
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

    let width = Math.max(window.innerWidth, 320);
    let height = Math.max(window.innerHeight, 320);

    renderer.setSize(width, height, false);
    renderer.setPixelRatio(quality.pixelRatio);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.shadowMap.enabled = false; // Zero shadow-map overhead for locked 60 FPS background
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    renderer.domElement.setAttribute("aria-hidden", "true");

    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const bgHex = 0xf5f1eb;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, 0.064);

    // Mandatory studio environment reflection for realistic brushed brass sheen
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.62;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.5, 42);
    camera.position.set(0, 0.35, width < 768 ? 11.4 : 9.6);

    // Warm sunlit riad key + cool sky / warm sand fill + clay rim light
    const hemi = new THREE.HemisphereLight(0xf3f5f8, 0xcab69b, 0.85);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff3de, 1.55);
    keyLight.position.set(6, 8, 7);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd9996b, 0.9);
    rimLight.position.set(-7, 2.5, -4);
    scene.add(rimLight);

    // Shared procedural materials (high material contrast between matte stone & brushed brass)
    const travertineBump = createTravertineBumpTexture(renderer.capabilities.getMaxAnisotropy());

    const travertineMat = new THREE.MeshPhysicalMaterial({
      color: 0xede5d8,
      roughness: 0.86,
      metalness: 0.02,
      bumpMap: travertineBump,
      bumpScale: 0.018,
    });

    const brassMat = new THREE.MeshPhysicalMaterial({
      color: 0xc9a368,
      roughness: 0.24,
      metalness: 0.92,
      clearcoat: 0.3,
    });

    const clayMat = new THREE.MeshPhysicalMaterial({
      color: 0xb0633b,
      roughness: 0.62,
      metalness: 0.08,
      bumpMap: travertineBump,
      bumpScale: 0.012,
    });

    const darkWoodMat = new THREE.MeshPhysicalMaterial({
      color: 0x3b3128,
      roughness: 0.52,
      metalness: 0.06,
    });

    const worldRoot = new THREE.Group();
    scene.add(worldRoot);

    // 1. Upper-Right Moroccan Architectural Arch Monolith (peripheral architectural flank)
    const archSculpture = buildMoroccanArchSculpture(
      travertineMat,
      brassMat,
      clayMat,
      quality.archSegments,
    );
    archSculpture.position.set(4.85, 1.35, -5.2);
    archSculpture.rotation.set(0.06, -0.44, -0.05);
    archSculpture.scale.setScalar(1.06);
    worldRoot.add(archSculpture);

    // 2. Lower-Left Kinetic Brushed-Brass Orbital Astrolabe (clear of hero headline)
    const orbital = buildBrassOrbitalSculpture(
      brassMat,
      clayMat,
      darkWoodMat,
      quality.ringSegments,
    );
    orbital.group.position.set(-5.35, -1.55, -4.65);
    orbital.group.scale.setScalar(0.88);
    worldRoot.add(orbital.group);

    // 3. Lower-Right Ceramic Amphora & Travertine Pedestal (revealed further on scroll)
    const vesselSculpture = buildAtelierVesselSculpture(travertineMat, clayMat, brassMat);
    vesselSculpture.position.set(4.65, -4.15, -4.8);
    vesselSculpture.rotation.set(0.04, -0.35, 0.04);
    vesselSculpture.scale.setScalar(0.95);
    worldRoot.add(vesselSculpture);

    // 4. Sunlit Champagne-Gold Motes (single InstancedMesh draw call)
    const moteGeo = new THREE.OctahedronGeometry(0.052, 0);
    const moteMat = new THREE.MeshStandardMaterial({
      color: 0xc59f64,
      roughness: 0.3,
      metalness: 0.75,
      transparent: true,
      opacity: 0.68,
    });
    const moteCount = quality.particleCount;
    const motes = new THREE.InstancedMesh(moteGeo, moteMat, moteCount);
    motes.frustumCulled = false;

    const moteSeeds = Array.from({ length: moteCount }, (_, i) => {
      const a = (i * 2.399963) % (Math.PI * 2);
      const radius = 2.1 + ((i * 37) % 100) / 16;
      return {
        x: Math.cos(a) * radius * 1.18,
        y: ((i * 53) % 100) / 14 - 3.6,
        z: -1.4 - ((i * 29) % 100) / 18,
        scale: 0.55 + ((i * 19) % 10) * 0.095,
        speed: 0.25 + ((i * 13) % 10) * 0.04,
        phase: i * 0.71,
      };
    });

    const palette = [0xc9a368, 0xb88f52, 0xb0633b, 0xded3c3];
    for (let i = 0; i < moteCount; i++) {
      const s = moteSeeds[i];
      _dummy.position.set(s.x, s.y, s.z);
      _dummy.rotation.set(s.phase, s.phase * 0.7, 0);
      _dummy.scale.setScalar(s.scale);
      _dummy.updateMatrix();
      motes.setMatrixAt(i, _dummy.matrix);
      _moteColor.setHex(palette[i % palette.length]);
      motes.setColorAt(i, _moteColor);
    }
    motes.instanceMatrix.needsUpdate = true;
    if (motes.instanceColor) motes.instanceColor.needsUpdate = true;
    worldRoot.add(motes);

    // Interactive state (zero React setState inside render loop!)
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
      return clamp(window.scrollY / maxScroll, 0, 1);
    };
    targetScroll = readScrollProgress();
    smoothScroll = targetScroll;

    const applySceneState = (dt: number) => {
      const isMobile = width < 768;
      if (isSoftwareGl) {
        smoothPointer.x = targetPointer.x;
        smoothPointer.y = targetPointer.y;
        smoothScroll = targetScroll;
      } else {
        smoothPointer.x = dampScalar(smoothPointer.x, targetPointer.x, 4.2, dt);
        smoothPointer.y = dampScalar(smoothPointer.y, targetPointer.y, 4.2, dt);
        smoothScroll = dampScalar(smoothScroll, targetScroll, 5.2, dt);
        elapsed += dt;
      }

      const pose = computeParallaxPose({
        pointerX: smoothPointer.x,
        pointerY: smoothPointer.y,
        scrollProgress: smoothScroll,
        elapsed,
        isMobile,
      });

      camera.position.set(pose.camX, pose.camY, pose.camZ);
      camera.lookAt(pose.lookX, pose.lookY, -1.8);

      worldRoot.rotation.y = pose.groupRotY * 0.45;
      worldRoot.rotation.x = pose.groupRotX * 0.45;
      worldRoot.position.y = pose.scrollLiftY * 0.42;

      // Subtle living kinetics on the sculptures
      orbital.group.rotation.y = elapsed * 0.14 + smoothPointer.x * 0.35;
      orbital.group.rotation.z = Math.sin(elapsed * 0.25) * 0.08 + smoothPointer.y * 0.16;
      orbital.innerRing.rotation.x = -0.62 + elapsed * 0.22;
      orbital.coreMedallion.rotation.y = -elapsed * 0.35;

      archSculpture.position.y = 1.35 + Math.sin(elapsed * 0.32) * 0.09;
      archSculpture.rotation.y = -0.44 - smoothPointer.x * 0.12;

      vesselSculpture.rotation.y = -0.35 + elapsed * 0.1 + smoothScroll * 0.5;
      vesselSculpture.position.y = -4.15 + Math.cos(elapsed * 0.28) * 0.08;

      if (!isSoftwareGl && !prefersReducedMotion) {
        for (let i = 0; i < moteCount; i++) {
          const s = moteSeeds[i];
          _dummy.position.set(
            s.x + Math.sin(elapsed * s.speed + s.phase) * 0.18,
            s.y + Math.cos(elapsed * s.speed * 0.8 + s.phase) * 0.22,
            s.z,
          );
          _dummy.rotation.set(elapsed * 0.3 + s.phase, elapsed * 0.2 + s.phase, 0);
          _dummy.scale.setScalar(s.scale);
          _dummy.updateMatrix();
          motes.setMatrixAt(i, _dummy.matrix);
        }
        motes.instanceMatrix.needsUpdate = true;
      }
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
        applySceneState(dt);
        renderer.render(scene, camera);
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
      applySceneState(dt);
      renderer.render(scene, camera);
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

    // Pointer & touch parallax + scroll synchronization
    const onPointerMove = (e: PointerEvent) => {
      targetPointer.x = clamp((e.clientX / Math.max(width, 1)) * 2 - 1, -1, 1);
      targetPointer.y = clamp((e.clientY / Math.max(height, 1)) * 2 - 1, -1, 1);
      if (!quality.continuousLoop) requestSingleRender();
    };

    const onScroll = () => {
      targetScroll = readScrollProgress();
      if (!quality.continuousLoop) requestSingleRender();
    };

    const onResize = () => {
      width = Math.max(window.innerWidth, 320);
      height = Math.max(window.innerHeight, 320);
      const nextQuality = resolveAmbientQuality({
        viewportWidth: width,
        devicePixelRatio: window.devicePixelRatio || 1,
        isSoftwareGl,
        prefersReducedMotion,
      });
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(nextQuality.pixelRatio);
      renderer.setSize(width, height, false);
      if (!quality.continuousLoop) requestSingleRender();
    };

    const onVisibilityChange = () => {
      if (!document.hidden) startOrRender();
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);

    // Pre-warm shaders on GPU and render initial crisp frame immediately
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    applySceneState(0.016);
    renderer.render(scene, camera);
    startOrRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibilityChange);

      worldRoot.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
        }
      });
      moteGeo.dispose();
      moteMat.dispose();
      travertineMat.dispose();
      brassMat.dispose();
      clayMat.dispose();
      darkWoodMat.dispose();
      travertineBump.dispose();
      envRT.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      data-testid="ambient-3d-bg"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-cream"
    >
      <div ref={mountRef} className="size-full" />
      {/* Delicate warm vignette keeping center typography ultra-legible while letting 3D gleam along margins */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(245,241,235,0.68)_0%,rgba(245,241,235,0.22)_58%,rgba(245,241,235,0.14)_100%)]" />
    </div>
  );
}

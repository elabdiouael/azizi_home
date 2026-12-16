"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import {
  ChevronDown,
  ChevronUp,
  Film,
  Layers,
  Moon,
  Move3d,
  RotateCcw,
  RotateCw,
  Sun,
  Sunrise,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  computePhotoDepthField,
  computeTangentNormalMap,
  computeTurntableFrameIndex,
  resolveReal3DMode,
} from "@/lib/three/photo-depth-engine";
import { createProceduralTextures } from "@/lib/three/procedural-textures";
import type { Model3DArchetype } from "@/lib/product-preview";
import type { Dict } from "@/lib/i18n";

type LightingMood = "day" | "warm" | "evening";
type CameraPreset = "threeQuarter" | "front" | "detail";

const MOOD_CONFIG: Record<
  LightingMood,
  {
    bg: number;
    fog: number;
    frameColor: number;
    keyColor: number;
    keyInt: number;
    hemiSky: number;
    hemiGround: number;
    hemiInt: number;
    rimColor: number;
    rimInt: number;
    exposure: number;
    cssFilter: string;
  }
> = {
  day: {
    bg: 0xeee5d8,
    fog: 0xeee5d8,
    frameColor: 0xd9cdbd,
    keyColor: 0xfff8ee,
    keyInt: 1.55,
    hemiSky: 0xeaf0f7,
    hemiGround: 0x9b846b,
    hemiInt: 0.72,
    rimColor: 0xf4ede3,
    rimInt: 0.48,
    exposure: 1.0,
    cssFilter: "brightness(1) saturate(1)",
  },
  warm: {
    bg: 0xeadac5,
    fog: 0xeadac5,
    frameColor: 0xc29e74,
    keyColor: 0xffcc88,
    keyInt: 1.85,
    hemiSky: 0xffe0b8,
    hemiGround: 0x7b512e,
    hemiInt: 0.65,
    rimColor: 0xffb366,
    rimInt: 0.65,
    exposure: 1.02,
    cssFilter: "sepia(0.16) saturate(1.12) brightness(1.02)",
  },
  evening: {
    bg: 0x1c1814,
    fog: 0x1c1814,
    frameColor: 0x2f2822,
    keyColor: 0xffc680,
    keyInt: 1.4,
    hemiSky: 0x52647e,
    hemiGround: 0x2c2017,
    hemiInt: 0.42,
    rimColor: 0xd9a460,
    rimInt: 0.95,
    exposure: 0.9,
    cssFilter: "brightness(0.84) contrast(1.08) saturate(0.95)",
  },
};

const _desiredCamPos = new THREE.Vector3();
const _desiredTarget = new THREE.Vector3();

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

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (/^https?:\/\//i.test(src)) {
      img.crossOrigin = "anonymous";
    }
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load ${src}`));
    img.src = src;
  });
}

/**
 * Interactive Photorealistic 360° Turntable Viewer (for multi-angle spinFrames or 360° Video Scrub).
 * Zero APIs — pure client-side inertia drag-to-spin, zoom, and studio lighting grade.
 */
function RealTurntableView({
  frames,
  videoUrl,
  poster,
  title,
  mood,
  zoom,
  autoSpin,
  onUserDrag,
}: {
  frames: string[];
  videoUrl?: string | null;
  poster?: string;
  title?: string;
  mood: LightingMood;
  zoom: number;
  autoSpin: boolean;
  onUserDrag: () => void;
}) {
  const useFrames = frames.length >= 4;
  const [angle, setAngle] = useState(0);
  const [videoProgress, setVideoProgress] = useState(0);
  const draggingRef = useRef(false);
  const lastXRef = useRef(0);
  const velocityRef = useRef(0);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Preload all turntable images cleanly
  useEffect(() => {
    if (!useFrames) return;
    frames.forEach((src) => {
      const i = new Image();
      i.src = src;
    });
  }, [frames, useFrames]);

  // Smooth inertia + optional auto-spin loop
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      if (!draggingRef.current) {
        if (Math.abs(velocityRef.current) > 0.2) {
          const delta = velocityRef.current * dt * 60;
          velocityRef.current *= Math.pow(0.9, dt * 60);
          if (useFrames) {
            setAngle((a) => (a + delta + 360) % 360);
          } else {
            setVideoProgress((p) => {
              const next = (p + delta / 360) % 1;
              return next < 0 ? next + 1 : next;
            });
          }
        } else if (autoSpin) {
          if (useFrames) {
            setAngle((a) => (a + dt * 28) % 360);
          } else {
            setVideoProgress((p) => (p + dt * 0.14) % 1);
          }
        }
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [autoSpin, useFrames]);

  // Sync video element time when scrubbing in 360° video mode
  useEffect(() => {
    if (useFrames) return;
    const v = videoRef.current;
    if (!v || !Number.isFinite(v.duration) || v.duration <= 0) return;
    const targetTime = videoProgress * v.duration;
    if (Math.abs(v.currentTime - targetTime) > 0.03) {
      try {
        v.currentTime = targetTime;
      } catch {}
    }
  }, [videoProgress, useFrames]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    lastXRef.current = e.clientX;
    velocityRef.current = 0;
    onUserDrag();
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - lastXRef.current;
    lastXRef.current = e.clientX;
    const degDelta = dx * 0.65;
    velocityRef.current = degDelta * 0.35;
    if (useFrames) {
      setAngle((a) => (a + degDelta + 360) % 360);
    } else {
      setVideoProgress((p) => {
        const next = (p + degDelta / 320) % 1;
        return next < 0 ? next + 1 : next;
      });
    }
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  const displayAngle = Math.round(useFrames ? angle : videoProgress * 360) % 360;
  const frameIdx = computeTurntableFrameIndex(angle, frames.length);
  const cfg = MOOD_CONFIG[mood];

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className="relative size-full cursor-grab select-none overflow-hidden touch-none active:cursor-grabbing"
      style={{
        backgroundColor: `#${cfg.bg.toString(16).padStart(6, "0")}`,
      }}
    >
      <div
        className="size-full transition-transform duration-200 ease-out"
        style={{
          transform: `scale(${zoom})`,
          filter: cfg.cssFilter,
        }}
      >
        {useFrames ? (
          <img
            src={frames[frameIdx]}
            alt={title || "Vue 360°"}
            draggable={false}
            className="size-full object-cover"
          />
        ) : (
          <video
            ref={videoRef}
            src={videoUrl || ""}
            poster={poster}
            muted
            playsInline
            preload="auto"
            className="size-full object-cover"
          />
        )}
      </div>

      {/* Subtle 360° compass ring indicator */}
      <div className="pointer-events-none absolute inset-x-0 top-14 flex justify-center">
        <span className="rounded-full bg-ink/70 px-3 py-1 text-[11px] font-semibold tabular-nums text-cream shadow-sm">
          360° · {displayAngle}°
        </span>
      </div>
    </div>
  );
}

export function Furniture3DViewer({
  archetype,
  images = [],
  videoUrl,
  model3dUrl,
  spinFrames = [],
  colorName,
  dict,
  compact = false,
  hideHeader = false,
  className = "",
  title,
}: {
  archetype?: Model3DArchetype;
  images?: string[];
  videoUrl?: string | null;
  model3dUrl?: string | null;
  spinFrames?: string[];
  colorName?: string | null;
  dict: Dict;
  compact?: boolean;
  hideHeader?: boolean;
  className?: string;
  title?: string;
}) {
  void archetype;
  void colorName;

  const cleanImages = useMemo(
    () => (images ?? []).filter((x): x is string => typeof x === "string" && x.trim().length > 0),
    [images],
  );
  const cleanSpinFrames = useMemo(
    () => (spinFrames ?? []).filter((x): x is string => typeof x === "string" && x.trim().length > 0),
    [spinFrames],
  );

  const primaryMode = resolveReal3DMode({
    model3dUrl,
    spinFrames: cleanSpinFrames,
  });

  const [viewModeOverride, setViewModeOverride] = useState<{
    key: string;
    mode: "webgl" | "turntable" | "video360";
  } | null>(null);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [mood, setMood] = useState<LightingMood>("day");
  const [preset, setPreset] = useState<CameraPreset>("threeQuarter");
  const [deepRelief, setDeepRelief] = useState(false);
  const [autoSpin, setAutoSpin] = useState(true);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [dockOpen, setDockOpen] = useState(!compact);
  const [webglError, setWebglError] = useState(false);
  const [ready, setReady] = useState(false);

  const mountRef = useRef<HTMLDivElement>(null);

  const sourceKey = `${primaryMode}:${model3dUrl ?? ""}:${cleanImages.join("|")}:${cleanSpinFrames.length}`;
  const defaultViewMode: "webgl" | "turntable" = primaryMode === "turntable" ? "turntable" : "webgl";
  const viewMode: "webgl" | "turntable" | "video360" =
    viewModeOverride && viewModeOverride.key === sourceKey ? viewModeOverride.mode : defaultViewMode;
  const setViewMode = useCallback(
    (mode: "webgl" | "turntable" | "video360") => setViewModeOverride({ key: sourceKey, mode }),
    [sourceKey],
  );

  const safePhotoIndex = activePhotoIndex < cleanImages.length ? activePhotoIndex : 0;
  const activePhotoUrl = cleanImages[safePhotoIndex] ?? cleanImages[0] ?? "";
  const isGlb = primaryMode === "glb" && !!model3dUrl;

  const stateRef = useRef({
    mood,
    preset,
    deepRelief,
    autoSpin,
    zoomLevel,
    camTransitionActive: false,
  });

  const triggerRenderRef = useRef<(() => void) | null>(null);
  const applyMoodRef = useRef<((next: LightingMood) => void) | null>(null);
  const applyPresetRef = useRef<((next: CameraPreset) => void) | null>(null);
  const loadPhotoSourceRef = useRef<((url: string) => void) | null>(null);
  const loadGlbSourceRef = useRef<((url: string) => void) | null>(null);

  useEffect(() => {
    stateRef.current.deepRelief = deepRelief;
    triggerRenderRef.current?.();
  }, [deepRelief]);

  useEffect(() => {
    stateRef.current.autoSpin = autoSpin;
    triggerRenderRef.current?.();
  }, [autoSpin]);

  useEffect(() => {
    stateRef.current.zoomLevel = zoomLevel;
    applyPresetRef.current?.(stateRef.current.preset);
  }, [zoomLevel]);

  useEffect(() => {
    stateRef.current.mood = mood;
    applyMoodRef.current?.(mood);
  }, [mood]);

  useEffect(() => {
    stateRef.current.preset = preset;
    applyPresetRef.current?.(preset);
  }, [preset]);

  // Mount Three.js WebGL stage (either True GLB 3D Model OR Real Photo-to-3D Spatial Depth Relief)
  useEffect(() => {
    if (viewMode !== "webgl") return;
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: "high-performance",
        alpha: false,
        preserveDrawingBuffer: true,
      });
    } catch {
      queueMicrotask(() => setWebglError(true));
      return;
    }

    let lastW = Math.max(Math.round(container.clientWidth), 320);
    let lastH = Math.max(Math.round(container.clientHeight), 260);
    renderer.setSize(lastW, lastH, false);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = MOOD_CONFIG[stateRef.current.mood].exposure;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    renderer.domElement.style.touchAction = "none";

    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const initMood = MOOD_CONFIG[stateRef.current.mood];
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(initMood.bg);
    scene.fog = new THREE.Fog(initMood.fog, 7, 18);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.42;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(34, lastW / lastH, 0.1, 40);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;

    // 3-point warm/cool studio lighting rig
    const hemi = new THREE.HemisphereLight(initMood.hemiSky, initMood.hemiGround, initMood.hemiInt);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(initMood.keyColor, initMood.keyInt);
    keyLight.position.set(2.8, 3.6, 4.4);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(initMood.rimColor, initMood.rimInt);
    rimLight.position.set(-3.4, 2.4, -2.5);
    scene.add(rimLight);

    // Subtle grounded contact shadow beneath the 3D subject
    const procTex = createProceduralTextures(renderer.capabilities.getMaxAnisotropy());
    const shadowGeo = new THREE.CircleGeometry(1.75, 40);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: procTex.contactShadowMap,
      transparent: true,
      depthWrite: false,
      opacity: 0.36,
    });
    const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = -1.06;
    scene.add(contactShadow);

    // Root container for either the Real Photo 3D Relief Slab OR the loaded GLB mesh
    const subjectGroup = new THREE.Group();
    scene.add(subjectGroup);

    // Track disposable resources for the active subject
    let activeDisposables: { dispose: () => void }[] = [];
    let reliefMesh: THREE.Mesh | null = null;
    let reliefGeometry: THREE.PlaneGeometry | null = null;
    let reliefBaseZ: Float32Array | null = null;
    let reliefDepthData: Float32Array | null = null;
    let reliefFrameMat: THREE.MeshStandardMaterial | null = null;
    let reliefPlaneW = 1.92;
    let reliefPlaneH = 1.92;
    let currentReliefScale = stateRef.current.deepRelief ? 0.34 : 0.22;
    let orbitClock = 0;

    const clearSubject = () => {
      while (subjectGroup.children.length > 0) {
        subjectGroup.remove(subjectGroup.children[0]);
      }
      for (const d of activeDisposables) {
        try {
          d.dispose();
        } catch {}
      }
      activeDisposables = [];
      reliefMesh = null;
      reliefGeometry = null;
      reliefBaseZ = null;
      reliefDepthData = null;
      reliefFrameMat = null;
    };

    const configureCameraForMode = (glbMode: boolean) => {
      if (glbMode) {
        controls.minAzimuthAngle = -Infinity;
        controls.maxAzimuthAngle = Infinity;
        controls.minPolarAngle = 0.18;
        controls.maxPolarAngle = Math.PI / 2 - 0.04;
        controls.minDistance = 1.3;
        controls.maxDistance = 5.4;
        contactShadow.position.y = -0.01;
      } else {
        // Real photo 3D depth relief: smooth spatial orbit without exposing flat back
        controls.minAzimuthAngle = -0.46; // ~±26°
        controls.maxAzimuthAngle = 0.46;
        controls.minPolarAngle = Math.PI / 2 - 0.26;
        controls.maxPolarAngle = Math.PI / 2 + 0.24;
        controls.minDistance = 1.45;
        controls.maxDistance = 3.85;
        contactShadow.position.y = -1.16;
      }
    };

    const computePresetVectors = (p: CameraPreset) => {
      const zMul = 1 / Math.max(0.65, Math.min(2.2, stateRef.current.zoomLevel));
      if (isGlb) {
        _desiredTarget.set(0, 0.55, 0);
        if (p === "threeQuarter") {
          _desiredCamPos.set(2.2 * zMul, 1.45 * zMul, 2.35 * zMul);
        } else if (p === "front") {
          _desiredCamPos.set(0, 0.9 * zMul, 2.9 * zMul);
        } else {
          _desiredCamPos.set(1.15 * zMul, 0.95 * zMul, 1.35 * zMul);
        }
      } else {
        const halfTan = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
        const fitH = (reliefPlaneH * 1.24) / (2 * halfTan);
        const fitW = (reliefPlaneW * 1.26) / (2 * halfTan * Math.max(0.55, camera.aspect));
        const baseDist = Math.max(fitH, fitW, 3.15);
        controls.maxDistance = Math.max(4.8, baseDist * 1.45);
        _desiredTarget.set(0, -0.02, 0.08);
        if (p === "threeQuarter") {
          _desiredCamPos.set(baseDist * 0.22 * zMul, baseDist * 0.07 * zMul, baseDist * zMul);
        } else if (p === "front") {
          _desiredCamPos.set(0, 0, baseDist * 1.02 * zMul);
        } else {
          // Zoomed right into the furniture upholstery & craftsmanship detail
          _desiredTarget.set(0, -0.1, 0.16);
          _desiredCamPos.set(baseDist * 0.1 * zMul, 0.02, baseDist * 0.62 * zMul);
        }
      }
    };

    let disposed = false;
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();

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
          if (st === gl.UNSIGNALED && polls < 20) {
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

    function applyReliefDisplacement(scale: number) {
      if (!reliefGeometry || !reliefBaseZ || !reliefDepthData) return;
      const pos = reliefGeometry.attributes.position as THREE.BufferAttribute;
      const count = pos.count;
      for (let i = 0; i < count; i++) {
        pos.setZ(i, reliefBaseZ[i] + reliefDepthData[i] * scale);
      }
      pos.needsUpdate = true;
      reliefGeometry.computeVertexNormals();
    }

    function stepScene(dt: number): boolean {
      let needsMore = false;

      // Smooth 3D relief depth transitions
      if (reliefMesh && reliefGeometry && reliefDepthData) {
        const targetRelief = stateRef.current.deepRelief ? 0.38 : 0.22;
        if (Math.abs(currentReliefScale - targetRelief) > 0.002) {
          currentReliefScale = isSoftwareGl
            ? targetRelief
            : THREE.MathUtils.damp(currentReliefScale, targetRelief, 7, dt);
          applyReliefDisplacement(currentReliefScale);
          if (!isSoftwareGl) needsMore = true;
        }
      }

      // Smooth camera preset transitions
      if (stateRef.current.camTransitionActive) {
        if (isSoftwareGl) {
          camera.position.copy(_desiredCamPos);
          controls.target.copy(_desiredTarget);
          stateRef.current.camTransitionActive = false;
        } else {
          const k = 1 - Math.exp(-6.5 * dt);
          camera.position.lerp(_desiredCamPos, k);
          controls.target.lerp(_desiredTarget, k);
          if (
            camera.position.distanceTo(_desiredCamPos) < 0.01 &&
            controls.target.distanceTo(_desiredTarget) < 0.01
          ) {
            camera.position.copy(_desiredCamPos);
            controls.target.copy(_desiredTarget);
            stateRef.current.camTransitionActive = false;
          } else {
            needsMore = true;
          }
        }
      }

      // Cinema auto-orbit on real GPU
      if (!isSoftwareGl && stateRef.current.autoSpin && !stateRef.current.camTransitionActive) {
        orbitClock += dt;
        if (isGlb) {
          subjectGroup.rotation.y += dt * 0.35;
        } else {
          // Gentle figure-8 spatial parallax sweep so 3D depth breathes naturally
          subjectGroup.rotation.y = Math.sin(orbitClock * 0.65) * 0.19;
          subjectGroup.rotation.x = Math.cos(orbitClock * 0.45) * 0.055;
        }
        needsMore = true;
      } else if (!isGlb && !stateRef.current.autoSpin) {
        // Gently settle subject rotation back to neutral when user takes OrbitControls
        if (Math.abs(subjectGroup.rotation.y) > 0.002 || Math.abs(subjectGroup.rotation.x) > 0.002) {
          const k = isSoftwareGl ? 1 : 1 - Math.exp(-6 * dt);
          subjectGroup.rotation.y = THREE.MathUtils.lerp(subjectGroup.rotation.y, 0, k);
          subjectGroup.rotation.x = THREE.MathUtils.lerp(subjectGroup.rotation.x, 0, k);
          if (!isSoftwareGl) needsMore = true;
        }
      }

      controls.update();
      return needsMore;
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        if (disposed) return;
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;
        renderDirty = false;
        const keepGoing = stepScene(dt);
        renderer.render(scene, camera);
        const done = () => {
          if (disposed) return;
          renderBusy = false;
          if (renderDirty || keepGoing) {
            requestRender();
          }
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    const loadPhotoAs3DRelief = async (src: string) => {
      if (!src || disposed) return;
      setReady(false);
      configureCameraForMode(false);

      try {
        const img = await loadImageElement(src);
        if (disposed) return;

        // Analyze photo on offscreen canvas to compute real 3D depth & normal maps
        const sampleSize = 192;
        const sampleCanvas = document.createElement("canvas");
        sampleCanvas.width = sampleSize;
        sampleCanvas.height = sampleSize;
        const sctx = sampleCanvas.getContext("2d", { willReadFrequently: true });
        if (!sctx) throw new Error("2D context unavailable");
        sctx.drawImage(img, 0, 0, sampleSize, sampleSize);
        const { data: rgba } = sctx.getImageData(0, 0, sampleSize, sampleSize);

        const depthField = computePhotoDepthField(rgba, sampleSize, sampleSize);
        const normalRgba = computeTangentNormalMap(depthField, rgba, sampleSize, sampleSize, 2.5, 0.9);

        // Build high-res color texture from the exact original product photograph
        const colorTex = new THREE.Texture(img);
        colorTex.colorSpace = THREE.SRGBColorSpace;
        colorTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
        colorTex.minFilter = THREE.LinearMipmapLinearFilter;
        colorTex.magFilter = THREE.LinearFilter;
        colorTex.needsUpdate = true;

        const normalTex = new THREE.DataTexture(normalRgba, sampleSize, sampleSize, THREE.RGBAFormat);
        normalTex.colorSpace = THREE.NoColorSpace;
        normalTex.flipY = true;
        normalTex.needsUpdate = true;

        // Preserve photo aspect ratio cleanly inside the studio viewport
        const imgAspect = Math.max(0.65, Math.min(1.65, img.naturalWidth / Math.max(1, img.naturalHeight)));
        const planeH = 1.92;
        const planeW = planeH * imgAspect;
        reliefPlaneW = planeW;
        reliefPlaneH = planeH;
        const segX = isSoftwareGl ? 72 : 112;
        const segY = isSoftwareGl ? 72 : 112;

        const geo = new THREE.PlaneGeometry(planeW, planeH, segX, segY);
        const pos = geo.attributes.position as THREE.BufferAttribute;
        const uv = geo.attributes.uv as THREE.BufferAttribute;
        const baseZ = new Float32Array(pos.count);
        const perVertexDepth = new Float32Array(pos.count);

        for (let i = 0; i < pos.count; i++) {
          const u = uv.getX(i);
          const v = 1 - uv.getY(i); // Flip Y to match canvas image top-down coords
          const sx = Math.min(sampleSize - 1, Math.max(0, Math.round(u * (sampleSize - 1))));
          const sy = Math.min(sampleSize - 1, Math.max(0, Math.round(v * (sampleSize - 1))));
          const d = depthField[sy * sampleSize + sx];
          baseZ[i] = 0.04;
          perVertexDepth[i] = d;
        }

        const mat = new THREE.MeshStandardMaterial({
          map: colorTex,
          normalMap: normalTex,
          normalScale: new THREE.Vector2(0.55, 0.55),
          roughness: 0.72,
          metalness: 0.05,
        });

        const mesh = new THREE.Mesh(geo, mat);
        mesh.castShadow = !isSoftwareGl;
        mesh.receiveShadow = !isSoftwareGl;

        // Solid architectural 3D gallery slab backing so orbiting reveals clean physical thickness
        const slabGeo = new THREE.BoxGeometry(planeW + 0.05, planeH + 0.05, 0.08);
        const slabMat = new THREE.MeshStandardMaterial({
          color: MOOD_CONFIG[stateRef.current.mood].frameColor,
          roughness: 0.62,
          metalness: 0.08,
        });
        const slab = new THREE.Mesh(slabGeo, slabMat);
        slab.position.z = -0.005;
        slab.castShadow = !isSoftwareGl;

        clearSubject();
        subjectGroup.rotation.set(0, 0, 0);
        subjectGroup.add(slab);
        subjectGroup.add(mesh);

        reliefMesh = mesh;
        reliefGeometry = geo;
        reliefBaseZ = baseZ;
        reliefDepthData = perVertexDepth;
        reliefFrameMat = slabMat;
        currentReliefScale = stateRef.current.deepRelief ? 0.38 : 0.22;
        applyReliefDisplacement(currentReliefScale);

        activeDisposables = [geo, mat, colorTex, normalTex, slabGeo, slabMat];

        computePresetVectors(stateRef.current.preset);
        camera.position.copy(_desiredCamPos);
        controls.target.copy(_desiredTarget);
        controls.update();
        stateRef.current.camTransitionActive = false;

        renderer.render(scene, camera);
        setReady(true);
        requestRender();
      } catch (err) {
        console.error("[Studio 3D] Failed to build photo relief:", err);
        setReady(true);
      }
    };

    const loadGlbModel = async (url: string) => {
      if (!url || disposed) return;
      setReady(false);
      configureCameraForMode(true);
      const loader = new GLTFLoader();
      try {
        const gltf = await loader.loadAsync(url);
        if (disposed) return;

        const root = gltf.scene;
        const disposables: { dispose: () => void }[] = [];
        root.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.castShadow = !isSoftwareGl;
            obj.receiveShadow = !isSoftwareGl;
            if (obj.geometry) disposables.push(obj.geometry);
            if (Array.isArray(obj.material)) {
              obj.material.forEach((m) => disposables.push(m));
            } else if (obj.material) {
              disposables.push(obj.material);
            }
          }
        });

        // Auto-center and normalize scale onto studio floor (y = 0)
        const box = new THREE.Box3().setFromObject(root);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z, 0.001);
        const scale = 1.9 / maxDim;
        root.scale.setScalar(scale);
        root.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);

        clearSubject();
        subjectGroup.rotation.set(0, 0, 0);
        subjectGroup.add(root);
        activeDisposables = disposables;

        computePresetVectors(stateRef.current.preset);
        camera.position.copy(_desiredCamPos);
        controls.target.copy(_desiredTarget);
        controls.update();
        stateRef.current.camTransitionActive = false;

        renderer.render(scene, camera);
        setReady(true);
        requestRender();
      } catch (err) {
        console.error("[Studio 3D] Failed to load GLB model, falling back to real photo 3D:", err);
        if (activePhotoUrl) {
          await loadPhotoAs3DRelief(activePhotoUrl);
        } else {
          setReady(true);
        }
      }
    };

    const applyMood = (m: LightingMood) => {
      const cfg = MOOD_CONFIG[m];
      (scene.background as THREE.Color).setHex(cfg.bg);
      if (scene.fog instanceof THREE.Fog) scene.fog.color.setHex(cfg.fog);
      if (reliefFrameMat) reliefFrameMat.color.setHex(cfg.frameColor);
      keyLight.color.setHex(cfg.keyColor);
      keyLight.intensity = cfg.keyInt;
      hemi.color.setHex(cfg.hemiSky);
      hemi.groundColor.setHex(cfg.hemiGround);
      hemi.intensity = cfg.hemiInt;
      rimLight.color.setHex(cfg.rimColor);
      rimLight.intensity = cfg.rimInt;
      renderer.toneMappingExposure = cfg.exposure;
      requestRender();
    };

    triggerRenderRef.current = requestRender;
    applyMoodRef.current = applyMood;
    applyPresetRef.current = (nextPreset) => {
      computePresetVectors(nextPreset);
      stateRef.current.camTransitionActive = true;
      requestRender();
    };
    loadPhotoSourceRef.current = loadPhotoAs3DRelief;
    loadGlbSourceRef.current = loadGlbModel;

    const onControlStart = () => {
      stateRef.current.camTransitionActive = false;
      if (!isSoftwareGl) {
        stateRef.current.autoSpin = false;
        setAutoSpin(false);
      }
    };
    const onControlChange = () => requestRender();
    controls.addEventListener("start", onControlStart);
    controls.addEventListener("change", onControlChange);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    const onContextRestored = () => {
      setWebglError(false);
      requestRender();
    };
    renderer.domElement.addEventListener("webglcontextlost", onContextLost);
    renderer.domElement.addEventListener("webglcontextrestored", onContextRestored);

    const ro = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (!rect || rect.width < 10 || rect.height < 10) return;
      const nextW = Math.round(rect.width);
      const nextH = Math.round(rect.height);
      if (nextW === lastW && nextH === lastH) return;
      lastW = nextW;
      lastH = nextH;
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH, false);
      renderer.render(scene, camera);
      requestRender();
    });
    ro.observe(container);

    // Boot initial real asset
    if (isGlb && model3dUrl) {
      void loadGlbModel(model3dUrl);
    } else if (activePhotoUrl) {
      void loadPhotoAs3DRelief(activePhotoUrl);
    } else {
      queueMicrotask(() => setReady(true));
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      ro.disconnect();
      controls.removeEventListener("start", onControlStart);
      controls.removeEventListener("change", onControlChange);
      controls.dispose();
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      renderer.domElement.removeEventListener("webglcontextrestored", onContextRestored);
      clearSubject();
      procTex.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      envRT.dispose();
      renderer.dispose();
    };
    // Re-initialize only when toggling between WebGL vs Turntable/Video360 or GLB mode
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewMode, isGlb, model3dUrl]);

  // Dynamically swap real photo angle without recreating the WebGLRenderer
  useEffect(() => {
    if (viewMode === "webgl" && !isGlb && activePhotoUrl) {
      loadPhotoSourceRef.current?.(activePhotoUrl);
    }
  }, [activePhotoUrl, viewMode, isGlb]);

  const handleReset = useCallback(() => {
    setPreset("threeQuarter");
    setDeepRelief(false);
    setZoomLevel(1);
    applyPresetRef.current?.("threeQuarter");
  }, []);

  const isDark = mood === "evening";
  const hasTurntableFrames = cleanSpinFrames.length >= 4;
  const hasVideo360 = Boolean(videoUrl);
  const modeBadge = isGlb
    ? "3D GLB Réel"
    : viewMode === "turntable"
      ? "360° Studio Réel"
      : viewMode === "video360"
        ? "360° Vidéo Interactif"
        : "Studio 3D Réel";

  return (
    <div
      data-testid="three-viewer"
      data-real-mode={isGlb ? "glb" : viewMode}
      data-mood={mood}
      className={`relative select-none overflow-hidden bg-[#eee5d8] ${className}`}
    >
      {/* Active Real 3D Surface: WebGL Photo-Depth / GLB OR Interactive 360° Turntable / Video Scrub */}
      {viewMode === "webgl" ? (
        <div ref={mountRef} className="absolute inset-0 size-full cursor-grab active:cursor-grabbing" />
      ) : (
        <RealTurntableView
          frames={viewMode === "turntable" ? cleanSpinFrames : []}
          videoUrl={videoUrl}
          poster={activePhotoUrl}
          title={title}
          mood={mood}
          zoom={zoomLevel}
          autoSpin={autoSpin}
          onUserDrag={() => setAutoSpin(false)}
        />
      )}

      {/* Top minimal badge */}
      {!hideHeader && (
        <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex items-center justify-between gap-2">
          <div
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[11px] font-semibold tracking-wide ${
              isDark
                ? "bg-[#1c1814]/90 text-cream ring-1 ring-cream/15"
                : "bg-[#f7f2ea]/92 text-ink ring-1 ring-ink/10"
            }`}
          >
            <Move3d className="size-3.5 text-clay" />
            <span className="max-w-[14rem] truncate">{title || modeBadge}</span>
          </div>
          {!compact && (
            <span
              className={`hidden rounded-full px-3 py-1.5 text-[11px] font-medium sm:inline-block ${
                isDark ? "bg-[#1c1814]/85 text-cream/80" : "bg-[#f7f2ea]/88 text-ink-soft"
              }`}
            >
              {viewMode === "webgl" && !isGlb ? "Glisser · Profondeur 3D" : dict.dragToRotate}
            </span>
          )}
        </div>
      )}

      {/* Loading veil until first WebGL frame */}
      {viewMode === "webgl" && !ready && !webglError && (
        <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center bg-[#eee5d8]/85">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-stone">
            {dict.studio3d}…
          </span>
        </div>
      )}

      {/* Graceful WebGL fallback showing the actual product photograph */}
      {viewMode === "webgl" && webglError && activePhotoUrl && (
        <img src={activePhotoUrl} alt={title || dict.studio3d} className="absolute inset-0 size-full object-cover" />
      )}

      {/* Unified Collapsible Bottom Control Dock (Zero Viewport Occlusion, no backdrop-filter over WebGL) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-3 z-10 flex flex-col items-center px-3">
        <button
          type="button"
          onClick={() => setDockOpen((v) => !v)}
          aria-expanded={dockOpen}
          aria-label={dockOpen ? dict.hideControls : dict.showControls}
          className={`pointer-events-auto mb-1.5 inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold transition active:scale-95 ${
            isDark
              ? "bg-[#1c1814]/92 text-cream ring-1 ring-cream/15 hover:bg-ink"
              : "bg-[#f7f2ea]/94 text-ink ring-1 ring-ink/12 hover:bg-white"
          }`}
        >
          {dockOpen ? <ChevronDown className="size-3.5" /> : <ChevronUp className="size-3.5" />}
          <span>{dockOpen ? dict.hideControls : dict.showControls}</span>
        </button>

        <div
          className={`pointer-events-auto max-w-[calc(100%-0.5rem)] overflow-x-auto no-scrollbar rounded-2xl transition-all duration-300 ease-[var(--ease-soft)] ${
            dockOpen
              ? "translate-y-0 opacity-100"
              : "pointer-events-none h-0 translate-y-6 overflow-hidden opacity-0"
          }`}
        >
          <div
            className={`flex w-max items-center gap-1 rounded-2xl px-2 py-1.5 shadow-lg ${
              isDark
                ? "bg-[#1c1814]/94 text-cream ring-1 ring-cream/15"
                : "bg-[#f7f2ea]/95 text-ink ring-1 ring-ink/10"
            }`}
          >
            {/* Mode Switcher: 3D Relief / 360° Turntable / 360° Video Scrub */}
            {(hasTurntableFrames || hasVideo360) && (
              <>
                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => setViewMode("webgl")}
                    className={`whitespace-nowrap rounded-xl px-2 py-1.5 text-[11px] font-semibold transition active:scale-95 ${
                      viewMode === "webgl"
                        ? "bg-clay text-white"
                        : isDark
                          ? "text-cream/80 hover:bg-white/10"
                          : "text-ink-soft hover:bg-ink/8"
                    }`}
                  >
                    {isGlb ? "3D GLB" : "3D Relief"}
                  </button>
                  {hasTurntableFrames && (
                    <button
                      type="button"
                      onClick={() => setViewMode("turntable")}
                      className={`whitespace-nowrap rounded-xl px-2 py-1.5 text-[11px] font-semibold transition active:scale-95 ${
                        viewMode === "turntable"
                          ? "bg-clay text-white"
                          : isDark
                            ? "text-cream/80 hover:bg-white/10"
                            : "text-ink-soft hover:bg-ink/8"
                      }`}
                    >
                      360°
                    </button>
                  )}
                  {hasVideo360 && !hasTurntableFrames && (
                    <button
                      type="button"
                      onClick={() => setViewMode("video360")}
                      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-xl px-2 py-1.5 text-[11px] font-semibold transition active:scale-95 ${
                        viewMode === "video360"
                          ? "bg-clay text-white"
                          : isDark
                            ? "text-cream/80 hover:bg-white/10"
                            : "text-ink-soft hover:bg-ink/8"
                      }`}
                    >
                      <Film className="size-3" />
                      <span>360° Vidéo</span>
                    </button>
                  )}
                </div>
                <span className={`h-4 w-px shrink-0 ${isDark ? "bg-cream/15" : "bg-ink/12"}`} />
              </>
            )}

            {/* Multi-angle real photo switcher (when in Photo-3D mode with multiple photos) */}
            {viewMode === "webgl" && !isGlb && cleanImages.length > 1 && (
              <>
                <div className="flex items-center gap-1">
                  {cleanImages.slice(0, 4).map((src, idx) => (
                    <button
                      key={`${src}-${idx}`}
                      type="button"
                      onClick={() => setActivePhotoIndex(idx)}
                      aria-label={`Angle ${idx + 1}`}
                      className={`relative size-7 overflow-hidden rounded-lg ring-2 transition active:scale-95 ${
                        idx === safePhotoIndex
                          ? "ring-clay scale-105"
                          : "ring-transparent opacity-70 hover:opacity-100"
                      }`}
                    >
                      <img src={src} alt="" className="size-full object-cover" />
                    </button>
                  ))}
                </div>
                <span className={`h-4 w-px shrink-0 ${isDark ? "bg-cream/15" : "bg-ink/12"}`} />
              </>
            )}

            {/* Camera presets (WebGL mode) */}
            {viewMode === "webgl" && (
              <>
                <div className="flex items-center gap-0.5">
                  {(
                    [
                      { id: "threeQuarter", label: dict.cameraThreeQuarter },
                      { id: "front", label: dict.cameraFront },
                      { id: "detail", label: dict.cameraDetail },
                    ] as const
                  ).map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setPreset(c.id)}
                      className={`whitespace-nowrap rounded-xl px-2 py-1.5 text-[11px] font-semibold transition active:scale-95 ${
                        preset === c.id
                          ? "bg-clay text-white"
                          : isDark
                            ? "text-cream/80 hover:bg-white/10"
                            : "text-ink-soft hover:bg-ink/8"
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
                <span className={`h-4 w-px shrink-0 ${isDark ? "bg-cream/15" : "bg-ink/12"}`} />
              </>
            )}

            {/* Lighting moods */}
            <div className="flex items-center gap-0.5">
              {(
                [
                  { id: "day", label: dict.lightingDay, Icon: Sun },
                  { id: "warm", label: dict.lightingWarm, Icon: Sunrise },
                  { id: "evening", label: dict.lightingEvening, Icon: Moon },
                ] as const
              ).map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setMood(id)}
                  title={label}
                  aria-label={label}
                  className={`grid size-7 place-items-center rounded-xl transition active:scale-95 ${
                    mood === id
                      ? isDark
                        ? "bg-cream text-ink"
                        : "bg-ink text-cream"
                      : isDark
                        ? "text-cream/75 hover:bg-white/10"
                        : "text-ink-soft hover:bg-ink/8"
                  }`}
                >
                  <Icon className="size-3.5" />
                </button>
              ))}
            </div>

            <span className={`h-4 w-px shrink-0 ${isDark ? "bg-cream/15" : "bg-ink/12"}`} />

            {/* Deep Relief toggle (in Photo-3D mode) + Zoom + Auto-Orbit + Reset */}
            {viewMode === "webgl" && !isGlb && (
              <button
                type="button"
                onClick={() => setDeepRelief((v) => !v)}
                aria-pressed={deepRelief}
                aria-label="Profondeur 3D"
                title="Profondeur 3D +"
                className={`inline-flex h-7 items-center gap-1 whitespace-nowrap rounded-xl px-2 text-[11px] font-semibold transition active:scale-95 ${
                  deepRelief
                    ? "bg-clay text-white"
                    : isDark
                      ? "text-cream/80 hover:bg-white/10"
                      : "text-ink-soft hover:bg-ink/8"
                }`}
              >
                <Layers className="size-3.5" />
                <span className="hidden xl:inline">Relief+</span>
              </button>
            )}

            {!compact && (
              <>
                <button
                  type="button"
                  onClick={() => setZoomLevel((z) => Math.min(2, Number((z + 0.25).toFixed(2))))}
                  aria-label="Zoom +"
                  title="Zoom +"
                  className={`hidden size-7 shrink-0 place-items-center rounded-xl transition active:scale-95 sm:grid ${
                    isDark ? "text-cream/75 hover:bg-white/10" : "text-ink-soft hover:bg-ink/8"
                  }`}
                >
                  <ZoomIn className="size-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => setZoomLevel((z) => Math.max(0.85, Number((z - 0.25).toFixed(2))))}
                  aria-label="Zoom -"
                  title="Zoom -"
                  className={`hidden size-7 shrink-0 place-items-center rounded-xl transition active:scale-95 sm:grid ${
                    isDark ? "text-cream/75 hover:bg-white/10" : "text-ink-soft hover:bg-ink/8"
                  }`}
                >
                  <ZoomOut className="size-3.5" />
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => setAutoSpin((v) => !v)}
              aria-pressed={autoSpin}
              aria-label={dict.autoRotate}
              title={dict.autoRotate}
              className={`grid size-7 shrink-0 place-items-center rounded-xl transition active:scale-95 ${
                autoSpin
                  ? "bg-clay/20 text-clay"
                  : isDark
                    ? "text-cream/75 hover:bg-white/10"
                    : "text-ink-soft hover:bg-ink/8"
              }`}
            >
              <RotateCw className="size-3.5" />
            </button>

            <button
              type="button"
              onClick={handleReset}
              aria-label={dict.resetView}
              title={dict.resetView}
              className={`grid size-7 shrink-0 place-items-center rounded-xl transition active:scale-95 ${
                isDark ? "text-cream/75 hover:bg-white/10" : "text-ink-soft hover:bg-ink/8"
              }`}
            >
              <RotateCcw className="size-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

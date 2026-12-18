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
} from "lucide-react";
import {
  computeTurntableFrameIndex,
  resolveReal3DMode,
} from "@/lib/three/photo-depth-engine";
import {
  createPhotoDrivenTextures,
  DEFAULT_PHOTO_PROFILE,
  extractPhotoMaterialProfile,
  type PhotoDrivenTextureSet,
  type PhotoMaterialProfile,
} from "@/lib/three/photo-material-extractor";
import {
  buildPhotorealFurniture,
  type PhotorealFurniture,
} from "@/lib/three/photoreal-furniture";
import { resolveColorSpec, type Model3DArchetype } from "@/lib/product-preview";
import type { Dict } from "@/lib/i18n";

type LightingMood = "day" | "warm" | "evening";
type CameraPreset = "threeQuarter" | "front" | "back" | "top" | "detail";

const MOOD_CONFIG: Record<
  LightingMood,
  {
    bg: number;
    fog: number;
    floorTint: number;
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
    bg: 0xede4d7,
    fog: 0xede4d7,
    floorTint: 0xe3d6c4,
    keyColor: 0xfff3e0,
    keyInt: 1.75,
    hemiSky: 0xdfe8f2,
    hemiGround: 0x6f573d,
    hemiInt: 0.56,
    rimColor: 0xffebd1,
    rimInt: 0.72,
    exposure: 0.94,
    cssFilter: "brightness(1) saturate(1)",
  },
  warm: {
    bg: 0xe6d3ba,
    fog: 0xe6d3ba,
    floorTint: 0xd9c2a5,
    keyColor: 0xffbe70,
    keyInt: 1.95,
    hemiSky: 0xffdfb8,
    hemiGround: 0x5c3c20,
    hemiInt: 0.52,
    rimColor: 0xffa64d,
    rimInt: 0.9,
    exposure: 0.95,
    cssFilter: "sepia(0.16) saturate(1.12) brightness(1.02)",
  },
  evening: {
    bg: 0x181410,
    fog: 0x181410,
    floorTint: 0x201a15,
    keyColor: 0xffc170,
    keyInt: 1.65,
    hemiSky: 0x45566e,
    hemiGround: 0x251b13,
    hemiInt: 0.42,
    rimColor: 0xdca35b,
    rimInt: 1.2,
    exposure: 0.92,
    cssFilter: "brightness(0.84) contrast(1.08) saturate(0.95)",
  },
};

const _desiredCamPos = new THREE.Vector3();
const _desiredTarget = new THREE.Vector3();
const _tmpColor = new THREE.Color();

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
 */
function RealTurntableView({
  frames,
  videoUrl,
  poster,
  title,
  mood,
  autoSpin,
  onUserDrag,
}: {
  frames: string[];
  videoUrl?: string | null;
  poster?: string;
  title?: string;
  mood: LightingMood;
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

  useEffect(() => {
    if (!useFrames) return;
    frames.forEach((src) => {
      const i = new Image();
      i.src = src;
    });
  }, [frames, useFrames]);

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
      <div className="size-full" style={{ filter: cfg.cssFilter }}>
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

      <div className="pointer-events-none absolute inset-x-0 top-14 flex justify-center">
        <span className="rounded-full bg-ink/75 px-3 py-1 text-[11px] font-semibold tabular-nums text-cream shadow-sm">
          360° · {displayAngle}°
        </span>
      </div>
    </div>
  );
}

export function Furniture3DViewer({
  archetype = "salon",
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
  const [mood, setMood] = useState<LightingMood>("day");
  const [preset, setPreset] = useState<CameraPreset>("threeQuarter");
  const [exploded, setExploded] = useState(false);
  const [autoSpin, setAutoSpin] = useState(true);
  const [dockOpen, setDockOpen] = useState(!compact);
  const [webglError, setWebglError] = useState(false);
  const [ready, setReady] = useState(false);

  const mountRef = useRef<HTMLDivElement>(null);
  const primaryPhotoUrl = cleanImages[0] ?? "";
  const isGlb = primaryMode === "glb" && !!model3dUrl;

  const sourceKey = `${primaryMode}:${model3dUrl ?? ""}:${archetype}:${primaryPhotoUrl}:${cleanSpinFrames.length}`;
  const defaultViewMode: "webgl" | "turntable" = primaryMode === "turntable" ? "turntable" : "webgl";
  const viewMode: "webgl" | "turntable" | "video360" =
    viewModeOverride && viewModeOverride.key === sourceKey ? viewModeOverride.mode : defaultViewMode;
  const setViewMode = useCallback(
    (mode: "webgl" | "turntable" | "video360") => setViewModeOverride({ key: sourceKey, mode }),
    [sourceKey],
  );

  const stateRef = useRef({
    mood,
    preset,
    exploded,
    autoSpin,
    camTransitionActive: false,
    colorName,
  });

  const triggerRenderRef = useRef<(() => void) | null>(null);
  const applyMoodRef = useRef<((next: LightingMood) => void) | null>(null);
  const applyPresetRef = useRef<((next: CameraPreset) => void) | null>(null);
  const applyColorRef = useRef<((nextColor: string | null | undefined) => void) | null>(null);

  useEffect(() => {
    stateRef.current.exploded = exploded;
    triggerRenderRef.current?.();
  }, [exploded]);

  useEffect(() => {
    stateRef.current.autoSpin = autoSpin;
    triggerRenderRef.current?.();
  }, [autoSpin]);

  useEffect(() => {
    stateRef.current.mood = mood;
    applyMoodRef.current?.(mood);
  }, [mood]);

  useEffect(() => {
    stateRef.current.preset = preset;
    applyPresetRef.current?.(preset);
  }, [preset]);

  useEffect(() => {
    stateRef.current.colorName = colorName;
    applyColorRef.current?.(colorName);
  }, [colorName]);

  // Mount TRUE 360° Three.js WebGL Studio (GLB Scan OR Photo-Driven Architectural 3D Twin)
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
    scene.fog = new THREE.Fog(initMood.fog, 8, 22);

    // Mandatory RoomEnvironment PMREM studio reflection on every device
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.52;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(36, lastW / lastH, 0.1, 45);

    // FULL 360° UNCONSTRAINED ORBIT CONTROLS
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minAzimuthAngle = -Infinity;
    controls.maxAzimuthAngle = Infinity;
    controls.minPolarAngle = 0.14;
    controls.maxPolarAngle = Math.PI / 2 - 0.03;
    controls.minDistance = 1.2;
    controls.maxDistance = 6.2;

    // 3-point warm/cool Moroccan architectural studio lighting rig
    const hemi = new THREE.HemisphereLight(initMood.hemiSky, initMood.hemiGround, initMood.hemiInt);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(initMood.keyColor, initMood.keyInt);
    keyLight.position.set(3.8, 5.2, 4.4);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -3.4;
      keyLight.shadow.camera.right = 3.4;
      keyLight.shadow.camera.top = 3.4;
      keyLight.shadow.camera.bottom = -3.4;
      keyLight.shadow.camera.near = 0.5;
      keyLight.shadow.camera.far = 16;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(initMood.rimColor, initMood.rimInt);
    rimLight.position.set(-4.0, 3.2, -3.5);
    scene.add(rimLight);

    // Seamless sunlit cyclorama studio floor (receives real soft shadows, blends into horizon fog)
    const floorGeo = new THREE.CircleGeometry(14, 64);
    const floorMat = new THREE.MeshStandardMaterial({
      color: initMood.floorTint,
      roughness: 0.94,
      metalness: 0.0,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = 0;
    floorMesh.receiveShadow = !isSoftwareGl;
    scene.add(floorMesh);

    const subjectRoot = new THREE.Group();
    scene.add(subjectRoot);

    let activeFurniture: PhotorealFurniture | null = null;
    let activeTextures: PhotoDrivenTextureSet | null = null;
    let activeProfile: PhotoMaterialProfile = { ...DEFAULT_PHOTO_PROFILE };
    let activeGlbDisposables: { dispose: () => void }[] = [];
    let contactShadowMesh: THREE.Mesh | null = null;
    let explodeProgress = 0;

    const clearSubject = () => {
      while (subjectRoot.children.length > 0) {
        subjectRoot.remove(subjectRoot.children[0]);
      }
      if (contactShadowMesh) {
        scene.remove(contactShadowMesh);
        contactShadowMesh.geometry.dispose();
        (contactShadowMesh.material as THREE.Material).dispose();
        contactShadowMesh = null;
      }
      if (activeFurniture) {
        activeFurniture.dispose();
        activeFurniture = null;
      }
      if (activeTextures) {
        activeTextures.dispose();
        activeTextures = null;
      }
      for (const d of activeGlbDisposables) {
        try {
          d.dispose();
        } catch {}
      }
      activeGlbDisposables = [];
    };

    const computePresetVectors = (p: CameraPreset) => {
      const aspectBoost = camera.aspect < 1.12 ? 1.16 : 1.0;
      if (activeFurniture) {
        const tgt = p === "detail" ? activeFurniture.detailTarget : activeFurniture.defaultTarget;
        _desiredTarget.set(...tgt);
        const cam =
          p === "front"
            ? activeFurniture.frontCamera
            : p === "back"
              ? activeFurniture.backCamera
              : p === "top"
                ? activeFurniture.topCamera
                : p === "detail"
                  ? activeFurniture.detailCamera
                  : activeFurniture.defaultCamera;
        _desiredCamPos.set(cam[0] * aspectBoost, cam[1] * aspectBoost, cam[2] * aspectBoost);
      } else {
        _desiredTarget.set(0, 0.55, 0);
        if (p === "front") _desiredCamPos.set(0, 0.95, 2.9 * aspectBoost);
        else if (p === "back") _desiredCamPos.set(-2.1 * aspectBoost, 1.35, -2.35 * aspectBoost);
        else if (p === "top") _desiredCamPos.set(0, 3.6 * aspectBoost, 0.65);
        else if (p === "detail") _desiredCamPos.set(1.1 * aspectBoost, 0.9, 1.25 * aspectBoost);
        else _desiredCamPos.set(2.2 * aspectBoost, 1.4, 2.4 * aspectBoost);
      }
    };

    const mountInitialColor = stateRef.current.colorName;

    const applyColorToFurniture = (nextColor: string | null | undefined) => {
      if (!activeFurniture) return;
      const userSwitched = Boolean(nextColor) && nextColor !== mountInitialColor;
      if (!userSwitched) {
        // Restore exact extracted real photo colors
        const primaryCol = new THREE.Color(activeProfile.primaryHex);
        const pipingCol = primaryCol.clone().multiplyScalar(0.84);
        activeFurniture.primaryMaterials.forEach((m, i) => {
          m.color.copy(i === 1 ? pipingCol : primaryCol);
          m.roughness = activeProfile.fabricRoughness;
          m.sheen = activeProfile.fabricSheen;
        });
        activeFurniture.accentMaterials.forEach((m) => {
          m.color.set(activeProfile.cushionAccentHex);
        });
        activeFurniture.photoProjection.setSwatchOverride(null);
      } else if (nextColor) {
        const spec = resolveColorSpec(nextColor);
        _tmpColor.set(spec.hex);
        const pipingCol = _tmpColor.clone().multiplyScalar(0.84);
        activeFurniture.primaryMaterials.forEach((m, i) => {
          m.color.copy(i === 1 ? pipingCol : _tmpColor);
          m.roughness = spec.roughness;
          m.sheen = spec.sheen;
        });
        activeFurniture.accentMaterials.forEach((m) => {
          m.color.set(spec.accentHex);
        });
        activeFurniture.photoProjection.setSwatchOverride(spec.hex);
      }
      requestRender();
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

    function stepScene(dt: number): boolean {
      let needsMore = false;

      // Smooth spring-damped Exploded View (Éclaté)
      if (activeFurniture && activeFurniture.explodableParts.length > 0) {
        const targetExp = stateRef.current.exploded ? 1 : 0;
        if (Math.abs(explodeProgress - targetExp) > 0.002) {
          explodeProgress = isSoftwareGl
            ? targetExp
            : THREE.MathUtils.damp(explodeProgress, targetExp, 7.5, dt);
          for (const part of activeFurniture.explodableParts) {
            part.mesh.position.y = part.restY + part.liftY * explodeProgress;
          }
          if (!isSoftwareGl) needsMore = true;
        }
      }

      // Smooth camera preset transitions (canceled immediately on manual OrbitControls drag)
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
            camera.position.distanceTo(_desiredCamPos) < 0.012 &&
            controls.target.distanceTo(_desiredTarget) < 0.012
          ) {
            camera.position.copy(_desiredCamPos);
            controls.target.copy(_desiredTarget);
            stateRef.current.camTransitionActive = false;
          } else {
            needsMore = true;
          }
        }
      }

      // Smooth 360° turntable rotation on real GPU when Auto-Orbit is active
      if (!isSoftwareGl && stateRef.current.autoSpin && !stateRef.current.camTransitionActive) {
        subjectRoot.rotation.y += dt * 0.28;
        needsMore = true;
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

    const mountPhotoDriven3D = async (photoUrl: string) => {
      if (disposed) return;
      let loadedImg: HTMLImageElement | null = null;
      let profile: PhotoMaterialProfile = { ...DEFAULT_PHOTO_PROFILE };

      if (photoUrl) {
        try {
          loadedImg = await loadImageElement(photoUrl);
          if (disposed) return;
          const sampleSize = 160;
          const c = document.createElement("canvas");
          c.width = sampleSize;
          c.height = sampleSize;
          const ctx = c.getContext("2d", { willReadFrequently: true });
          if (ctx) {
            ctx.drawImage(loadedImg, 0, 0, sampleSize, sampleSize);
            const { data } = ctx.getImageData(0, 0, sampleSize, sampleSize);
            profile = extractPhotoMaterialProfile(data, sampleSize, sampleSize);
          }
        } catch {
          // Graceful fallback to calibrated Moroccan palette if external image blocks CORS
          loadedImg = null;
        }
      }
      if (disposed) return;

      clearSubject();
      activeProfile = profile;
      const texSet = createPhotoDrivenTextures(
        loadedImg,
        profile,
        renderer.capabilities.getMaxAnisotropy(),
      );
      activeTextures = texSet;

      const userSwitched =
        Boolean(stateRef.current.colorName) && stateRef.current.colorName !== mountInitialColor;
      const initialSwatch =
        !userSwitched && stateRef.current.colorName
          ? resolveColorSpec(stateRef.current.colorName)
          : null;
      // Blend extracted real-photo color with subtle initial swatch guidance if the photo's dark shadows muted the hue
      if (initialSwatch) {
        const photoCol = new THREE.Color(profile.primaryHex);
        const swatchCol = new THREE.Color(initialSwatch.hex);
        photoCol.lerp(swatchCol, 0.55);
        profile = {
          ...profile,
          primaryHex: `#${photoCol.getHexString()}`,
        };
        activeProfile = profile;
      }

      const swatchOverride =
        userSwitched && stateRef.current.colorName
          ? resolveColorSpec(stateRef.current.colorName)
          : null;

      const built = buildPhotorealFurniture(
        archetype,
        texSet,
        profile,
        swatchOverride,
        isSoftwareGl,
      );
      built.photoProjection.setSelfIllum(
        stateRef.current.mood === "evening" ? 0.09 : stateRef.current.mood === "warm" ? 0.2 : 0.28,
      );
      activeFurniture = built;
      subjectRoot.rotation.set(0, 0, 0);
      subjectRoot.add(built.group);

      // Soft contact shadow disc grounding the entire 3D piece (y = 0.006, rug sits at y = 0.026)
      const shGeo = new THREE.CircleGeometry(2.55, 48);
      const shMat = new THREE.MeshBasicMaterial({
        map: texSet.contactShadowMap,
        transparent: true,
        depthWrite: false,
        opacity: 0.55,
      });
      contactShadowMesh = new THREE.Mesh(shGeo, shMat);
      contactShadowMesh.rotation.x = -Math.PI / 2;
      contactShadowMesh.position.y = 0.006;
      scene.add(contactShadowMesh);

      computePresetVectors(stateRef.current.preset);
      camera.position.copy(_desiredCamPos);
      controls.target.copy(_desiredTarget);
      controls.update();
      stateRef.current.camTransitionActive = false;

      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }
      renderer.render(scene, camera);
      setReady(true);
      requestRender();
    };

    const mountGlbModel = async (url: string) => {
      if (disposed) return;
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
            if (Array.isArray(obj.material)) obj.material.forEach((m) => disposables.push(m));
            else if (obj.material) disposables.push(obj.material);
          }
        });

        // Auto-center and normalize scale onto studio floor (y = 0)
        const box = new THREE.Box3().setFromObject(root);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z, 0.001);
        const scale = 2.0 / maxDim;
        root.scale.setScalar(scale);
        root.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);

        clearSubject();
        subjectRoot.rotation.set(0, 0, 0);
        subjectRoot.add(root);
        activeGlbDisposables = disposables;

        computePresetVectors(stateRef.current.preset);
        camera.position.copy(_desiredCamPos);
        controls.target.copy(_desiredTarget);
        controls.update();
        stateRef.current.camTransitionActive = false;

        renderer.render(scene, camera);
        setReady(true);
        requestRender();
      } catch (err) {
        console.error("[Studio 3D] GLB load failed, falling back to Photo-Driven 3D:", err);
        await mountPhotoDriven3D(primaryPhotoUrl);
      }
    };

    const applyMood = (m: LightingMood) => {
      const cfg = MOOD_CONFIG[m];
      (scene.background as THREE.Color).setHex(cfg.bg);
      if (scene.fog instanceof THREE.Fog) scene.fog.color.setHex(cfg.fog);
      floorMat.color.setHex(cfg.floorTint);
      keyLight.color.setHex(cfg.keyColor);
      keyLight.intensity = cfg.keyInt;
      hemi.color.setHex(cfg.hemiSky);
      hemi.groundColor.setHex(cfg.hemiGround);
      hemi.intensity = cfg.hemiInt;
      rimLight.color.setHex(cfg.rimColor);
      rimLight.intensity = cfg.rimInt;
      renderer.toneMappingExposure = cfg.exposure;
      activeFurniture?.photoProjection.setSelfIllum(
        m === "evening" ? 0.09 : m === "warm" ? 0.2 : 0.28,
      );
      requestRender();
    };

    triggerRenderRef.current = requestRender;
    applyMoodRef.current = applyMood;
    applyPresetRef.current = (nextPreset) => {
      computePresetVectors(nextPreset);
      stateRef.current.camTransitionActive = true;
      requestRender();
    };
    applyColorRef.current = applyColorToFurniture;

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

    // Boot 360° 3D subject
    if (isGlb && model3dUrl) {
      void mountGlbModel(model3dUrl);
    } else {
      void mountPhotoDriven3D(primaryPhotoUrl);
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
      floorGeo.dispose();
      floorMat.dispose();
      envRT.dispose();
      renderer.dispose();
    };
  }, [viewMode, isGlb, model3dUrl, archetype, primaryPhotoUrl]);

  const handleReset = useCallback(() => {
    setPreset("threeQuarter");
    setExploded(false);
    applyPresetRef.current?.("threeQuarter");
  }, []);

  const isDark = mood === "evening";
  const hasTurntableFrames = cleanSpinFrames.length >= 4;
  const hasVideo360 = Boolean(videoUrl);

  return (
    <div
      data-testid="three-viewer"
      data-real-mode={isGlb ? "glb" : viewMode}
      data-archetype={archetype}
      data-mood={mood}
      className={`relative select-none overflow-hidden bg-[#efe7dc] ${className}`}
    >
      {/* Active True 360° Surface */}
      {viewMode === "webgl" ? (
        <div ref={mountRef} className="absolute inset-0 size-full cursor-grab active:cursor-grabbing" />
      ) : (
        <RealTurntableView
          frames={viewMode === "turntable" ? cleanSpinFrames : []}
          videoUrl={videoUrl}
          poster={primaryPhotoUrl}
          title={title}
          mood={mood}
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
                ? "bg-[#0f2140]/90 text-cream ring-1 ring-cream/15"
                : "bg-[#fbf6ec]/92 text-ink ring-1 ring-ink/10"
            }`}
          >
            <Move3d className="size-3.5 text-clay" />
            <span className="max-w-[14rem] truncate">{title || dict.studio3d}</span>
          </div>
          {!compact && (
            <span
              className={`hidden rounded-full px-3 py-1.5 text-[11px] font-medium sm:inline-block ${
                isDark ? "bg-[#0f2140]/85 text-cream/80" : "bg-[#fbf6ec]/88 text-ink-soft"
              }`}
            >
              {dict.dragToRotate}
            </span>
          )}
        </div>
      )}

      {/* Loading veil until first WebGL frame */}
      {viewMode === "webgl" && !ready && !webglError && (
        <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center bg-[#efe7dc]/85">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-stone">
            {dict.studio3d} 360°…
          </span>
        </div>
      )}

      {/* Graceful WebGL fallback */}
      {viewMode === "webgl" && webglError && primaryPhotoUrl && (
        <img src={primaryPhotoUrl} alt={title || dict.studio3d} className="absolute inset-0 size-full object-cover" />
      )}

      {/* Unified Collapsible Bottom Control Dock (Zero Viewport Occlusion, Zero backdrop-filter over WebGL) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-3 z-10 flex flex-col items-center px-3">
        <button
          type="button"
          onClick={() => setDockOpen((v) => !v)}
          aria-expanded={dockOpen}
          aria-label={dockOpen ? dict.hideControls : dict.showControls}
          className={`pointer-events-auto mb-1.5 inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold transition active:scale-95 ${
            isDark
              ? "bg-[#0f2140]/92 text-cream ring-1 ring-cream/15 hover:bg-ink"
              : "bg-[#fbf6ec]/94 text-ink ring-1 ring-ink/12 hover:bg-white"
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
                ? "bg-[#0f2140]/94 text-cream ring-1 ring-cream/15"
                : "bg-[#fbf6ec]/95 text-ink ring-1 ring-ink/10"
            }`}
          >
            {/* Mode Switcher: 3D 360° / 360° Tour / 360° Vidéo */}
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
                    {isGlb ? "3D GLB" : "3D 360°"}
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
                      360° Tour
                    </button>
                  )}
                  {hasVideo360 && !hasTurntableFrames && (
                    <button
                      type="button"
                      onClick={() => setViewMode("video360")}
                      title="Vidéo 360°"
                      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-xl px-2 py-1.5 text-[11px] font-semibold transition active:scale-95 ${
                        viewMode === "video360"
                          ? "bg-clay text-white"
                          : isDark
                            ? "text-cream/80 hover:bg-white/10"
                            : "text-ink-soft hover:bg-ink/8"
                      }`}
                    >
                      <Film className="size-3" />
                      <span>Vidéo</span>
                    </button>
                  )}
                </div>
                <span className={`h-4 w-px shrink-0 ${isDark ? "bg-cream/15" : "bg-ink/12"}`} />
              </>
            )}

            {/* True 360° Camera Angles (including Arrière 180° & Dessus!) */}
            {viewMode === "webgl" && (
              <>
                <div className="flex items-center gap-0.5">
                  {(
                    [
                      { id: "threeQuarter", label: dict.cameraThreeQuarter },
                      { id: "front", label: dict.cameraFront },
                      { id: "back", label: "180°" },
                      { id: "top", label: dict.cameraTop },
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

            {/* Lighting Moods */}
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

            {/* Exploded View (Éclaté) + Auto-Orbit + Reset */}
            {viewMode === "webgl" && !isGlb && (
              <button
                type="button"
                onClick={() => setExploded((v) => !v)}
                aria-pressed={exploded}
                aria-label={dict.explodedView}
                title={dict.explodedView}
                className={`inline-flex h-7 items-center gap-1 whitespace-nowrap rounded-xl px-2 text-[11px] font-semibold transition active:scale-95 ${
                  exploded
                    ? "bg-clay text-white"
                    : isDark
                      ? "text-cream/80 hover:bg-white/10"
                      : "text-ink-soft hover:bg-ink/8"
                }`}
              >
                <Layers className="size-3.5" />
              </button>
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

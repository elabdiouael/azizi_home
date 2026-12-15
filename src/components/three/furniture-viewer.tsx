"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import {
  ChevronDown,
  ChevronUp,
  Layers,
  RotateCcw,
  RotateCw,
  Sun,
  Sunrise,
  Moon,
  Move3d,
} from "lucide-react";
import { resolveColorSpec, type Model3DArchetype } from "@/lib/product-preview";
import { createProceduralTextures } from "@/lib/three/procedural-textures";
import { buildFurnitureModel, type BuiltFurniture } from "@/lib/three/furniture-models";
import type { Dict } from "@/lib/i18n";

type LightingMood = "day" | "warm" | "evening";
type CameraPreset = "threeQuarter" | "front" | "top" | "detail";

const MOOD_CONFIG: Record<
  LightingMood,
  { bg: number; fog: number; keyColor: number; keyInt: number; hemiSky: number; hemiGround: number; hemiInt: number; rimColor: number; rimInt: number; exposure: number }
> = {
  day: {
    bg: 0xeee5d8,
    fog: 0xeee5d8,
    keyColor: 0xfff1dc,
    keyInt: 1.65,
    hemiSky: 0xdce6f2,
    hemiGround: 0x8f7459,
    hemiInt: 0.45,
    rimColor: 0xe3edf8,
    rimInt: 0.55,
    exposure: 0.94,
  },
  warm: {
    bg: 0xebdcc9,
    fog: 0xebdcc9,
    keyColor: 0xffc885,
    keyInt: 1.9,
    hemiSky: 0xf4d8b5,
    hemiGround: 0x7a512e,
    hemiInt: 0.42,
    rimColor: 0xffaa5c,
    rimInt: 0.65,
    exposure: 0.96,
  },
  evening: {
    bg: 0x1f1b17,
    fog: 0x1f1b17,
    keyColor: 0xffc278,
    keyInt: 1.55,
    hemiSky: 0x4b5b75,
    hemiGround: 0x2f231a,
    hemiInt: 0.38,
    rimColor: 0xd9a460,
    rimInt: 1.05,
    exposure: 0.96,
  },
};

const _targetColor = new THREE.Color();
const _accentColor = new THREE.Color();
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

export function Furniture3DViewer({
  archetype,
  colorName,
  dict,
  compact = false,
  hideHeader = false,
  className = "",
  title,
}: {
  archetype: Model3DArchetype;
  colorName?: string | null;
  dict: Dict;
  compact?: boolean;
  hideHeader?: boolean;
  className?: string;
  title?: string;
}) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [mood, setMood] = useState<LightingMood>("day");
  const [preset, setPreset] = useState<CameraPreset>("threeQuarter");
  const [exploded, setExploded] = useState(false);
  const [autoSpin, setAutoSpin] = useState(true);
  const [dockOpen, setDockOpen] = useState(!compact);
  const [webglError, setWebglError] = useState(false);
  const [ready, setReady] = useState(false);

  const swatch = resolveColorSpec(colorName);

  const stateRef = useRef({
    archetype,
    swatch,
    mood,
    preset,
    exploded,
    autoSpin,
    camTransitionActive: false,
    resetNonce: 0,
  });

  const triggerRenderRef = useRef<(() => void) | null>(null);
  const rebuildModelRef = useRef<((next: Model3DArchetype) => void) | null>(null);
  const applyMoodRef = useRef<((next: LightingMood) => void) | null>(null);
  const applyPresetRef = useRef<((next: CameraPreset) => void) | null>(null);

  useEffect(() => {
    stateRef.current.swatch = swatch;
    triggerRenderRef.current?.();
  }, [swatch]);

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
    if (stateRef.current.archetype !== archetype) {
      stateRef.current.archetype = archetype;
      rebuildModelRef.current?.(archetype);
    }
  }, [archetype]);

  useEffect(() => {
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
      // eslint-disable-next-line react-hooks/set-state-in-effect -- WebGL unavailable fallback
      setWebglError(true);
      return;
    }

    let lastW = Math.max(Math.round(container.clientWidth), 320);
    let lastH = Math.max(Math.round(container.clientHeight), 260);
    renderer.setSize(lastW, lastH, false);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = MOOD_CONFIG.day.exposure;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    renderer.domElement.style.touchAction = "none";

    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(MOOD_CONFIG.day.bg);
    scene.fog = new THREE.Fog(MOOD_CONFIG.day.fog, 8, 22);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.5;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(36, lastW / lastH, 0.1, 40);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 1.4;
    controls.maxDistance = 6.2;
    controls.maxPolarAngle = Math.PI / 2 - 0.03;
    controls.minPolarAngle = 0.18;

    // 3-point warm/cool studio lighting rig
    const hemi = new THREE.HemisphereLight(
      MOOD_CONFIG.day.hemiSky,
      MOOD_CONFIG.day.hemiGround,
      MOOD_CONFIG.day.hemiInt,
    );
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(MOOD_CONFIG.day.keyColor, MOOD_CONFIG.day.keyInt);
    keyLight.position.set(4.5, 6.2, 4.2);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 16;
      const d = 3.2;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(MOOD_CONFIG.day.rimColor, MOOD_CONFIG.day.rimInt);
    rimLight.position.set(-4.2, 3.8, -4.5);
    scene.add(rimLight);

    // Subtle studio floor cyclorama + radial contact shadow disc (offset >= 0.015)
    const textures = createProceduralTextures(renderer.capabilities.getMaxAnisotropy());
    const floorGeo = new THREE.CircleGeometry(9, 48);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0xefe7da,
      roughness: 0.92,
      metalness: 0.0,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.002;
    floor.receiveShadow = !isSoftwareGl;
    scene.add(floor);

    const shadowGeo = new THREE.CircleGeometry(2.0, 40);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: textures.contactShadowMap,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
    });
    const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.006;
    scene.add(contactShadow);

    let built: BuiltFurniture | null = null;
    let explodeProgress = 0;

    const computePresetVectors = (p: CameraPreset, b: BuiltFurniture) => {
      const [dx, dy, dz] = b.defaultCamera;
      const [tx, ty, tz] = b.defaultTarget;
      _desiredTarget.set(tx, ty, tz);
      if (p === "threeQuarter") {
        _desiredCamPos.set(dx, dy, dz);
      } else if (p === "front") {
        _desiredCamPos.set(tx, dy * 0.72, Math.hypot(dx, dz) * 0.94);
      } else if (p === "top") {
        _desiredCamPos.set(tx + 0.15, Math.hypot(dx, dz) * 1.05, dz * 0.45);
      } else {
        _desiredCamPos.set(dx * 0.62, dy * 0.68, dz * 0.66);
      }
    };

    const mountModel = (arch: Model3DArchetype) => {
      if (built) {
        scene.remove(built.group);
        built.dispose();
      }
      built = buildFurnitureModel(arch, stateRef.current.swatch, textures, isSoftwareGl);
      scene.add(built.group);
      explodeProgress = stateRef.current.exploded ? 1 : 0;
      computePresetVectors(stateRef.current.preset, built);
      camera.position.copy(_desiredCamPos);
      controls.target.copy(_desiredTarget);
      controls.update();
      stateRef.current.camTransitionActive = false;
      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }
    };

    mountModel(stateRef.current.archetype);

    const applyMood = (m: LightingMood) => {
      const cfg = MOOD_CONFIG[m];
      (scene.background as THREE.Color).setHex(cfg.bg);
      if (scene.fog instanceof THREE.Fog) scene.fog.color.setHex(cfg.fog);
      floorMat.color.setHex(m === "evening" ? 0x2c2520 : m === "warm" ? 0xe9dac6 : 0xefe7da);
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

    // Frame pacing & coalesced on-demand renderer (strict Three.js software-GL compliance)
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
      if (!built) return false;

      // Smooth PBR material swatch transitions
      _targetColor.set(stateRef.current.swatch.hex);
      _accentColor.set(stateRef.current.swatch.accentHex);
      const colorFactor = isSoftwareGl ? 1 : 1 - Math.exp(-8 * dt);
      for (const m of built.primaryMaterials) {
        const dr = Math.abs(m.color.r - _targetColor.r);
        const dg = Math.abs(m.color.g - _targetColor.g);
        const db = Math.abs(m.color.b - _targetColor.b);
        if (dr + dg + db > 0.002) {
          m.color.lerp(_targetColor, colorFactor);
          if (!isSoftwareGl) needsMore = true;
        } else {
          m.color.copy(_targetColor);
        }
        m.roughness = stateRef.current.swatch.roughness;
      }
      for (const m of built.accentMaterials) {
        const dr = Math.abs(m.color.r - _accentColor.r);
        const dg = Math.abs(m.color.g - _accentColor.g);
        const db = Math.abs(m.color.b - _accentColor.b);
        if (dr + dg + db > 0.002) {
          m.color.lerp(_accentColor, colorFactor);
          if (!isSoftwareGl) needsMore = true;
        } else {
          m.color.copy(_accentColor);
        }
      }

      // Smooth Exploded-view layer separation
      const targetExplode = stateRef.current.exploded ? 1 : 0;
      if (Math.abs(explodeProgress - targetExplode) > 0.002) {
        explodeProgress = isSoftwareGl
          ? targetExplode
          : THREE.MathUtils.damp(explodeProgress, targetExplode, 7, dt);
        if (!isSoftwareGl) needsMore = true;
      } else {
        explodeProgress = targetExplode;
      }
      for (const part of built.explodableParts) {
        part.mesh.position.y = part.restY + part.liftY * explodeProgress;
      }

      // Smooth Camera preset transition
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

      // Gentle turntable rotation on real GPU when enabled
      if (!isSoftwareGl && stateRef.current.autoSpin && !stateRef.current.camTransitionActive) {
        built.group.rotation.y += dt * 0.28;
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

    triggerRenderRef.current = requestRender;
    rebuildModelRef.current = (nextArch) => {
      mountModel(nextArch);
      requestRender();
    };
    applyMoodRef.current = applyMood;
    applyPresetRef.current = (nextPreset) => {
      if (!built) return;
      computePresetVectors(nextPreset, built);
      stateRef.current.camTransitionActive = true;
      requestRender();
    };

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

    // Draw initial frame synchronously so the canvas is never blank on first paint
    stepScene(0.016);
    renderer.render(scene, camera);
    setReady(true);
    requestRender();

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
      if (built) built.dispose();
      textures.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      envRT.dispose();
      renderer.dispose();
    };
  }, []);

  const handleReset = () => {
    setPreset("threeQuarter");
    setExploded(false);
    applyPresetRef.current?.("threeQuarter");
  };

  const isDark = mood === "evening";

  return (
    <div
      data-testid="three-viewer"
      data-archetype={archetype}
      data-color={swatch.hex}
      data-mood={mood}
      className={`relative select-none overflow-hidden bg-[#f4eee4] ${className}`}
    >
      {/* Isolated WebGL canvas mount container */}
      <div ref={mountRef} className="absolute inset-0 size-full cursor-grab active:cursor-grabbing" />

      {/* Top minimal spec header */}
      {!hideHeader && (
        <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex items-center justify-between gap-2">
          <div
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[11px] font-semibold tracking-wide ${
              isDark
                ? "bg-[#1f1b17]/90 text-cream ring-1 ring-cream/15"
                : "bg-[#f7f2ea]/92 text-ink ring-1 ring-ink/10"
            }`}
          >
            <Move3d className="size-3.5 text-clay" />
            <span className="max-w-[14rem] truncate">{title || dict.studio3d}</span>
          </div>
          {!compact && (
            <span
              className={`hidden rounded-full px-3 py-1.5 text-[11px] font-medium sm:inline-block ${
                isDark ? "bg-[#1f1b17]/85 text-cream/80" : "bg-[#f7f2ea]/88 text-ink-soft"
              }`}
            >
              {dict.dragToRotate}
            </span>
          )}
        </div>
      )}

      {/* Loading veil until first WebGL frame */}
      {!ready && !webglError && (
        <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center bg-[#f4eee4]">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-stone">
            {dict.studio3d}…
          </span>
        </div>
      )}

      {/* Graceful WebGL fallback */}
      {webglError && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-linen p-6 text-center">
          <Move3d className="size-8 text-clay" />
          <p className="text-sm font-medium text-ink">{dict.studio3d}</p>
        </div>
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
              ? "bg-[#1f1b17]/92 text-cream ring-1 ring-cream/15 hover:bg-ink"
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
                ? "bg-[#1f1b17]/94 text-cream ring-1 ring-cream/15"
                : "bg-[#f7f2ea]/95 text-ink ring-1 ring-ink/10"
            }`}
          >
            {/* Camera presets */}
            <div className="flex items-center gap-0.5">
              {(
                [
                  { id: "threeQuarter", label: dict.cameraThreeQuarter },
                  { id: "front", label: dict.cameraFront },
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

            {/* Exploded view + Auto-rotate + Reset */}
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
              <span className="hidden xl:inline">{dict.explodedView}</span>
            </button>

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

export type AmbientQualityProfile = {
  pixelRatio: number;
  antialias: boolean;
  particleCount: number;
  archSegments: number;
  ringSegments: number;
  continuousLoop: boolean;
};

export type ParallaxPose = {
  camX: number;
  camY: number;
  camZ: number;
  lookX: number;
  lookY: number;
  groupRotY: number;
  groupRotX: number;
  scrollLiftY: number;
};

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function dampScalar(current: number, target: number, lambda: number, dt: number): number {
  const safeDt = clamp(dt, 0, 0.1);
  const k = 1 - Math.exp(-Math.max(0.1, lambda) * safeDt);
  return current + (target - current) * k;
}

/**
 * Selects strict FPS-safe rendering parameters per device without changing scene composition.
 * - Software WebGL (SwiftShader/llvmpipe): DPR 1, no MSAA, on-demand afterDraw rendering.
 * - Mobile (< 768px): DPR <= 1.25, moderate tessellation to hold locked 60 FPS and low battery draw.
 * - Desktop GPU: DPR <= 1.5, full antialiasing, crisp silhouettes.
 */
export function resolveAmbientQuality(input: {
  viewportWidth: number;
  devicePixelRatio: number;
  isSoftwareGl: boolean;
  prefersReducedMotion: boolean;
}): AmbientQualityProfile {
  const dpr = clamp(input.devicePixelRatio || 1, 1, 3);
  const isMobile = input.viewportWidth < 768;

  if (input.isSoftwareGl) {
    return {
      pixelRatio: 1,
      antialias: false,
      particleCount: 44,
      archSegments: 24,
      ringSegments: 48,
      continuousLoop: false,
    };
  }

  return {
    pixelRatio: Math.min(dpr, isMobile ? 1.25 : 1.5),
    antialias: !isMobile || dpr <= 1.5,
    particleCount: 44,
    archSegments: isMobile ? 24 : 32,
    ringSegments: isMobile ? 48 : 72,
    continuousLoop: !input.prefersReducedMotion,
  };
}

/**
 * Computes damped 3D camera & architectural sculpture targets from normalized pointer [-1..1],
 * page scroll progress [0..1], and elapsed time (seconds).
 */
export function computeParallaxPose(input: {
  pointerX: number;
  pointerY: number;
  scrollProgress: number;
  elapsed: number;
  isMobile: boolean;
}): ParallaxPose {
  const px = clamp(input.pointerX, -1, 1);
  const py = clamp(input.pointerY, -1, 1);
  const scroll = clamp(input.scrollProgress, 0, 1);
  const t = Number.isFinite(input.elapsed) ? input.elapsed : 0;

  const amp = input.isMobile ? 0.55 : 1;
  const breathX = Math.sin(t * 0.24) * 0.14 * amp;
  const breathY = Math.cos(t * 0.19) * 0.11 * amp;

  return {
    camX: px * 0.72 * amp + breathX,
    camY: 0.35 - py * 0.42 * amp - scroll * 1.15 + breathY,
    camZ: (input.isMobile ? 11.4 : 9.6) + Math.sin(scroll * Math.PI) * 0.65,
    lookX: px * 0.18 * amp,
    lookY: -scroll * 0.75 - py * 0.12 * amp,
    groupRotY: px * 0.22 * amp + scroll * 0.52 + Math.sin(t * 0.16) * 0.06,
    groupRotX: py * 0.11 * amp + Math.cos(t * 0.14) * 0.035,
    scrollLiftY: scroll * 1.35,
  };
}

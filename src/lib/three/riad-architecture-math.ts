export type RiadQualityProfile = {
  pixelRatio: number;
  antialias: boolean;
  continuousLoop: boolean;
  enableShadows: boolean;
  archCurveSegments: number;
  moteCount: number;
  bayPairs: number;
  sunbeamCount: number;
};

export type RiadCameraTrajectory = {
  camX: number;
  camY: number;
  camZ: number;
  lookX: number;
  lookY: number;
  lookZ: number;
  lanternSway: number;
  sunShift: number;
};

export function clampValue(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function expDamp(current: number, target: number, lambda: number, dt: number): number {
  const safeDt = clampValue(dt, 0, 0.05);
  return current + (target - current) * (1 - Math.exp(-lambda * safeDt));
}

/**
 * Resolves rendering-cost settings while keeping scene content (bay pairs,
 * sunbeams, motes) strictly identical across GPU and software-WebGL paths.
 */
export function resolveRiadQuality(input: {
  viewportWidth: number;
  devicePixelRatio: number;
  isSoftwareGl: boolean;
  prefersReducedMotion: boolean;
}): RiadQualityProfile {
  const isMobile = input.viewportWidth < 768;
  const maxDpr = isMobile ? 1.5 : 1.75;
  const pixelRatio = input.isSoftwareGl
    ? 1
    : clampValue(input.devicePixelRatio || 1, 1, maxDpr);

  return {
    pixelRatio,
    antialias: !input.isSoftwareGl,
    continuousLoop: !input.isSoftwareGl && !input.prefersReducedMotion,
    enableShadows: !input.isSoftwareGl && !isMobile,
    archCurveSegments: 24,
    moteCount: 160,
    bayPairs: 4,
    sunbeamCount: 6,
  };
}

/**
 * Computes an architectural camera dolly gliding forward through the sunlit
 * Moroccan riad colonnade as the user scrolls and moves the pointer.
 */
export function computeRiadCameraTrajectory(input: {
  pointerX: number;
  pointerY: number;
  scrollProgress: number;
  elapsed: number;
  isMobile: boolean;
}): RiadCameraTrajectory {
  const px = clampValue(input.pointerX, -1, 1);
  const py = clampValue(input.pointerY, -1, 1);
  const scroll = clampValue(input.scrollProgress, 0, 1);
  const t = Math.max(0, input.elapsed);

  const swayScale = input.isMobile ? 0.42 : 1;
  const baseZ = input.isMobile ? 9.8 : 8.4;

  // Smoothly glides forward into the travertine colonnade as user scrolls down
  const dollyZ = baseZ - scroll * 6.4;
  const breatheX = Math.sin(t * 0.24) * 0.14 * swayScale;
  const breatheY = Math.cos(t * 0.19) * 0.07 * swayScale;

  const camX = px * 0.78 * swayScale + breatheX;
  const camY = 1.68 - py * 0.34 * swayScale - scroll * 0.24 + breatheY;
  const camZ = dollyZ;

  const lookX = px * 0.24 * swayScale;
  const lookY = 1.38 - py * 0.14 * swayScale - scroll * 0.18;
  const lookZ = camZ - 10.5;

  const lanternSway = Math.sin(t * 0.85) * 0.045 + px * 0.055;
  const sunShift = scroll * 0.35 + px * 0.18;

  return {
    camX,
    camY,
    camZ,
    lookX,
    lookY,
    lookZ,
    lanternSway,
    sunShift,
  };
}

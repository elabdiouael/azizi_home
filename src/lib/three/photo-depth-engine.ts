/**
 * 100% From-Scratch Photo-to-3D Depth Field, Tangent-Space Normal Map,
 * Interactive 360° Turntable Math, and Media Security Helpers.
 * Zero external APIs, zero paid keys — runs purely in TypeScript/WebGL.
 */

export type Real3DMode = "glb" | "turntable" | "spatial-photo";

export function isGlbModelUrl(url?: string | null): boolean {
  if (!url) return false;
  const clean = url.trim().toLowerCase().split("?")[0].split("#")[0];
  return clean.endsWith(".glb") || clean.endsWith(".gltf");
}

export function resolveReal3DMode(input: {
  model3dUrl?: string | null;
  spinFrames?: string[] | null;
}): Real3DMode {
  if (isGlbModelUrl(input.model3dUrl)) return "glb";
  if (Array.isArray(input.spinFrames) && input.spinFrames.filter(Boolean).length >= 4) {
    return "turntable";
  }
  return "spatial-photo";
}

export function computeTurntableFrameIndex(angleDeg: number, frameCount: number): number {
  if (frameCount <= 0) return 0;
  const normalized = ((angleDeg % 360) + 360) % 360;
  return Math.floor((normalized / 360) * frameCount) % frameCount;
}

export function sanitizeMediaUrl(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
  } catch {
    return null;
  }
  return null;
}

/** Validates binary glTF (.glb) 4-byte ASCII magic header "glTF" (0x46546C67). */
export function validateGlbHeader(bytes: Uint8Array): boolean {
  if (bytes.byteLength < 12) return false;
  return (
    bytes[0] === 0x67 && // 'g'
    bytes[1] === 0x6c && // 'l'
    bytes[2] === 0x54 && // 'T'
    bytes[3] === 0x46 // 'F'
  );
}

function boxBlurSeparable(
  src: Float32Array,
  width: number,
  height: number,
  radius: number,
): Float32Array {
  const tmp = new Float32Array(width * height);
  const dst = new Float32Array(width * height);

  // Horizontal pass
  for (let y = 0; y < height; y++) {
    const row = y * width;
    let sum = 0;
    let count = 0;
    for (let x = 0; x <= Math.min(radius, width - 1); x++) {
      sum += src[row + x];
      count++;
    }
    for (let x = 0; x < width; x++) {
      tmp[row + x] = sum / count;
      const right = x + radius + 1;
      if (right < width) {
        sum += src[row + right];
        count++;
      }
      const left = x - radius;
      if (left >= 0) {
        sum -= src[row + left];
        count--;
      }
    }
  }

  // Vertical pass
  for (let x = 0; x < width; x++) {
    let sum = 0;
    let count = 0;
    for (let y = 0; y <= Math.min(radius, height - 1); y++) {
      sum += tmp[y * width + x];
      count++;
    }
    for (let y = 0; y < height; y++) {
      dst[y * width + x] = sum / count;
      const bottom = y + radius + 1;
      if (bottom < height) {
        sum += tmp[bottom * width + x];
        count++;
      }
      const top = y - radius;
      if (top >= 0) {
        sum -= tmp[top * width + x];
        count--;
      }
    }
  }

  return dst;
}

/**
 * Estimates a smooth, sculptural 3D depth field [0..1] from any real product photo.
 * Combines:
 *  1. Perspective interior floor-plane prior (lower foreground nearer than upper walls/sky)
 *  2. Subject saliency (color richness + warm furniture saturation + central focus)
 *  3. Edge & local texture contrast energy (in-focus foreground vs smooth background)
 *  4. Highlight recession (bright sunlit windows/backdrops recede naturally)
 *  5. Multi-pass separable Gaussian approximation for zero-artifact smooth 3D meshes
 */
export function computePhotoDepthField(
  rgba: Uint8ClampedArray,
  width: number,
  height: number,
): Float32Array {
  const total = width * height;
  const lum = new Float32Array(total);
  const sat = new Float32Array(total);

  for (let i = 0; i < total; i++) {
    const idx = i * 4;
    const r = rgba[idx] / 255;
    const g = rgba[idx + 1] / 255;
    const b = rgba[idx + 2] / 255;
    lum[i] = 0.299 * r + 0.587 * g + 0.114 * b;
    const mx = Math.max(r, g, b);
    const mn = Math.min(r, g, b);
    sat[i] = mx > 0.001 ? (mx - mn) / mx : 0;
  }

  // Local edge contrast energy (focus cue)
  const edge = new Float32Array(total);
  for (let y = 1; y < height - 1; y++) {
    const row = y * width;
    for (let x = 1; x < width - 1; x++) {
      const i = row + x;
      const gx =
        -lum[i - width - 1] +
        lum[i - width + 1] -
        2 * lum[i - 1] +
        2 * lum[i + 1] -
        lum[i + width - 1] +
        lum[i + width + 1];
      const gy =
        -lum[i - width - 1] -
        2 * lum[i - width] -
        lum[i - width + 1] +
        lum[i + width - 1] +
        2 * lum[i + width] +
        lum[i + width + 1];
      edge[i] = Math.min(1, Math.hypot(gx, gy) * 0.85);
    }
  }

  const smoothEdge = boxBlurSeparable(edge, width, height, Math.max(2, Math.round(width * 0.045)));
  const smoothSat = boxBlurSeparable(sat, width, height, Math.max(2, Math.round(width * 0.035)));

  const rawDepth = new Float32Array(total);
  for (let y = 0; y < height; y++) {
    const ny = y / Math.max(1, height - 1); // 0 = top, 1 = bottom
    // Floor-plane perspective curve: bottom half of furniture photos is closer
    const floorPrior = Math.pow(ny, 1.35);

    for (let x = 0; x < width; x++) {
      const nx = x / Math.max(1, width - 1);
      const dx = (nx - 0.5) * 1.45;
      const dy = (ny - 0.62) * 1.35;
      const centerBell = Math.exp(-(dx * dx + dy * dy) * 1.2);

      const i = y * width + x;
      // Blown-out bright windows/sky at the upper part recede smoothly
      const skyPenalty = lum[i] > 0.82 && ny < 0.65 ? (lum[i] - 0.82) * 2.4 : 0;

      // Combine depth cues into a cohesive foreground-popping sculptural depth value
      const d =
        floorPrior * 0.44 +
        centerBell * 0.28 +
        smoothEdge[i] * 0.16 +
        smoothSat[i] * 0.14 +
        (1 - lum[i]) * 0.08 -
        skyPenalty;

      rawDepth[i] = Math.max(0, Math.min(1, d));
    }
  }

  // Two-pass smooth filter produces clean organic 3D volume without spiky artifacts
  const blurRadius = Math.max(2, Math.round(Math.min(width, height) * 0.032));
  const pass1 = boxBlurSeparable(rawDepth, width, height, blurRadius);
  const pass2 = boxBlurSeparable(pass1, width, height, Math.max(1, Math.round(blurRadius * 0.65)));

  // Normalize cleanly to [0..1] while tapering the outermost 3% border smoothly so edges never tear
  let minV = Infinity;
  let maxV = -Infinity;
  for (let i = 0; i < total; i++) {
    if (pass2[i] < minV) minV = pass2[i];
    if (pass2[i] > maxV) maxV = pass2[i];
  }
  const span = Math.max(0.0001, maxV - minV);

  const out = new Float32Array(total);
  for (let y = 0; y < height; y++) {
    const ey = Math.min(y, height - 1 - y) / Math.max(1, height * 0.04);
    const ty = Math.min(1, ey);
    for (let x = 0; x < width; x++) {
      const ex = Math.min(x, width - 1 - x) / Math.max(1, width * 0.04);
      const edgeFade = Math.min(ty, Math.min(1, ex));
      const i = y * width + x;
      const norm = (pass2[i] - minV) / span;
      // Smoothstep contrast for sculptural relief
      const sculpted = norm * norm * (3 - 2 * norm);
      out[i] = sculpted * (0.25 + 0.75 * edgeFade);
    }
  }

  return out;
}

/**
 * Generates an RGBA tangent-space normal map combining macro depth slopes
 * and micro fabric/wood/travertine luminance detail so Three.js PBR lights
 * glide authentically across the real photographed materials.
 */
export function computeTangentNormalMap(
  depth: Float32Array,
  rgba: Uint8ClampedArray,
  width: number,
  height: number,
  macroStrength = 2.6,
  microStrength = 0.85,
): Uint8ClampedArray {
  const total = width * height;
  const lum = new Float32Array(total);
  for (let i = 0; i < total; i++) {
    const idx = i * 4;
    lum[i] = (0.299 * rgba[idx] + 0.587 * rgba[idx + 1] + 0.114 * rgba[idx + 2]) / 255;
  }

  const out = new Uint8ClampedArray(total * 4);
  for (let y = 0; y < height; y++) {
    const ym = Math.max(0, y - 1);
    const yp = Math.min(height - 1, y + 1);
    for (let x = 0; x < width; x++) {
      const xm = Math.max(0, x - 1);
      const xp = Math.min(width - 1, x + 1);

      const dL = depth[y * width + xm];
      const dR = depth[y * width + xp];
      const dU = depth[ym * width + x];
      const dD = depth[yp * width + x];

      const lL = lum[y * width + xm];
      const lR = lum[y * width + xp];
      const lU = lum[ym * width + x];
      const lD = lum[yp * width + x];

      const nx = -((dR - dL) * macroStrength + (lR - lL) * microStrength);
      const ny = (dD - dU) * macroStrength + (lD - lU) * microStrength;
      const nz = 1.0;

      const invLen = 1 / Math.hypot(nx, ny, nz);
      const idx = (y * width + x) * 4;
      out[idx] = Math.round((nx * invLen * 0.5 + 0.5) * 255);
      out[idx + 1] = Math.round((ny * invLen * 0.5 + 0.5) * 255);
      out[idx + 2] = Math.round((nz * invLen * 0.5 + 0.5) * 255);
      out[idx + 3] = 255;
    }
  }

  return out;
}

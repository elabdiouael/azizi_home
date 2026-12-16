import * as THREE from "three";

export type PhotoMaterialProfile = {
  primaryHex: string;
  primaryDarkHex: string;
  woodHex: string;
  cushionLightHex: string;
  cushionAccentHex: string;
  stoneHex: string;
  rugHex: string;
  poufHex: string;
  fabricRoughness: number;
  fabricSheen: number;
  /** Normalized [0..1] crop region inside the photo containing the cleanest upholstery patch. */
  patchBox: { x: number; y: number; size: number };
};

export const DEFAULT_PHOTO_PROFILE: PhotoMaterialProfile = {
  primaryHex: "#b37c42",
  primaryDarkHex: "#7e5328",
  woodHex: "#5d3b22",
  cushionLightHex: "#ddd4c4",
  cushionAccentHex: "#8c6d52",
  stoneHex: "#d3c6b4",
  rugHex: "#cfc3b2",
  poufHex: "#9e532b",
  fabricRoughness: 0.84,
  fabricSheen: 0.52,
  patchBox: { x: 0.35, y: 0.52, size: 0.22 },
};

function clampByte(v: number): number {
  return Math.max(0, Math.min(255, Math.round(v)));
}

export function rgbToHex(r: number, g: number, b: number): string {
  return (
    "#" +
    clampByte(r).toString(16).padStart(2, "0") +
    clampByte(g).toString(16).padStart(2, "0") +
    clampByte(b).toString(16).padStart(2, "0")
  );
}

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  if (clean.length !== 6) return [180, 140, 100];
  const n = Number.parseInt(clean, 16);
  if (!Number.isFinite(n)) return [180, 140, 100];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function darkenHex(hex: string, factor: number): string {
  const [r, g, b] = hexToRgb(hex);
  return rgbToHex(r * factor, g * factor, b * factor);
}

function rgbToHsv(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const mx = Math.max(rn, gn, bn);
  const mn = Math.min(rn, gn, bn);
  const d = mx - mn;
  let h = 0;
  if (d > 0.0001) {
    if (mx === rn) h = ((gn - bn) / d) % 6;
    else if (mx === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  const s = mx > 0.0001 ? d / mx : 0;
  return [h, s, mx];
}

type RgbAccum = { r: number; g: number; b: number; w: number };

function addSample(acc: RgbAccum, r: number, g: number, b: number, w: number) {
  acc.r += r * w;
  acc.g += g * w;
  acc.b += b * w;
  acc.w += w;
}

function finalizeColor(acc: RgbAccum, fallbackHex: string): string {
  if (acc.w <= 0.001) return fallbackHex;
  return rgbToHex(acc.r / acc.w, acc.g / acc.w, acc.b / acc.w);
}

/**
 * Pure TypeScript computer-vision material extractor (zero external APIs).
 * Analyzes spatial zones & color clusters of ANY uploaded product photo to extract
 * authentic upholstery, carved wood, accent pillow, stone, and rug palettes + fabric patch box.
 */
export function extractPhotoMaterialProfile(
  rgba: Uint8ClampedArray,
  width: number,
  height: number,
): PhotoMaterialProfile {
  if (width < 4 || height < 4 || rgba.length < width * height * 4) {
    return { ...DEFAULT_PHOTO_PROFILE };
  }

  const primaryAcc: RgbAccum = { r: 0, g: 0, b: 0, w: 0 };
  const primaryFallback: RgbAccum = { r: 0, g: 0, b: 0, w: 0 };
  const woodAcc: RgbAccum = { r: 0, g: 0, b: 0, w: 0 };
  const cushionLightAcc: RgbAccum = { r: 0, g: 0, b: 0, w: 0 };
  const cushionAccentAcc: RgbAccum = { r: 0, g: 0, b: 0, w: 0 };
  const stoneAcc: RgbAccum = { r: 0, g: 0, b: 0, w: 0 };
  const rugAcc: RgbAccum = { r: 0, g: 0, b: 0, w: 0 };
  const poufAcc: RgbAccum = { r: 0, g: 0, b: 0, w: 0 };

  let textureEnergy = 0;
  let textureCount = 0;

  // 1. Spatial-zone material clustering
  for (let y = 0; y < height; y++) {
    const ny = y / (height - 1);
    for (let x = 0; x < width; x++) {
      const nx = x / (width - 1);
      const idx = (y * width + x) * 4;
      const r = rgba[idx];
      const g = rgba[idx + 1];
      const b = rgba[idx + 2];
      const [h, s, v] = rgbToHsv(r, g, b);
      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

      // Skip blown-out window/sky highlights in upper half
      if (lum > 0.9 && s < 0.12 && ny < 0.65) continue;

      // Primary upholstery body: mid-lower center of furniture photograph
      if (nx >= 0.16 && nx <= 0.82 && ny >= 0.44 && ny <= 0.78) {
        // Ignore pure dark shadows and bright neutral wall/cushion highlights
        if (v >= 0.22 && v <= 0.82) {
          const centerW = 1 - Math.abs(nx - 0.48) * 0.85;
          addSample(primaryFallback, r, g, b, Math.max(0.15, centerW));
          // Strongly favor rich furniture upholstery (distinct color saturation, excluding pale walls)
          if (s >= 0.28 && v >= 0.28 && v <= 0.78) {
            const satBoost = Math.pow(s, 1.65) * 4.5;
            addSample(primaryAcc, r, g, b, Math.max(0.15, centerW) * satBoost);
          } else if (s >= 0.14 && v >= 0.24 && v <= 0.62) {
            addSample(primaryAcc, r, g, b, Math.max(0.1, centerW) * 0.55);
          }

          if (x > 0 && y > 0) {
            const prevIdx = (y * width + (x - 1)) * 4;
            const dLum =
              Math.abs(r - rgba[prevIdx]) +
              Math.abs(g - rgba[prevIdx + 1]) +
              Math.abs(b - rgba[prevIdx + 2]);
            textureEnergy += dLum / (3 * 255);
            textureCount++;
          }
        }
      }

      // Carved cedar / dark walnut wood base: lower-mid dark warm hues
      if (ny >= 0.56 && ny <= 0.88 && nx >= 0.12 && nx <= 0.86) {
        const isWarmWood = h >= 12 && h <= 46 && s >= 0.24 && v >= 0.12 && v <= 0.46;
        if (isWarmWood) {
          addSample(woodAcc, r, g, b, 1 + (0.46 - v) * 2.0);
        }
      }

      // Throw pillows / light textiles: upper-mid furniture zone
      if (ny >= 0.42 && ny <= 0.66 && nx >= 0.18 && nx <= 0.78) {
        if (lum >= 0.58 && lum <= 0.88 && s <= 0.28) {
          addSample(cushionLightAcc, r, g, b, 1);
        } else if (lum >= 0.28 && lum <= 0.58 && s >= 0.12 && s <= 0.48) {
          addSample(cushionAccentAcc, r, g, b, 1);
        }
      }

      // Travertine / stone foreground tabletop: lower-right / lower-center light warm stone
      if (ny >= 0.68 && ny <= 0.94 && nx >= 0.32 && nx <= 0.92) {
        if (lum >= 0.46 && lum <= 0.84 && s <= 0.34) {
          addSample(stoneAcc, r, g, b, 1);
        }
      }

      // Berber rug / studio floor: bottom edge
      if (ny >= 0.84 && ny <= 0.98) {
        if (lum >= 0.38 && lum <= 0.85) {
          addSample(rugAcc, r, g, b, 1);
        }
      }

      // Terracotta / leather accent (pouf, ceramic, copper)
      if (ny >= 0.5 && ny <= 0.85 && h >= 8 && h <= 34 && s >= 0.45 && v >= 0.28 && v <= 0.75) {
        addSample(poufAcc, r, g, b, s);
      }
    }
  }

  const primaryHex =
    primaryAcc.w > 8
      ? finalizeColor(primaryAcc, DEFAULT_PHOTO_PROFILE.primaryHex)
      : finalizeColor(primaryFallback, DEFAULT_PHOTO_PROFILE.primaryHex);
  const woodHex = finalizeColor(woodAcc, DEFAULT_PHOTO_PROFILE.woodHex);
  const cushionLightHex = finalizeColor(cushionLightAcc, DEFAULT_PHOTO_PROFILE.cushionLightHex);
  const cushionAccentHex = finalizeColor(cushionAccentAcc, DEFAULT_PHOTO_PROFILE.cushionAccentHex);
  const stoneHex = finalizeColor(stoneAcc, DEFAULT_PHOTO_PROFILE.stoneHex);
  const rugHex = finalizeColor(rugAcc, DEFAULT_PHOTO_PROFILE.rugHex);
  const poufHex = finalizeColor(poufAcc, DEFAULT_PHOTO_PROFILE.poufHex);

  // 2. Find cleanest homogeneous real upholstery patch matching primaryHex
  const [pr, pg, pb] = hexToRgb(primaryHex);
  const grid = 6;
  const cellW = Math.max(2, Math.floor(width / grid));
  const cellH = Math.max(2, Math.floor(height / grid));
  let bestScore = Infinity;
  let bestBox = { x: 0.34, y: 0.54, size: 0.22 };

  for (let gy = 2; gy <= 4; gy++) {
    for (let gx = 1; gx <= 4; gx++) {
      const sx = gx * cellW;
      const sy = gy * cellH;
      let mr = 0;
      let mg = 0;
      let mb = 0;
      let n = 0;
      for (let py = sy; py < Math.min(height, sy + cellH); py++) {
        for (let px = sx; px < Math.min(width, sx + cellW); px++) {
          const i = (py * width + px) * 4;
          mr += rgba[i];
          mg += rgba[i + 1];
          mb += rgba[i + 2];
          n++;
        }
      }
      if (n < 4) continue;
      mr /= n;
      mg /= n;
      mb /= n;
      let variance = 0;
      for (let py = sy; py < Math.min(height, sy + cellH); py++) {
        for (let px = sx; px < Math.min(width, sx + cellW); px++) {
          const i = (py * width + px) * 4;
          variance += Math.abs(rgba[i] - mr) + Math.abs(rgba[i + 1] - mg) + Math.abs(rgba[i + 2] - mb);
        }
      }
      variance /= n * 3;
      const colorDist = Math.hypot(mr - pr, mg - pg, mb - pb);
      // Prefer blocks close to primaryHex with subtle textile grain (not blown edges)
      const score = colorDist * 1.15 + variance * 0.85;
      if (score < bestScore) {
        bestScore = score;
        bestBox = {
          x: Math.min(0.76, Math.max(0.05, sx / width)),
          y: Math.min(0.76, Math.max(0.05, sy / height)),
          size: 0.18,
        };
      }
    }
  }

  const avgEnergy = textureCount > 0 ? textureEnergy / textureCount : 0.04;
  const fabricRoughness = Math.max(0.68, Math.min(0.92, 0.76 + avgEnergy * 1.8));
  const fabricSheen = Math.max(0.35, Math.min(0.78, 0.65 - avgEnergy * 1.4));

  return {
    primaryHex,
    primaryDarkHex: darkenHex(primaryHex, 0.72),
    woodHex,
    cushionLightHex,
    cushionAccentHex,
    stoneHex,
    rugHex,
    poufHex,
    fabricRoughness: Number(fabricRoughness.toFixed(2)),
    fabricSheen: Number(fabricSheen.toFixed(2)),
    patchBox: bestBox,
  };
}

export type PhotoDrivenTextureSet = {
  fabricDetailMap: THREE.CanvasTexture;
  fabricBumpMap: THREE.CanvasTexture;
  carvedWoodMap: THREE.CanvasTexture;
  carvedWoodBump: THREE.CanvasTexture;
  kilimMap: THREE.CanvasTexture;
  linenMap: THREE.CanvasTexture;
  travertineMap: THREE.CanvasTexture;
  travertineBump: THREE.CanvasTexture;
  rugMap: THREE.CanvasTexture;
  rugBump: THREE.CanvasTexture;
  poufMap: THREE.CanvasTexture;
  poufBump: THREE.CanvasTexture;
  contactShadowMap: THREE.CanvasTexture;
  dispose: () => void;
};

function makeCanvas(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext("2d", { willReadFrequently: true })! };
}

/**
 * Generates high-craft PBR textures directly informed by the actual uploaded photograph:
 *  - Seamless mirrored real upholstery weave extracted from the photo's patchBox
 *  - Hand-carved Moroccan Amazigh cedar plinth (X-motif & geometric rails) in the photo's wood tone
 *  - Handwoven Moroccan Berber kilim & slub linen throw pillow textures
 *  - Honed natural travertine stone, plush Beni Ouarain wool rug, and stitched Moroccan leather pouf
 */
export function createPhotoDrivenTextures(
  img: HTMLImageElement | null,
  profile: PhotoMaterialProfile,
  maxAnisotropy: number,
): PhotoDrivenTextureSet {
  const aniso = Math.max(1, Math.min(maxAnisotropy, 8));

  // 1. Real Photo-Derived Seamless Upholstery Micro-Weave + Bump
  const fab = makeCanvas(256, 256);
  const fabBump = makeCanvas(256, 256);

  if (img && img.naturalWidth >= 32 && img.naturalHeight >= 32) {
    // Extract a clean upholstery crop and high-pass filter it to keep ONLY fine micro-weave/suede nap
    // (removes macro shadows/edges so cushions NEVER show tiled kaleidoscope stripes!)
    const cropSize = Math.max(24, Math.round(Math.min(img.naturalWidth, img.naturalHeight) * 0.14));
    const sx = Math.min(img.naturalWidth - cropSize, Math.max(0, Math.round(profile.patchBox.x * img.naturalWidth)));
    const sy = Math.min(img.naturalHeight - cropSize, Math.max(0, Math.round(profile.patchBox.y * img.naturalHeight)));

    const size = 128;
    const raw = makeCanvas(size, size);
    raw.ctx.drawImage(img, sx, sy, cropSize, cropSize, 0, 0, size, size);
    const rawData = raw.ctx.getImageData(0, 0, size, size);

    // Compute luminance & local 5x5 low-pass mean for clean high-pass textile grain extraction
    const lum = new Float32Array(size * size);
    for (let i = 0; i < size * size; i++) {
      const o = i * 4;
      lum[i] = 0.299 * rawData.data[o] + 0.587 * rawData.data[o + 1] + 0.114 * rawData.data[o + 2];
    }

    const detail = raw.ctx.createImageData(size, size);
    const bump = raw.ctx.createImageData(size, size);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        // Local 5x5 average (wrapped seamlessly)
        let localMean = 0;
        for (let dy = -2; dy <= 2; dy++) {
          const yy = (y + dy + size) % size;
          for (let dx = -2; dx <= 2; dx++) {
            const xx = (x + dx + size) % size;
            localMean += lum[yy * size + xx];
          }
        }
        localMean /= 25;

        const i = y * size + x;
        const hp = Math.max(-16, Math.min(16, (lum[i] - localMean) * 0.85));
        // Subtle woven warp/weft thread micro-structure blended with photo's real high-pass nap
        const warp = Math.sin(x * 1.57) * 2.5 + Math.cos(y * 1.57) * 2.5;
        const micro = (((x * 37 + y * 91) % 11) - 5) * 0.7;

        // Smooth edge feathering towards neutral 240 so 2x2 mirror tile has zero visible border
        const ex = Math.min(x, size - 1 - x) / 14;
        const ey = Math.min(y, size - 1 - y) / 14;
        const fade = Math.min(1, ex, ey);
        const dv = clampByte(242 + (hp * 0.45 + warp + micro) * fade);

        const o = i * 4;
        detail.data[o] = dv;
        detail.data[o + 1] = dv;
        detail.data[o + 2] = dv;
        detail.data[o + 3] = 255;

        const bv = clampByte(128 + (hp * 2.1 + warp * 3.2 + micro * 2.0) * fade);
        bump.data[o] = bv;
        bump.data[o + 1] = bv;
        bump.data[o + 2] = bv;
        bump.data[o + 3] = 255;
      }
    }
    raw.ctx.putImageData(detail, 0, 0);

    // 2x2 mirror tile guarantees zero visible seam lines at any wrap angle
    fab.ctx.drawImage(raw.canvas, 0, 0);
    fab.ctx.save();
    fab.ctx.translate(256, 0);
    fab.ctx.scale(-1, 1);
    fab.ctx.drawImage(raw.canvas, 0, 0);
    fab.ctx.restore();
    fab.ctx.save();
    fab.ctx.translate(0, 256);
    fab.ctx.scale(1, -1);
    fab.ctx.drawImage(raw.canvas, 0, 0);
    fab.ctx.restore();
    fab.ctx.save();
    fab.ctx.translate(256, 256);
    fab.ctx.scale(-1, -1);
    fab.ctx.drawImage(raw.canvas, 0, 0);
    fab.ctx.restore();

    raw.ctx.putImageData(bump, 0, 0);
    fabBump.ctx.drawImage(raw.canvas, 0, 0);
    fabBump.ctx.save();
    fabBump.ctx.translate(256, 0);
    fabBump.ctx.scale(-1, 1);
    fabBump.ctx.drawImage(raw.canvas, 0, 0);
    fabBump.ctx.restore();
    fabBump.ctx.save();
    fabBump.ctx.translate(0, 256);
    fabBump.ctx.scale(1, -1);
    fabBump.ctx.drawImage(raw.canvas, 0, 0);
    fabBump.ctx.restore();
    fabBump.ctx.save();
    fabBump.ctx.translate(256, 256);
    fabBump.ctx.scale(-1, -1);
    fabBump.ctx.drawImage(raw.canvas, 0, 0);
    fabBump.ctx.restore();
  } else {
    fab.ctx.fillStyle = "#ece9e4";
    fab.ctx.fillRect(0, 0, 256, 256);
    fabBump.ctx.fillStyle = "#808080";
    fabBump.ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 3) {
      for (let x = 0; x < 256; x += 3) {
        const alt = ((x + y) / 3) % 2 === 0;
        const d = alt ? 242 : 228;
        fab.ctx.fillStyle = `rgb(${d},${d},${d})`;
        fab.ctx.fillRect(x, y, 2, 2);
        const b = alt ? 152 : 104;
        fabBump.ctx.fillStyle = `rgb(${b},${b},${b})`;
        fabBump.ctx.fillRect(x, y, 2, 2);
      }
    }
  }

  const fabricDetailMap = new THREE.CanvasTexture(fab.canvas);
  fabricDetailMap.colorSpace = THREE.SRGBColorSpace;
  fabricDetailMap.wrapS = fabricDetailMap.wrapT = THREE.RepeatWrapping;
  fabricDetailMap.repeat.set(3, 3);
  fabricDetailMap.anisotropy = aniso;

  const fabricBumpMap = new THREE.CanvasTexture(fabBump.canvas);
  fabricBumpMap.wrapS = fabricBumpMap.wrapT = THREE.RepeatWrapping;
  fabricBumpMap.repeat.set(5, 5);
  fabricBumpMap.anisotropy = aniso;

  // 2. Hand-Carved Moroccan Amazigh Cedar Plinth (photo-matched wood tone + geometric X carving)
  const [wr, wg, wb] = hexToRgb(profile.woodHex);
  const wood = makeCanvas(512, 256);
  const woodB = makeCanvas(512, 256);

  const wGrad = wood.ctx.createLinearGradient(0, 0, 0, 256);
  wGrad.addColorStop(0, rgbToHex(wr * 1.12, wg * 1.1, wb * 1.08));
  wGrad.addColorStop(0.5, profile.woodHex);
  wGrad.addColorStop(1, rgbToHex(wr * 0.78, wg * 0.76, wb * 0.74));
  wood.ctx.fillStyle = wGrad;
  wood.ctx.fillRect(0, 0, 512, 256);

  woodB.ctx.fillStyle = "#9a9a9a";
  woodB.ctx.fillRect(0, 0, 512, 256);

  // Organic longitudinal Atlas cedar wood grain
  for (let i = 0; i < 95; i++) {
    const y = (i / 95) * 256;
    const wave = Math.sin(i * 0.24) * 7;
    wood.ctx.strokeStyle =
      i % 3 === 0
        ? `rgba(${clampByte(wr * 0.45)},${clampByte(wg * 0.42)},${clampByte(wb * 0.38)},0.34)`
        : `rgba(${clampByte(wr * 1.35)},${clampByte(wg * 1.28)},${clampByte(wb * 1.18)},0.16)`;
    wood.ctx.lineWidth = 1.4;
    wood.ctx.beginPath();
    wood.ctx.moveTo(0, y);
    wood.ctx.bezierCurveTo(170, y + wave, 340, y - wave, 512, y);
    wood.ctx.stroke();
  }

  // Upper & lower recessed mitered molding rails
  const grooveDark = `rgba(${clampByte(wr * 0.35)},${clampByte(wg * 0.3)},${clampByte(wb * 0.25)},0.75)`;
  const grooveHi = `rgba(${clampByte(wr * 1.38)},${clampByte(wg * 1.32)},${clampByte(wb * 1.2)},0.35)`;
  for (const ry of [38, 218]) {
    wood.ctx.fillStyle = grooveDark;
    wood.ctx.fillRect(0, ry - 4, 512, 7);
    wood.ctx.fillStyle = grooveHi;
    wood.ctx.fillRect(0, ry + 3, 512, 3);
    woodB.ctx.fillStyle = "#2b2b2b";
    woodB.ctx.fillRect(0, ry - 4, 512, 7);
  }

  // Carved Moroccan Amazigh X & chevron geometric frieze inside the plinth band
  const motifStep = 64;
  wood.ctx.lineCap = "round";
  woodB.ctx.lineCap = "round";
  for (let cx = 32; cx < 512; cx += motifStep) {
    // Deep recessed X motif
    wood.ctx.strokeStyle = grooveDark;
    wood.ctx.lineWidth = 6.5;
    wood.ctx.beginPath();
    wood.ctx.moveTo(cx - 18, 72);
    wood.ctx.lineTo(cx + 18, 184);
    wood.ctx.moveTo(cx + 18, 72);
    wood.ctx.lineTo(cx - 18, 184);
    // Flanking vertical carved notches
    wood.ctx.moveTo(cx - 32, 82);
    wood.ctx.lineTo(cx - 32, 174);
    wood.ctx.stroke();

    // Subtle sunlit carved edge highlight
    wood.ctx.strokeStyle = grooveHi;
    wood.ctx.lineWidth = 2;
    wood.ctx.beginPath();
    wood.ctx.moveTo(cx - 16, 75);
    wood.ctx.lineTo(cx + 20, 187);
    wood.ctx.stroke();

    // Matching deep normal/bump groove
    woodB.ctx.strokeStyle = "#181818";
    woodB.ctx.lineWidth = 7;
    woodB.ctx.beginPath();
    woodB.ctx.moveTo(cx - 18, 72);
    woodB.ctx.lineTo(cx + 18, 184);
    woodB.ctx.moveTo(cx + 18, 72);
    woodB.ctx.lineTo(cx - 18, 184);
    woodB.ctx.moveTo(cx - 32, 82);
    woodB.ctx.lineTo(cx - 32, 174);
    woodB.ctx.stroke();
  }

  const carvedWoodMap = new THREE.CanvasTexture(wood.canvas);
  carvedWoodMap.colorSpace = THREE.SRGBColorSpace;
  carvedWoodMap.wrapS = carvedWoodMap.wrapT = THREE.RepeatWrapping;
  carvedWoodMap.repeat.set(2.5, 1);
  carvedWoodMap.anisotropy = aniso;

  const carvedWoodBump = new THREE.CanvasTexture(woodB.canvas);
  carvedWoodBump.wrapS = carvedWoodBump.wrapT = THREE.RepeatWrapping;
  carvedWoodBump.repeat.set(2.5, 1);
  carvedWoodBump.anisotropy = aniso;

  // 3. Handwoven Berber Kilim & Striped Throw Pillow Texture
  const kilim = makeCanvas(512, 512);
  kilim.ctx.fillStyle = profile.cushionLightHex;
  kilim.ctx.fillRect(0, 0, 512, 512);
  // Subtle slub threads
  for (let y = 0; y < 512; y += 3) {
    kilim.ctx.fillStyle = y % 6 === 0 ? "rgba(255,252,245,0.22)" : "rgba(60,44,30,0.08)";
    kilim.ctx.fillRect(0, y, 512, 2);
  }
  // Horizontal woven Moroccan bands + diamond motifs
  const bands = [
    { y: 72, h: 18, color: profile.woodHex },
    { y: 102, h: 8, color: profile.cushionAccentHex },
    { y: 220, h: 72, color: profile.cushionAccentHex },
    { y: 396, h: 8, color: profile.cushionAccentHex },
    { y: 416, h: 18, color: profile.woodHex },
  ];
  for (const band of bands) {
    kilim.ctx.fillStyle = band.color;
    kilim.ctx.fillRect(0, band.y, 512, band.h);
  }
  // Berber geometric lozenges inside central band
  kilim.ctx.strokeStyle = profile.cushionLightHex;
  kilim.ctx.lineWidth = 5;
  for (let x = 32; x < 512; x += 64) {
    kilim.ctx.beginPath();
    kilim.ctx.moveTo(x, 232);
    kilim.ctx.lineTo(x + 22, 256);
    kilim.ctx.lineTo(x, 280);
    kilim.ctx.lineTo(x - 22, 256);
    kilim.ctx.closePath();
    kilim.ctx.stroke();
  }
  const kilimMap = new THREE.CanvasTexture(kilim.canvas);
  kilimMap.colorSpace = THREE.SRGBColorSpace;
  kilimMap.anisotropy = aniso;

  // 4. Raw Slub Linen Pillow Texture
  const linen = makeCanvas(256, 256);
  linen.ctx.fillStyle = profile.cushionLightHex;
  linen.ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 256; i += 2) {
    linen.ctx.fillStyle = i % 4 === 0 ? "rgba(255,252,246,0.22)" : "rgba(72,58,42,0.07)";
    linen.ctx.fillRect(0, i, 256, 1);
    linen.ctx.fillRect(i, 0, 1, 256);
  }
  const linenMap = new THREE.CanvasTexture(linen.canvas);
  linenMap.colorSpace = THREE.SRGBColorSpace;
  linenMap.wrapS = linenMap.wrapT = THREE.RepeatWrapping;
  linenMap.repeat.set(2, 2);
  linenMap.anisotropy = aniso;

  // 5. Honed Travertine Stone (photo-matched stone tone + natural sedimentary veining & pores)
  const [sr, sg, sb] = hexToRgb(profile.stoneHex);
  const trav = makeCanvas(512, 512);
  const travB = makeCanvas(256, 256);
  trav.ctx.fillStyle = profile.stoneHex;
  trav.ctx.fillRect(0, 0, 512, 512);
  travB.ctx.fillStyle = "#8a8a8a";
  travB.ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 120; i++) {
    const y = (i / 120) * 512;
    const tone = i % 2 === 0 ? 0.88 : 1.07;
    trav.ctx.fillStyle = `rgba(${clampByte(sr * tone)},${clampByte(sg * tone)},${clampByte(sb * tone)},0.34)`;
    trav.ctx.fillRect(0, y, 512, 2 + (i % 6));
  }
  for (let i = 0; i < 320; i++) {
    const px = (i * 97 + 13) % 512;
    const py = (i * 53 + 29) % 512;
    const pw = 4 + (i % 14);
    trav.ctx.fillStyle = `rgba(${clampByte(sr * 0.62)},${clampByte(sg * 0.58)},${clampByte(sb * 0.54)},0.36)`;
    trav.ctx.fillRect(px, py, pw, 2);
    travB.ctx.fillStyle = "#484848";
    travB.ctx.fillRect(px >> 1, py >> 1, Math.max(2, pw >> 1), 2);
  }
  const travertineMap = new THREE.CanvasTexture(trav.canvas);
  travertineMap.colorSpace = THREE.SRGBColorSpace;
  travertineMap.wrapS = travertineMap.wrapT = THREE.RepeatWrapping;
  travertineMap.repeat.set(2, 2);
  travertineMap.anisotropy = aniso;

  const travertineBump = new THREE.CanvasTexture(travB.canvas);
  travertineBump.wrapS = travertineBump.wrapT = THREE.RepeatWrapping;
  travertineBump.repeat.set(2, 2);
  travertineBump.anisotropy = aniso;

  // 6. Plush Hand-Knotted Berber Beni Ouarain Rug
  const [rr, rg, rb] = hexToRgb(profile.rugHex);
  const rug = makeCanvas(512, 512);
  const rugB = makeCanvas(256, 256);
  rug.ctx.fillStyle = rgbToHex(Math.min(238, rr * 1.08), Math.min(232, rg * 1.07), Math.min(220, rb * 1.05));
  rug.ctx.fillRect(0, 0, 512, 512);
  rugB.ctx.fillStyle = "#888888";
  rugB.ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 3200; i++) {
    const rx = (i * 47 + 11) % 512;
    const ry = (i * 83 + 19) % 512;
    rug.ctx.fillStyle = i % 2 === 0 ? "rgba(255,252,245,0.42)" : "rgba(130,115,98,0.22)";
    rug.ctx.fillRect(rx, ry, 2, 3);
    rugB.ctx.fillStyle = i % 2 === 0 ? "#c2c2c2" : "#555555";
    rugB.ctx.fillRect(rx >> 1, ry >> 1, 2, 2);
  }
  // Soft organic hand-knotted Berber diamond lattice
  rug.ctx.strokeStyle = "rgba(66,56,46,0.34)";
  rug.ctx.lineWidth = 3.5;
  const step = 128;
  for (let r = -1; r < 5; r++) {
    for (let c = -1; c < 5; c++) {
      const cx = c * step + step / 2;
      const cy = r * step + step / 2;
      rug.ctx.beginPath();
      rug.ctx.moveTo(cx, cy - step / 2);
      rug.ctx.lineTo(cx + step / 2, cy);
      rug.ctx.lineTo(cx, cy + step / 2);
      rug.ctx.lineTo(cx - step / 2, cy);
      rug.ctx.closePath();
      rug.ctx.stroke();
    }
  }
  const rugMap = new THREE.CanvasTexture(rug.canvas);
  rugMap.colorSpace = THREE.SRGBColorSpace;
  rugMap.wrapS = rugMap.wrapT = THREE.RepeatWrapping;
  rugMap.repeat.set(1.5, 1.5);
  rugMap.anisotropy = aniso;

  const rugBump = new THREE.CanvasTexture(rugB.canvas);
  rugBump.wrapS = rugBump.wrapT = THREE.RepeatWrapping;
  rugBump.repeat.set(3, 3);
  rugBump.anisotropy = aniso;

  // 7. Hand-Stitched Moroccan Leather Pouf
  const pouf = makeCanvas(512, 256);
  const poufB = makeCanvas(512, 256);
  pouf.ctx.fillStyle = profile.poufHex;
  pouf.ctx.fillRect(0, 0, 512, 256);
  poufB.ctx.fillStyle = "#888888";
  poufB.ctx.fillRect(0, 0, 512, 256);
  // 16 stitched leather panel seams
  for (let i = 0; i < 16; i++) {
    const x = (i / 16) * 512;
    pouf.ctx.fillStyle = "rgba(38,18,8,0.45)";
    pouf.ctx.fillRect(x, 0, 2, 256);
    pouf.ctx.fillStyle = "rgba(245,232,212,0.58)";
    for (let y = 12; y < 248; y += 14) {
      pouf.ctx.fillRect(x - 3, y, 2, 6);
      pouf.ctx.fillRect(x + 3, y, 2, 6);
    }
    poufB.ctx.fillStyle = "#303030";
    poufB.ctx.fillRect(x, 0, 3, 256);
  }
  const poufMap = new THREE.CanvasTexture(pouf.canvas);
  poufMap.colorSpace = THREE.SRGBColorSpace;
  poufMap.anisotropy = aniso;

  const poufBump = new THREE.CanvasTexture(poufB.canvas);
  poufBump.anisotropy = aniso;

  // 8. Soft Ground Contact Shadow
  const sh = makeCanvas(256, 256);
  const rad = sh.ctx.createRadialGradient(128, 128, 16, 128, 128, 124);
  rad.addColorStop(0, "rgba(24, 18, 12, 0.44)");
  rad.addColorStop(0.58, "rgba(24, 18, 12, 0.16)");
  rad.addColorStop(1, "rgba(24, 18, 12, 0)");
  sh.ctx.fillStyle = rad;
  sh.ctx.fillRect(0, 0, 256, 256);
  const contactShadowMap = new THREE.CanvasTexture(sh.canvas);

  return {
    fabricDetailMap,
    fabricBumpMap,
    carvedWoodMap,
    carvedWoodBump,
    kilimMap,
    linenMap,
    travertineMap,
    travertineBump,
    rugMap,
    rugBump,
    poufMap,
    poufBump,
    contactShadowMap,
    dispose() {
      fabricDetailMap.dispose();
      fabricBumpMap.dispose();
      carvedWoodMap.dispose();
      carvedWoodBump.dispose();
      kilimMap.dispose();
      linenMap.dispose();
      travertineMap.dispose();
      travertineBump.dispose();
      rugMap.dispose();
      rugBump.dispose();
      poufMap.dispose();
      poufBump.dispose();
      contactShadowMap.dispose();
    },
  };
}

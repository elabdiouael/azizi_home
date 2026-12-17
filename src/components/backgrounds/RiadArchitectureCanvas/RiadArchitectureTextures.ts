import * as THREE from "three";

export type RiadPbrTextures = {
  travertineAlbedo: THREE.CanvasTexture;
  travertineNormal: THREE.CanvasTexture;
  travertineRoughness: THREE.CanvasTexture;
  zelligeAlbedo: THREE.CanvasTexture;
  zelligeNormal: THREE.CanvasTexture;
  zelligeRoughness: THREE.CanvasTexture;
  cedarAlbedo: THREE.CanvasTexture;
  cedarBump: THREE.CanvasTexture;
  brassBump: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  dispose: () => void;
};

/** Deterministic fast pseudo-noise for repeatable, zero-flicker stone/tile textures. */
function hash2D(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function valueNoise(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2D(ix, iy);
  const b = hash2D(ix + 1, iy);
  const c = hash2D(ix, iy + 1);
  const d = hash2D(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy * (1 - ux) + (d - b) * ux * uy;
}

function fbm(x: number, y: number, octaves = 4): number {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    value += amp * valueNoise(x * freq, y * freq);
    freq *= 2.02;
    amp *= 0.5;
  }
  return value;
}

/** Converts a scalar height buffer [0..1] into a tangent-space normal map CanvasTexture. */
function heightToNormalTexture(
  heightField: Float32Array,
  size: number,
  strength: number,
  repeatX: number,
  repeatY: number,
  anisotropy: number,
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const img = ctx.createImageData(size, size);
    const data = img.data;
    const sample = (x: number, y: number) => {
      const wx = ((x % size) + size) % size;
      const wy = ((y % size) + size) % size;
      return heightField[wy * size + wx];
    };

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const tl = sample(x - 1, y - 1);
        const l = sample(x - 1, y);
        const bl = sample(x - 1, y + 1);
        const tr = sample(x + 1, y - 1);
        const r = sample(x + 1, y);
        const br = sample(x + 1, y + 1);
        const t = sample(x, y - 1);
        const b = sample(x, y + 1);

        const dX = tr + 2 * r + br - (tl + 2 * l + bl);
        const dY = bl + 2 * b + br - (tl + 2 * t + tr);

        let nx = -dX * strength;
        let ny = -dY * strength;
        let nz = 1.0;
        const invLen = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz);
        nx *= invLen;
        ny *= invLen;
        nz *= invLen;

        const idx = (y * size + x) * 4;
        data[idx] = Math.round((nx * 0.5 + 0.5) * 255);
        data[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
        data[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
        data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  return tex;
}

function buildTravertineSet(anisotropy: number) {
  const size = 256;
  const albedoCanvas = document.createElement("canvas");
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = size;
  roughCanvas.height = size;

  const height = new Float32Array(size * size);
  const aCtx = albedoCanvas.getContext("2d");
  const rCtx = roughCanvas.getContext("2d");

  if (aCtx && rCtx) {
    const aImg = aCtx.createImageData(size, size);
    const rImg = rCtx.createImageData(size, size);

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const u = x / size;
        const v = y / size;

        // Horizontal sedimentary travertine strata + subtle organic warp
        const warp = fbm(u * 4.5, v * 4.5, 3) * 0.12;
        const band = Math.sin((v * 14 + warp * 9) * Math.PI) * 0.5 + 0.5;
        const grain = fbm(u * 18, v * 8, 4);
        const micro = valueNoise(u * 42, v * 28);

        // Natural travertine pits / calcite pores
        const poreNoise = fbm(u * 26 + 3.1, v * 12 + 7.4, 3);
        const pore = poreNoise > 0.72 ? (poreNoise - 0.72) * 2.4 : 0;

        const tone = 0.84 + band * 0.08 + (grain - 0.5) * 0.1 - pore * 0.18;
        const r = Math.min(255, Math.max(0, Math.round(244 * tone)));
        const g = Math.min(255, Math.max(0, Math.round(236 * tone)));
        const b = Math.min(255, Math.max(0, Math.round(223 * tone)));

        const idx = (y * size + x) * 4;
        aImg.data[idx] = r;
        aImg.data[idx + 1] = g;
        aImg.data[idx + 2] = b;
        aImg.data[idx + 3] = 255;

        const h = 0.65 + band * 0.14 + micro * 0.12 - pore * 0.55;
        height[y * size + x] = h;

        const roughVal = Math.min(255, Math.max(120, Math.round((0.72 + pore * 0.25 + (1 - band) * 0.08) * 255)));
        rImg.data[idx] = roughVal;
        rImg.data[idx + 1] = roughVal;
        rImg.data[idx + 2] = roughVal;
        rImg.data[idx + 3] = 255;
      }
    }
    aCtx.putImageData(aImg, 0, 0);
    rCtx.putImageData(rImg, 0, 0);
  }

  const travertineAlbedo = new THREE.CanvasTexture(albedoCanvas);
  travertineAlbedo.colorSpace = THREE.SRGBColorSpace;
  travertineAlbedo.wrapS = THREE.RepeatWrapping;
  travertineAlbedo.wrapT = THREE.RepeatWrapping;
  travertineAlbedo.repeat.set(2, 2);
  travertineAlbedo.anisotropy = anisotropy;

  const travertineRoughness = new THREE.CanvasTexture(roughCanvas);
  travertineRoughness.wrapS = THREE.RepeatWrapping;
  travertineRoughness.wrapT = THREE.RepeatWrapping;
  travertineRoughness.repeat.set(2, 2);
  travertineRoughness.anisotropy = anisotropy;

  const travertineNormal = heightToNormalTexture(height, size, 1.85, 2, 2, anisotropy);
  return { travertineAlbedo, travertineNormal, travertineRoughness };
}

/** Synthesizes handmade Moroccan glazed champagne/ivory Zellige tiles with per-tile glaze variation. */
function buildZelligeSet(anisotropy: number) {
  const size = 256;
  const tiles = 8;
  const tilePx = size / tiles;
  const albedoCanvas = document.createElement("canvas");
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = size;
  roughCanvas.height = size;
  const height = new Float32Array(size * size);

  const aCtx = albedoCanvas.getContext("2d");
  const rCtx = roughCanvas.getContext("2d");

  if (aCtx && rCtx) {
    const aImg = aCtx.createImageData(size, size);
    const rImg = rCtx.createImageData(size, size);

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const tx = Math.floor(x / tilePx);
        const ty = Math.floor(y / tilePx);
        const lx = (x % tilePx) / tilePx;
        const ly = (y % tilePx) / tilePx;

        const edgeDist = Math.min(lx, 1 - lx, ly, 1 - ly);
        const isGrout = edgeDist < 0.055;
        const bevel = Math.min(1, Math.max(0, (edgeDist - 0.055) / 0.09));

        const tileRand = hash2D(tx * 13.7, ty * 29.3);
        const glazeRipple = fbm(x * 0.06 + tx * 2.1, y * 0.06 + ty * 1.7, 3);
        const tilt = (lx - 0.5) * (tileRand - 0.5) * 0.22 + (ly - 0.5) * (hash2D(ty, tx) - 0.5) * 0.22;

        const idx = (y * size + x) * 4;
        if (isGrout) {
          aImg.data[idx] = 205;
          aImg.data[idx + 1] = 195;
          aImg.data[idx + 2] = 180;
          aImg.data[idx + 3] = 255;

          rImg.data[idx] = 235;
          rImg.data[idx + 1] = 235;
          rImg.data[idx + 2] = 235;
          rImg.data[idx + 3] = 255;
          height[y * size + x] = 0.12;
        } else {
          // Warm champagne/ivory/sand glazed tiles with occasional subtle terracotta accent
          const warmAccent = tileRand > 0.88;
          const baseR = warmAccent ? 221 : 238 - tileRand * 14;
          const baseG = warmAccent ? 197 : 230 - tileRand * 14;
          const baseB = warmAccent ? 176 : 216 - tileRand * 16;
          const glazeMod = 0.94 + glazeRipple * 0.12;

          aImg.data[idx] = Math.min(255, Math.round(baseR * glazeMod));
          aImg.data[idx + 1] = Math.min(255, Math.round(baseG * glazeMod));
          aImg.data[idx + 2] = Math.min(255, Math.round(baseB * glazeMod));
          aImg.data[idx + 3] = 255;

          // Hand-glazed ceramic has glossy centers with organic roughness variation
          const rough = Math.round((0.18 + glazeRipple * 0.18 + (1 - bevel) * 0.22) * 255);
          rImg.data[idx] = rough;
          rImg.data[idx + 1] = rough;
          rImg.data[idx + 2] = rough;
          rImg.data[idx + 3] = 255;

          height[y * size + x] = 0.58 + bevel * 0.26 + glazeRipple * 0.09 + tilt;
        }
      }
    }
    aCtx.putImageData(aImg, 0, 0);
    rCtx.putImageData(rImg, 0, 0);
  }

  const zelligeAlbedo = new THREE.CanvasTexture(albedoCanvas);
  zelligeAlbedo.colorSpace = THREE.SRGBColorSpace;
  zelligeAlbedo.wrapS = THREE.RepeatWrapping;
  zelligeAlbedo.wrapT = THREE.RepeatWrapping;
  zelligeAlbedo.repeat.set(9, 14);
  zelligeAlbedo.anisotropy = anisotropy;

  const zelligeRoughness = new THREE.CanvasTexture(roughCanvas);
  zelligeRoughness.wrapS = THREE.RepeatWrapping;
  zelligeRoughness.wrapT = THREE.RepeatWrapping;
  zelligeRoughness.repeat.set(9, 14);
  zelligeRoughness.anisotropy = anisotropy;

  const zelligeNormal = heightToNormalTexture(height, size, 2.2, 9, 14, anisotropy);
  return { zelligeAlbedo, zelligeNormal, zelligeRoughness };
}

function buildCedarSet(anisotropy: number) {
  const size = 256;
  const albedoCanvas = document.createElement("canvas");
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;

  const aCtx = albedoCanvas.getContext("2d");
  const bCtx = bumpCanvas.getContext("2d");

  if (aCtx && bCtx) {
    const aImg = aCtx.createImageData(size, size);
    const bImg = bCtx.createImageData(size, size);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const u = x / size;
        const v = y / size;
        const ring = Math.sin((v * 26 + fbm(u * 4, v * 12, 3) * 3.5) * Math.PI) * 0.5 + 0.5;
        const fiber = valueNoise(u * 80, v * 10);
        const shade = 0.72 + ring * 0.22 + (fiber - 0.5) * 0.1;

        const idx = (y * size + x) * 4;
        aImg.data[idx] = Math.min(255, Math.round(112 * shade));
        aImg.data[idx + 1] = Math.min(255, Math.round(74 * shade));
        aImg.data[idx + 2] = Math.min(255, Math.round(48 * shade));
        aImg.data[idx + 3] = 255;

        const b = Math.min(255, Math.round((0.45 + ring * 0.35 + fiber * 0.2) * 255));
        bImg.data[idx] = b;
        bImg.data[idx + 1] = b;
        bImg.data[idx + 2] = b;
        bImg.data[idx + 3] = 255;
      }
    }
    aCtx.putImageData(aImg, 0, 0);
    bCtx.putImageData(bImg, 0, 0);
  }

  const cedarAlbedo = new THREE.CanvasTexture(albedoCanvas);
  cedarAlbedo.colorSpace = THREE.SRGBColorSpace;
  cedarAlbedo.wrapS = THREE.RepeatWrapping;
  cedarAlbedo.wrapT = THREE.RepeatWrapping;
  cedarAlbedo.anisotropy = anisotropy;

  const cedarBump = new THREE.CanvasTexture(bumpCanvas);
  cedarBump.wrapS = THREE.RepeatWrapping;
  cedarBump.wrapT = THREE.RepeatWrapping;
  cedarBump.anisotropy = anisotropy;

  return { cedarAlbedo, cedarBump };
}

function buildBrushedBrassBump(anisotropy: number): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y++) {
      const shade = 112 + Math.round(hash2D(y, 17.3) * 34);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(0, y, size, 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.anisotropy = anisotropy;
  return tex;
}

function buildContactShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
    grad.addColorStop(0, "rgba(42, 31, 22, 0.36)");
    grad.addColorStop(0.55, "rgba(42, 31, 22, 0.14)");
    grad.addColorStop(1, "rgba(42, 31, 22, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  return new THREE.CanvasTexture(canvas);
}

export function createRiadPbrTextures(maxAnisotropy: number): RiadPbrTextures {
  const anisotropy = Math.min(Math.max(1, maxAnisotropy), 8);
  const { travertineAlbedo, travertineNormal, travertineRoughness } = buildTravertineSet(anisotropy);
  const { zelligeAlbedo, zelligeNormal, zelligeRoughness } = buildZelligeSet(anisotropy);
  const { cedarAlbedo, cedarBump } = buildCedarSet(anisotropy);
  const brassBump = buildBrushedBrassBump(anisotropy);
  const contactShadow = buildContactShadowTexture();

  return {
    travertineAlbedo,
    travertineNormal,
    travertineRoughness,
    zelligeAlbedo,
    zelligeNormal,
    zelligeRoughness,
    cedarAlbedo,
    cedarBump,
    brassBump,
    contactShadow,
    dispose: () => {
      travertineAlbedo.dispose();
      travertineNormal.dispose();
      travertineRoughness.dispose();
      zelligeAlbedo.dispose();
      zelligeNormal.dispose();
      zelligeRoughness.dispose();
      cedarAlbedo.dispose();
      cedarBump.dispose();
      brassBump.dispose();
      contactShadow.dispose();
    },
  };
}

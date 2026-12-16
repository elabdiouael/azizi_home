import test from "node:test";
import assert from "node:assert/strict";
import {
  computePhotoDepthField,
  computeTangentNormalMap,
  computeTurntableFrameIndex,
  isGlbModelUrl,
  resolveReal3DMode,
  sanitizeMediaUrl,
  validateGlbHeader,
} from "./three/photo-depth-engine";
import * as THREE from "three";
import {
  extractPhotoMaterialProfile,
  segmentFurnitureForeground,
} from "./three/photo-material-extractor";
import { computeFittedProjectionMatrix } from "./three/photo-projection-shader";
import { resolveModelArchetype } from "./product-preview";

test("computePhotoDepthField produces finite [0..1] depth map elevating foreground furniture over bright top wall", () => {
  const w = 32;
  const h = 32;
  const rgba = new Uint8ClampedArray(w * h * 4);

  // Synthetic interior photo: bright plain top wall (y < 10), rich colored furniture center-bottom (y >= 16)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (y < 10) {
        // Bright neutral wall background
        rgba[i] = 242;
        rgba[i + 1] = 240;
        rgba[i + 2] = 236;
        rgba[i + 3] = 255;
      } else if (y >= 16 && y <= 28 && x >= 6 && x <= 25) {
        // Rich terracotta/caramel foreground sofa with micro-texture
        const tex = (x + y) % 2 === 0 ? 18 : -18;
        rgba[i] = 172 + tex;
        rgba[i + 1] = 96;
        rgba[i + 2] = 48;
        rgba[i + 3] = 255;
      } else {
        // Mid-tone floor / periphery
        rgba[i] = 195;
        rgba[i + 1] = 185;
        rgba[i + 2] = 172;
        rgba[i + 3] = 255;
      }
    }
  }

  const depth = computePhotoDepthField(rgba, w, h);
  assert.equal(depth.length, w * h);

  let min = Infinity;
  let max = -Infinity;
  for (let i = 0; i < depth.length; i++) {
    assert.ok(Number.isFinite(depth[i]), "Depth value must be finite");
    if (depth[i] < min) min = depth[i];
    if (depth[i] > max) max = depth[i];
  }
  assert.ok(min >= 0 && max <= 1, `Depth must be in [0, 1], got [${min}, ${max}]`);

  // Foreground sofa center should stand noticeably closer (higher depth) than top wall
  const topWallDepth = depth[3 * w + 16];
  const sofaCenterDepth = depth[22 * w + 16];
  assert.ok(
    sofaCenterDepth > topWallDepth + 0.15,
    `Expected sofa depth (${sofaCenterDepth.toFixed(3)}) > wall depth (${topWallDepth.toFixed(3)}) + 0.15`,
  );
});

test("computeTangentNormalMap outputs valid outward-facing tangent normals with alpha 255", () => {
  const w = 16;
  const h = 16;
  const rgba = new Uint8ClampedArray(w * h * 4).fill(180);
  const depth = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      depth[y * w + x] = x / (w - 1);
    }
  }

  const normals = computeTangentNormalMap(depth, rgba, w, h);
  assert.equal(normals.length, w * h * 4);
  for (let i = 0; i < w * h; i++) {
    const b = normals[i * 4 + 2];
    const a = normals[i * 4 + 3];
    assert.ok(b >= 128, `Normal Z channel must face outward (>= 128), got ${b}`);
    assert.equal(a, 255);
  }
});

test("resolveReal3DMode prioritizes GLB, then 4+ spinFrames turntable, then instant photo-depth", () => {
  assert.equal(
    resolveReal3DMode({ model3dUrl: "/uploads/salon.glb", spinFrames: ["/a.jpg", "/b.jpg", "/c.jpg", "/d.jpg"] }),
    "glb",
  );
  assert.equal(
    resolveReal3DMode({ model3dUrl: null, spinFrames: ["/a.jpg", "/b.jpg", "/c.jpg", "/d.jpg"] }),
    "turntable",
  );
  assert.equal(
    resolveReal3DMode({ model3dUrl: null, spinFrames: ["/a.jpg", "/b.jpg"] }),
    "spatial-photo",
  );
  assert.equal(isGlbModelUrl("/uploads/scan.glb?v=2"), true);
  assert.equal(isGlbModelUrl("/uploads/photo.jpg"), false);
});

test("computeTurntableFrameIndex wraps negative and >360 angles cleanly", () => {
  assert.equal(computeTurntableFrameIndex(0, 12), 0);
  assert.equal(computeTurntableFrameIndex(360, 12), 0);
  assert.equal(computeTurntableFrameIndex(-30, 12), 11);
  assert.equal(computeTurntableFrameIndex(180, 12), 6);
  assert.equal(computeTurntableFrameIndex(90, 0), 0);
});

test("sanitizeMediaUrl allows safe local and https URLs and blocks dangerous schemes", () => {
  assert.equal(sanitizeMediaUrl("/uploads/salon.glb"), "/uploads/salon.glb");
  assert.equal(sanitizeMediaUrl("https://cdn.example.com/a.mp4"), "https://cdn.example.com/a.mp4");
  assert.equal(sanitizeMediaUrl("javascript:alert(1)"), null);
  assert.equal(sanitizeMediaUrl("data:text/html,<script>alert(1)</script>"), null);
  assert.equal(sanitizeMediaUrl("//evil.example/a.jpg"), null);
  assert.equal(sanitizeMediaUrl("   "), null);
});

test("validateGlbHeader verifies binary glTF magic bytes and version 2", () => {
  const valid = new Uint8Array([
    0x67, 0x6c, 0x54, 0x46, // "glTF"
    0x02, 0x00, 0x00, 0x00, // version 2
    0x20, 0x00, 0x00, 0x00, // length
  ]);
  const invalid = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
  assert.equal(validateGlbHeader(valid), true);
  assert.equal(validateGlbHeader(invalid), false);
  assert.equal(validateGlbHeader(new Uint8Array([0x67, 0x6c, 0x54, 0x46])), false);
});

test("extractPhotoMaterialProfile extracts real emerald upholstery and dark cedar wood tones from synthetic product photo", () => {
  const w = 48;
  const h = 48;
  const rgba = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    const ny = y / (h - 1);
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (ny < 0.4) {
        // Bright sunlit riad plaster wall
        rgba[i] = 244;
        rgba[i + 1] = 238;
        rgba[i + 2] = 228;
      } else if (ny >= 0.44 && ny <= 0.72) {
        // Rich emerald velvet sofa upholstery
        rgba[i] = 38;
        rgba[i + 1] = 112;
        rgba[i + 2] = 84;
      } else if (ny > 0.72 && ny <= 0.85) {
        // Dark carved cedar base
        rgba[i] = 92;
        rgba[i + 1] = 56;
        rgba[i + 2] = 30;
      } else {
        // Warm travertine/Berber rug floor
        rgba[i] = 208;
        rgba[i + 1] = 195;
        rgba[i + 2] = 176;
      }
      rgba[i + 3] = 255;
    }
  }

  const profile = extractPhotoMaterialProfile(rgba, w, h);
  assert.match(profile.primaryHex, /^#[0-9a-f]{6}$/i);
  assert.match(profile.woodHex, /^#[0-9a-f]{6}$/i);
  // Green channel of extracted primary upholstery should clearly dominate red
  const r = Number.parseInt(profile.primaryHex.slice(1, 3), 16);
  const g = Number.parseInt(profile.primaryHex.slice(3, 5), 16);
  assert.ok(g > r + 25, `Expected emerald green upholstery (${profile.primaryHex}), got r=${r}, g=${g}`);
  assert.ok(profile.fabricRoughness >= 0.68 && profile.fabricRoughness <= 0.92);
  assert.ok(profile.patchBox.x >= 0 && profile.patchBox.x <= 1);
});

test("segmentFurnitureForeground separates muted sage-green sofa from bright beige wall and keeps interior cream pillows solid", () => {
  const w = 64;
  const h = 64;
  const rgba = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    const ny = y / (h - 1);
    for (let x = 0; x < w; x++) {
      const nx = x / (w - 1);
      const i = (y * w + x) * 4;
      if (ny >= 0.45 && ny <= 0.85 && nx >= 0.12 && nx <= 0.88) {
        // Interior cream pillow inside sofa silhouette
        if (ny >= 0.5 && ny <= 0.6 && nx >= 0.42 && nx <= 0.54) {
          rgba[i] = 232;
          rgba[i + 1] = 224;
          rgba[i + 2] = 210;
        } else {
          // Muted sage-green corner sofa (like Oslo!)
          rgba[i] = 114;
          rgba[i + 1] = 136;
          rgba[i + 2] = 118;
        }
      } else {
        // Bright warm cream studio wall
        rgba[i] = 236;
        rgba[i + 1] = 229;
        rgba[i + 2] = 218;
      }
      rgba[i + 3] = 255;
    }
  }

  const seg = segmentFurnitureForeground(rgba, w, h);
  // Top wall pixel should be transparent background
  assert.ok(seg.mask[4 * w + 32] < 0.2, `Wall mask should be near 0, got ${seg.mask[4 * w + 32]}`);
  // Interior cream pillow inside sofa should stay solid opaque (scanline interior fill!)
  const pillowMask = seg.mask[Math.floor(h * 0.55) * w + Math.floor(w * 0.48)];
  assert.ok(pillowMask > 0.75, `Interior cream pillow must remain solid, got ${pillowMask}`);

  const profile = extractPhotoMaterialProfile(rgba, w, h);
  const r = Number.parseInt(profile.primaryHex.slice(1, 3), 16);
  const g = Number.parseInt(profile.primaryHex.slice(3, 5), 16);
  assert.ok(g > r + 10, `Expected muted sage green (${profile.primaryHex}), got r=${r}, g=${g}`);
});

test("computeFittedProjectionMatrix aligns 3D rest-pose bounds into photo fgBox with flipY V coordinates", () => {
  const pts = [
    new THREE.Vector3(-1.2, 0.1, -0.6),
    new THREE.Vector3(1.2, 0.1, 0.6),
    new THREE.Vector3(-1.2, 1.0, -0.6),
    new THREE.Vector3(1.2, 1.0, 0.6),
  ];
  const fgBox = { minX: 0.1, minY: 0.35, maxX: 0.9, maxY: 0.85 };
  const fitted = computeFittedProjectionMatrix(pts, [0, 1.0, 3.6], [0, 0.5, 0], fgBox);

  let minU = Infinity;
  let maxU = -Infinity;
  let minV = Infinity;
  let maxV = -Infinity;
  for (const pt of pts) {
    const clip = pt.clone().applyMatrix4(fitted.viewProjMatrix);
    const u = clip.x * fitted.uvScale.x + fitted.uvOffset.x;
    const v = clip.y * fitted.uvScale.y + fitted.uvOffset.y;
    minU = Math.min(minU, u);
    maxU = Math.max(maxU, u);
    minV = Math.min(minV, v);
    maxV = Math.max(maxV, v);
  }
  assert.ok(minU >= fgBox.minX && maxU <= fgBox.maxX, `U bounds [${minU}, ${maxU}] must fit fgBox`);
  assert.ok(minV >= 1 - fgBox.maxY && maxV <= 1 - fgBox.minY, `V bounds [${minV}, ${maxV}] must fit flipY fgBox`);
});

test("resolveModelArchetype detects corner-sofa for Canapé d'angle Oslo", () => {
  assert.equal(
    resolveModelArchetype({ model3d: "sofa", slug: "canape-d-angle-oslo", name: "Canapé d'angle Oslo" }),
    "corner-sofa",
  );
  assert.equal(
    resolveModelArchetype({ model3d: "sofa", slug: "canape-3-places-atlas", name: "Canapé 3 places Atlas" }),
    "sofa",
  );
});

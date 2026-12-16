import * as THREE from "three";
import type { NormalizedBox } from "./photo-material-extractor";

export type FittedProjection = {
  viewProjMatrix: THREE.Matrix4;
  camPos: THREE.Vector3;
  uvScale: THREE.Vector2;
  uvOffset: THREE.Vector2;
};

export type PhotoProjectionController = {
  setSwatchOverride: (hex: string | null) => void;
  setSelfIllum: (intensity: number) => void;
  setWrapStrength: (strength: number) => void;
  dispose: () => void;
};

/**
 * Pure math helper (unit-testable):
 * Fits a virtual perspective projection camera to a set of 3D rest-pose vertices so their
 * projected screen-space extent maps accurately onto `fgBox`.
 */
export function computeFittedProjectionMatrix(
  samplePoints: readonly THREE.Vector3[],
  photoCamPos: [number, number, number],
  photoTarget: [number, number, number],
  fgBox: NormalizedBox,
  fov = 34,
): FittedProjection {
  const cam = new THREE.PerspectiveCamera(fov, 1.0, 0.1, 40);
  cam.position.set(...photoCamPos);
  cam.lookAt(...photoTarget);
  cam.updateMatrixWorld(true);
  cam.updateProjectionMatrix();

  const viewProjMatrix = new THREE.Matrix4().multiplyMatrices(
    cam.projectionMatrix,
    cam.matrixWorldInverse,
  );

  let ndcMinX = Infinity;
  let ndcMaxX = -Infinity;
  let ndcMinY = Infinity;
  let ndcMaxY = -Infinity;

  const p = new THREE.Vector3();
  for (const pt of samplePoints) {
    p.copy(pt).applyMatrix4(viewProjMatrix);
    if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) continue;
    if (p.x < ndcMinX) ndcMinX = p.x;
    if (p.x > ndcMaxX) ndcMaxX = p.x;
    if (p.y < ndcMinY) ndcMinY = p.y;
    if (p.y > ndcMaxY) ndcMaxY = p.y;
  }

  if (!Number.isFinite(ndcMinX) || ndcMaxX - ndcMinX < 0.01 || ndcMaxY - ndcMinY < 0.01) {
    return {
      viewProjMatrix,
      camPos: cam.position.clone(),
      uvScale: new THREE.Vector2(0.5, 0.5),
      uvOffset: new THREE.Vector2(0.5, 0.5),
    };
  }

  const bw = Math.max(0.1, fgBox.maxX - fgBox.minX);
  const bh = Math.max(0.1, fgBox.maxY - fgBox.minY);
  const uMin = fgBox.minX + bw * 0.015;
  const uMax = fgBox.maxX - bw * 0.015;
  const vTop = 1.0 - (fgBox.minY + bh * 0.015);
  const vBot = 1.0 - (fgBox.maxY - bh * 0.015);

  const uScale = (uMax - uMin) / (ndcMaxX - ndcMinX);
  const uOffset = uMin - ndcMinX * uScale;
  const vScale = (vTop - vBot) / (ndcMaxY - ndcMinY);
  const vOffset = vBot - ndcMinY * vScale;

  return {
    viewProjMatrix,
    camPos: cam.position.clone(),
    uvScale: new THREE.Vector2(uScale, vScale),
    uvOffset: new THREE.Vector2(uOffset, vOffset),
  };
}

/**
 * Architectural Studio Lookdev Shader (Zero Ghosting, Zero Wall Bleed, 100% 360° Solid PBR!):
 * Enhances real photo-textured furniture materials with:
 *  1. Soft studio floor & plinth contact ambient occlusion (realistic grounding)
 *  2. Organic multi-frequency fabric sheen & cloth nap variation (eliminates "plastic CG" flatness)
 *  3. Grazing velvet/chenille rim highlight catching warm Moroccan architectural light
 */
export function attachPhotoProjectionWrapping(options: {
  root: THREE.Group;
  photoMap: THREE.Texture | null;
  photoCamPos: [number, number, number];
  photoTarget: [number, number, number];
  fgBox: NormalizedBox;
  baseLuminance: number;
  initialSwatchHex?: string | null;
}): PhotoProjectionController {
  const { root } = options;

  const sharedUniforms = {
    uStudioMoodLift: { value: 0.06 },
  };

  const patched = new Set<string>();

  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    if (!obj.userData.photoWrap) return;

    const mat = obj.material;
    if (!(mat instanceof THREE.MeshPhysicalMaterial || mat instanceof THREE.MeshStandardMaterial)) {
      return;
    }
    if (patched.has(mat.uuid)) return;
    patched.add(mat.uuid);

    const isFabric = Boolean(obj.userData.photoTintable);
    mat.customProgramCacheKey = () => `azizi-studio-lookdev-${isFabric ? "fab" : "mat"}`;

    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uStudioMoodLift = sharedUniforms.uStudioMoodLift;
      shader.uniforms.uIsFabric = { value: isFabric ? 1.0 : 0.0 };

      shader.vertexShader = shader.vertexShader
        .replace(
          "#include <common>",
          `#include <common>
varying vec3 vAzWorldPos;
varying vec3 vAzLocalPos;
`,
        )
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
vAzLocalPos = position;
vec4 azWp = modelMatrix * vec4(transformed, 1.0);
vAzWorldPos = azWp.xyz;
`,
        );

      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <common>",
          `#include <common>
uniform float uStudioMoodLift;
uniform float uIsFabric;
varying vec3 vAzWorldPos;
varying vec3 vAzLocalPos;
`,
        )
        .replace(
          "#include <map_fragment>",
          `#include <map_fragment>
// 1. Soft studio architectural contact AO near the floor/plinth seam (never pitch black, always warm)
float azGroundAo = mix(0.76, 1.0, smoothstep(0.03, 0.34, vAzWorldPos.y));
// 2. Subtle organic cloth nap & hand-brushed suede/chenille variation across large cushions
float azNap = sin(vAzWorldPos.x * 5.2 + vAzWorldPos.z * 4.4) * cos(vAzWorldPos.y * 6.5 - vAzWorldPos.x * 3.1);
float azFabricVar = 1.0 + azNap * (uIsFabric > 0.5 ? 0.048 : 0.018);
// 3. Soft downward underside shading on cushion bellies for authentic 3D sculptural volume
float azCushionCrease = mix(0.9, 1.04, smoothstep(-0.14, 0.14, vAzLocalPos.y));
diffuseColor.rgb *= azGroundAo * azFabricVar * (uIsFabric > 0.5 ? azCushionCrease : 1.0);
`,
        )
        .replace(
          "#include <emissivemap_fragment>",
          `#include <emissivemap_fragment>
// Subtle studio bounce light fill so rich velvet & sage fabrics stay luminous like real photography
totalEmissiveRadiance += diffuseColor.rgb * uStudioMoodLift;
`,
        );
    };
    mat.needsUpdate = true;
  });

  return {
    setSwatchOverride() {},
    setSelfIllum(intensity: number) {
      sharedUniforms.uStudioMoodLift.value = Math.max(0.01, intensity * 0.24);
    },
    setWrapStrength() {},
    dispose() {},
  };
}

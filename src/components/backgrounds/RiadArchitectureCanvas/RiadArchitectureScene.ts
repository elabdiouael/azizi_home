import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { createRiadPbrTextures, type RiadPbrTextures } from "./RiadArchitectureTextures";
import {
  attachCourtyardWaterCaustics,
  createVolumetricSunbeamMaterial,
  type CourtyardWaterUniforms,
  type SunbeamShaderMaterial,
} from "./RiadArchitectureShaders";
import {
  resolveRiadViewportFraming,
  type RiadCameraTrajectory,
  type RiadQualityProfile,
} from "@/lib/three/riad-architecture-math";

const _dummy = new THREE.Object3D();
const _moteColor = new THREE.Color();

function hash2D(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

export type RiadSceneRig = {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  setViewport: (width: number, height: number) => void;
  update: (pose: RiadCameraTrajectory, elapsed: number, pointerX: number, pointerY: number, animateMotes: boolean) => void;
  dispose: () => void;
};

/**
 * Builds a composite 7-part Moroccan horseshoe archway bay (ExtrudeGeometry arch,
 * stepped pilasters, carved plinths, upper cornice, brushed-brass archivolt trim,
 * Atlas cedar tie beam, and recessed depth wall).
 */
function buildMoroccanArchBay(params: {
  travertineMat: THREE.MeshPhysicalMaterial;
  tadelaktMat: THREE.MeshPhysicalMaterial;
  brassMat: THREE.MeshPhysicalMaterial;
  cedarMat: THREE.MeshPhysicalMaterial;
  shadowMat: THREE.MeshBasicMaterial;
  curveSegments: number;
  side: -1 | 1;
}): THREE.Group {
  const bay = new THREE.Group();
  const { travertineMat, tadelaktMat, brassMat, cedarMat, shadowMat, curveSegments, side } = params;

  // 1. Primary sculpted Moroccan pointed-horseshoe arch facade (ExtrudeGeometry)
  const archW = 2.05;
  const archH = 4.65;
  const outer = new THREE.Shape();
  outer.moveTo(-archW, 0);
  outer.lineTo(archW, 0);
  outer.lineTo(archW, archH);
  outer.lineTo(-archW, archH);
  outer.closePath();

  const opening = new THREE.Path();
  const openW = 1.18;
  const springY = 2.55;
  opening.moveTo(-openW, 0);
  opening.lineTo(openW, 0);
  opening.lineTo(openW, springY);
  opening.absarc(0, springY + 0.16, openW + 0.04, -0.14, Math.PI + 0.14, false);
  opening.lineTo(-openW, springY);
  opening.closePath();
  outer.holes.push(opening);

  const archGeo = new THREE.ExtrudeGeometry(outer, {
    depth: 0.44,
    bevelEnabled: true,
    bevelThickness: 0.055,
    bevelSize: 0.042,
    bevelSegments: 2,
    curveSegments,
  });
  archGeo.translate(0, 0, -0.22);
  const archMesh = new THREE.Mesh(archGeo, travertineMat);
  bay.add(archMesh);

  // 2. Stepped travertine column pilasters framing each opening
  const pilasterGeo = new THREE.BoxGeometry(0.42, 2.55, 0.56);
  const plinthGeo = new THREE.BoxGeometry(0.56, 0.24, 0.68);
  const capitalGeo = new THREE.BoxGeometry(0.54, 0.18, 0.64);
  for (const dir of [-1, 1]) {
    const px = dir * 1.44;
    const pilaster = new THREE.Mesh(pilasterGeo, travertineMat);
    pilaster.position.set(px, 1.38, 0.02);
    bay.add(pilaster);

    const plinth = new THREE.Mesh(plinthGeo, travertineMat);
    plinth.position.set(px, 0.12, 0.02);
    bay.add(plinth);

    const capital = new THREE.Mesh(capitalGeo, travertineMat);
    capital.position.set(px, 2.62, 0.02);
    bay.add(capital);

    // Contact shadow grounding each plinth flush on floor
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.15), shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(px, 0.014, 0.02);
    bay.add(shadow);
  }

  // 3. Brushed Moroccan brass arch trim inlay
  const brassArchGeo = new THREE.TorusGeometry(1.24, 0.024, 10, curveSegments, Math.PI + 0.24);
  const brassArch = new THREE.Mesh(brassArchGeo, brassMat);
  brassArch.position.set(0, springY + 0.16, 0.25);
  brassArch.rotation.z = -0.12;
  bay.add(brassArch);

  // 4. Hand-carved Atlas cedarwood horizontal tie-beam at springline
  const tieBeam = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.055, 0.095), cedarMat);
  tieBeam.position.set(0, springY + 0.04, 0.02);
  bay.add(tieBeam);

  // 5. Sculpted upper cornice entablature with recessed brass Reveal line
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(4.24, 0.24, 0.66), travertineMat);
  cornice.position.set(0, archH + 0.12, 0.04);
  bay.add(cornice);

  const brassReveal = new THREE.Mesh(new THREE.BoxGeometry(4.16, 0.03, 0.69), brassMat);
  brassReveal.position.set(0, archH - 0.02, 0.04);
  bay.add(brassReveal);

  // 6. Recessed Tadelakt back gallery wall behind colonnade (creates deep architectural shadows)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(4.18, 4.9, 0.18), tadelaktMat);
  backWall.position.set(0, 2.45, -1.65);
  bay.add(backWall);

  // 7. Subtle recessed wall niche silhouette on the back wall
  const nicheTrim = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.02, 8, 20, Math.PI), brassMat);
  nicheTrim.position.set(0, 2.05, -1.53);
  bay.add(nicheTrim);

  // Rotate bay to flank the central walkway (facing inward toward the courtyard)
  bay.rotation.y = side === -1 ? Math.PI * 0.44 : -Math.PI * 0.44;
  return bay;
}

/**
 * Builds a composite hand-hammered Moroccan pierced-brass pendant lantern
 * (LatheGeometry body + fluted crown + warm inner amber core + suspension rod).
 */
function buildMoroccanBrassLantern(
  brassMat: THREE.MeshPhysicalMaterial,
  glowMat: THREE.MeshBasicMaterial,
): THREE.Group {
  const pivot = new THREE.Group();

  // Suspension rod anchored at top pivot (y = 0)
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.85, 8), brassMat);
  rod.position.y = -0.425;
  pivot.add(rod);

  // Upper finial ring
  const capRing = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 8, 16), brassMat);
  capRing.position.y = -0.85;
  pivot.add(capRing);

  // Hand-hammered Moroccan teardrop silhouette (LatheGeometry)
  const pts = [
    new THREE.Vector2(0.001, -0.42),
    new THREE.Vector2(0.055, -0.32),
    new THREE.Vector2(0.24, -0.06),
    new THREE.Vector2(0.29, 0.12),
    new THREE.Vector2(0.18, 0.34),
    new THREE.Vector2(0.08, 0.46),
    new THREE.Vector2(0.001, 0.54),
  ];
  const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 20), brassMat);
  body.position.y = -1.36;
  pivot.add(body);

  // Equatorial ornamental brass belt
  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.295, 0.016, 10, 24), brassMat);
  belt.rotation.x = Math.PI / 2;
  belt.position.y = -1.28;
  pivot.add(belt);

  // Warm inner candle-glow core peeking softly through filigree collar
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.19, 0.18, 16), glowMat);
  core.position.y = -1.32;
  pivot.add(core);

  return pivot;
}

export function createRiadArchitectureScene(
  renderer: THREE.WebGLRenderer,
  width: number,
  height: number,
  quality: RiadQualityProfile,
): RiadSceneRig {
  const bgHex = 0xf5f1eb;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(bgHex);
  scene.fog = new THREE.FogExp2(bgHex, 0.054);

  // Mandatory Studio PMREM Environment for photorealistic brushed brass & Zellige glaze reflections
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.68;
  pmrem.dispose();

  const initialAspect = width / Math.max(height, 1);
  const initialFraming = resolveRiadViewportFraming(initialAspect);
  const camera = new THREE.PerspectiveCamera(initialFraming.fov, initialAspect, 0.4, 52);
  camera.position.set(0, width < 768 ? 1.76 : 1.68, width < 768 ? 10.6 : 8.4);

  // Deliberate Marrakech warm-sun / cool-sky architectural lighting rig
  const hemi = new THREE.HemisphereLight(0xf6f8fc, 0xcbb394, 0.92);
  scene.add(hemi);

  const sunKey = new THREE.DirectionalLight(0xfff1d6, 1.85);
  sunKey.position.set(-8.5, 13.5, 6.5);
  scene.add(sunKey);

  const warmBounce = new THREE.DirectionalLight(0xdfa878, 0.72);
  warmBounce.position.set(9, 4.5, -5);
  scene.add(warmBounce);

  // Synthesize multi-map PBR textures (albedo + normal + roughness)
  const textures: RiadPbrTextures = createRiadPbrTextures(
    renderer.capabilities.getMaxAnisotropy(),
  );

  // High material contrast across adjacent architectural materials
  const travertineMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: textures.travertineAlbedo,
    normalMap: textures.travertineNormal,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughnessMap: textures.travertineRoughness,
    roughness: 0.88,
    metalness: 0.02,
  });

  const tadelaktMat = new THREE.MeshPhysicalMaterial({
    color: 0xe9dfd0,
    roughness: 0.62,
    metalness: 0.03,
    clearcoat: 0.16,
    clearcoatRoughness: 0.55,
  });

  const brassMat = new THREE.MeshPhysicalMaterial({
    color: 0xcba15d,
    roughness: 0.22,
    metalness: 0.94,
    anisotropy: 0.82,
    bumpMap: textures.brassBump,
    bumpScale: 0.008,
    clearcoat: 0.28,
  });

  const champagneCurbMat = new THREE.MeshPhysicalMaterial({
    color: 0xd8c3a0,
    roughness: 0.48,
    metalness: 0.35,
    clearcoat: 0.18,
  });

  const cedarMat = new THREE.MeshPhysicalMaterial({
    color: 0xdccbb8,
    map: textures.cedarAlbedo,
    bumpMap: textures.cedarBump,
    bumpScale: 0.016,
    roughness: 0.72,
    metalness: 0.03,
  });

  const zelligeFloorMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: textures.zelligeAlbedo,
    normalMap: textures.zelligeNormal,
    normalScale: new THREE.Vector2(0.6, 0.6),
    roughnessMap: textures.zelligeRoughness,
    roughness: 0.42,
    metalness: 0.05,
    clearcoat: 0.35,
    clearcoatRoughness: 0.26,
  });

  const waterBasinMat = new THREE.MeshPhysicalMaterial({
    color: 0xddd4c5,
    roughness: 0.12,
    metalness: 0.18,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const waterUniforms: CourtyardWaterUniforms = attachCourtyardWaterCaustics(waterBasinMat);

  const lanternGlowMat = new THREE.MeshBasicMaterial({
    color: 0xffdfaa,
  });

  const shadowMat = new THREE.MeshBasicMaterial({
    map: textures.contactShadow,
    transparent: true,
    depthWrite: false,
    opacity: 0.72,
  });

  const sunbeamMat: SunbeamShaderMaterial = createVolumetricSunbeamMaterial();

  const world = new THREE.Group();
  scene.add(world);

  // 1. Grounded Moroccan Zellige & Travertine Courtyard Floor
  const floorGeo = new THREE.PlaneGeometry(34, 44);
  const floorMesh = new THREE.Mesh(floorGeo, zelligeFloorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.set(0, 0, -9);
  world.add(floorMesh);

  // 2. Central Recessed Reflecting Water Channel with Soft Champagne-Travertine Curb (offset Y = 0.025)
  const baseBasinWidth = 4.4;
  const basinLength = 26;
  const waterMesh = new THREE.Mesh(new THREE.PlaneGeometry(baseBasinWidth, basinLength), waterBasinMat);
  waterMesh.rotation.x = -Math.PI / 2;
  waterMesh.position.set(0, 0.025, -7.5);
  world.add(waterMesh);

  const curbGeo = new THREE.BoxGeometry(0.16, 0.075, basinLength + 0.28);
  const leftCurb = new THREE.Mesh(curbGeo, travertineMat);
  leftCurb.position.set(-baseBasinWidth / 2 - 0.08, 0.038, -7.5);
  world.add(leftCurb);

  const rightCurb = new THREE.Mesh(curbGeo, travertineMat);
  rightCurb.position.set(baseBasinWidth / 2 + 0.08, 0.038, -7.5);
  world.add(rightCurb);

  const trimCurbGeo = new THREE.BoxGeometry(0.036, 0.084, basinLength + 0.2);
  const leftTrimCurb = new THREE.Mesh(trimCurbGeo, champagneCurbMat);
  leftTrimCurb.position.set(-baseBasinWidth / 2 + 0.012, 0.042, -7.5);
  world.add(leftTrimCurb);

  const rightTrimCurb = new THREE.Mesh(trimCurbGeo, champagneCurbMat);
  rightTrimCurb.position.set(baseBasinWidth / 2 - 0.012, 0.042, -7.5);
  world.add(rightTrimCurb);

  // 3. Flanking Left & Right Moroccan Horseshoe Colonnade Bays + Suspended Brass Lanterns
  const flankBays: { group: THREE.Group; side: -1 | 1; z: number }[] = [];
  const lanterns: { pivot: THREE.Group; phase: number; side: -1 | 1; z: number }[] = [];
  const baySpacing = 4.6;
  const startZ = 3.2;

  for (let i = 0; i < quality.bayPairs; i++) {
    const z = startZ - i * baySpacing;
    for (const side of [-1, 1] as const) {
      const bay = buildMoroccanArchBay({
        travertineMat,
        tadelaktMat,
        brassMat,
        cedarMat,
        shadowMat,
        curveSegments: quality.archCurveSegments,
        side,
      });
      bay.position.set(side * initialFraming.flankOffsetX, 0, z);
      world.add(bay);
      flankBays.push({ group: bay, side, z });

      // Hang brass pendant lantern cleanly high on the architectural flanks above headline sightlines
      if (i < 3) {
        const lantern = buildMoroccanBrassLantern(brassMat, lanternGlowMat);
        lantern.position.set(side * initialFraming.lanternOffsetX, 5.05, z + 0.1);
        world.add(lantern);
        lanterns.push({
          pivot: lantern,
          phase: i * 1.35 + (side === 1 ? 0.8 : 0),
          side,
          z: z + 0.1,
        });
      }
    }
  }

  // 4. Distant Focal Riad Grand Portal Arch at the far end of the reflecting court
  const portalArch = buildMoroccanArchBay({
    travertineMat,
    tadelaktMat,
    brassMat,
    cedarMat,
    shadowMat,
    curveSegments: quality.archCurveSegments,
    side: -1,
  });
  portalArch.rotation.y = 0;
  portalArch.scale.set(1.38, 1.25, 1.15);
  portalArch.position.set(0, 0, -16.8);
  world.add(portalArch);

  // 5. Volumetric Marrakech Clerestory Sunbeams (Custom GLSL ShaderMaterial)
  const sunbeams: { mesh: THREE.Mesh; side: -1 | 1; z: number }[] = [];
  const beamGeo = new THREE.PlaneGeometry(2.65, 7.2);
  for (let i = 0; i < quality.sunbeamCount; i++) {
    const beam = new THREE.Mesh(beamGeo, sunbeamMat);
    const zPos = 2.6 - i * 3.1;
    const side = i % 2 === 0 ? -1 : 1;
    beam.position.set(side * initialFraming.sunbeamOffsetX, 3.05, zPos);
    beam.rotation.z = -0.44;
    beam.rotation.y = side === -1 ? 0.28 : -0.22;
    beam.renderOrder = 2;
    world.add(beam);
    sunbeams.push({ mesh: beam, side, z: zPos });
  }

  const setViewport = (nextWidth: number, nextHeight: number) => {
    const aspect = nextWidth / Math.max(nextHeight, 1);
    const framing = resolveRiadViewportFraming(aspect);
    camera.aspect = aspect;
    camera.fov = framing.fov;
    camera.updateProjectionMatrix();

    waterMesh.scale.x = framing.basinWidth / baseBasinWidth;
    leftCurb.position.x = -framing.basinWidth / 2 - 0.08;
    rightCurb.position.x = framing.basinWidth / 2 + 0.08;
    leftTrimCurb.position.x = -framing.basinWidth / 2 + 0.012;
    rightTrimCurb.position.x = framing.basinWidth / 2 - 0.012;

    for (const b of flankBays) {
      b.group.position.x = b.side * framing.flankOffsetX;
    }
    for (const l of lanterns) {
      l.pivot.position.x = l.side * framing.lanternOffsetX;
    }
    for (const sb of sunbeams) {
      sb.mesh.position.x = sb.side * framing.sunbeamOffsetX;
    }
  };
  setViewport(width, height);

  // 6. Sunlit Champagne-Gold Atmospheric Dust Motes (Single InstancedMesh draw call)
  const moteGeo = new THREE.OctahedronGeometry(0.026, 0);
  const moteMat = new THREE.MeshStandardMaterial({
    color: 0xe2c38f,
    roughness: 0.28,
    metalness: 0.72,
    transparent: true,
    opacity: 0.58,
  });
  const motes = new THREE.InstancedMesh(moteGeo, moteMat, quality.moteCount);
  motes.frustumCulled = false;

  const moteSeeds = Array.from({ length: quality.moteCount }, (_, i) => {
    const sideBias = i % 3 === 0 ? 0 : i % 2 === 0 ? -1 : 1;
    const x = sideBias === 0
      ? ((hash2D(i, 1.7) - 0.5) * 6.5)
      : sideBias * (2.2 + hash2D(i, 2.3) * 3.4);
    return {
      x,
      y: 0.45 + hash2D(i, 4.9) * 4.2,
      z: 4.5 - hash2D(i, 8.1) * 20.5,
      scale: 0.55 + hash2D(i, 11.3) * 1.15,
      speed: 0.22 + hash2D(i, 15.7) * 0.35,
      phase: i * 0.67,
    };
  });

  const motePalette = [0xf6dfb5, 0xd8b272, 0xc9965b, 0xfff3dc];
  for (let i = 0; i < quality.moteCount; i++) {
    const s = moteSeeds[i];
    _dummy.position.set(s.x, s.y, s.z);
    _dummy.rotation.set(s.phase, s.phase * 0.6, 0);
    _dummy.scale.setScalar(s.scale);
    _dummy.updateMatrix();
    motes.setMatrixAt(i, _dummy.matrix);
    _moteColor.setHex(motePalette[i % motePalette.length]);
    motes.setColorAt(i, _moteColor);
  }
  motes.instanceMatrix.needsUpdate = true;
  if (motes.instanceColor) motes.instanceColor.needsUpdate = true;
  world.add(motes);

  const update = (
    pose: RiadCameraTrajectory,
    elapsed: number,
    pointerX: number,
    pointerY: number,
    animateMotes: boolean,
  ) => {
    camera.position.set(pose.camX, pose.camY, pose.camZ);
    camera.lookAt(pose.lookX, pose.lookY, pose.lookZ);

    // Update custom GLSL shaders
    sunbeamMat.uniforms.uTime.value = elapsed;
    sunbeamMat.uniforms.uSunShift.value = pose.sunShift;
    waterUniforms.uTime.value = elapsed;
    waterUniforms.uPointer.value.set(pointerX, pointerY);

    // Physical pendulum sway on hanging Moroccan brass lanterns
    for (const l of lanterns) {
      l.pivot.rotation.z = Math.sin(elapsed * 0.72 + l.phase) * 0.042 + pose.lanternSway * 0.55;
      l.pivot.rotation.x = Math.cos(elapsed * 0.58 + l.phase) * 0.025;
      l.pivot.rotation.y = elapsed * 0.12 * l.side;
    }

    if (animateMotes) {
      for (let i = 0; i < quality.moteCount; i++) {
        const s = moteSeeds[i];
        _dummy.position.set(
          s.x + Math.sin(elapsed * s.speed + s.phase) * 0.16,
          s.y + Math.cos(elapsed * s.speed * 0.7 + s.phase) * 0.19,
          s.z,
        );
        _dummy.rotation.set(elapsed * 0.25 + s.phase, elapsed * 0.18 + s.phase, 0);
        _dummy.scale.setScalar(s.scale);
        _dummy.updateMatrix();
        motes.setMatrixAt(i, _dummy.matrix);
      }
      motes.instanceMatrix.needsUpdate = true;
    }
  };

  const dispose = () => {
    world.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
      }
    });
    moteGeo.dispose();
    moteMat.dispose();
    travertineMat.dispose();
    tadelaktMat.dispose();
    brassMat.dispose();
    champagneCurbMat.dispose();
    cedarMat.dispose();
    zelligeFloorMat.dispose();
    waterBasinMat.dispose();
    lanternGlowMat.dispose();
    shadowMat.dispose();
    sunbeamMat.dispose();
    textures.dispose();
    envRT.dispose();
  };

  return { scene, camera, setViewport, update, dispose };
}

import * as THREE from "three";
import type { Model3DArchetype, SwatchSpec } from "@/lib/product-preview";
import type { PhotoDrivenTextureSet, PhotoMaterialProfile } from "./photo-material-extractor";
import {
  attachPhotoProjectionWrapping,
  type PhotoProjectionController,
} from "./photo-projection-shader";

export type PhotorealFurniture = {
  group: THREE.Group;
  primaryMaterials: THREE.MeshPhysicalMaterial[];
  accentMaterials: THREE.MeshPhysicalMaterial[];
  explodableParts: { mesh: THREE.Object3D; restY: number; liftY: number }[];
  photoProjection: PhotoProjectionController;
  defaultCamera: [number, number, number];
  frontCamera: [number, number, number];
  backCamera: [number, number, number];
  topCamera: [number, number, number];
  detailCamera: [number, number, number];
  defaultTarget: [number, number, number];
  detailTarget: [number, number, number];
  dispose: () => void;
};

/**
 * Sculpts a genuinely soft, tailored upholstery cushion (never a rigid primitive box):
 * superellipsoid corner softening + organic top/front crown puff + subtle seam tuck.
 */
function createPlushCushionGeo(
  w: number,
  h: number,
  d: number,
  puff = 0.022,
  softness = 0.24,
  sx = 14,
  sy = 8,
  sz = 12,
): THREE.BufferGeometry {
  const geo = new THREE.BoxGeometry(w, h, d, sx, sy, sz);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const hw = w * 0.5;
  const hh = h * 0.5;
  const hd = d * 0.5;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    const nx = x / Math.max(0.0001, hw); // [-1..1]
    const ny = y / Math.max(0.0001, hh);
    const nz = z / Math.max(0.0001, hd);

    // Superellipsoid edge softening so corners taper smoothly like real foam upholstery
    const ax = Math.abs(nx);
    const ay = Math.abs(ny);
    const az = Math.abs(nz);
    const edgeFactor = Math.max(0, ax * ax + ay * ay + az * az - 1) * softness * 0.14;
    const shrink = Math.max(0.84, 1 - edgeFactor);
    x *= shrink;
    y *= shrink;
    z *= shrink;

    // Gentle center crown puff on top, bottom, and front faces
    const cx = Math.cos(nx * Math.PI * 0.5);
    const cy = Math.cos(ny * Math.PI * 0.5);
    const cz = Math.cos(nz * Math.PI * 0.5);
    const crownY = Math.max(0, cx * cz) * puff * (ny >= 0 ? 1 : -0.35);
    const crownZ = Math.max(0, cx * cy) * puff * 0.55 * Math.sign(nz || 1);
    const crownX = Math.max(0, cy * cz) * puff * 0.3 * Math.sign(nx || 1);

    // Subtle organic hand-stuffed micro variation
    const micro = Math.sin(nx * 3.1 + nz * 2.4) * 0.003 * cx * cz;

    pos.setXYZ(i, x + crownX, y + crownY + micro, z + crownZ);
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/**
 * Sculpts a genuine plump throw pillow with pinched corners, soft belly puff, and natural perimeter seam.
 */
function createOrganicPillowGeo(w: number, h: number, d: number): THREE.BufferGeometry {
  const geo = new THREE.BoxGeometry(w, h, d, 12, 10, 6);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const hw = w * 0.5;
  const hh = h * 0.5;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);

    const nx = x / Math.max(0.0001, hw);
    const ny = y / Math.max(0.0001, hh);

    // Pinch thickness down cleanly near perimeter seam while puffing center belly
    const radial = Math.min(1, Math.hypot(nx * 0.92, ny * 0.92));
    const seamTaper = Math.cos(radial * Math.PI * 0.48);
    const cornerFlare = 1 + Math.pow(Math.abs(nx * ny), 2.2) * 0.08;
    const belly = Math.max(0.18, seamTaper * 1.38);

    // Subtle natural fabric crease near bottom weight
    const slump = (1 - ny) * 0.012 * (1 - Math.abs(nx) * 0.5);

    pos.setXYZ(
      i,
      x * cornerFlare,
      y * cornerFlare - slump,
      z * belly + Math.sin(nx * 4.2 + ny * 3.1) * 0.004 * seamTaper,
    );
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/**
 * Natural hand-chiseled Atlas travertine tabletop slab (subtle organic stone edge undulations).
 */
function createChiseledSlabGeo(w: number, h: number, d: number): THREE.BufferGeometry {
  const geo = new THREE.BoxGeometry(w, h, d, 18, 4, 18);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const hw = w * 0.5;
  const hd = d * 0.5;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    const ax = Math.abs(x / hw);
    const az = Math.abs(z / hd);

    if (ax > 0.88 || az > 0.88) {
      const chip =
        Math.sin(x * 26 + z * 19) * 0.007 +
        Math.cos(x * 41 - z * 33) * 0.004;
      x += Math.sign(x || 1) * chip * (ax > 0.88 ? 1 : 0.25);
      z += Math.sign(z || 1) * chip * (az > 0.88 ? 1 : 0.25);
      y += Math.sin(x * 32 + z * 28) * 0.002;
    }
    pos.setXYZ(i, x, y, z);
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/**
 * Architectural fluted travertine table leg pedestal (ribbed semicircular flutes around structural core).
 */
function addFlutedTravertinePedestal(
  parent: THREE.Object3D,
  x: number,
  yBase: number,
  z: number,
  height: number,
  width: number,
  depth: number,
  mat: THREE.Material,
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T,
  isSoftwareGl: boolean,
) {
  const ped = new THREE.Group();
  ped.position.set(x, yBase, z);

  const core = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(width, height, depth)), mat);
  core.position.y = height * 0.5;
  core.castShadow = !isSoftwareGl;
  core.receiveShadow = !isSoftwareGl;
  core.userData.photoWrap = true;
  ped.add(core);

  // Sculpted vertical semicircular ribs along both broad faces
  const ribRadius = 0.024;
  const ribGeo = trackGeo(new THREE.CylinderGeometry(ribRadius, ribRadius, height - 0.004, 10));
  const ribCount = Math.max(3, Math.floor(width / (ribRadius * 1.95)));
  const span = width - ribRadius * 1.6;
  for (let i = 0; i < ribCount; i++) {
    const rx = ribCount === 1 ? 0 : -span * 0.5 + (i / (ribCount - 1)) * span;
    for (const side of [-1, 1]) {
      const rib = new THREE.Mesh(ribGeo, mat);
      rib.position.set(rx, height * 0.5, side * (depth * 0.5));
      rib.castShadow = !isSoftwareGl;
      rib.receiveShadow = !isSoftwareGl;
      rib.userData.photoWrap = true;
      ped.add(rib);
    }
  }

  parent.add(ped);
  return ped;
}

/**
 * Adds organic dried botanical branches rising naturally out of a stoneware ceramic vase.
 */
function addBotanicalBranches(
  parent: THREE.Object3D,
  origin: [number, number, number],
  twigMat: THREE.Material,
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T,
) {
  const twigs: [number, number, number][][] = [
    [
      [0, 0, 0],
      [-0.04, 0.14, 0.02],
      [-0.14, 0.28, 0.06],
      [-0.22, 0.38, 0.09],
    ],
    [
      [0, 0, 0],
      [0.03, 0.15, -0.02],
      [0.12, 0.3, -0.05],
      [0.2, 0.42, -0.07],
    ],
    [
      [0, 0, 0],
      [0.01, 0.17, 0.04],
      [0.04, 0.34, 0.12],
      [0.09, 0.46, 0.17],
    ],
    [
      [0, 0, 0],
      [-0.03, 0.13, -0.04],
      [-0.11, 0.25, -0.11],
      [-0.16, 0.34, -0.16],
    ],
    [
      [0, 0.02, 0],
      [0.0, 0.2, 0.0],
      [-0.02, 0.39, 0.02],
    ],
  ];

  const g = new THREE.Group();
  g.position.set(...origin);
  for (const pts of twigs) {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    const mesh = new THREE.Mesh(trackGeo(new THREE.TubeGeometry(curve, 12, 0.0045, 6, false)), twigMat);
    g.add(mesh);
  }
  parent.add(g);
  return g;
}

export function buildPhotorealFurniture(
  archetype: Model3DArchetype,
  textures: PhotoDrivenTextureSet,
  profile: PhotoMaterialProfile,
  overrideSwatch: SwatchSpec | null,
  isSoftwareGl: boolean,
): PhotorealFurniture {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const primaryMaterials: THREE.MeshPhysicalMaterial[] = [];
  const accentMaterials: THREE.MeshPhysicalMaterial[] = [];
  const explodableParts: { mesh: THREE.Object3D; restY: number; liftY: number }[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  const baseHex = overrideSwatch?.hex ?? profile.primaryHex;
  const accentHex = overrideSwatch?.accentHex ?? profile.cushionAccentHex;
  const baseRoughness = overrideSwatch?.roughness ?? profile.fabricRoughness;
  const baseSheen = overrideSwatch?.sheen ?? profile.fabricSheen;

  // 1. Real Photo-Derived Upholstery PBR Material (suede/velvet/bouclé with extracted weave & sheen)
  const fabricPrimary = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(baseHex),
      map: textures.fabricDetailMap,
      bumpMap: textures.fabricBumpMap,
      bumpScale: 0.016,
      roughness: baseRoughness,
      metalness: 0.01,
      sheen: baseSheen,
      sheenRoughness: 0.62,
      sheenColor: new THREE.Color("#fff5e6"),
    }),
  );
  primaryMaterials.push(fabricPrimary);

  // Subtle darker upholstery welt / piping cord material
  const fabricPiping = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(baseHex).multiplyScalar(0.84),
      roughness: Math.min(0.94, baseRoughness + 0.04),
      metalness: 0.01,
      sheen: baseSheen * 0.7,
    }),
  );
  primaryMaterials.push(fabricPiping);

  // 2. Handwoven Kilim Throw Pillow Material (photo-derived colors + Berber motif)
  const pillowKilimMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#ffffff"),
      map: textures.kilimMap,
      bumpMap: textures.fabricBumpMap,
      bumpScale: 0.018,
      roughness: 0.9,
      metalness: 0,
      sheen: 0.35,
      sheenColor: new THREE.Color("#f7efe2"),
    }),
  );

  // 3. Raw Slub Linen Throw Pillow Material
  const pillowLinenMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#ffffff"),
      map: textures.linenMap,
      bumpMap: textures.fabricBumpMap,
      bumpScale: 0.014,
      roughness: 0.92,
      metalness: 0,
      sheen: 0.3,
    }),
  );

  // 4. Accent Velvet/Bouclé Material
  const fabricAccent = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(accentHex),
      map: textures.fabricDetailMap,
      bumpMap: textures.fabricBumpMap,
      bumpScale: 0.015,
      roughness: 0.86,
      metalness: 0.01,
      sheen: 0.55,
      sheenColor: new THREE.Color("#f5e7d2"),
    }),
  );
  accentMaterials.push(fabricAccent);

  // 5. Hand-Carved Atlas Cedar Wood Plinth (photo-matched wood tone + deep Amazigh X carving)
  const carvedCedarMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#ffffff"),
      map: textures.carvedWoodMap,
      bumpMap: textures.carvedWoodBump,
      bumpScale: 0.032,
      roughness: 0.48,
      metalness: 0.06,
    }),
  );

  // Dark recessed toe-kick / shadow-gap under-plinth wood
  const darkCedarMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(profile.woodHex).multiplyScalar(0.56),
      roughness: 0.54,
      metalness: 0.05,
    }),
  );

  // 6. Honed Natural Atlas Travertine Stone
  const travertineMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#ffffff"),
      map: textures.travertineMap,
      bumpMap: textures.travertineBump,
      bumpScale: 0.024,
      roughness: 0.64,
      metalness: 0.04,
    }),
  );

  // 7. Brushed Artisan Moroccan Brass
  const brassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#c8a056"),
      metalness: 0.92,
      roughness: 0.22,
      clearcoat: 0.35,
      anisotropy: isSoftwareGl ? 0 : 0.72,
    }),
  );

  // 8. Matte Stoneware Ceramic Vase
  const stonewareMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(profile.cushionLightHex),
      roughness: 0.58,
      metalness: 0.04,
      clearcoat: 0.22,
      clearcoatRoughness: 0.38,
    }),
  );

  // 9. Hand-Stitched Moroccan Leather Pouf
  const poufLeatherMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#ffffff"),
      map: textures.poufMap,
      bumpMap: textures.poufBump,
      bumpScale: 0.022,
      roughness: 0.46,
      metalness: 0.04,
      clearcoat: 0.16,
      clearcoatRoughness: 0.48,
    }),
  );

  // 10. Woven Beni Ouarain Rug & Natural Braided Jute Rug
  const rugMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#ffffff"),
      map: textures.rugMap,
      bumpMap: textures.rugBump,
      bumpScale: 0.028,
      roughness: 0.96,
      metalness: 0,
    }),
  );
  const juteRugMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#ffffff"),
      map: textures.juteRugMap,
      bumpMap: textures.rugBump,
      bumpScale: 0.032,
      roughness: 0.94,
      metalness: 0,
    }),
  );
  const knitThrowMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#ffffff"),
      map: textures.knitThrowMap,
      bumpMap: textures.fabricBumpMap,
      bumpScale: 0.022,
      roughness: 0.92,
      metalness: 0,
      sheen: 0.35,
      sheenColor: new THREE.Color("#fff8ec"),
    }),
  );

  // 11. Organic Twig, Book & Fruit Materials
  const twigMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#3b2d22"),
      roughness: 0.84,
      metalness: 0.02,
    }),
  );
  const oliveWoodMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#4f331c"),
      roughness: 0.42,
      metalness: 0.06,
    }),
  );
  const figMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#362028"),
      roughness: 0.44,
      metalness: 0.02,
      clearcoat: 0.25,
    }),
  );
  const mirrorGlass = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#e8eef2"),
      metalness: 0.95,
      roughness: 0.06,
      clearcoat: 1.0,
    }),
  );

  const addMesh = (
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    pos: [number, number, number],
    rot: [number, number, number] = [0, 0, 0],
    liftY = 0,
    scale: [number, number, number] = [1, 1, 1],
    photoWrap = true,
  ) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(...pos);
    m.rotation.set(...rot);
    m.scale.set(...scale);
    m.castShadow = !isSoftwareGl;
    m.receiveShadow = !isSoftwareGl;
    if (photoWrap && mat !== rugMat && mat !== juteRugMat) {
      m.userData.photoWrap = true;
      m.userData.photoTintable = primaryMaterials.includes(mat as THREE.MeshPhysicalMaterial);
    }
    group.add(m);
    if (liftY > 0) {
      explodableParts.push({ mesh: m, restY: pos[1], liftY });
    }
    return m;
  };

  let defaultCamera: [number, number, number] = [2.65, 1.48, 2.95];
  let frontCamera: [number, number, number] = [0.0, 1.15, 3.4];
  let backCamera: [number, number, number] = [-2.4, 1.45, -2.85];
  let topCamera: [number, number, number] = [0.15, 3.85, 0.75];
  let detailCamera: [number, number, number] = [1.15, 0.88, 1.48];
  let defaultTarget: [number, number, number] = [0, 0.44, 0.05];
  let detailTarget: [number, number, number] = [-0.22, 0.38, 0.35];
  let photoCamera: [number, number, number] = [0, 1.1, 3.4];
  let photoTarget: [number, number, number] = [0, 0.46, 0.05];

  if (archetype === "salon") {
    // 1. Plush hand-knotted Beni Ouarain wool rug (grounded on y = 0.026 so zero Z-fighting)
    addMesh(trackGeo(new THREE.BoxGeometry(3.75, 0.022, 2.85)), rugMat, [0.1, 0.026, 0.18], [0, 0, 0], 0, [1, 1, 1], false);

    // 2. Recessed dark shadow-gap toe-kick beneath carved cedar plinths (architectural grounding)
    addMesh(trackGeo(new THREE.BoxGeometry(2.58, 0.05, 0.88)), darkCedarMat, [-0.14, 0.06, -0.58]);
    addMesh(trackGeo(new THREE.BoxGeometry(0.88, 0.05, 1.72)), darkCedarMat, [0.71, 0.06, 0.32]);

    // 3. Hand-carved Moroccan Amazigh Cedar Plinths (L-shape continuous mitered frame)
    addMesh(trackGeo(new THREE.BoxGeometry(2.68, 0.19, 0.96)), carvedCedarMat, [-0.14, 0.18, -0.58]);
    addMesh(trackGeo(new THREE.BoxGeometry(0.96, 0.19, 1.78)), carvedCedarMat, [0.71, 0.18, 0.34]);
    // Clean mitered upper cedar lip trim
    addMesh(trackGeo(new THREE.BoxGeometry(2.71, 0.022, 0.99)), darkCedarMat, [-0.14, 0.278, -0.58]);
    addMesh(trackGeo(new THREE.BoxGeometry(0.99, 0.022, 1.81)), darkCedarMat, [0.71, 0.278, 0.34]);

    // 4. Tailored Sculpted Seat Cushions (4 individual plush piped modules with realistic seam lines)
    const seatMainA = trackGeo(createPlushCushionGeo(1.18, 0.22, 0.88, 0.028, 0.22));
    const seatMainB = trackGeo(createPlushCushionGeo(1.16, 0.22, 0.88, 0.028, 0.22));
    const seatChaise = trackGeo(createPlushCushionGeo(0.92, 0.22, 1.32, 0.028, 0.22));
    addMesh(seatMainA, fabricPrimary, [-0.66, 0.395, -0.56], [0, 0, 0], 0.22);
    addMesh(seatMainB, fabricPrimary, [0.54, 0.395, -0.56], [0, 0, 0], 0.24);
    addMesh(seatChaise, fabricPrimary, [0.72, 0.395, 0.56], [0, 0, 0], 0.22);

    // 5. Architectural Upholstered Frame Back & Left Armrest (finished 360° so back view is immaculate!)
    addMesh(
      trackGeo(createPlushCushionGeo(2.68, 0.42, 0.18, 0.012, 0.16)),
      fabricPrimary,
      [-0.14, 0.49, -0.98],
      [0, 0, 0],
      0.12,
    );
    // Right chaise back wrap (short architectural corner wing)
    addMesh(
      trackGeo(createPlushCushionGeo(0.18, 0.42, 0.68, 0.012, 0.16)),
      fabricPrimary,
      [1.12, 0.49, -0.68],
      [0, 0, 0],
      0.12,
    );
    // Bold tailored left armrest sitting right atop the carved cedar plinth
    addMesh(
      trackGeo(createPlushCushionGeo(0.24, 0.42, 0.94, 0.016, 0.18)),
      fabricPrimary,
      [-1.36, 0.49, -0.57],
      [0, 0, 0],
      0.14,
    );

    // 6. Plush Individual Backrest Cushions (4 deep sculpted cushions angled ergonomically)
    const backCushGeo = trackGeo(createPlushCushionGeo(0.76, 0.36, 0.19, 0.032, 0.28));
    addMesh(backCushGeo, fabricPrimary, [-0.84, 0.66, -0.84], [-0.14, 0.02, 0], 0.38);
    addMesh(backCushGeo, fabricPrimary, [-0.05, 0.66, -0.84], [-0.14, 0, 0], 0.4);
    addMesh(backCushGeo, fabricPrimary, [0.72, 0.66, -0.84], [-0.14, -0.04, 0], 0.38);

    // 7. Handwoven Moroccan Throw Pillows (5 asymmetric organic pillows — linen + Berber kilim!)
    const bigPillow = trackGeo(createOrganicPillowGeo(0.42, 0.38, 0.14));
    const medPillow = trackGeo(createOrganicPillowGeo(0.36, 0.34, 0.13));
    addMesh(bigPillow, pillowLinenMat, [-1.05, 0.63, -0.68], [-0.26, 0.38, 0.08], 0.56);
    addMesh(medPillow, pillowKilimMat, [-0.74, 0.61, -0.64], [-0.22, 0.22, -0.06], 0.6);
    addMesh(bigPillow, pillowLinenMat, [0.22, 0.63, -0.69], [-0.24, -0.14, 0.05], 0.56);
    addMesh(medPillow, pillowKilimMat, [0.58, 0.62, -0.67], [-0.24, -0.28, -0.05], 0.62);
    addMesh(medPillow, fabricAccent, [0.92, 0.62, -0.42], [-0.18, -1.18, 0.08], 0.58);

    // 8. Sculptural Fluted Atlas Travertine Coffee Table (matching real craftsmanship!)
    const tableGroup = new THREE.Group();
    const slab = new THREE.Mesh(trackGeo(createChiseledSlabGeo(1.06, 0.075, 0.94)), travertineMat);
    slab.position.set(-0.34, 0.33, 0.46);
    slab.castShadow = !isSoftwareGl;
    slab.receiveShadow = !isSoftwareGl;
    slab.userData.photoWrap = true;
    tableGroup.add(slab);
    explodableParts.push({ mesh: slab, restY: 0.33, liftY: 0.28 });

    // Interlocking fluted travertine architectural pedestals
    addFlutedTravertinePedestal(tableGroup, -0.34, 0.036, 0.46, 0.26, 0.68, 0.14, travertineMat, trackGeo, isSoftwareGl);
    addFlutedTravertinePedestal(tableGroup, -0.34, 0.036, 0.46, 0.26, 0.14, 0.58, travertineMat, trackGeo, isSoftwareGl);
    group.add(tableGroup);

    // 9. Styled Coffee-Table Accents: Olive-wood bowl, stacked art books, stoneware vase + twigs
    const bowlPts = [
      new THREE.Vector2(0.06, 0),
      new THREE.Vector2(0.14, 0.025),
      new THREE.Vector2(0.16, 0.062),
      new THREE.Vector2(0.145, 0.065),
      new THREE.Vector2(0.06, 0.02),
    ];
    addMesh(trackGeo(new THREE.LatheGeometry(bowlPts, 24)), oliveWoodMat, [-0.54, 0.368, 0.52], [0, 0, 0], 0.46);
    // Dark Moroccan figs nestled inside the olive-wood bowl
    const figGeo = trackGeo(new THREE.SphereGeometry(0.026, 12, 10));
    for (const [fx, fz] of [[-0.58, 0.51], [-0.52, 0.54], [-0.51, 0.49], [-0.55, 0.52]]) {
      addMesh(figGeo, figMat, [fx, 0.402, fz], [0, 0, 0], 0.48, [1, 1.18, 1]);
    }
    addMesh(trackGeo(new THREE.BoxGeometry(0.28, 0.034, 0.22)), pillowLinenMat, [-0.14, 0.386, 0.58], [0, -0.18, 0], 0.44);
    addMesh(trackGeo(new THREE.BoxGeometry(0.24, 0.026, 0.19)), darkCedarMat, [-0.15, 0.416, 0.57], [0, -0.12, 0], 0.52);
    const vasePts = [
      new THREE.Vector2(0.045, 0),
      new THREE.Vector2(0.092, 0.075),
      new THREE.Vector2(0.088, 0.16),
      new THREE.Vector2(0.048, 0.22),
      new THREE.Vector2(0.058, 0.255),
    ];
    addMesh(trackGeo(new THREE.LatheGeometry(vasePts, 24)), stonewareMat, [-0.28, 0.368, 0.28], [0, 0, 0], 0.52);
    const branches = addBotanicalBranches(group, [-0.28, 0.6, 0.28], twigMat, trackGeo);
    explodableParts.push({ mesh: branches, restY: 0.6, liftY: 0.58 });

    // 10. Hand-Stitched Moroccan Leather Pouf nestled beside the chaise
    const poufGeo = trackGeo(new THREE.SphereGeometry(0.28, 28, 18));
    addMesh(poufGeo, poufLeatherMat, [1.44, 0.165, 0.84], [0, 0.4, 0], 0.18, [1.06, 0.58, 1.06]);

    defaultCamera = [-2.55, 1.55, 3.65];
    frontCamera = [0.05, 1.15, 3.95];
    backCamera = [2.65, 1.65, -3.25];
    topCamera = [0.05, 4.6, 0.85];
    detailCamera = [-1.05, 0.88, 1.85];
    defaultTarget = [0.08, 0.42, 0.1];
    detailTarget = [-0.26, 0.4, 0.32];
    photoCamera = [-2.1, 1.25, 3.45];
    photoTarget = [0.05, 0.42, 0.1];
  } else if (archetype === "corner-sofa") {
    // Modern Deep-Seated L-Shaped Modular Corner Sectional on natural braided jute rug (matches Oslo!)
    addMesh(trackGeo(new THREE.BoxGeometry(3.65, 0.022, 2.75)), juteRugMat, [0.04, 0.026, 0.16], [0, 0, 0], 0, [1, 1, 1], false);

    // Low dark wood feet + recessed under-frame shadow apron
    const footGeo = trackGeo(new THREE.CylinderGeometry(0.036, 0.026, 0.09, 12));
    for (const [lx, lz] of [
      [-1.36, -0.84],
      [-1.36, -0.08],
      [0.0, -0.84],
      [1.24, -0.84],
      [0.34, 1.04],
      [1.24, 1.04],
    ]) {
      addMesh(footGeo, darkCedarMat, [lx, 0.065, lz]);
    }
    addMesh(trackGeo(new THREE.BoxGeometry(2.74, 0.04, 0.86)), darkCedarMat, [-0.06, 0.095, -0.46]);
    addMesh(trackGeo(new THREE.BoxGeometry(0.94, 0.04, 1.62)), darkCedarMat, [0.84, 0.095, 0.28]);

    // Tailored modular L-base deck (separate upholstered modules with crisp vertical seam channels!)
    const modBase = trackGeo(createPlushCushionGeo(0.84, 0.2, 0.94, 0.01, 0.16));
    addMesh(modBase, fabricPrimary, [-0.88, 0.205, -0.46]);
    addMesh(modBase, fabricPrimary, [-0.02, 0.205, -0.46]);
    addMesh(trackGeo(createPlushCushionGeo(0.98, 0.2, 0.94, 0.01, 0.16)), fabricPrimary, [0.85, 0.205, -0.46]);
    addMesh(trackGeo(createPlushCushionGeo(0.98, 0.2, 0.96, 0.01, 0.16)), fabricPrimary, [0.85, 0.205, 0.52]);

    // Subtle recessed piping trim band between modular base & deep seat cushions
    addMesh(trackGeo(new THREE.BoxGeometry(2.58, 0.024, 0.88)), fabricPiping, [-0.05, 0.305, -0.44]);
    addMesh(trackGeo(new THREE.BoxGeometry(0.92, 0.024, 1.62)), fabricPiping, [0.84, 0.305, 0.28]);

    // 4 deep sculpted plush modular seat cushions
    const mainSeat = trackGeo(createPlushCushionGeo(0.83, 0.22, 0.88, 0.032, 0.24));
    const cornerSeat = trackGeo(createPlushCushionGeo(0.92, 0.22, 0.88, 0.03, 0.22));
    const wingSeat = trackGeo(createPlushCushionGeo(0.92, 0.22, 0.96, 0.032, 0.24));
    addMesh(mainSeat, fabricPrimary, [-0.88, 0.42, -0.42], [0, 0, 0], 0.22);
    addMesh(mainSeat, fabricPrimary, [-0.02, 0.42, -0.42], [0, 0, 0], 0.25);
    addMesh(cornerSeat, fabricPrimary, [0.84, 0.42, -0.42], [0, 0, 0], 0.23);
    addMesh(wingSeat, fabricPrimary, [0.84, 0.42, 0.52], [0, 0, 0], 0.22);

    // 360° finished upholstered outer back wall + right return wall + wide square armrests
    addMesh(trackGeo(createPlushCushionGeo(2.88, 0.54, 0.22, 0.014, 0.16)), fabricPrimary, [-0.06, 0.56, -0.88], [0, 0, 0], 0.14);
    addMesh(trackGeo(createPlushCushionGeo(0.22, 0.54, 1.98, 0.014, 0.16)), fabricPrimary, [1.3, 0.56, 0.14], [0, 0, 0], 0.14);
    // Bold tailored left & front-right square armrests
    addMesh(trackGeo(createPlushCushionGeo(0.26, 0.49, 0.98, 0.018, 0.18)), fabricPrimary, [-1.4, 0.52, -0.46], [0, 0, 0], 0.16);
    addMesh(trackGeo(createPlushCushionGeo(1.04, 0.49, 0.25, 0.018, 0.18)), fabricPrimary, [0.84, 0.52, 1.06], [0, 0, 0], 0.16);

    // Plump angled backrest cushions wrapping the L-corner
    const backCush = trackGeo(createPlushCushionGeo(0.81, 0.4, 0.2, 0.034, 0.28));
    addMesh(backCush, fabricPrimary, [-0.86, 0.7, -0.71], [-0.14, 0.02, 0], 0.38);
    addMesh(backCush, fabricPrimary, [-0.02, 0.7, -0.71], [-0.14, 0, 0], 0.4);
    addMesh(backCush, fabricPrimary, [0.82, 0.7, -0.71], [-0.14, -0.05, 0], 0.38);
    const sideBack = trackGeo(createPlushCushionGeo(0.2, 0.4, 0.86, 0.034, 0.28));
    addMesh(sideBack, fabricPrimary, [1.14, 0.7, 0.22], [0, 0, 0.14], 0.38);

    // Sculpted chunky oatmeal knit throw blanket draped organically across the center seat & front edge
    addMesh(
      trackGeo(createPlushCushionGeo(0.46, 0.048, 0.78, 0.016, 0.34)),
      knitThrowMat,
      [-0.22, 0.545, -0.34],
      [0.06, 0.08, -0.04],
      0.34,
    );
    addMesh(
      trackGeo(createPlushCushionGeo(0.44, 0.38, 0.06, 0.014, 0.32)),
      knitThrowMat,
      [-0.2, 0.36, 0.045],
      [-0.08, 0.08, 0],
      0.34,
    );
    addMesh(
      trackGeo(createPlushCushionGeo(0.24, 0.36, 0.055, 0.012, 0.3)),
      knitThrowMat,
      [-0.36, 0.34, 0.055],
      [-0.1, 0.14, 0.08],
      0.34,
    );

    // 6 organic editorial throw pillows (warm terracotta velvet + raw ivory linen matching Oslo!)
    const bigPil = trackGeo(createOrganicPillowGeo(0.44, 0.41, 0.15));
    const smPil = trackGeo(createOrganicPillowGeo(0.38, 0.36, 0.14));
    addMesh(bigPil, fabricAccent, [-1.08, 0.67, -0.5], [-0.22, 0.52, 0.06], 0.56);
    addMesh(smPil, pillowLinenMat, [-0.74, 0.65, -0.54], [-0.22, 0.18, -0.05], 0.6);
    addMesh(bigPil, fabricAccent, [0.28, 0.67, -0.56], [-0.24, -0.14, 0.04], 0.58);
    addMesh(smPil, fabricAccent, [0.76, 0.66, -0.52], [-0.24, -0.52, -0.05], 0.62);
    addMesh(bigPil, pillowLinenMat, [0.96, 0.66, 0.2], [-0.14, -1.25, 0.06], 0.56);
    addMesh(smPil, fabricAccent, [0.92, 0.65, 0.68], [-0.16, -1.48, -0.05], 0.6);

    defaultCamera = [-1.62, 1.3, 3.65];
    frontCamera = [0.0, 1.05, 3.75];
    backCamera = [2.5, 1.55, -3.1];
    topCamera = [0.0, 4.4, 0.75];
    detailCamera = [-0.72, 0.88, 1.72];
    defaultTarget = [0.0, 0.48, 0.05];
    detailTarget = [-0.1, 0.5, -0.15];
    photoCamera = [-1.35, 1.08, 3.65];
    photoTarget = [0.0, 0.48, 0.06];
  } else if (archetype === "sofa") {
    addMesh(trackGeo(new THREE.BoxGeometry(3.2, 0.02, 2.2)), juteRugMat, [0, 0.025, 0.1], [0, 0, 0], 0, [1, 1, 1], false);

    // Tapered walnut legs with brushed brass ferrules (4)
    const legGeo = trackGeo(new THREE.CylinderGeometry(0.032, 0.022, 0.16, 14));
    const footGeo = trackGeo(new THREE.CylinderGeometry(0.024, 0.021, 0.045, 14));
    for (const [lx, lz] of [[-1.12, -0.35], [1.12, -0.35], [-1.12, 0.35], [1.12, 0.35]]) {
      addMesh(legGeo, darkCedarMat, [lx, 0.11, lz]);
      addMesh(footGeo, brassMat, [lx, 0.045, lz]);
    }
    // Tailored wood & brass recessed deck plinth
    addMesh(trackGeo(createPlushCushionGeo(2.44, 0.15, 0.94, 0.008, 0.16)), fabricPrimary, [0, 0.25, 0]);
    addMesh(trackGeo(new THREE.BoxGeometry(2.38, 0.022, 0.9)), darkCedarMat, [0, 0.175, 0]);
    addMesh(trackGeo(new THREE.BoxGeometry(2.36, 0.016, 0.018)), brassMat, [0, 0.175, 0.455]);

    // 3 deep sculpted piped seat cushions
    const seatGeo = trackGeo(createPlushCushionGeo(0.72, 0.19, 0.84, 0.026, 0.24));
    addMesh(seatGeo, fabricPrimary, [-0.74, 0.415, 0.03], [0, 0, 0], 0.22);
    addMesh(seatGeo, fabricPrimary, [0, 0.415, 0.03], [0, 0, 0], 0.25);
    addMesh(seatGeo, fabricPrimary, [0.74, 0.415, 0.03], [0, 0, 0], 0.22);

    // 360° finished upholstered back & sculptural wrap arms
    addMesh(trackGeo(createPlushCushionGeo(2.42, 0.5, 0.2, 0.016, 0.18)), fabricPrimary, [0, 0.56, -0.39], [-0.06, 0, 0], 0.18);
    const armGeo = trackGeo(createPlushCushionGeo(0.24, 0.44, 0.92, 0.018, 0.2));
    addMesh(armGeo, fabricPrimary, [-1.16, 0.5, 0], [0, 0, 0], 0.14);
    addMesh(armGeo, fabricPrimary, [1.16, 0.5, 0], [0, 0, 0], 0.14);

    // 3 plush backrest cushions
    const backGeo = trackGeo(createPlushCushionGeo(0.71, 0.36, 0.18, 0.028, 0.26));
    addMesh(backGeo, fabricPrimary, [-0.73, 0.66, -0.24], [-0.14, 0, 0], 0.38);
    addMesh(backGeo, fabricPrimary, [0, 0.66, -0.24], [-0.14, 0, 0], 0.4);
    addMesh(backGeo, fabricPrimary, [0.73, 0.66, -0.24], [-0.14, 0, 0], 0.38);

    // Organic Berber & linen throw pillows
    const pilGeo = trackGeo(createOrganicPillowGeo(0.38, 0.35, 0.13));
    addMesh(pilGeo, pillowKilimMat, [-0.84, 0.63, -0.1], [-0.22, 0.36, 0.08], 0.56);
    addMesh(pilGeo, pillowLinenMat, [0.02, 0.62, -0.13], [-0.2, -0.12, -0.04], 0.58);
    addMesh(pilGeo, fabricAccent, [0.84, 0.63, -0.1], [-0.22, -0.34, -0.08], 0.56);

    defaultCamera = [2.35, 1.32, 2.65];
    frontCamera = [0, 1.0, 2.95];
    backCamera = [-2.2, 1.35, -2.55];
    topCamera = [0, 3.6, 0.6];
    detailCamera = [0.95, 0.82, 1.35];
    defaultTarget = [0, 0.46, 0];
    detailTarget = [0, 0.52, 0];
    photoCamera = [0.65, 0.98, 2.95];
    photoTarget = [0, 0.46, 0];
  } else if (archetype === "armchair") {
    addMesh(trackGeo(new THREE.CylinderGeometry(1.15, 1.15, 0.02, 48)), rugMat, [0, 0.025, 0], [0, 0, 0], 0, [1, 1, 1], false);

    // Sculptural cedar swivel plinth + brushed brass ring
    addMesh(trackGeo(new THREE.CylinderGeometry(0.42, 0.45, 0.08, 36)), carvedCedarMat, [0, 0.065, 0]);
    addMesh(trackGeo(new THREE.TorusGeometry(0.435, 0.012, 12, 48)), brassMat, [0, 0.105, 0], [Math.PI / 2, 0, 0]);

    // Upholstered sculpted seat drum + plush piped cushion
    addMesh(trackGeo(new THREE.CylinderGeometry(0.48, 0.45, 0.3, 36)), fabricPrimary, [0, 0.26, 0.03], [0, 0, 0], 0.16);
    addMesh(trackGeo(createPlushCushionGeo(0.76, 0.17, 0.72, 0.03, 0.34)), fabricPrimary, [0, 0.47, 0.05], [0, 0, 0], 0.34);

    // Wrap-around cocoon shell backrest (smooth curved solid geometry)
    const arcGeo = trackGeo(new THREE.TorusGeometry(0.46, 0.145, 20, 42, Math.PI * 1.24));
    addMesh(arcGeo, fabricPrimary, [0, 0.69, -0.02], [Math.PI / 2, 0, Math.PI * 0.88], 0.44);
    const wallGeo = trackGeo(new THREE.CylinderGeometry(0.555, 0.515, 0.44, 36, 1, true, Math.PI * 0.38, Math.PI * 1.24));
    const wallMat = trackMat(fabricPrimary.clone());
    wallMat.side = THREE.DoubleSide;
    primaryMaterials.push(wallMat);
    addMesh(wallGeo, wallMat, [0, 0.48, -0.02], [0, 0, 0], 0.26);

    // Organic Berber lumbar pillow
    addMesh(trackGeo(createOrganicPillowGeo(0.44, 0.28, 0.12)), pillowKilimMat, [0, 0.64, -0.2], [-0.24, 0, 0], 0.58);

    defaultCamera = [1.75, 1.18, 1.95];
    frontCamera = [0, 0.95, 2.25];
    backCamera = [-1.65, 1.2, -1.85];
    topCamera = [0, 2.85, 0.5];
    detailCamera = [0.82, 0.78, 1.02];
    defaultTarget = [0, 0.46, 0];
    detailTarget = [0, 0.54, 0];
    photoCamera = [0.55, 0.95, 2.25];
    photoTarget = [0, 0.46, 0];
  } else if (archetype === "bed") {
    addMesh(trackGeo(new THREE.BoxGeometry(3.2, 0.02, 3.0)), rugMat, [0, 0.025, 0.08], [0, 0, 0], 0, [1, 1, 1], false);

    // Low brass recessed feet
    const footGeo = trackGeo(new THREE.CylinderGeometry(0.032, 0.028, 0.08, 12));
    for (const [fx, fz] of [[-0.86, -1.05], [0.86, -1.05], [-0.86, 1.02], [0.86, 1.02]]) {
      addMesh(footGeo, brassMat, [fx, 0.06, fz]);
    }
    // Tailored upholstered bed base box
    addMesh(trackGeo(createPlushCushionGeo(1.98, 0.28, 2.26, 0.01, 0.14)), fabricPrimary, [0, 0.23, 0]);
    // Architectural 11-channel vertical fluted upholstered headboard
    const panelGeo = trackGeo(createPlushCushionGeo(0.185, 1.32, 0.13, 0.016, 0.24, 8, 8, 6));
    for (let i = -5; i <= 5; i++) {
      addMesh(panelGeo, fabricPrimary, [i * 0.186, 0.78, -1.09], [0, 0, 0], 0.16 + Math.abs(i) * 0.015);
    }
    // Finished upholstered headboard rear panel + brass side moldings
    addMesh(trackGeo(new THREE.BoxGeometry(2.06, 1.32, 0.04)), fabricPiping, [0, 0.78, -1.16]);
    addMesh(trackGeo(new THREE.BoxGeometry(0.03, 1.36, 0.15)), brassMat, [-1.03, 0.78, -1.09]);
    addMesh(trackGeo(new THREE.BoxGeometry(0.03, 1.36, 0.15)), brassMat, [1.03, 0.78, -1.09]);

    // Crisp hotel linen mattress + organically draped duvet throw
    addMesh(trackGeo(createPlushCushionGeo(1.84, 0.26, 2.08, 0.022, 0.2)), pillowLinenMat, [0, 0.46, 0.02], [0, 0, 0], 0.34);
    addMesh(trackGeo(createPlushCushionGeo(1.9, 0.12, 1.18, 0.026, 0.25)), fabricAccent, [0, 0.61, 0.46], [0, 0, 0], 0.5);
    // Layered plush hotel pillows + kilim bolster
    const bigPil = trackGeo(createOrganicPillowGeo(0.68, 0.42, 0.16));
    addMesh(bigPil, pillowLinenMat, [-0.42, 0.76, -0.82], [-0.26, 0, 0], 0.62);
    addMesh(bigPil, pillowLinenMat, [0.42, 0.76, -0.82], [-0.26, 0, 0], 0.62);
    const smPil = trackGeo(createOrganicPillowGeo(0.48, 0.32, 0.14));
    addMesh(smPil, pillowKilimMat, [-0.32, 0.72, -0.62], [-0.32, 0.12, 0], 0.72);
    addMesh(smPil, pillowKilimMat, [0.32, 0.72, -0.62], [-0.32, -0.12, 0], 0.72);
    // Carved cedar nightstand + ceramic lamp
    addMesh(trackGeo(new THREE.BoxGeometry(0.46, 0.52, 0.4)), carvedCedarMat, [-1.36, 0.28, -0.82]);
    addMesh(trackGeo(new THREE.SphereGeometry(0.02, 12, 12)), brassMat, [-1.36, 0.38, -0.61]);
    addMesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.11, 0.18, 20)), stonewareMat, [-1.36, 0.63, -0.82]);

    defaultCamera = [2.75, 1.85, 2.85];
    frontCamera = [0, 1.3, 3.35];
    backCamera = [-2.5, 1.75, -2.75];
    topCamera = [0, 4.1, 0.65];
    detailCamera = [1.05, 0.98, 1.25];
    defaultTarget = [-0.08, 0.54, -0.05];
    detailTarget = [0, 0.68, -0.55];
    photoCamera = [0.8, 1.35, 3.25];
    photoTarget = [-0.05, 0.55, -0.05];
  } else if (archetype === "dining-table") {
    addMesh(trackGeo(new THREE.BoxGeometry(3.4, 0.02, 2.4)), rugMat, [0, 0.025, 0], [0, 0, 0], 0, [1, 1, 1], false);
    // Thick solid Atlas cedar slab tabletop
    addMesh(trackGeo(createChiseledSlabGeo(2.26, 0.08, 1.08)), carvedCedarMat, [0, 0.76, 0], [0, 0, 0], 0.36);
    // Fluted cedar architectural pedestal legs + brass stretcher
    addFlutedTravertinePedestal(group, -0.72, 0.036, 0, 0.7, 0.22, 0.62, darkCedarMat, trackGeo, isSoftwareGl);
    addFlutedTravertinePedestal(group, 0.72, 0.036, 0, 0.7, 0.22, 0.62, darkCedarMat, trackGeo, isSoftwareGl);
    addMesh(trackGeo(new THREE.BoxGeometry(1.42, 0.04, 0.055)), brassMat, [0, 0.2, 0]);

    // 4 sculpted velvet dining chairs with curved wrap backs
    const chairSeat = trackGeo(createPlushCushionGeo(0.46, 0.085, 0.44, 0.015, 0.24, 10, 6, 10));
    const chairBack = trackGeo(createPlushCushionGeo(0.44, 0.4, 0.075, 0.014, 0.24, 10, 8, 6));
    const cLeg = trackGeo(new THREE.CylinderGeometry(0.018, 0.013, 0.46, 10));
    const cFoot = trackGeo(new THREE.CylinderGeometry(0.014, 0.012, 0.05, 10));
    for (const [cx, cz, ry] of [[-0.5, 0.7, Math.PI], [0.5, 0.7, Math.PI], [-0.5, -0.7, 0], [0.5, -0.7, 0]] as const) {
      const ch = new THREE.Group();
      ch.position.set(cx, 0.035, cz);
      ch.rotation.y = ry;
      const seat = new THREE.Mesh(chairSeat, fabricPrimary);
      seat.position.set(0, 0.45, 0);
      seat.castShadow = !isSoftwareGl;
      seat.userData.photoWrap = true;
      seat.userData.photoTintable = true;
      ch.add(seat);
      const back = new THREE.Mesh(chairBack, fabricPrimary);
      back.position.set(0, 0.67, -0.2);
      back.rotation.x = -0.1;
      back.castShadow = !isSoftwareGl;
      back.userData.photoWrap = true;
      back.userData.photoTintable = true;
      ch.add(back);
      for (const [lx, lz] of [[-0.18, -0.17], [0.18, -0.17], [-0.18, 0.17], [0.18, 0.17]]) {
        const leg = new THREE.Mesh(cLeg, darkCedarMat);
        leg.position.set(lx, 0.23, lz);
        leg.userData.photoWrap = true;
        ch.add(leg);
        const ft = new THREE.Mesh(cFoot, brassMat);
        ft.position.set(lx, 0.025, lz);
        ft.userData.photoWrap = true;
        ch.add(ft);
      }
      group.add(ch);
      explodableParts.push({ mesh: ch, restY: 0.035, liftY: 0.18 });
    }
    // Stoneware centerpiece vase + twigs
    const vasePts = [
      new THREE.Vector2(0.05, 0),
      new THREE.Vector2(0.11, 0.09),
      new THREE.Vector2(0.095, 0.2),
      new THREE.Vector2(0.055, 0.28),
      new THREE.Vector2(0.068, 0.32),
    ];
    addMesh(trackGeo(new THREE.LatheGeometry(vasePts, 24)), stonewareMat, [0, 0.802, 0], [0, 0, 0], 0.54);
    const twigs = addBotanicalBranches(group, [0, 1.1, 0], twigMat, trackGeo);
    explodableParts.push({ mesh: twigs, restY: 1.1, liftY: 0.6 });

    defaultCamera = [2.6, 1.75, 2.75];
    frontCamera = [0, 1.25, 3.2];
    backCamera = [-2.5, 1.75, -2.65];
    topCamera = [0, 4.0, 0.6];
    detailCamera = [1.05, 1.05, 1.35];
    defaultTarget = [0, 0.52, 0];
    detailTarget = [0, 0.78, 0];
    photoCamera = [0.95, 1.35, 3.1];
    photoTarget = [0, 0.52, 0];
  } else if (archetype === "coffee-table") {
    addMesh(trackGeo(new THREE.BoxGeometry(2.6, 0.02, 2.6)), rugMat, [0, 0.025, 0], [0, 0, 0], 0, [1, 1, 1], false);
    // Interlocking fluted travertine pedestals + chiseled honed slab
    addFlutedTravertinePedestal(group, 0, 0.036, 0, 0.34, 0.96, 0.18, travertineMat, trackGeo, isSoftwareGl);
    addFlutedTravertinePedestal(group, 0, 0.036, 0, 0.34, 0.18, 0.96, travertineMat, trackGeo, isSoftwareGl);
    addMesh(trackGeo(createChiseledSlabGeo(1.48, 0.095, 1.22)), travertineMat, [0, 0.42, 0], [0, 0, 0], 0.32);

    // Styled decor: olive-wood bowl, stacked books, stoneware vase + twigs
    const bowlPts = [
      new THREE.Vector2(0.07, 0),
      new THREE.Vector2(0.16, 0.03),
      new THREE.Vector2(0.18, 0.07),
      new THREE.Vector2(0.165, 0.074),
      new THREE.Vector2(0.07, 0.025),
    ];
    addMesh(trackGeo(new THREE.LatheGeometry(bowlPts, 24)), oliveWoodMat, [-0.28, 0.47, 0.18], [0, 0, 0], 0.48);
    addMesh(trackGeo(new THREE.BoxGeometry(0.34, 0.04, 0.25)), pillowLinenMat, [0.24, 0.49, 0.22], [0, -0.22, 0], 0.46);
    addMesh(trackGeo(new THREE.BoxGeometry(0.29, 0.03, 0.21)), fabricAccent, [0.23, 0.525, 0.21], [0, -0.14, 0], 0.54);
    const vasePts = [
      new THREE.Vector2(0.055, 0),
      new THREE.Vector2(0.115, 0.09),
      new THREE.Vector2(0.1, 0.19),
      new THREE.Vector2(0.055, 0.26),
      new THREE.Vector2(0.068, 0.3),
    ];
    addMesh(trackGeo(new THREE.LatheGeometry(vasePts, 24)), stonewareMat, [0.12, 0.47, -0.2], [0, 0, 0], 0.56);
    const twigs = addBotanicalBranches(group, [0.12, 0.74, -0.2], twigMat, trackGeo);
    explodableParts.push({ mesh: twigs, restY: 0.74, liftY: 0.62 });

    defaultCamera = [2.05, 1.35, 2.2];
    frontCamera = [0, 0.95, 2.5];
    backCamera = [-2.0, 1.35, -2.15];
    topCamera = [0, 3.1, 0.5];
    detailCamera = [0.88, 0.78, 1.05];
    defaultTarget = [0, 0.38, 0];
    detailTarget = [0, 0.48, 0];
    photoCamera = [0.85, 1.05, 2.35];
    photoTarget = [0, 0.38, 0];
  } else if (archetype === "lamp") {
    addMesh(trackGeo(new THREE.CylinderGeometry(1.15, 1.15, 0.02, 48)), rugMat, [0, 0.025, 0], [0, 0, 0], 0, [1, 1, 1], false);
    // Weighted Travertine plinth + brushed brass collar
    addMesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.3, 0.1, 32)), travertineMat, [-0.42, 0.08, 0]);
    addMesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.24, 0.028, 32)), brassMat, [-0.42, 0.14, 0]);
    // Sweeping architectural brass arc
    const arcCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.42, 0.14, 0),
      new THREE.Vector3(-0.42, 1.38, 0),
      new THREE.Vector3(-0.22, 1.92, 0),
      new THREE.Vector3(0.24, 2.02, 0),
      new THREE.Vector3(0.46, 1.82, 0),
    ]);
    addMesh(trackGeo(new THREE.TubeGeometry(arcCurve, 44, 0.02, 12, false)), brassMat, [0, 0, 0]);
    // Sculpted woven linen shade + glowing warm filament bulb
    const shadePts = [
      new THREE.Vector2(0.28, 0),
      new THREE.Vector2(0.26, 0.16),
      new THREE.Vector2(0.21, 0.3),
      new THREE.Vector2(0.08, 0.34),
    ];
    const shadeMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(baseHex),
        map: textures.linenMap,
        roughness: 0.78,
        metalness: 0.04,
        side: THREE.DoubleSide,
        emissive: new THREE.Color("#ffb966"),
        emissiveIntensity: 0.24,
      }),
    );
    primaryMaterials.push(shadeMat);
    addMesh(trackGeo(new THREE.LatheGeometry(shadePts, 32)), shadeMat, [0.46, 1.44, 0], [0, 0, 0], 0.24);
    const bulbMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#fff5dc",
        emissive: "#ffc972",
        emissiveIntensity: 1.85,
        roughness: 0.2,
      }),
    );
    addMesh(trackGeo(new THREE.SphereGeometry(0.065, 20, 20)), bulbMat, [0.46, 1.56, 0], [0, 0, 0], 0.12);
    // Companion pierced Moroccan brass lantern
    const lantPts = [
      new THREE.Vector2(0.09, 0),
      new THREE.Vector2(0.14, 0.12),
      new THREE.Vector2(0.14, 0.28),
      new THREE.Vector2(0.06, 0.39),
      new THREE.Vector2(0.02, 0.44),
    ];
    addMesh(trackGeo(new THREE.LatheGeometry(lantPts, 8)), brassMat, [0.36, 0.035, 0.18], [0, 0, 0], 0.22);
    addMesh(trackGeo(new THREE.SphereGeometry(0.05, 16, 16)), bulbMat, [0.36, 0.2, 0.18]);

    defaultCamera = [2.25, 1.5, 2.7];
    frontCamera = [0, 1.1, 3.0];
    backCamera = [-2.15, 1.5, -2.55];
    topCamera = [0, 3.8, 0.7];
    detailCamera = [1.1, 1.45, 1.15];
    defaultTarget = [0.05, 0.98, 0];
    detailTarget = [0.42, 1.52, 0];
    photoCamera = [0.45, 1.15, 2.9];
    photoTarget = [0.05, 0.98, 0];
  } else {
    // "mirror" — Arched Hammered Brass Moroccan Mirror + Fluted Travertine Console & Pouf
    addMesh(trackGeo(new THREE.BoxGeometry(2.6, 0.02, 1.8)), rugMat, [0, 0.025, 0.2], [0, 0, 0], 0, [1, 1, 1], false);
    addMesh(trackGeo(createChiseledSlabGeo(1.42, 0.065, 0.46)), travertineMat, [0, 0.78, 0.1], [0, 0, 0], 0.22);
    addFlutedTravertinePedestal(group, -0.5, 0.036, 0.1, 0.72, 0.16, 0.34, travertineMat, trackGeo, isSoftwareGl);
    addFlutedTravertinePedestal(group, 0.5, 0.036, 0.1, 0.72, 0.16, 0.34, travertineMat, trackGeo, isSoftwareGl);
    addMesh(trackGeo(new THREE.BoxGeometry(1.18, 0.026, 0.32)), carvedCedarMat, [0, 0.24, 0.1]);

    // Arched Moroccan Mirror extruded brass frame
    const archOuter = new THREE.Shape();
    archOuter.moveTo(-0.44, 0);
    archOuter.lineTo(0.44, 0);
    archOuter.lineTo(0.44, 0.94);
    archOuter.absarc(0, 0.94, 0.44, 0, Math.PI, false);
    archOuter.closePath();

    const hole = new THREE.Path();
    hole.moveTo(-0.37, 0.06);
    hole.lineTo(0.37, 0.06);
    hole.lineTo(0.37, 0.94);
    hole.absarc(0, 0.94, 0.37, 0, Math.PI, false);
    hole.closePath();
    archOuter.holes.push(hole);

    const frameGeo = trackGeo(
      new THREE.ExtrudeGeometry(archOuter, {
        depth: 0.05,
        bevelEnabled: true,
        bevelThickness: 0.012,
        bevelSize: 0.01,
        bevelSegments: 2,
      }),
    );
    addMesh(frameGeo, brassMat, [0, 0.84, -0.09], [0, 0, 0], 0.28);

    const glassShape = new THREE.Shape();
    glassShape.moveTo(-0.37, 0.06);
    glassShape.lineTo(0.37, 0.06);
    glassShape.lineTo(0.37, 0.94);
    glassShape.absarc(0, 0.94, 0.37, 0, Math.PI, false);
    glassShape.closePath();
    addMesh(trackGeo(new THREE.ExtrudeGeometry(glassShape, { depth: 0.02, bevelEnabled: false })), mirrorGlass, [0, 0.84, -0.08], [0, 0, 0], 0.28);

    // Stoneware amphora + stitched leather pouf
    const vasePts = [
      new THREE.Vector2(0.055, 0),
      new THREE.Vector2(0.13, 0.1),
      new THREE.Vector2(0.11, 0.23),
      new THREE.Vector2(0.06, 0.31),
      new THREE.Vector2(0.075, 0.35),
    ];
    addMesh(trackGeo(new THREE.LatheGeometry(vasePts, 24)), stonewareMat, [0.44, 0.815, 0.12], [0, 0, 0], 0.44);
    addMesh(trackGeo(new THREE.SphereGeometry(0.28, 28, 18)), poufLeatherMat, [-0.52, 0.17, 0.56], [0, 0, 0], 0.18, [1.05, 0.6, 1.05]);

    defaultCamera = [2.2, 1.55, 2.75];
    frontCamera = [0, 1.2, 3.0];
    backCamera = [-2.1, 1.55, -2.6];
    topCamera = [0, 3.8, 0.8];
    detailCamera = [0.85, 1.25, 1.25];
    defaultTarget = [0, 0.98, 0.05];
    detailTarget = [0, 1.15, 0];
    photoCamera = [0.35, 1.2, 2.95];
    photoTarget = [0, 0.98, 0.05];
  }

  // Wrap the REAL product photograph directly onto the 3D furniture geometry (with seamless 360° PBR backfill!)
  const photoProjection = attachPhotoProjectionWrapping({
    root: group,
    photoMap: textures.photoProjMap,
    photoCamPos: photoCamera,
    photoTarget,
    fgBox: profile.fgBox,
    baseLuminance: profile.baseLuminance,
    initialSwatchHex: overrideSwatch?.hex ?? null,
  });

  return {
    group,
    primaryMaterials,
    accentMaterials,
    explodableParts,
    photoProjection,
    defaultCamera,
    frontCamera,
    backCamera,
    topCamera,
    detailCamera,
    defaultTarget,
    detailTarget,
    dispose() {
      photoProjection.dispose();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}

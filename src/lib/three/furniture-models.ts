import * as THREE from "three";
import type { Model3DArchetype, SwatchSpec } from "@/lib/product-preview";
import type { ProceduralTextureSet } from "./procedural-textures";

export type BuiltFurniture = {
  group: THREE.Group;
  primaryMaterials: THREE.MeshPhysicalMaterial[];
  accentMaterials: THREE.MeshPhysicalMaterial[];
  explodableParts: { mesh: THREE.Object3D; restY: number; liftY: number }[];
  defaultCamera: [number, number, number];
  defaultTarget: [number, number, number];
  dispose: () => void;
};

function createRoundedBoxGeo(w: number, h: number, d: number, r = 0.04, bevel = 0.025) {
  const hw = w / 2 - r;
  const hh = h / 2 - r;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, -hh - r);
  shape.lineTo(hw, -hh - r);
  shape.quadraticCurveTo(hw + r, -hh - r, hw + r, -hh);
  shape.lineTo(hw + r, hh);
  shape.quadraticCurveTo(hw + r, hh + r, hw, hh + r);
  shape.lineTo(-hw, hh + r);
  shape.quadraticCurveTo(-hw - r, hh + r, -hw - r, hh);
  shape.lineTo(-hw - r, -hh);
  shape.quadraticCurveTo(-hw - r, -hh - r, -hw, -hh - r);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.02, d - bevel * 2),
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: bevel,
    bevelThickness: bevel,
  });
  geo.center();
  return geo;
}

export function buildFurnitureModel(
  archetype: Model3DArchetype,
  swatch: SwatchSpec,
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean,
): BuiltFurniture {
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

  // Shared calibrated PBR materials (roughness delta >= 0.25 across material classes)
  const fabricPrimary = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(swatch.hex),
      roughness: swatch.roughness,
      metalness: 0.02,
      sheen: swatch.sheen,
      sheenRoughness: 0.65,
      sheenColor: new THREE.Color("#fff7ec"),
      bumpMap: textures.fabricBump,
      bumpScale: 0.014,
    }),
  );
  primaryMaterials.push(fabricPrimary);

  const fabricAccent = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(swatch.accentHex),
      roughness: Math.min(0.92, swatch.roughness + 0.04),
      metalness: 0.02,
      sheen: 0.55,
      sheenRoughness: 0.6,
      sheenColor: new THREE.Color("#f8ecda"),
      bumpMap: textures.fabricBump,
      bumpScale: 0.012,
    }),
  );
  accentMaterials.push(fabricAccent);

  const linenCream = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#efe8db"),
      roughness: 0.9,
      metalness: 0.0,
      sheen: 0.35,
      bumpMap: textures.fabricBump,
      bumpScale: 0.01,
    }),
  );

  const cedarWood = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#ffffff"),
      map: textures.woodMap,
      bumpMap: textures.woodBump,
      bumpScale: 0.016,
      roughness: 0.52,
      metalness: 0.05,
    }),
  );

  const brassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#c9a050"),
      metalness: 0.92,
      roughness: 0.22,
      clearcoat: 0.4,
      anisotropy: isSoftwareGl ? 0 : 0.7,
    }),
  );

  const travertineMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#ffffff"),
      map: textures.travertineMap,
      bumpMap: textures.travertineBump,
      bumpScale: 0.015,
      roughness: 0.68,
      metalness: 0.04,
    }),
  );

  const ceramicMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#26436b"),
      roughness: 0.16,
      metalness: 0.08,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12,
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
  ) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(...pos);
    m.rotation.set(...rot);
    m.castShadow = !isSoftwareGl;
    m.receiveShadow = !isSoftwareGl;
    group.add(m);
    if (liftY > 0) {
      explodableParts.push({ mesh: m, restY: pos[1], liftY });
    }
    return m;
  };

  let defaultCamera: [number, number, number] = [2.8, 1.85, 3.1];
  let defaultTarget: [number, number, number] = [0, 0.48, 0];

  if (archetype === "salon") {
    // 1. Berber Rug grounding layer (offset >= 0.02 from shadow disc)
    const rugGeo = trackGeo(new THREE.BoxGeometry(3.4, 0.025, 2.5));
    const rugMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: textures.rugMap,
        roughness: 0.95,
        metalness: 0,
      }),
    );
    addMesh(rugGeo, rugMat, [0.1, 0.028, 0.15]);

    // 2. Carved Moroccan Cedar L-shape plinths
    addMesh(trackGeo(createRoundedBoxGeo(2.45, 0.22, 0.92, 0.03, 0.015)), cedarWood, [-0.15, 0.15, -0.52]);
    addMesh(trackGeo(createRoundedBoxGeo(0.92, 0.22, 1.65, 0.03, 0.015)), cedarWood, [0.62, 0.15, 0.35]);

    // 3. Brass inlay strips on cedar plinth
    addMesh(trackGeo(new THREE.BoxGeometry(2.36, 0.03, 0.02)), brassMat, [-0.15, 0.15, -0.055]);
    addMesh(trackGeo(new THREE.BoxGeometry(0.02, 0.03, 1.56)), brassMat, [0.155, 0.15, 0.35]);

    // 4. Deep plush seat mattresses (Sedari cushions)
    addMesh(trackGeo(createRoundedBoxGeo(2.38, 0.24, 0.86, 0.05, 0.03)), fabricPrimary, [-0.15, 0.38, -0.52], [0, 0, 0], 0.24);
    addMesh(trackGeo(createRoundedBoxGeo(0.86, 0.24, 1.55, 0.05, 0.03)), fabricPrimary, [0.62, 0.38, 0.36], [0, 0, 0], 0.24);

    // 5. Backrest frame + upholstered cushions
    addMesh(trackGeo(createRoundedBoxGeo(2.42, 0.44, 0.18, 0.04, 0.02)), fabricPrimary, [-0.15, 0.68, -0.87], [-0.1, 0, 0], 0.42);
    addMesh(trackGeo(createRoundedBoxGeo(0.18, 0.44, 1.58, 0.04, 0.02)), fabricPrimary, [0.97, 0.68, 0.32], [0, 0, 0.1], 0.42);
    // Left armrest
    addMesh(trackGeo(createRoundedBoxGeo(0.22, 0.42, 0.9, 0.05, 0.025)), fabricPrimary, [-1.28, 0.47, -0.52], [0, 0, 0], 0.18);

    // 6. Accent throw pillows (5 pillows across the L-sofa)
    const pillowGeo = trackGeo(createRoundedBoxGeo(0.36, 0.32, 0.14, 0.08, 0.04));
    addMesh(pillowGeo, linenCream, [-0.95, 0.66, -0.68], [-0.22, 0.35, 0.06], 0.58);
    addMesh(pillowGeo, fabricAccent, [-0.48, 0.65, -0.71], [-0.18, 0.12, -0.05], 0.62);
    addMesh(pillowGeo, linenCream, [0.15, 0.66, -0.71], [-0.2, -0.18, 0.04], 0.56);
    addMesh(pillowGeo, fabricAccent, [0.76, 0.66, -0.56], [-0.15, -0.75, 0], 0.64);
    addMesh(pillowGeo, linenCream, [0.77, 0.65, 0.22], [0, -1.45, 0.18], 0.58);

    // 7. Fluted Travertine Coffee Table in front
    addMesh(trackGeo(createRoundedBoxGeo(0.92, 0.07, 0.92, 0.03, 0.015)), travertineMat, [-0.42, 0.34, 0.48], [0, 0, 0], 0.28);
    const colGeo = trackGeo(new THREE.CylinderGeometry(0.1, 0.1, 0.28, 16));
    addMesh(colGeo, travertineMat, [-0.62, 0.18, 0.28]);
    addMesh(colGeo, travertineMat, [-0.22, 0.18, 0.28]);
    addMesh(colGeo, travertineMat, [-0.62, 0.18, 0.68]);
    addMesh(colGeo, travertineMat, [-0.22, 0.18, 0.68]);

    // 8. Brass tray + Ceramic Safi vase accent
    addMesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.15, 0.02, 24)), brassMat, [-0.42, 0.39, 0.48], [0, 0, 0], 0.46);
    const vasePts = [
      new THREE.Vector2(0.04, 0),
      new THREE.Vector2(0.09, 0.07),
      new THREE.Vector2(0.085, 0.15),
      new THREE.Vector2(0.045, 0.21),
      new THREE.Vector2(0.055, 0.25),
    ];
    addMesh(trackGeo(new THREE.LatheGeometry(vasePts, 24)), ceramicMat, [-0.46, 0.4, 0.45], [0, 0, 0], 0.6);

    defaultCamera = [2.95, 2.0, 3.25];
    defaultTarget = [-0.05, 0.42, 0.0];
  } else if (archetype === "sofa") {
    // Tapered brass-tipped walnut legs (4)
    const legGeo = trackGeo(new THREE.CylinderGeometry(0.032, 0.022, 0.16, 12));
    const footGeo = trackGeo(new THREE.CylinderGeometry(0.024, 0.022, 0.04, 12));
    for (const [lx, lz] of [[-1.08, -0.34], [1.08, -0.34], [-1.08, 0.34], [1.08, 0.34]]) {
      addMesh(legGeo, cedarWood, [lx, 0.09, lz]);
      addMesh(footGeo, brassMat, [lx, 0.02, lz]);
    }
    // Base deck
    addMesh(trackGeo(createRoundedBoxGeo(2.38, 0.16, 0.92, 0.05, 0.025)), fabricPrimary, [0, 0.24, 0]);
    // 3 generous seat cushions
    const seatGeo = trackGeo(createRoundedBoxGeo(0.68, 0.18, 0.82, 0.06, 0.03));
    addMesh(seatGeo, fabricPrimary, [-0.71, 0.41, 0.03], [0, 0, 0], 0.22);
    addMesh(seatGeo, fabricPrimary, [0, 0.41, 0.03], [0, 0, 0], 0.25);
    addMesh(seatGeo, fabricPrimary, [0.71, 0.41, 0.03], [0, 0, 0], 0.22);
    // Curved sculptural backrest & wrap arms
    addMesh(trackGeo(createRoundedBoxGeo(2.36, 0.48, 0.22, 0.08, 0.035)), fabricPrimary, [0, 0.66, -0.35], [-0.08, 0, 0], 0.38);
    const armGeo = trackGeo(createRoundedBoxGeo(0.24, 0.42, 0.9, 0.08, 0.03));
    addMesh(armGeo, fabricPrimary, [-1.12, 0.5, 0], [0, 0, 0], 0.15);
    addMesh(armGeo, fabricPrimary, [1.12, 0.5, 0], [0, 0, 0], 0.15);
    // Accent corduroy pillows
    const pilGeo = trackGeo(createRoundedBoxGeo(0.36, 0.32, 0.13, 0.08, 0.035));
    addMesh(pilGeo, fabricAccent, [-0.76, 0.66, -0.15], [-0.2, 0.32, 0.08], 0.55);
    addMesh(pilGeo, linenCream, [0.02, 0.64, -0.18], [-0.18, -0.1, -0.04], 0.58);
    addMesh(pilGeo, fabricAccent, [0.74, 0.66, -0.15], [-0.2, -0.34, -0.08], 0.55);
    // Brass piping accent along plinth
    addMesh(trackGeo(new THREE.BoxGeometry(2.34, 0.022, 0.02)), brassMat, [0, 0.165, 0.455]);

    defaultCamera = [2.45, 1.45, 2.75];
    defaultTarget = [0, 0.46, 0];
  } else if (archetype === "armchair") {
    // Sculptural walnut swivel plinth + brass ring
    addMesh(trackGeo(new THREE.CylinderGeometry(0.42, 0.45, 0.07, 32)), cedarWood, [0, 0.04, 0]);
    addMesh(trackGeo(new THREE.TorusGeometry(0.435, 0.012, 12, 40)), brassMat, [0, 0.075, 0], [Math.PI / 2, 0, 0]);
    // Deep cocoon seat drum
    addMesh(trackGeo(new THREE.CylinderGeometry(0.49, 0.46, 0.34, 32)), fabricPrimary, [0, 0.25, 0.04], [0, 0, 0], 0.2);
    // Top plush seat cushion
    addMesh(trackGeo(createRoundedBoxGeo(0.76, 0.15, 0.72, 0.18, 0.045)), fabricPrimary, [0, 0.46, 0.05], [0, 0, 0], 0.36);
    // Wrap-around curved bouclé shell backrest (open torus arc / curved extrude)
    const arcGeo = trackGeo(new THREE.TorusGeometry(0.46, 0.15, 18, 36, Math.PI * 1.25));
    addMesh(arcGeo, fabricPrimary, [0, 0.68, -0.02], [Math.PI / 2, 0, Math.PI * 0.875], 0.46);
    // Secondary back vertical shell wall
    const wallGeo = trackGeo(new THREE.CylinderGeometry(0.56, 0.52, 0.44, 32, 1, true, Math.PI * 0.38, Math.PI * 1.24));
    const wallMat = trackMat(fabricPrimary.clone());
    wallMat.side = THREE.DoubleSide;
    primaryMaterials.push(wallMat);
    addMesh(wallGeo, wallMat, [0, 0.47, -0.02], [0, 0, 0], 0.28);
    // Lumbar accent pillow
    addMesh(trackGeo(createRoundedBoxGeo(0.42, 0.26, 0.12, 0.07, 0.03)), fabricAccent, [0, 0.64, -0.22], [-0.24, 0, 0], 0.62);

    defaultCamera = [1.85, 1.3, 2.05];
    defaultTarget = [0, 0.46, 0];
  } else if (archetype === "bed") {
    // Low brass recessed feet
    const footGeo = trackGeo(new THREE.CylinderGeometry(0.035, 0.03, 0.08, 12));
    for (const [fx, fz] of [[-0.86, -1.05], [0.86, -1.05], [-0.86, 1.02], [0.86, 1.02]]) {
      addMesh(footGeo, brassMat, [fx, 0.04, fz]);
    }
    // Upholstered bed frame box
    addMesh(trackGeo(createRoundedBoxGeo(1.94, 0.28, 2.24, 0.04, 0.02)), fabricPrimary, [0, 0.22, 0]);
    // Tall vertical-channel tufted Royal headboard (9 vertical fluted channels!)
    const panelGeo = trackGeo(createRoundedBoxGeo(0.21, 1.34, 0.12, 0.05, 0.025));
    for (let i = -4; i <= 4; i++) {
      addMesh(panelGeo, fabricPrimary, [i * 0.215, 0.76, -1.08], [0, 0, 0], 0.18 + Math.abs(i) * 0.02);
    }
    // Brass vertical trim framing headboard
    addMesh(trackGeo(new THREE.BoxGeometry(0.028, 1.36, 0.14)), brassMat, [-1.01, 0.76, -1.08]);
    addMesh(trackGeo(new THREE.BoxGeometry(0.028, 1.36, 0.14)), brassMat, [1.01, 0.76, -1.08]);
    // Crisp linen mattress
    addMesh(trackGeo(createRoundedBoxGeo(1.82, 0.26, 2.06, 0.06, 0.03)), linenCream, [0, 0.46, 0.02], [0, 0, 0], 0.34);
    // Folded duvet throw blanket across lower bed
    addMesh(trackGeo(createRoundedBoxGeo(1.88, 0.1, 1.15, 0.05, 0.03)), fabricAccent, [0, 0.6, 0.48], [0, 0, 0], 0.52);
    // 4 layered hotel pillows
    const bigPil = trackGeo(createRoundedBoxGeo(0.68, 0.42, 0.16, 0.08, 0.035));
    addMesh(bigPil, linenCream, [-0.42, 0.76, -0.82], [-0.25, 0, 0], 0.64);
    addMesh(bigPil, linenCream, [0.42, 0.76, -0.82], [-0.25, 0, 0], 0.64);
    const smPil = trackGeo(createRoundedBoxGeo(0.48, 0.32, 0.14, 0.07, 0.03));
    addMesh(smPil, fabricAccent, [-0.32, 0.72, -0.62], [-0.32, 0.1, 0], 0.74);
    addMesh(smPil, fabricAccent, [0.32, 0.72, -0.62], [-0.32, -0.1, 0], 0.74);
    // Cedar nightstand next to bed
    addMesh(trackGeo(createRoundedBoxGeo(0.46, 0.52, 0.4, 0.02, 0.015)), cedarWood, [-1.34, 0.26, -0.82]);
    addMesh(trackGeo(new THREE.SphereGeometry(0.02, 12, 12)), brassMat, [-1.34, 0.36, -0.61]);

    defaultCamera = [2.85, 1.95, 2.95];
    defaultTarget = [-0.08, 0.55, -0.05];
  } else if (archetype === "dining-table") {
    // Thick beveled Atlas cedar slab tabletop
    addMesh(trackGeo(createRoundedBoxGeo(2.2, 0.085, 1.06, 0.04, 0.02)), cedarWood, [0, 0.76, 0], [0, 0, 0], 0.38);
    // Architectural double trestle legs
    addMesh(trackGeo(createRoundedBoxGeo(0.14, 0.72, 0.72, 0.02, 0.015)), cedarWood, [-0.72, 0.36, 0]);
    addMesh(trackGeo(createRoundedBoxGeo(0.14, 0.72, 0.72, 0.02, 0.015)), cedarWood, [0.72, 0.36, 0]);
    // Lower brass stretcher beam
    addMesh(trackGeo(new THREE.BoxGeometry(1.44, 0.045, 0.06)), brassMat, [0, 0.18, 0]);
    // 2 sculpted velvet dining chairs tucked nicely
    const chairSeat = trackGeo(createRoundedBoxGeo(0.46, 0.08, 0.44, 0.06, 0.02));
    const chairBack = trackGeo(createRoundedBoxGeo(0.44, 0.42, 0.07, 0.06, 0.02));
    const cLeg = trackGeo(new THREE.CylinderGeometry(0.018, 0.014, 0.46, 10));
    for (const [cx, cz, ry] of [[-0.48, 0.7, Math.PI], [0.48, 0.7, Math.PI], [-0.48, -0.7, 0], [0.48, -0.7, 0]] as const) {
      const ch = new THREE.Group();
      ch.position.set(cx, 0, cz);
      ch.rotation.y = ry;
      const seat = new THREE.Mesh(chairSeat, fabricPrimary);
      seat.position.set(0, 0.46, 0);
      seat.castShadow = !isSoftwareGl;
      ch.add(seat);
      const back = new THREE.Mesh(chairBack, fabricPrimary);
      back.position.set(0, 0.68, -0.2);
      back.rotation.x = -0.1;
      back.castShadow = !isSoftwareGl;
      ch.add(back);
      for (const [lx, lz] of [[-0.18, -0.17], [0.18, -0.17], [-0.18, 0.17], [0.18, 0.17]]) {
        const leg = new THREE.Mesh(cLeg, cedarWood);
        leg.position.set(lx, 0.23, lz);
        ch.add(leg);
      }
      group.add(ch);
      explodableParts.push({ mesh: ch, restY: 0, liftY: 0.16 });
    }
    // Safi ceramic centerpiece vase
    const vasePts = [
      new THREE.Vector2(0.055, 0),
      new THREE.Vector2(0.13, 0.1),
      new THREE.Vector2(0.11, 0.22),
      new THREE.Vector2(0.065, 0.3),
      new THREE.Vector2(0.08, 0.34),
    ];
    addMesh(trackGeo(new THREE.LatheGeometry(vasePts, 24)), ceramicMat, [0, 0.805, 0], [0, 0, 0], 0.56);

    defaultCamera = [2.65, 1.85, 2.85];
    defaultTarget = [0, 0.5, 0];
  } else if (archetype === "coffee-table") {
    // Berber wool rug beneath
    const rugGeo = trackGeo(new THREE.BoxGeometry(2.4, 0.024, 2.4));
    const rugMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xffffff, map: textures.rugMap, roughness: 0.95 }),
    );
    addMesh(rugGeo, rugMat, [0, 0.024, 0]);
    // Interlocking architectural travertine plinth blades
    addMesh(trackGeo(createRoundedBoxGeo(1.05, 0.34, 0.18, 0.02, 0.012)), travertineMat, [0, 0.21, 0]);
    addMesh(trackGeo(createRoundedBoxGeo(0.18, 0.34, 1.05, 0.02, 0.012)), travertineMat, [0, 0.21, 0]);
    // Thick circular honed travertine tabletop
    addMesh(trackGeo(new THREE.CylinderGeometry(0.84, 0.82, 0.095, 48)), travertineMat, [0, 0.43, 0], [0, 0, 0], 0.32);
    // Brass inlay ring beneath tabletop
    addMesh(trackGeo(new THREE.TorusGeometry(0.56, 0.012, 12, 48)), brassMat, [0, 0.38, 0], [Math.PI / 2, 0, 0], 0.18);
    // Styled decor on top: brass tray + ceramic vase + art book
    addMesh(trackGeo(new THREE.CylinderGeometry(0.22, 0.2, 0.022, 32)), brassMat, [0.22, 0.49, 0.06], [0, 0, 0], 0.46);
    const vasePts = [
      new THREE.Vector2(0.05, 0),
      new THREE.Vector2(0.11, 0.09),
      new THREE.Vector2(0.095, 0.2),
      new THREE.Vector2(0.055, 0.27),
      new THREE.Vector2(0.068, 0.31),
    ];
    addMesh(trackGeo(new THREE.LatheGeometry(vasePts, 24)), fabricPrimary, [0.22, 0.5, 0.06], [0, 0, 0], 0.62);
    addMesh(trackGeo(createRoundedBoxGeo(0.36, 0.045, 0.26, 0.01, 0.006)), fabricAccent, [-0.26, 0.5, -0.06], [0, 0.28, 0], 0.5);

    defaultCamera = [2.15, 1.45, 2.25];
    defaultTarget = [0, 0.36, 0];
  } else if (archetype === "lamp") {
    // Weighted Travertine marble cylindrical plinth base
    addMesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.3, 0.09, 32)), travertineMat, [-0.42, 0.045, 0]);
    addMesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.24, 0.025, 32)), brassMat, [-0.42, 0.1, 0]);
    // Sweeping architectural TubeGeometry brass arc
    const arcCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.42, 0.1, 0),
      new THREE.Vector3(-0.42, 1.38, 0),
      new THREE.Vector3(-0.22, 1.92, 0),
      new THREE.Vector3(0.24, 2.02, 0),
      new THREE.Vector3(0.46, 1.82, 0),
    ]);
    addMesh(trackGeo(new THREE.TubeGeometry(arcCurve, 40, 0.02, 12, false)), brassMat, [0, 0, 0]);
    // Hanging linen shade (LatheGeometry) + brass inner finial
    const shadePts = [
      new THREE.Vector2(0.27, 0),
      new THREE.Vector2(0.25, 0.16),
      new THREE.Vector2(0.21, 0.3),
      new THREE.Vector2(0.08, 0.34),
    ];
    const shadeMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(swatch.hex),
        roughness: 0.78,
        metalness: 0.05,
        side: THREE.DoubleSide,
        emissive: new THREE.Color("#ffb966"),
        emissiveIntensity: 0.22,
      }),
    );
    primaryMaterials.push(shadeMat);
    addMesh(trackGeo(new THREE.LatheGeometry(shadePts, 32)), shadeMat, [0.46, 1.44, 0], [0, 0, 0], 0.24);
    // Glowing warm bulb inside shade
    const bulbMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#fff4d9",
        emissive: "#ffcc77",
        emissiveIntensity: 1.8,
        roughness: 0.2,
      }),
    );
    addMesh(trackGeo(new THREE.SphereGeometry(0.065, 20, 20)), bulbMat, [0.46, 1.56, 0], [0, 0, 0], 0.12);
    // Companion pierced Moroccan table lantern at base
    const lantPts = [
      new THREE.Vector2(0.09, 0),
      new THREE.Vector2(0.14, 0.12),
      new THREE.Vector2(0.14, 0.28),
      new THREE.Vector2(0.06, 0.39),
      new THREE.Vector2(0.02, 0.44),
    ];
    addMesh(trackGeo(new THREE.LatheGeometry(lantPts, 8)), brassMat, [0.36, 0.01, 0.18], [0, 0, 0], 0.22);
    addMesh(trackGeo(new THREE.SphereGeometry(0.05, 16, 16)), bulbMat, [0.36, 0.18, 0.18]);

    defaultCamera = [2.25, 1.55, 2.75];
    defaultTarget = [0.05, 1.0, 0];
  } else {
    // "mirror" — Arched Moroccan Brass Mirror + Travertine Console & Safi Ceramic Vase
    // Console table legs & shelf
    addMesh(trackGeo(createRoundedBoxGeo(1.36, 0.06, 0.44, 0.02, 0.01)), travertineMat, [0, 0.78, 0.1], [0, 0, 0], 0.22);
    const cLeg = trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.76, 12));
    for (const [lx, lz] of [[-0.6, -0.06], [0.6, -0.06], [-0.6, 0.26], [0.6, 0.26]]) {
      addMesh(cLeg, brassMat, [lx, 0.38, lz]);
    }
    addMesh(trackGeo(new THREE.BoxGeometry(1.2, 0.025, 0.32)), cedarWood, [0, 0.22, 0.1]);

    // Arched Moroccan Mirror extruded frame
    const archOuter = new THREE.Shape();
    archOuter.moveTo(-0.42, 0);
    archOuter.lineTo(0.42, 0);
    archOuter.lineTo(0.42, 0.92);
    archOuter.absarc(0, 0.92, 0.42, 0, Math.PI, false);
    archOuter.closePath();

    const hole = new THREE.Path();
    hole.moveTo(-0.36, 0.06);
    hole.lineTo(0.36, 0.06);
    hole.lineTo(0.36, 0.92);
    hole.absarc(0, 0.92, 0.36, 0, Math.PI, false);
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
    addMesh(frameGeo, brassMat, [0, 0.82, -0.08], [0, 0, 0], 0.3);

    // Reflective mirror glass inset
    const glassShape = new THREE.Shape();
    glassShape.moveTo(-0.36, 0.06);
    glassShape.lineTo(0.36, 0.06);
    glassShape.lineTo(0.36, 0.92);
    glassShape.absarc(0, 0.92, 0.36, 0, Math.PI, false);
    glassShape.closePath();
    const glassGeo = trackGeo(new THREE.ExtrudeGeometry(glassShape, { depth: 0.02, bevelEnabled: false }));
    addMesh(glassGeo, mirrorGlass, [0, 0.82, -0.075], [0, 0, 0], 0.3);

    // Safi ceramic vase + leather pouf companion
    const vasePts = [
      new THREE.Vector2(0.055, 0),
      new THREE.Vector2(0.13, 0.11),
      new THREE.Vector2(0.11, 0.24),
      new THREE.Vector2(0.06, 0.33),
      new THREE.Vector2(0.075, 0.37),
    ];
    addMesh(trackGeo(new THREE.LatheGeometry(vasePts, 24)), fabricPrimary, [0.42, 0.81, 0.12], [0, 0, 0], 0.45);
    addMesh(trackGeo(new THREE.SphereGeometry(0.28, 24, 16)), fabricAccent, [-0.55, 0.18, 0.56], [0, 0, 0], 0.18);
    // Flatten pouf vertically via scale
    group.children[group.children.length - 1].scale.set(1.05, 0.64, 1.05);

    defaultCamera = [2.25, 1.65, 2.85];
    defaultTarget = [0, 1.0, 0.05];
  }

  return {
    group,
    primaryMaterials,
    accentMaterials,
    explodableParts,
    defaultCamera,
    defaultTarget,
    dispose() {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}

import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/**
 * The hero's "médaillon": a gilded khatam (eight-pointed star) framing the
 * collection photo, ringed by guilloche orbits and a necklace of small zellige
 * tiles, floating in gold dust.
 *
 * It answers the visitor: the medallion leans toward the pointer and a light
 * follows it across the gold; tiles step aside from the cursor; dragging spins
 * the medallion with inertia; a click sends a ripple and the tiles burst out
 * and settle back. Renders on demand only while visible.
 */

export type MedallionOptions = {
  imageUrl: string | null;
  reducedMotion: boolean;
  lowPower: boolean;
  onReady?: () => void;
};

export type MedallionHandle = { dispose: () => void };

const GOLD = 0xd4af5a;
const GOLD_LIGHT = 0xf1dca4;
const NAVY = 0x14294d;
const IVORY = 0xf7f1e5;

function khatamShape(R: number, rotation = 0): THREE.Shape {
  const r = (R * Math.cos(Math.PI / 4)) / Math.cos(Math.PI / 8);
  const shape = new THREE.Shape();
  for (let i = 0; i < 16; i++) {
    const a = Math.PI / 2 + rotation + (i * Math.PI) / 8;
    const rad = i % 2 === 0 ? R : r;
    const x = rad * Math.cos(a);
    const y = rad * Math.sin(a);
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

/** A guilloche: a circle modulated by two sine families, like an engraved banknote rosette. */
function guillocheLoop(R: number, amp: number, n: number, m: number, phase: number, segments = 720): THREE.BufferGeometry {
  const pts = new Float32Array(segments * 3);
  for (let i = 0; i < segments; i++) {
    const t = (i / segments) * Math.PI * 2;
    const r = R + amp * Math.sin(n * t + phase) * Math.cos(m * t);
    pts[i * 3] = r * Math.cos(t);
    pts[i * 3 + 1] = r * Math.sin(t);
    pts[i * 3 + 2] = 0;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pts, 3));
  return g;
}

/** UVs for a ShapeGeometry so a texture covers the star's bounding square (object-fit: cover). */
function coverUVs(geo: THREE.BufferGeometry, R: number, imageAspect: number) {
  const pos = geo.getAttribute("position");
  const uv = new Float32Array(pos.count * 2);
  // cover a square: crop the longer side of the image
  const sx = imageAspect > 1 ? 1 / imageAspect : 1;
  const sy = imageAspect > 1 ? 1 : imageAspect;
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) / (2 * R) + 0.5;
    const v = pos.getY(i) / (2 * R) + 0.5;
    uv[i * 2] = 0.5 + (u - 0.5) * sx;
    uv[i * 2 + 1] = 0.5 + (v - 0.5) * sy;
  }
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
}

const damp = (current: number, target: number, lambda: number, dt: number) =>
  THREE.MathUtils.lerp(current, target, 1 - Math.exp(-lambda * dt));

export function createMedallion(container: HTMLElement, opts: MedallionOptions): MedallionHandle {
  const { reducedMotion, lowPower } = opts;

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: !lowPower, alpha: true, powerPreference: "high-performance" });
  } catch {
    return { dispose: () => {} };
  }
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const maxDpr = lowPower ? 1.25 : 2;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  renderer.domElement.style.display = "block";
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.035).texture;
  scene.environment = envTex;

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
  camera.position.set(0, 0, 7.2);

  // ---- lights -------------------------------------------------------------
  scene.add(new THREE.AmbientLight(0xffffff, 0.25));
  const key = new THREE.DirectionalLight(0xfff0d0, 1.6);
  key.position.set(-3, 4, 5);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x7fa2ff, 0.6);
  rim.position.set(4, -2, -3);
  scene.add(rim);
  const cursorLight = new THREE.PointLight(0xffe7b0, 14, 7, 1.6);
  cursorLight.position.set(1, 1, 2.2);
  scene.add(cursorLight);

  // ---- materials ----------------------------------------------------------
  const goldMat = new THREE.MeshStandardMaterial({ color: GOLD, metalness: 1, roughness: 0.24, envMapIntensity: 1.25 });
  const goldSatin = new THREE.MeshStandardMaterial({ color: 0xb8913f, metalness: 1, roughness: 0.42 });
  const navyGlaze = new THREE.MeshPhysicalMaterial({ color: NAVY, roughness: 0.18, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.08 });
  const ivoryGlaze = new THREE.MeshPhysicalMaterial({ color: IVORY, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.1 });
  const lineGold = new THREE.LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0.42 });
  const lineGoldFaint = new THREE.LineBasicMaterial({ color: GOLD_LIGHT, transparent: true, opacity: 0.16 });

  const disposables: { dispose: () => void }[] = [goldMat, goldSatin, navyGlaze, ivoryGlaze, lineGold, lineGoldFaint, envTex, pmrem];

  // ---- the medallion ------------------------------------------------------
  const R = 1.25;
  const medallion = new THREE.Group();
  scene.add(medallion);

  // gilded frame: outer star minus inner star
  const frameShape = khatamShape(R);
  frameShape.holes.push(khatamShape(R * 0.86) as unknown as THREE.Path);
  const frameGeo = new THREE.ExtrudeGeometry(frameShape, {
    depth: 0.12,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.03,
    bevelSegments: 4,
    curveSegments: 1,
  });
  frameGeo.translate(0, 0, -0.06);
  const frame = new THREE.Mesh(frameGeo, goldMat);
  medallion.add(frame);
  disposables.push(frameGeo);

  // second, thinner star turned 22.5°: the zellige "rim" behind
  const backShape = khatamShape(R * 1.16, Math.PI / 8);
  backShape.holes.push(khatamShape(R * 1.1, Math.PI / 8) as unknown as THREE.Path);
  const backGeo = new THREE.ExtrudeGeometry(backShape, { depth: 0.04, bevelEnabled: false });
  backGeo.translate(0, 0, -0.22);
  const backStar = new THREE.Mesh(backGeo, goldSatin);
  medallion.add(backStar);
  disposables.push(backGeo);

  // the photo, cut to the star
  const photoGeo = new THREE.ShapeGeometry(khatamShape(R * 0.87), 1);
  const photoMat = new THREE.MeshBasicMaterial({ color: 0x1c3766, side: THREE.DoubleSide });
  const photo = new THREE.Mesh(photoGeo, photoMat);
  photo.position.z = -0.02;
  medallion.add(photo);
  disposables.push(photoGeo, photoMat);
  coverUVs(photoGeo, R * 0.87, 1);

  let photoTex: THREE.Texture | null = null;
  if (opts.imageUrl) {
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");
    loader.load(
      opts.imageUrl,
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
        const img = tex.image as { width: number; height: number };
        coverUVs(photoGeo, R * 0.87, img.width / img.height);
        photoMat.map = tex;
        photoMat.color.set(0xffffff);
        photoMat.needsUpdate = true;
        photoTex = tex;
        requestRender();
        opts.onReady?.();
      },
      undefined,
      () => opts.onReady?.(),
    );
  } else {
    queueMicrotask(() => opts.onReady?.());
  }

  // ---- guilloche orbits ---------------------------------------------------
  const guilloche = new THREE.Group();
  guilloche.position.z = -0.35;
  scene.add(guilloche);
  const ringSpecs = [
    { R: 1.9, amp: 0.07, n: 24, m: 3, mat: lineGold },
    { R: 1.93, amp: 0.07, n: 24, m: 3, phase: Math.PI, mat: lineGold },
    { R: 2.25, amp: 0.05, n: 48, m: 2, mat: lineGoldFaint },
    { R: 2.28, amp: 0.05, n: 48, m: 2, phase: Math.PI / 2, mat: lineGoldFaint },
    { R: 2.6, amp: 0.1, n: 36, m: 5, mat: lineGoldFaint },
  ];
  const rings: THREE.LineLoop[] = [];
  for (const spec of ringSpecs) {
    const g = guillocheLoop(spec.R, spec.amp, spec.n, spec.m, spec.phase ?? 0);
    const loop = new THREE.LineLoop(g, spec.mat);
    guilloche.add(loop);
    rings.push(loop);
    disposables.push(g);
  }

  // ---- necklace of zellige tiles -----------------------------------------
  const tileGeo = new THREE.ExtrudeGeometry(khatamShape(0.11), {
    depth: 0.04,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  tileGeo.center();
  disposables.push(tileGeo);
  const tileMats = [goldMat, navyGlaze, ivoryGlaze];
  const TILE_COUNT = 16;
  const ORBIT = 1.98;
  type Tile = { mesh: THREE.Mesh; angle: number; push: THREE.Vector3; vel: THREE.Vector3; spin: number };
  const tiles: Tile[] = [];
  const necklace = new THREE.Group();
  scene.add(necklace);
  for (let i = 0; i < TILE_COUNT; i++) {
    const mesh = new THREE.Mesh(tileGeo, tileMats[i % 3]);
    necklace.add(mesh);
    tiles.push({
      mesh,
      angle: (i / TILE_COUNT) * Math.PI * 2,
      push: new THREE.Vector3(),
      vel: new THREE.Vector3(),
      spin: (Math.random() - 0.5) * 1.4,
    });
  }

  // ---- gold dust ----------------------------------------------------------
  const DUST = lowPower ? 160 : 420;
  const dustPos = new Float32Array(DUST * 3);
  const dustSeed = new Float32Array(DUST);
  for (let i = 0; i < DUST; i++) {
    const rr = 1.2 + Math.random() * 2.4;
    const a = Math.random() * Math.PI * 2;
    dustPos[i * 3] = Math.cos(a) * rr;
    dustPos[i * 3 + 1] = (Math.random() - 0.5) * 4.2;
    dustPos[i * 3 + 2] = (Math.random() - 0.5) * 2.5;
    dustSeed[i] = Math.random();
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({
    color: GOLD_LIGHT,
    size: 0.028,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const dust = new THREE.Points(dustGeo, dustMat);
  scene.add(dust);
  disposables.push(dustGeo, dustMat);

  // ---- click ripple -------------------------------------------------------
  const rippleGeo = new THREE.RingGeometry(0.98, 1, 128);
  disposables.push(rippleGeo);
  type Ripple = { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; age: number };
  const ripples: Ripple[] = [];
  const spawnRipple = () => {
    const mat = new THREE.MeshBasicMaterial({ color: GOLD_LIGHT, transparent: true, opacity: 0.7, depthWrite: false, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(rippleGeo, mat);
    mesh.position.z = -0.1;
    scene.add(mesh);
    ripples.push({ mesh, mat, age: 0 });
  };

  // ---- interaction state --------------------------------------------------
  const pointer = new THREE.Vector2(0, 0); // -1..1
  const pointerWorld = new THREE.Vector3(10, 10, 0);
  let pointerInside = false;
  let tiltX = 0;
  let tiltY = 0;
  let spin = 0; // accumulated rotation around Y from drag
  let spinVel = reducedMotion ? 0 : 0.35;
  let dragging = false;
  let dragLastX = 0;
  let dragMoved = 0;
  let burst = 0;
  let intro = reducedMotion ? 1 : 0;
  const raycaster = new THREE.Raycaster();
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);

  const el = renderer.domElement;
  el.style.touchAction = "pan-y";
  el.style.cursor = "grab";

  const updatePointer = (e: PointerEvent) => {
    const rect = el.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    raycaster.setFromCamera(pointer, camera);
    raycaster.ray.intersectPlane(plane, pointerWorld);
  };
  const onMove = (e: PointerEvent) => {
    pointerInside = true;
    updatePointer(e);
    if (dragging) {
      const dx = e.clientX - dragLastX;
      dragLastX = e.clientX;
      dragMoved += Math.abs(dx);
      spinVel = dx * 0.35;
      spin += dx * 0.009;
    }
    wake();
  };
  const onDown = (e: PointerEvent) => {
    dragging = true;
    dragMoved = 0;
    dragLastX = e.clientX;
    el.style.cursor = "grabbing";
    if (e.pointerType === "mouse") el.setPointerCapture(e.pointerId);
    wake();
  };
  const onUp = (e: PointerEvent) => {
    if (!dragging) return;
    dragging = false;
    el.style.cursor = "grab";
    if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
    if (dragMoved < 6) {
      // a click: ripple and burst
      spawnRipple();
      burst = 1;
      spinVel += 2.4;
    }
    wake();
  };
  const onLeave = () => {
    pointerInside = false;
    pointerWorld.set(10, 10, 0);
    wake();
  };
  el.addEventListener("pointermove", onMove);
  el.addEventListener("pointerdown", onDown);
  window.addEventListener("pointerup", onUp);
  el.addEventListener("pointerleave", onLeave);
  el.addEventListener("pointercancel", onUp);

  // ---- sizing -------------------------------------------------------------
  const resize = () => {
    const w = Math.max(container.clientWidth, 1);
    const h = Math.max(container.clientHeight, 1);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // keep the whole composition (radius ~2.7) in frame whatever the aspect
    const fit = 2.75;
    const vFov = THREE.MathUtils.degToRad(camera.fov);
    const distV = fit / Math.tan(vFov / 2);
    const distH = fit / (Math.tan(vFov / 2) * camera.aspect);
    camera.position.z = Math.max(distV, distH);
    camera.updateProjectionMatrix();
    requestRender();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(container);

  // ---- loop ---------------------------------------------------------------
  let visible = true;
  let raf = 0;
  let last = performance.now();
  let time = 0;
  let idleFrames = 0;

  const tmp = new THREE.Vector3();
  const tick = (now: number) => {
    raf = 0;
    const dt = Math.min((now - last) / 1000, 1 / 20);
    last = now;
    const animate = !reducedMotion;
    if (animate) time += dt;

    // intro: the medallion turns into place
    if (intro < 1) intro = Math.min(1, intro + dt / 1.6);
    const introE = 1 - Math.pow(1 - intro, 4);

    // lean toward the pointer
    const targetTiltX = pointerInside ? -pointer.y * 0.32 : Math.sin(time * 0.4) * 0.06;
    const targetTiltY = pointerInside ? pointer.x * 0.42 : Math.cos(time * 0.33) * 0.08;
    tiltX = damp(tiltX, targetTiltX, 5, dt);
    tiltY = damp(tiltY, targetTiltY, 5, dt);

    // drag inertia, settling back to a slow idle turn
    if (!dragging) {
      spinVel = damp(spinVel, animate ? 0.12 : 0, 1.6, dt);
      spin += spinVel * dt;
      // when slow, ease the medallion back to face the visitor
      const nearest = Math.round(spin / (Math.PI * 2)) * (Math.PI * 2);
      if (Math.abs(spinVel) < 0.2) spin = damp(spin, nearest, 0.9, dt);
    }

    medallion.rotation.set(tiltX, tiltY + spin + (1 - introE) * -1.4, (1 - introE) * -0.6);
    medallion.scale.setScalar(0.7 + 0.3 * introE);
    backStar.rotation.z = animate ? time * -0.12 : 0;

    guilloche.rotation.set(tiltX * 0.5, tiltY * 0.5, 0);
    rings.forEach((r, i) => (r.rotation.z = (i % 2 ? -1 : 1) * time * (0.03 + i * 0.012)));
    guilloche.scale.setScalar(0.85 + 0.15 * introE);

    // cursor light glides over the gold
    const lx = pointerInside ? pointerWorld.x : Math.cos(time * 0.5) * 1.6;
    const ly = pointerInside ? pointerWorld.y : Math.sin(time * 0.5) * 1.2;
    cursorLight.position.x = damp(cursorLight.position.x, lx, 6, dt);
    cursorLight.position.y = damp(cursorLight.position.y, ly, 6, dt);

    // tiles: orbit, step aside from the cursor, burst on click
    burst = damp(burst, 0, 2.2, dt);
    necklace.rotation.set(tiltX * 0.7, tiltY * 0.7, 0);
    for (const t of tiles) {
      const a = t.angle + time * 0.09;
      const radius = ORBIT * (0.6 + 0.4 * introE) + burst * 0.9;
      const bx = Math.cos(a) * radius;
      const by = Math.sin(a) * radius;
      // repulsion in the medallion plane
      tmp.set(bx + t.push.x - pointerWorld.x, by + t.push.y - pointerWorld.y, 0);
      const d = tmp.length();
      const force = pointerInside && d < 0.9 ? (0.9 - d) * 0.9 : 0;
      if (force > 0) tmp.normalize().multiplyScalar(force);
      else tmp.set(0, 0, 0);
      // spring back to rest
      t.vel.x += (tmp.x * 18 - t.push.x * 22) * dt;
      t.vel.y += (tmp.y * 18 - t.push.y * 22) * dt;
      t.vel.multiplyScalar(Math.exp(-7 * dt));
      t.push.x += t.vel.x * dt;
      t.push.y += t.vel.y * dt;
      t.mesh.position.set(bx + t.push.x, by + t.push.y, Math.sin(a * 2 + time) * 0.12);
      t.mesh.rotation.set(time * t.spin * 0.6 + burst * 3, time * t.spin + burst * 4, a);
      t.mesh.scale.setScalar(introE);
    }

    // dust drifts up and wraps
    if (animate) {
      const p = dustGeo.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < DUST; i++) {
        let y = p.getY(i) + dt * (0.05 + dustSeed[i] * 0.12);
        if (y > 2.2) y = -2.2;
        p.setY(i, y);
      }
      p.needsUpdate = true;
      dust.rotation.y = time * 0.03 + tiltY * 0.4;
    }

    // ripples
    for (let i = ripples.length - 1; i >= 0; i--) {
      const r = ripples[i];
      r.age += dt;
      const k = r.age / 1.4;
      r.mesh.scale.setScalar(1.1 + k * 2.2);
      r.mat.opacity = 0.7 * (1 - k);
      if (k >= 1) {
        scene.remove(r.mesh);
        r.mat.dispose();
        ripples.splice(i, 1);
      }
    }

    renderer.render(scene, camera);

    // with reduced motion, stop once things have settled
    const settled =
      reducedMotion && !dragging && ripples.length === 0 && Math.abs(spinVel) < 0.001 && burst < 0.001;
    idleFrames = settled ? idleFrames + 1 : 0;
    if (visible && idleFrames < 30) raf = requestAnimationFrame(tick);
  };

  function requestRender() {
    if (!raf && visible) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
  }
  function wake() {
    idleFrames = 0;
    requestRender();
  }

  const io = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting && document.visibilityState === "visible";
      if (visible) requestRender();
    },
    { threshold: 0 },
  );
  io.observe(container);
  const onVis = () => {
    visible = document.visibilityState === "visible";
    if (visible) requestRender();
  };
  document.addEventListener("visibilitychange", onVis);

  resize();
  requestRender();

  return {
    dispose() {
      cancelAnimationFrame(raf);
      raf = 0;
      visible = false;
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("pointercancel", onUp);
      ripples.forEach((r) => r.mat.dispose());
      photoTex?.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      el.remove();
    },
  };
}

import * as THREE from "three";

export type ProceduralTextureSet = {
  fabricBump: THREE.CanvasTexture;
  woodMap: THREE.CanvasTexture;
  woodBump: THREE.CanvasTexture;
  travertineMap: THREE.CanvasTexture;
  travertineBump: THREE.CanvasTexture;
  rugMap: THREE.CanvasTexture;
  contactShadowMap: THREE.CanvasTexture;
  dispose: () => void;
};

function makeCanvas(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext("2d")! };
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  const aniso = Math.max(1, Math.min(maxAnisotropy, 8));

  // 1. Woven bouclé / linen fabric micro-relief bump map
  const fab = makeCanvas(256, 256);
  fab.ctx.fillStyle = "#808080";
  fab.ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 4) {
    for (let x = 0; x < 256; x += 4) {
      const alt = ((x + y) / 4) % 2 === 0;
      const v = alt ? 150 + ((x * 7 + y * 3) % 35) : 95 + ((x * 5 + y * 11) % 30);
      fab.ctx.fillStyle = `rgb(${v},${v},${v})`;
      fab.ctx.fillRect(x, y, 3, 3);
    }
  }
  const fabricBump = new THREE.CanvasTexture(fab.canvas);
  fabricBump.wrapS = fabricBump.wrapT = THREE.RepeatWrapping;
  fabricBump.repeat.set(6, 6);
  fabricBump.anisotropy = aniso;

  // 2. Moroccan Atlas Cedar wood grain (albedo + bump)
  const wood = makeCanvas(512, 512);
  const woodGrad = wood.ctx.createLinearGradient(0, 0, 512, 0);
  woodGrad.addColorStop(0, "#7b5234");
  woodGrad.addColorStop(0.35, "#8b5e3b");
  woodGrad.addColorStop(0.7, "#6f472b");
  woodGrad.addColorStop(1, "#7d5435");
  wood.ctx.fillStyle = woodGrad;
  wood.ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 160; i++) {
    const y = (i / 160) * 512;
    const wave = Math.sin(i * 0.18) * 14;
    wood.ctx.strokeStyle = i % 3 === 0 ? "rgba(45,25,12,0.22)" : "rgba(175,128,82,0.14)";
    wood.ctx.lineWidth = 1.2 + (i % 3);
    wood.ctx.beginPath();
    wood.ctx.moveTo(0, y);
    wood.ctx.bezierCurveTo(170, y + wave, 340, y - wave, 512, y);
    wood.ctx.stroke();
  }
  const woodMap = new THREE.CanvasTexture(wood.canvas);
  woodMap.colorSpace = THREE.SRGBColorSpace;
  woodMap.wrapS = woodMap.wrapT = THREE.RepeatWrapping;
  woodMap.repeat.set(2, 2);
  woodMap.anisotropy = aniso;

  const woodB = makeCanvas(256, 256);
  woodB.ctx.fillStyle = "#808080";
  woodB.ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 90; i++) {
    const y = (i / 90) * 256;
    woodB.ctx.strokeStyle = i % 2 === 0 ? "rgba(215,215,215,0.25)" : "rgba(45,45,45,0.25)";
    woodB.ctx.lineWidth = 1.5;
    woodB.ctx.beginPath();
    woodB.ctx.moveTo(0, y);
    woodB.ctx.lineTo(256, y + Math.sin(i * 0.4) * 5);
    woodB.ctx.stroke();
  }
  const woodBump = new THREE.CanvasTexture(woodB.canvas);
  woodBump.wrapS = woodBump.wrapT = THREE.RepeatWrapping;
  woodBump.repeat.set(2, 2);
  woodBump.anisotropy = aniso;

  // 3. Honed Travertine stone (albedo + bump)
  const trav = makeCanvas(512, 512);
  trav.ctx.fillStyle = "#dcd0be";
  trav.ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 110; i++) {
    const y = (i / 110) * 512;
    trav.ctx.fillStyle = i % 2 === 0 ? "rgba(182,163,138,0.24)" : "rgba(244,238,228,0.28)";
    trav.ctx.fillRect(0, y, 512, 2 + (i % 5));
  }
  for (let i = 0; i < 240; i++) {
    const px = (i * 97) % 512;
    const py = (i * 53) % 512;
    trav.ctx.fillStyle = "rgba(130,114,94,0.28)";
    trav.ctx.fillRect(px, py, 3 + (i % 8), 1.5);
  }
  const travertineMap = new THREE.CanvasTexture(trav.canvas);
  travertineMap.colorSpace = THREE.SRGBColorSpace;
  travertineMap.wrapS = travertineMap.wrapT = THREE.RepeatWrapping;
  travertineMap.repeat.set(2, 2);
  travertineMap.anisotropy = aniso;

  const travB = makeCanvas(256, 256);
  travB.ctx.fillStyle = "#909090";
  travB.ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 180; i++) {
    const px = (i * 73) % 256;
    const py = (i * 41) % 256;
    travB.ctx.fillStyle = i % 3 === 0 ? "#5a5a5a" : "#ababab";
    travB.ctx.fillRect(px, py, 4 + (i % 7), 2);
  }
  const travertineBump = new THREE.CanvasTexture(travB.canvas);
  travertineBump.wrapS = travertineBump.wrapT = THREE.RepeatWrapping;
  travertineBump.repeat.set(2, 2);
  travertineBump.anisotropy = aniso;

  // 4. Beni Ouarain wool diamond rug
  const rug = makeCanvas(512, 512);
  rug.ctx.fillStyle = "#ede5d7";
  rug.ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1800; i++) {
    const rx = (i * 37) % 512;
    const ry = (i * 89) % 512;
    rug.ctx.fillStyle = i % 2 === 0 ? "rgba(255,252,246,0.5)" : "rgba(198,186,168,0.3)";
    rug.ctx.fillRect(rx, ry, 2, 2);
  }
  rug.ctx.strokeStyle = "rgba(44,38,33,0.68)";
  rug.ctx.lineWidth = 4;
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
  rugMap.anisotropy = aniso;

  // 5. Radial soft contact shadow disc
  const sh = makeCanvas(256, 256);
  const rad = sh.ctx.createRadialGradient(128, 128, 18, 128, 128, 124);
  rad.addColorStop(0, "rgba(24, 19, 14, 0.42)");
  rad.addColorStop(0.55, "rgba(24, 19, 14, 0.18)");
  rad.addColorStop(1, "rgba(24, 19, 14, 0)");
  sh.ctx.fillStyle = rad;
  sh.ctx.fillRect(0, 0, 256, 256);
  const contactShadowMap = new THREE.CanvasTexture(sh.canvas);

  return {
    fabricBump,
    woodMap,
    woodBump,
    travertineMap,
    travertineBump,
    rugMap,
    contactShadowMap,
    dispose() {
      fabricBump.dispose();
      woodMap.dispose();
      woodBump.dispose();
      travertineMap.dispose();
      travertineBump.dispose();
      rugMap.dispose();
      contactShadowMap.dispose();
    },
  };
}

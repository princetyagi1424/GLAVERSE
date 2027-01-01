import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// ============================================================================
// 1. PROCEDURAL PBR TEXTURES & CANVAS GRAPHICS
// ============================================================================
function createPBRNoise(baseHex, variance, rx = 1, ry = 1) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const base = new THREE.Color(baseHex);
  const img = ctx.createImageData(size, size);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (Math.random() - 0.5) * variance;
    img.data[i] = Math.min(255, Math.max(0, base.r * 255 + n));
    img.data[i + 1] = Math.min(255, Math.max(0, base.g * 255 + n));
    img.data[i + 2] = Math.min(255, Math.max(0, base.b * 255 + n));
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  tex.anisotropy = 8;
  return tex;
}

function createGraniteTex() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#181c22';
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 3600; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? '#2f3742' : '#0b0d10';
    ctx.fillRect(Math.random() * size, Math.random() * size, 2, 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function createSignTex(bg, fg, border, lines, fontSize = 54, w = 1024, h = 512) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  if (border) {
    ctx.strokeStyle = border;
    ctx.lineWidth = 14;
    ctx.strokeRect(16, 16, w - 32, h - 32);
  }
  ctx.fillStyle = fg;
  ctx.font = `bold ${fontSize}px Arial, Helvetica, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const startY = h / 2 - ((lines.length - 1) * (fontSize * 1.32)) / 2;
  lines.forEach((l, idx) => ctx.fillText(l, w / 2, startY + idx * (fontSize * 1.32)));
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 8;
  return tex;
}

function createGLACrestTex() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 512, 512);
  ctx.fillStyle = '#0e6b38';
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.moveTo(96, 70);
  ctx.lineTo(416, 70);
  ctx.lineTo(416, 270);
  ctx.quadraticCurveTo(416, 410, 256, 460);
  ctx.quadraticCurveTo(96, 410, 96, 270);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f5d061';
  ctx.font = 'bold 92px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('GLA', 256, 235);
  ctx.font = 'bold 34px Arial, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('UNIVERSITY', 256, 305);
  ctx.font = 'bold 26px Arial, sans-serif';
  ctx.fillStyle = '#f5d061';
  ctx.fillText('MATHURA', 256, 355);
  return new THREE.CanvasTexture(canvas);
}

function createFlagTex() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 340;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#FF9933';
  ctx.fillRect(0, 0, 512, 113);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 113, 512, 114);
  ctx.fillStyle = '#138808';
  ctx.fillRect(0, 227, 512, 113);
  ctx.strokeStyle = '#000080';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(256, 170, 44, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(256, 170);
    ctx.lineTo(256 + Math.cos(a) * 44, 170 + Math.sin(a) * 44);
    ctx.stroke();
  }
  return new THREE.CanvasTexture(canvas);
}

// ============================================================================
// 2. SKY DOME & LIGHTING SETUP
// ============================================================================
export function setupMasterEnvironment(scene, renderer) {
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  scene.background = new THREE.Color(0x9ec7eb);
  scene.fog = new THREE.Fog(0xdceaf7, 92, 310);

  const skyGeo = new THREE.SphereGeometry(360, 32, 20);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      topColor: { value: new THREE.Color(0x3b7ec4) },
      horizonColor: { value: new THREE.Color(0xdceaf6) },
      bottomColor: { value: new THREE.Color(0xcfdbe5) },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 horizonColor;
      uniform vec3 bottomColor;
      varying vec3 vWorldPos;
      void main() {
        float h = normalize(vWorldPos).y;
        vec3 col = h >= 0.0
          ? mix(horizonColor, topColor, pow(h, 0.55))
          : mix(horizonColor, bottomColor, min(1.0, -h * 4.0));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  scene.add(new THREE.Mesh(skyGeo, skyMat));

  const hemiLight = new THREE.HemisphereLight(0xf7fbff, 0x878c7d, 1.05);
  hemiLight.position.set(0, 80, 0);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfffaf0, 1.95);
  sunLight.position.set(48, 72, 54);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 0.5;
  sunLight.shadow.camera.far = 280;
  const d = 78;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.00035;
  sunLight.shadow.normalBias = 0.025;
  scene.add(sunLight);

  // Procedural image-based lighting for PBR glass, granite and metal.
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const roomEnvironment = new RoomEnvironment();
  const environmentTarget = pmrem.fromScene(roomEnvironment, 0.04);
  scene.environment = environmentTarget.texture;
  roomEnvironment.traverse((object) => {
    if (object.geometry) object.geometry.dispose();
    if (object.material) {
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      materials.forEach((material) => material.dispose());
    }
  });
  pmrem.dispose();
}

// ============================================================================
// 3. COMPLETE A-TO-Z GLA UNIVERSITY CAMPUS WORLD
// ============================================================================
export function createMasterGLACampus(camera, controls) {
  const campusGroup = new THREE.Group();
  campusGroup.name = 'GLA_University_Mathura_Complete_World';

  // --- Materials ---
  const stuccoBump = createPBRNoise('#808080', 26, 4, 4);
  const graniteMap = createGraniteTex();
  const roadTex = createPBRNoise('#d2ccc0', 16, 26, 56);
  const asphaltTex = createPBRNoise('#3c4047', 20, 48, 12);
  const grassTex = createPBRNoise('#3d6e2c', 30, 70, 70);
  const cropTex = createPBRNoise('#4e8c32', 42, 40, 40);

  const whiteWall = new THREE.MeshStandardMaterial({ color: 0xf8f9fb, bumpMap: stuccoBump, bumpScale: 0.01, roughness: 0.72 });
  const trimStone = new THREE.MeshStandardMaterial({ color: 0xe3e7ee, bumpMap: stuccoBump, bumpScale: 0.008, roughness: 0.68 });
  const blackGranite = new THREE.MeshStandardMaterial({ map: graniteMap, bumpMap: graniteMap, bumpScale: 0.005, roughness: 0.22, metalness: 0.25 });
  const graniteGroove = new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.4, metalness: 0.2 });
  const ironBlue = new THREE.MeshStandardMaterial({ color: 0x244975, roughness: 0.32, metalness: 0.72 });
  const signBlue3D = new THREE.MeshStandardMaterial({ color: 0x0a41b5, roughness: 0.24, metalness: 0.45 });
  const roadMat = new THREE.MeshStandardMaterial({ map: roadTex, bumpMap: roadTex, bumpScale: 0.008, roughness: 0.85 });
  const highwayMat = new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 0.9 });
  const jointMat = new THREE.MeshStandardMaterial({ color: 0x918e86, roughness: 0.95 });
  const grassMat = new THREE.MeshStandardMaterial({ map: grassTex, bumpMap: grassTex, bumpScale: 0.02, roughness: 0.9 });
  const cropFieldMat = new THREE.MeshStandardMaterial({ map: cropTex, roughness: 0.95 });
  const kerbGreen = new THREE.MeshStandardMaterial({ color: 0x168a4d, roughness: 0.5 });
  const kerbWhite = new THREE.MeshStandardMaterial({ color: 0xf5f7fa, roughness: 0.55 });
  const hedgeMat = new THREE.MeshStandardMaterial({ color: 0x2b6324, roughness: 0.85 });
  const redSandstone = new THREE.MeshStandardMaterial({ color: 0xa34636, roughness: 0.65 });
  const domeBrown = new THREE.MeshStandardMaterial({ color: 0xa67b5b, roughness: 0.5, metalness: 0.15 });
  const boothGreenRoof = new THREE.MeshStandardMaterial({ color: 0x0b7a43, roughness: 0.36, metalness: 0.3 });
  const woodDoorMat = new THREE.MeshStandardMaterial({ color: 0x9c5a2b, roughness: 0.55 });
const redFireMat = new THREE.MeshStandardMaterial({ color: 0xd91e1e, roughness: 0.28, metalness: 0.5 });
const glassMat = new THREE.MeshStandardMaterial({ color: 0x1b3652, roughness: 0.12, metalness: 0.88 });
const poleSteel = new THREE.MeshStandardMaterial({ color: 0x3b424c, roughness: 0.35, metalness: 0.75 });

const addBox = (parent, w, h, d, x, y, z, mat, rx = 0, ry = 0, rz = 0) => {
const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
mesh.position.set(x, y, z);
mesh.rotation.set(rx, ry, rz);
mesh.castShadow = true;
mesh.receiveShadow = true;
parent.add(mesh);
return mesh;
};

// ==========================================================================
// 1. GROUND, NH-19 HIGHWAY, BUSES, ROADSIDE SHOPS & GREEN FIELDS
// ==========================================================================
const groundPlane = new THREE.Mesh(new THREE.PlaneGeometry(850, 850), grassMat);
groundPlane.rotation.x = -Math.PI / 2;
groundPlane.position.y = -0.06;
groundPlane.receiveShadow = true;
campusGroup.add(groundPlane);

// Lush Green Agricultural Fields on Right Side of Campus
const greenFields = new THREE.Mesh(new THREE.PlaneGeometry(160, 220), cropFieldMat);
greenFields.rotation.x = -Math.PI / 2;
greenFields.position.set(125, -0.04, -120);
campusGroup.add(greenFields);
for (let row = 0; row < 22; row++) {
  const furrow = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.025, 210), new THREE.MeshStandardMaterial({ color: row % 2 ? 0x467a2d : 0x5c9139, roughness: 0.96 }));
  furrow.position.set(48 + row * 7.1, 0.005, -120);
  campusGroup.add(furrow);
}
for (let z = -220; z <= -20; z += 18) {
  const fieldTree = new THREE.Mesh(new THREE.SphereGeometry(1.8, 12, 10), hedgeMat);
  fieldTree.position.set(205, 2.0, z);
  fieldTree.castShadow = true;
  campusGroup.add(fieldTree);
}

// Outer Forecourt + NH-19 Highway (Z = +12 to +44)
addBox(campusGroup, 44.0, 0.1, 14.0, 0, -0.01, 6.0, roadMat);
addBox(campusGroup, 650.0, 0.12, 22.0, 0, 0.0, 24.0, highwayMat);
addBox(campusGroup, 650.0, 0.24, 0.9, 0, 0.12, 24.0, kerbWhite);

// Animated University Bus on NH-19 Highway
const busGroup = new THREE.Group();
busGroup.position.set(-18, 0, 20.5);
addBox(busGroup, 10.8, 2.6, 2.5, 0, 1.65, 0, whiteWall);
addBox(busGroup, 10.85, 0.55, 2.55, 0, 1.1, 0, ironBlue);
addBox(busGroup, 9.4, 0.95, 2.56, 0.2, 2.15, 0, glassMat);
[-3.5, 3.5].forEach((wx) => {
[-1.15, 1.15].forEach((wz) => {
const w = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.35, 16), blackGranite);
w.rotation.x = Math.PI / 2;
w.position.set(wx, 0.48, wz);
busGroup.add(w);
});
});
campusGroup.add(busGroup);

// Across-Highway Local Shops/Dhaba Stalls (Seen at top of campus overview 1!)
[-18, -6, 8, 20].forEach((sx, i) => {
const shop = new THREE.Group();
shop.position.set(sx, 0, 41.0);
addBox(shop, 7.5, 3.4, 6.0, 0, 1.7, 0, i % 2 === 0 ? trimStone : boothGreenRoof);
addBox(shop, 8.2, 0.25, 7.2, 0, 3.5, -0.4, i % 2 === 0 ? redSandstone : whiteWall);
campusGroup.add(shop);
});

// Right-side Pillared Campus Boundary Wall along Highway
addBox(campusGroup, 56.0, 0.9, 0.45, 41.0, 0.45, 11.5, whiteWall);
for (let bx = 14.5; bx <= 66.5; bx += 4.0) {
addBox(campusGroup, 0.55, 2.8, 0.55, bx, 1.4, 11.5, whiteWall);
addBox(campusGroup, 3.6, 1.5, 0.08, bx + 2.0, 1.65, 11.5, ironBlue);
}

// Main Concrete Avenue (Z = 0 to -118) + Side Walkways to Cafeteria & ATM
addBox(campusGroup, 26.0, 0.1, 122.0, 0, -0.01, -58.0, roadMat);
addBox(campusGroup, 22.0, 0.1, 10.0, -22.0, -0.01, -28.0, roadMat); // Path to Cafeteria-1
addBox(campusGroup, 22.0, 0.1, 10.0, 22.0, -0.01, -88.0, roadMat);  // Path to ATM

for (let jx = -12; jx <= 12; jx += 3) addBox(campusGroup, 0.04, 0.105, 120.0, jx, -0.01, -58.0, jointMat);
for (let jz = -115; jz <= 10; jz += 3) addBox(campusGroup, 26.0, 0.105, 0.04, 0, -0.01, jz, jointMat);

// --- CENTRAL DIVIDER PLANTER STARTING DIRECTLY BEHIND CENTER PILLAR (Z = -7.2 to -110) ---
const divStartZ = -7.2;
const divEndZ = -110.0;
const divLen = Math.abs(divEndZ - divStartZ);
const divMidZ = (divStartZ + divEndZ) / 2;

addBox(campusGroup, 1.8, 0.44, divLen, 0, 0.22, divMidZ, grassMat);
[divStartZ, divEndZ].forEach((cz) => {
const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.44, 24), kerbGreen);
cap.position.set(0, 0.22, cz);
campusGroup.add(cap);
});

let kIdx = 0;
for (let kz = divStartZ; kz >= divEndZ; kz -= 0.95) {
const m = kIdx % 2 === 0 ? kerbGreen : kerbWhite;
addBox(campusGroup, 0.18, 0.48, 0.92, -0.92, 0.24, kz, m);
addBox(campusGroup, 0.18, 0.48, 0.92, 0.92, 0.24, kz, m);
kIdx++;
}
addBox(campusGroup, 1.3, 0.52, divLen - 1.2, 0, 0.62, divMidZ, hedgeMat);

const potCols = [0xf2b705, 0xd9383a, 0x168a4d, 0x1e6bb8];
[-6.8, -8.2, -9.8, -11.5].forEach((pz, idx) => {
const pot = new THREE.Mesh(
new THREE.CylinderGeometry(0.28, 0.2, 0.42, 12),
new THREE.MeshStandardMaterial({ color: potCols[idx % 4], roughness: 0.5 })
);
pot.position.set(0, 0.62, pz);
campusGroup.add(pot);
const flw = new THREE.Mesh(
new THREE.SphereGeometry(0.3, 10, 8),
new THREE.MeshStandardMaterial({ color: idx % 2 === 0 ? 0xff3b30 : 0xffcc00 })
);
flw.position.set(0, 0.9, pz);
campusGroup.add(flw);
});

// Outer Road Kerbs (Green & White) + Trimmed Hedges
let okIdx = 0;
for (let kz = -6.5; kz >= -110.0; kz -= 0.95) {
const m = okIdx % 2 === 0 ? kerbGreen : kerbWhite;
addBox(campusGroup, 0.36, 0.36, 0.92, -13.15, 0.18, kz, m);
addBox(campusGroup, 0.36, 0.36, 0.92, 13.15, 0.18, kz, m);
okIdx++;
}
addBox(campusGroup, 0.95, 0.78, 102.0, -13.9, 0.39, -58.0, hedgeMat);
addBox(campusGroup, 0.95, 0.78, 102.0, 13.9, 0.39, -58.0, hedgeMat);
for (let z = -12; z >= -108; z -= 8) {
  [-13.42, 13.42].forEach(x => {
    const planter = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.36, 0.62, 14), redSandstone);
    planter.position.set(x, 0.31, z);
    campusGroup.add(planter);
    const shrub = new THREE.Mesh(new THREE.SphereGeometry(0.54, 14, 12), hedgeMat);
    shrub.position.set(x, 0.82, z);
    shrub.castShadow = true;
    campusGroup.add(shrub);
  });
}

// Double-Arm Streetlights along Central Divider
const lampGlow = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff5d6, emissiveIntensity: 0.9 });
for (let lz = -14; lz >= -102; lz -= 22) {
addBox(campusGroup, 0.16, 7.2, 0.16, 0, 3.6, lz, poleSteel);
addBox(campusGroup, 2.8, 0.1, 0.1, 0, 7.15, lz, poleSteel);
[-1.35, 1.35].forEach((ax) => addBox(campusGroup, 0.58, 0.12, 0.25, ax, 7.08, lz, lampGlow));
}

// ==========================================================================
// 2. EXACT GLA MAIN GATE (Z = 0)
// ==========================================================================
const gateSection = new THREE.Group();
const pillarXs = [-11.2, 0.0, 11.2];
const pillarWidths = [2.2, 2.5, 2.2];
const pillarDepth = 2.4;

pillarXs.forEach((px, idx) => {
  const pw = pillarWidths[idx];
  addBox(gateSection, pw + 0.18, 2.85, pillarDepth + 0.18, px, 1.425, 0, blackGranite);
  [0.7, 1.4, 2.1, 2.82].forEach((gy) => {
    addBox(gateSection, pw + 0.24, 0.055, pillarDepth + 0.24, px, gy, 0, graniteGroove);
  });
  addBox(gateSection, pw, 4.75, pillarDepth, px, 5.22, 0, whiteWall);
  addBox(gateSection, pw - 0.55, 4.15, pillarDepth + 0.08, px, 5.22, 0, trimStone);
  // Recessed panel frames and inset faces on both gate elevations.
  [-1, 1].forEach(side => {
    addBox(gateSection, pw - 0.42, 3.45, 0.055, px, 5.25, side * 1.225, whiteWall);
    addBox(gateSection, pw - 0.68, 3.12, 0.035, px, 5.25, side * 1.26, trimStone);
    addBox(gateSection, pw + 0.28, 0.13, pillarDepth + 0.28, px, 7.28, 0, trimStone);
    addBox(gateSection, pw + 0.42, 0.12, pillarDepth + 0.42, px, 7.56, 0, whiteWall);
  });
  // Stepped crown and small corbel blocks.
  [-1, 1].forEach(side => {
    addBox(gateSection, 0.34, 0.42, 0.48, px + side * (pw * 0.38), 7.12, 0, trimStone);
    addBox(gateSection, 0.42, 0.18, 0.56, px + side * (pw * 0.38), 7.43, 0, whiteWall);
  });
});

[-9.8, -1.55, 1.55, 9.8].forEach((bx) => {
addBox(gateSection, 0.95, 0.42, pillarDepth - 0.1, bx, 7.36, 0, whiteWall);
addBox(gateSection, 0.58, 0.42, pillarDepth - 0.1, bx + (bx < 0 ? 0.16 : -0.16), 6.96, 0, whiteWall);
});

addBox(gateSection, 26.2, 0.25, pillarDepth + 0.32, 0, 7.72, 0, trimStone);
addBox(gateSection, 25.8, 1.88, pillarDepth + 0.1, 0, 8.76, 0, whiteWall);
addBox(gateSection, 26.5, 0.22, pillarDepth + 0.48, 0, 9.78, 0, trimStone);
addBox(gateSection, 27.0, 0.26, pillarDepth + 0.7, 0, 10.02, 0, whiteWall);
[-5.5, 0.0, 5.5].forEach((fx) => addBox(gateSection, 0.68, 0.36, 0.36, fx, 10.32, 0, trimStone));

// True 3D Extruded "GLA UNIVERSITY" Signboard
const textCanvas = document.createElement('canvas');
textCanvas.width = 1200;
textCanvas.height = 180;
const tCtx = textCanvas.getContext('2d');
tCtx.fillStyle = '#000000';
tCtx.fillRect(0, 0, textCanvas.width, textCanvas.height);
tCtx.fillStyle = '#ffffff';
tCtx.font = 'bold 124px Arial, Helvetica, sans-serif';
tCtx.textAlign = 'center';
tCtx.textBaseline = 'middle';
tCtx.fillText('GLA UNIVERSITY', textCanvas.width / 2, textCanvas.height / 2);

const imgData = tCtx.getImageData(0, 0, textCanvas.width, textCanvas.height).data;
const step = 3;
const cols = Math.floor(textCanvas.width / step);
const rows = Math.floor(textCanvas.height / step);
const pxSize = 17.2 / cols;
const letterDepth = 0.14;
const zFront = (pillarDepth + 0.1) / 2 + letterDepth / 2;

const letterMatrices = [];
const dummy = new THREE.Object3D();
for (let r = 0; r < rows; r++) {
let c = 0;
while (c < cols) {
if (imgData[(r * step * textCanvas.width + c * step) * 4] > 128) {
const startC = c;
while (c < cols && imgData[(r * step * textCanvas.width + c * step) * 4] > 128) c++;
const runW = (c - startC) * pxSize;
const cx = ((startC + c) / 2 - cols / 2) * pxSize;
const cy = 8.78 + (rows / 2 - r) * pxSize;
[zFront, -zFront].forEach((zf) => {
dummy.position.set(cx, cy, zf);
dummy.scale.set(runW, pxSize * 1.05, letterDepth);
dummy.updateMatrix();
letterMatrices.push(dummy.matrix.clone());
});
} else {
c++;
}
}
}
const instText = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), signBlue3D, letterMatrices.length);
letterMatrices.forEach((m, i) => instText.setMatrixAt(i, m));
instText.castShadow = true;
gateSection.add(instText);

// Left Guard Room, Wooden Door, Red Fire Extinguishers & "THANKS FOR YOUR VISIT" Sign
addBox(gateSection, 1.8, 2.85, 2.3, -13.1, 1.425, 0, whiteWall);
addBox(gateSection, 0.85, 2.05, 0.08, -13.1, 1.05, 1.16, woodDoorMat);
[-0.35, 0.35].forEach((fz) => {
const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.65, 16), redFireMat);
cyl.position.set(-10.02, 1.35, fz);
gateSection.add(cyl);
});

// Green Signboard inside Left Gate
const thanksSign = new THREE.Mesh(
new THREE.PlaneGeometry(2.6, 1.4),
new THREE.MeshStandardMaterial({ map: createSignTex('#0e6b38', '#ffffff', '#ffffff', ['THANKS', 'FOR YOUR', 'VISIT'], 64) })
);
thanksSign.position.set(-15.5, 2.1, -6.5);
thanksSign.rotation.y = Math.PI / 4;
gateSection.add(thanksSign);

// Animated Blue Arched Iron Gates
const gateLeaves = [];
const buildGateLeaf = (width, height, hx, hy, hz, openDeg, closedDeg) => {
const leaf = new THREE.Group();
leaf.position.set(hx, hy, hz);
leaf.userData = { openAngle: THREE.MathUtils.degToRad(openDeg), closedAngle: THREE.MathUtils.degToRad(closedDeg) };
leaf.rotation.y = leaf.userData.openAngle;

[0.18, 1.32, height - 0.25].forEach((ry) => addBox(leaf, width, 0.08, 0.08, width / 2, ry, 0, ironBlue));
[0.04, width - 0.04].forEach((sx) => addBox(leaf, 0.08, height, 0.08, sx, height / 2, 0, ironBlue));
for (let i = 1; i < 15; i++) {
const bx = (width / 15) * i;
const bh = height + 0.32 * Math.sin(Math.PI * (i / 15));
addBox(leaf, 0.032, bh, 0.032, bx, bh / 2, 0, ironBlue);
}
const ringGeo = new THREE.TorusGeometry(0.24, 0.022, 10, 24);
[0.25, 0.5, 0.75].forEach((frac) => {
const ring = new THREE.Mesh(ringGeo, ironBlue);
ring.position.set(width * frac, 1.85, 0);
leaf.add(ring);
});
gateSection.add(leaf);
gateLeaves.push(leaf);
};
buildGateLeaf(4.3, 2.6, -10.05, 0.05, 0.4, 78, 0);
buildGateLeaf(4.3, 2.6, -1.3, 0.05, 0.4, 102, 180);
buildGateLeaf(4.3, 2.6, 1.3, 0.05, 0.4, 78, 0);
buildGateLeaf(4.3, 2.6, 10.05, 0.05, 0.4, 102, 180);

// Right Security Guard Booth & Welcome Board
addBox(gateSection, 2.7, 2.55, 3.4, 8.6, 1.275, -3.8, whiteWall);
addBox(gateSection, 3.3, 0.16, 4.0, 8.6, 2.68, -3.8, boothGreenRoof, 0, 0, THREE.MathUtils.degToRad(9));
const welcomeTex = createSignTex('#12161f', '#ffffff', '#ffffff', ['WELCOME', 'TO', 'GLA UNIVERSITY'], 62);
const welcomeSign = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.85), new THREE.MeshStandardMaterial({ map: welcomeTex, roughness: 0.4 }));
welcomeSign.position.set(8.6, 1.85, -2.08);
gateSection.add(welcomeSign);

// Speed Breaker just behind Gate
const sbYellow = new THREE.MeshStandardMaterial({ color: 0xebbc14, roughness: 0.5 });
const sbBlack = new THREE.MeshStandardMaterial({ color: 0x1c1e22, roughness: 0.5 });
let sbIdx = 0;
for (let sbx = -10.2; sbx <= 10.2; sbx += 0.78) {
addBox(gateSection, 0.76, 0.12, 0.55, sbx, 0.08, -5.6, sbIdx % 2 === 0 ? sbYellow : sbBlack);
sbIdx++;
}
// Steel bollards along the NH-19 forecourt edge.
for (let bx = -20; bx <= 20; bx += 4) {
  const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.9, 12), poleSteel);
  bollard.position.set(bx, 0.45, 13.2);
  bollard.castShadow = true;
  gateSection.add(bollard);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), trimStone);
  cap.position.set(bx, 0.91, 13.2);
  gateSection.add(cap);
}
// Two uniformed security figures beside the gate lanes.
const securityUniform = new THREE.MeshStandardMaterial({ color: 0x263b50, roughness: 0.76 });
const securitySkin = new THREE.MeshStandardMaterial({ color: 0xb77b5b, roughness: 0.7 });
for (const gx of [-7.1, 7.0]) {
  const guard = new THREE.Group();
  addBox(guard, 0.48, 0.72, 0.27, 0, 1.05, 0, securityUniform);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), securitySkin);
  head.position.set(0, 1.56, 0);
  guard.add(head);
  addBox(guard, 0.55, 0.12, 0.3, 0, 1.48, 0, securityUniform);
  guard.position.set(gx, 0, 2.1);
  gateSection.add(guard);
}
campusGroup.add(gateSection);

// ==========================================================================
// 3. ARCHING PALM TREES, TOPIARY SPHERES, CAFETERIA-1 & ATM BUILDING
// ==========================================================================
const trunkMat = new THREE.MeshStandardMaterial({ color: 0x69503a, roughness: 0.9 });
const palmLeafMat = new THREE.MeshStandardMaterial({ color: 0x2b6e2f, roughness: 0.65, side: THREE.DoubleSide });

const createRealisticPalm = (px, pz, height = 8.4) => {
const palm = new THREE.Group();
palm.position.set(px, 0, pz);
const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.34, height, 12), trunkMat);
trunk.position.y = height / 2;
trunk.castShadow = true;
palm.add(trunk);

const frondShape = (() => {
  const geometry = new THREE.BufferGeometry();
  const vertices = [], indices = [], uvs = [];
  const segments = 18;
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const halfWidth = 0.34 * Math.pow(Math.sin(Math.PI * Math.min(0.98, t * 0.96 + 0.02)), 0.72) * (1 - t * 0.48);
    const centerX = 0.12 * Math.sin(t * Math.PI * 1.2);
    const y = -0.92 * t * t + 0.08 * Math.sin(t * Math.PI);
    const z = 3.85 * t;
    vertices.push(centerX - halfWidth, y, z, centerX + halfWidth, y + 0.025, z);
    uvs.push(0, t, 1, t);
    if (i < segments) {
      const n = i * 2;
      indices.push(n, n + 1, n + 2, n + 1, n + 3, n + 2);
    }
  }
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
})();

for (let f = 0; f < 14; f++) {
const angle = (f / 14) * Math.PI * 2 + (f % 2) * 0.15;
const frond = new THREE.Mesh(frondShape, palmLeafMat);
frond.position.set(0, height - 0.15, 0);
frond.rotation.y = angle;
frond.rotation.x = -0.08 + (f % 3) * 0.055;
frond.castShadow = true;
palm.add(frond);
}
campusGroup.add(palm);
};

const createTopiaryTree = (tx, tz) => {
const t = new THREE.Group();
t.position.set(tx, 0, tz);
const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 1.8, 10), trunkMat);
stem.position.y = 0.9;
t.add(stem);
const ball = new THREE.Mesh(new THREE.SphereGeometry(1.15, 18, 14), hedgeMat);
ball.position.y = 2.45;
ball.castShadow = true;
t.add(ball);
campusGroup.add(t);
};

for (let pz = -14; pz >= -104; pz -= 11) {
createRealisticPalm(-16.5, pz, 8.2 + (Math.abs(pz) % 3) * 0.5);
createRealisticPalm(16.5, pz, 8.4 + ((Math.abs(pz) + 1) % 3) * 0.5);
createTopiaryTree(-15.2, pz - 5.5);
createTopiaryTree(15.2, pz - 5.5);
}

// Cafeteria-1 (Left Side, Z = -28) & ATM Center (Right Side, Z = -88)
const cafeGroup = new THREE.Group();
cafeGroup.position.set(-30, 0, -28);
addBox(cafeGroup, 14, 4.6, 18, 0, 2.3, 0, whiteWall);
addBox(cafeGroup, 15.2, 0.45, 19.2, 0, 4.8, 0, redSandstone);
const cafeSign = new THREE.Mesh(
new THREE.PlaneGeometry(5.5, 1.1),
new THREE.MeshStandardMaterial({ map: createSignTex('#0e7542', '#ffffff', '#ffffff', ['CAFETERIA - 1'], 72, 1024, 256) })
);
cafeSign.position.set(7.05, 3.6, 0);
cafeSign.rotation.y = Math.PI / 2;
cafeGroup.add(cafeSign);
addBox(cafeGroup, 10.8, 2.35, 0.12, 0, 2.05, 9.08, glassMat);
for (let mx = -4.8; mx <= 4.8; mx += 2.4) addBox(cafeGroup, 0.075, 2.5, 0.16, mx, 2.05, 9.18, poleSteel);
addBox(cafeGroup, 1.25, 2.15, 0.08, 0, 1.95, 9.28, woodDoorMat);
addBox(cafeGroup, 15.8, 0.18, 19.8, 0, 5.05, 0, trimStone);
[-3.4, 3.4].forEach(rx => {
  const roof = addBox(cafeGroup, 7.9, 0.22, 19.5, rx, 5.18, 0, redSandstone, 0, 0, rx < 0 ? -0.24 : 0.24);
  roof.castShadow = true;
});
for (let bx = -6; bx <= 6; bx += 4) {
  const bench = new THREE.Group();
  addBox(bench, 2.1, 0.12, 0.55, 0, 0.52, 0, woodDoorMat);
  addBox(bench, 2.1, 0.65, 0.12, 0, 0.9, -0.2, woodDoorMat);
  [ -0.8, 0.8 ].forEach(x => addBox(bench, 0.1, 0.5, 0.1, x, 0.25, 0, poleSteel));
  bench.position.set(bx, 0, 11.4);
  cafeGroup.add(bench);
}
campusGroup.add(cafeGroup);

const atmGroup = new THREE.Group();
atmGroup.position.set(30, 0, -88);
addBox(atmGroup, 12, 4.8, 16, 0, 2.4, 0, whiteWall);
addBox(atmGroup, 13, 0.45, 17, 0, 4.95, 0, redSandstone);
const atmSign = new THREE.Mesh(
new THREE.PlaneGeometry(5.0, 1.1),
new THREE.MeshStandardMaterial({ map: createSignTex('#0b43b8', '#ffffff', '#ffffff', ['CAMPUS ATM & BANK'], 62, 1024, 256) })
);
atmSign.position.set(-6.05, 3.8, 0);
atmSign.rotation.y = -Math.PI / 2;
atmGroup.add(atmSign);
addBox(atmGroup, 9.0, 2.45, 0.12, 0, 2.2, 8.08, glassMat);
for (let mx = -3.8; mx <= 3.8; mx += 2.0) addBox(atmGroup, 0.07, 2.6, 0.15, mx, 2.2, 8.18, poleSteel);
addBox(atmGroup, 1.25, 2.1, 0.08, 0, 1.95, 8.28, woodDoorMat);
addBox(atmGroup, 13.6, 0.18, 17.5, 0, 5.18, 0, trimStone);
[-2.8, 2.8].forEach(rx => addBox(atmGroup, 6.8, 0.22, 17.5, rx, 5.3, 0, redSandstone, 0, 0, rx < 0 ? -0.24 : 0.24));
const atmMachine = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.7, 0.65), poleSteel);
atmMachine.position.set(-2.2, 0.9, 7.55);
atmGroup.add(atmMachine);
campusGroup.add(atmGroup);

// ==========================================================================
// 4. RED-SANDSTONE SPIRAL ROUNDABOUT & HOLLOW-ARCH ADMIN BLOCK (Z = -134 to -180)
// ==========================================================================
const rz = -134;
const plazaDisc = new THREE.Mesh(new THREE.CylinderGeometry(34, 34, 0.12, 48), roadMat);
plazaDisc.position.set(0, -0.01, rz);
plazaDisc.receiveShadow = true;
campusGroup.add(plazaDisc);
addBox(campusGroup, 180, 0.1, 22, 0, -0.01, rz, roadMat);

const outerRing = new THREE.Mesh(new THREE.CylinderGeometry(9.2, 9.5, 0.38, 48), blackGranite);
outerRing.position.set(0, 0.19, rz);
campusGroup.add(outerRing);

const innerDisc = new THREE.Mesh(new THREE.CylinderGeometry(8.6, 8.6, 0.42, 48), grassMat);
innerDisc.position.set(0, 0.21, rz);
campusGroup.add(innerDisc);

// Eight sculpted spiral petals. Each tier is a curved extruded sandstone ribbon.
const petalStone = new THREE.MeshStandardMaterial({ color: 0xa94d3b, roughness: 0.62 });
const petalLip = new THREE.MeshStandardMaterial({ color: 0xc16b50, roughness: 0.56 });
function makeSpiralPetalShape(length, width, bend) {
  const shape = new THREE.Shape();
  shape.moveTo(0, -width * 0.42);
  shape.quadraticCurveTo(length * 0.42, -width * 0.58, length, -width * 0.12);
  shape.quadraticCurveTo(length * 0.72, width * 0.32, length * 0.35, width * 0.42);
  shape.quadraticCurveTo(length * 0.1, width * 0.55, 0, width * 0.42);
  return new THREE.ExtrudeGeometry(shape, { depth: 0.34, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: 0.07, bevelThickness: 0.06, curveSegments: 14 });
}
for (let p = 0; p < 8; p++) {
  const a = (p / 8) * Math.PI * 2;
  const petal = new THREE.Group();
  petal.position.set(Math.cos(a) * 0.8, 0.28, rz + Math.sin(a) * 0.8);
  petal.rotation.y = -a;
  const lower = new THREE.Mesh(makeSpiralPetalShape(5.4, 1.85, 0.4), petalStone);
  lower.rotation.x = -Math.PI / 2;
  lower.position.set(0, 0, 0);
  lower.castShadow = true;
  petal.add(lower);
  const upper = new THREE.Mesh(makeSpiralPetalShape(4.15, 1.05, 0.25), petalLip);
  upper.rotation.x = -Math.PI / 2;
  upper.position.set(0.45, 0.32, -0.04);
  upper.castShadow = true;
  petal.add(upper);
  campusGroup.add(petal);
}
const centerPedestal = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.4, 0.95, 32), redSandstone);
centerPedestal.position.set(0, 0.48, rz);
campusGroup.add(centerPedestal);

for (let fp = 0; fp < 20; fp++) {
const a = (fp / 20) * Math.PI * 2;
const pot = new THREE.Mesh(
new THREE.CylinderGeometry(0.32, 0.24, 0.45, 12),
new THREE.MeshStandardMaterial({ color: potCols[fp % 4], roughness: 0.55 })
);
pot.position.set(Math.cos(a) * 9.6, 0.22, rz + Math.sin(a) * 9.6);
campusGroup.add(pot);
}

// --- OCTAGONAL ADMINISTRATIVE BLOCK WITH HOLLOW ARCH, GLA CREST, VIP CARS & FLAG ---
const adminGroup = new THREE.Group();
adminGroup.position.set(0, 0, -172);

// Two side masses plus a recessed rear lobby; no solid wall occupies the arch opening.
addBox(adminGroup, 7.0, 15.0, 22, -8.5, 7.5, 0, whiteWall);
addBox(adminGroup, 7.0, 15.0, 22, 8.5, 7.5, 0, whiteWall);
addBox(adminGroup, 10.0, 15.0, 5.2, 0, 7.5, -8.4, whiteWall);
addBox(adminGroup, 25, 0.5, 23, 0, 15.2, 0, trimStone);

for (let bx = -11.5; bx <= 11.5; bx += 1.4) {
  if (Math.abs(bx) > 4.4) addBox(adminGroup, 0.45, 1.1, 0.35, bx, 16.0, 11.1, whiteWall);
}
addBox(adminGroup, 24.4, 0.28, 0.5, 0, 16.65, 11.1, trimStone);

[-21, 21].forEach((wx) => {
const sideAngle = wx < 0 ? 0.38 : -0.38;
const wing = new THREE.Group();
wing.position.set(wx, 0, 4.2);
wing.rotation.y = sideAngle;
addBox(wing, 22, 14.5, 16, 0, 7.25, 0, whiteWall);
[4.8, 9.6, 14.5].forEach((fy) => addBox(wing, 22.8, 0.35, 16.8, 0, fy, 0, trimStone));
for (let col = -7.5; col <= 7.5; col += 5.0) {
[2.6, 7.4, 12.2].forEach((wy) => {
addBox(wing, 2.4, 2.6, 0.25, col, wy, 8.05, trimStone);
addBox(wing, 2.0, 2.2, 0.3, col, wy, 8.1, glassMat);
});
}
adminGroup.add(wing);
});

const dome = new THREE.Mesh(new THREE.SphereGeometry(6.8, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2), domeBrown);
dome.position.set(0, 15.3, -1.5);
adminGroup.add(dome);

// Hollow Entrance Archway
addBox(adminGroup, 2.8, 11.5, 4.8, -5.2, 5.75, 12.2, whiteWall);
addBox(adminGroup, 2.8, 11.5, 4.8, 5.2, 5.75, 12.2, whiteWall);
const archShape = new THREE.Shape();
archShape.absarc(0, 0, 6.6, 0, Math.PI, false);
archShape.absarc(0, 0, 3.8, Math.PI, 0, true);
const archGeo = new THREE.ExtrudeGeometry(archShape, { depth: 4.8, bevelEnabled: false, curveSegments: 28 });
const archCrown = new THREE.Mesh(archGeo, whiteWall);
archCrown.position.set(0, 10.2, 9.8);
archCrown.castShadow = true;
adminGroup.add(archCrown);

addBox(adminGroup, 6.8, 5.8, 0.32, 0, 2.9, 6.8, glassMat);
addBox(adminGroup, 7.25, 0.22, 0.42, 0, 5.95, 6.75, trimStone);
addBox(adminGroup, 0.18, 5.9, 0.38, -3.55, 2.95, 6.75, trimStone);
addBox(adminGroup, 0.18, 5.9, 0.38, 3.55, 2.95, 6.75, trimStone);
addBox(adminGroup, 7.0, 0.24, 0.75, 0, 0.12, 7.15, trimStone);

const crestMesh = new THREE.Mesh(
new THREE.PlaneGeometry(2.6, 2.6),
new THREE.MeshStandardMaterial({ map: createGLACrestTex(), transparent: true, roughness: 0.35 })
);
crestMesh.position.set(-5.2, 4.2, 14.65);
adminGroup.add(crestMesh);

addBox(adminGroup, 0.14, 7.5, 0.14, 0, 19.8, 12.4, poleSteel);
const flagGeo = new THREE.PlaneGeometry(3.4, 2.2, 16, 10);
const indianFlag = new THREE.Mesh(
flagGeo,
new THREE.MeshStandardMaterial({ map: createFlagTex(), side: THREE.DoubleSide, roughness: 0.5 })
);
indianFlag.position.set(1.75, 22.2, 12.4);
adminGroup.add(indianFlag);

// Three broad, shallow approach steps at the Administrative Block entrance.
const adminStepMat = new THREE.MeshStandardMaterial({ color: 0xdfe3e8, roughness: 0.72 });
[
  { width: 15.0, depth: 1.25, y: 0.12, z: 14.6 },
  { width: 14.0, depth: 1.25, y: 0.28, z: 15.85 },
  { width: 13.0, depth: 1.25, y: 0.44, z: 17.1 }
].forEach(step => {
  addBox(adminGroup, step.width, 0.24, step.depth, 0, step.y, step.z, adminStepMat);
});

// Two Parked White Sedans in front of Admin Block
[-11.5, 11.5].forEach((cx) => {
const car = new THREE.Group();
car.position.set(cx, 0, 18.5);
car.rotation.y = cx < 0 ? 0.35 : -0.35;
addBox(car, 1.9, 0.65, 4.2, 0, 0.52, 0, whiteWall);
addBox(car, 1.65, 0.55, 2.2, 0, 1.05, -0.2, glassMat);
adminGroup.add(car);
});

campusGroup.add(adminGroup);

// Left 5-Storey Academic Block (EC/EE Dept)
const acadBlock = new THREE.Group();
acadBlock.position.set(-48, 0, -155);
acadBlock.rotation.y = 0.35;
addBox(acadBlock, 18, 22, 46, 0, 11, 0, whiteWall);
[4.4, 8.8, 13.2, 17.6, 22.0].forEach((fy) => addBox(acadBlock, 18.8, 0.35, 46.8, 0, fy, 0, trimStone));
for (let wz = -18; wz <= 18; wz += 6) {
[2.4, 6.8, 11.2, 15.6, 20.0].forEach((wy) => addBox(acadBlock, 0.3, 2.2, 2.4, 9.05, wy, wz, glassMat));
}
campusGroup.add(acadBlock);

// ==========================================================================
// Ground navigation arrows removed; player movement is the navigation system.

// 6. ARTICULATED WALKING STUDENTS + REAL-TIME UPDATE & FLY-TO NAVIGATION
// ==========================================================================
const students = [];
const shirtCols = [0x1e4d8c, 0xd94848, 0xf2f4f7, 0x2b7a4b, 0x3b3f46];
const skinMat = new THREE.MeshStandardMaterial({ color: 0xc98e6b, roughness: 0.6 });
const hairMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1d, roughness: 0.85 });

for (let s = 0; s < 16; s++) {
const st = new THREE.Group();
const sMat = new THREE.MeshStandardMaterial({ color: shirtCols[s % shirtCols.length], roughness: 0.7 });
const pMat = new THREE.MeshStandardMaterial({ color: 0x232830, roughness: 0.8 });

const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.42, 6, 12), sMat);
torso.position.y = 1.12;
torso.castShadow = true;
st.add(torso);

const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 14), skinMat);
head.position.y = 1.62;
st.add(head);
const hair = new THREE.Mesh(new THREE.SphereGeometry(0.135, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), hairMat);
hair.position.y = 1.64;
st.add(hair);

const legGeo = new THREE.CapsuleGeometry(0.075, 0.62, 4, 10);
const legL = new THREE.Mesh(legGeo, pMat);
legL.position.set(-0.09, 0.42, 0);
st.add(legL);
const legR = new THREE.Mesh(legGeo, pMat);
legR.position.set(0.09, 0.42, 0);
st.add(legR);

const laneX = s % 2 === 0 ? -4.8 - (s % 4) : 4.8 + (s % 4);
const startZ = -12 - s * 6.5;
st.position.set(laneX, 0, startZ);
st.userData = { speed: 1.45 + (s % 3) * 0.3, dir: s % 2 === 0 ? -1 : 1, legL, legR, phase: s * 1.1 };
st.rotation.y = st.userData.dir === -1 ? Math.PI : 0;
campusGroup.add(st);
students.push(st);
}

let gatesOpen = true;
let elapsed = 0;

function toggleGates(forceOpen) {
  gatesOpen = typeof forceOpen === 'boolean' ? forceOpen : !gatesOpen;
  return gatesOpen;
}

function updateCampus(dt = 0.016) {
elapsed += dt;

// 1. Iron Gates Smooth Swing
gateLeaves.forEach((leaf) => {
const target = gatesOpen ? leaf.userData.openAngle : leaf.userData.closedAngle;
leaf.rotation.y += (target - leaf.rotation.y) * Math.min(1, dt * 4.5);
});

// 2. Waving Indian Flag
const pos = flagGeo.attributes.position;
for (let i = 0; i < pos.count; i++) {
const x = pos.getX(i) + 1.7;
pos.setZ(i, Math.sin(x * 2.2 - elapsed * 5.5) * 0.14 * (x / 3.4));
}
pos.needsUpdate = true;

// 3. Moving University Bus on NH-19 Highway
busGroup.position.x += 5.5 * dt;
if (busGroup.position.x > 160) busGroup.position.x = -160;

// 4. Walking Students
students.forEach((st) => {
st.position.z += st.userData.speed * st.userData.dir * dt;
const swing = Math.sin(elapsed * 6.5 + st.userData.phase) * 0.45;
st.userData.legL.rotation.x = swing;
st.userData.legR.rotation.x = -swing;
if (st.position.z < -118) {
st.userData.dir = 1;
st.rotation.y = 0;
} else if (st.position.z > -9) {
st.userData.dir = -1;
st.rotation.y = Math.PI;
}
});


}

function clampPlayerPosition(pos) {
  const radius = 0.46;
  pos.x = THREE.MathUtils.clamp(pos.x, -68.0, 68.0);
  pos.z = THREE.MathUtils.clamp(pos.z, -194.0, 60.0);

  // Camera/player exclusion helper. Height checks let camera fly above buildings.
  const resolveRect = (cx, cz, halfWidth, halfDepth, maxY = Infinity) => {
    if (Number.isFinite(pos.y) && pos.y > maxY) return;
    const minX = cx - halfWidth - radius;
    const maxX = cx + halfWidth + radius;
    const minZ = cz - halfDepth - radius;
    const maxZ = cz + halfDepth + radius;
    if (pos.x <= minX || pos.x >= maxX || pos.z <= minZ || pos.z >= maxZ) return;

    const options = [
      { distance: pos.x - minX, axis: "x", value: minX - 0.025 },
      { distance: maxX - pos.x, axis: "x", value: maxX + 0.025 },
      { distance: pos.z - minZ, axis: "z", value: minZ - 0.025 },
      { distance: maxZ - pos.z, axis: "z", value: maxZ + 0.025 }
    ];
    options.sort((a, b) => a.distance - b.distance);
    const nearest = options[0];
    pos[nearest.axis] = nearest.value;
  };

  const resolveOrientedRect = (cx, cz, halfWidth, halfDepth, angle, maxY = Infinity) => {
    if (Number.isFinite(pos.y) && pos.y > maxY) return;
    const dx = pos.x - cx;
    const dz = pos.z - cz;
    const c = Math.cos(angle);
    const sn = Math.sin(angle);
    let lx = c * dx - sn * dz;
    let lz = sn * dx + c * dz;
    const minX = -halfWidth - radius;
    const maxX = halfWidth + radius;
    const minZ = -halfDepth - radius;
    const maxZ = halfDepth + radius;
    if (lx <= minX || lx >= maxX || lz <= minZ || lz >= maxZ) return;

    const options = [
      { distance: lx - minX, axis: "x", value: minX - 0.025 },
      { distance: maxX - lx, axis: "x", value: maxX + 0.025 },
      { distance: lz - minZ, axis: "z", value: minZ - 0.025 },
      { distance: maxZ - lz, axis: "z", value: maxZ + 0.025 }
    ];
    options.sort((a, b) => a.distance - b.distance);
    const nearest = options[0];
    if (nearest.axis === "x") lx = nearest.value;
    else lz = nearest.value;
    pos.x = cx + c * lx + sn * lz;
    pos.z = cz - sn * lx + c * lz;
  };

  // Central raised avenue divider. The wider exclusion radius prevents the camera
  // from clipping the kerbs and keeps both carriageways independently walkable.
  if ((!Number.isFinite(pos.y) || pos.y < 12) &&
      pos.z <= -7.2 && pos.z >= -110.0 && Math.abs(pos.x) < 1.55) {
    pos.x = pos.x >= 0 ? 1.55 : -1.55;
  }

  // Closed iron gate leaves block player passage until the doors swing open.
  if (!gatesOpen && (!Number.isFinite(pos.y) || pos.y < 2.9) &&
      Math.abs(pos.z - 0.42) < radius + 0.08 &&
      Math.abs(pos.x) > 1.45 && Math.abs(pos.x) < 10.55) {
    pos.z = pos.z >= 0.42 ? 0.42 + radius + 0.08 : 0.42 - radius - 0.08;
  }

  // Main gate pillars + security structures (their full upper height is solid).
  resolveRect(-12.05, 0.0, 1.95, 1.29, 11.5);
  resolveRect(0.0, 0.0, 1.34, 1.29, 11.5);
  resolveRect(11.2, 0.0, 1.19, 1.29, 11.5);
  resolveRect(-8.6, -3.8, 1.65, 2.0, 5.0);
  resolveRect(8.6, -3.8, 1.65, 2.0, 5.0);

  // Cafeteria-1 and ATM/Bank walls; camera remain clear above roof height.
  resolveRect(-30.0, -28.0, 7.6, 9.6, 6.2);
  resolveRect(30.0, -88.0, 6.5, 8.5, 6.4);

  // Administrative central building and its angled wings.
  // The front steps remain walkable; the solid building footprint remains blocked.
  resolveRect(-8.5, -172.0, 3.5, 11.0, 24.0);
  resolveRect(8.5, -172.0, 3.5, 11.0, 24.0);
  resolveRect(-5.2, -159.8, 1.4, 2.4, 24.0);
  resolveRect(5.2, -159.8, 1.4, 2.4, 24.0);
  resolveRect(0.0, -180.4, 5.0, 2.6, 24.0);
  resolveOrientedRect(-21.0, -167.8, 11.6, 8.4, 0.38, 24.0);
  resolveOrientedRect(21.0, -167.8, 11.6, 8.4, -0.38, 24.0);
  resolveOrientedRect(-48.0, -155.0, 9.5, 23.5, 0.35, 24.0); // EC/EE academic block

  // Roundabout island / sandstone kerb.
  if (!Number.isFinite(pos.y) || pos.y < 20) {
    const dx = pos.x;
    const dz = pos.z - rz;
    const distance = Math.hypot(dx, dz);
    if (distance < 10.2) {
      if (distance > 0.001) {
        pos.x = (dx / distance) * 10.2;
        pos.z = rz + (dz / distance) * 10.2;
      } else {
        pos.x = 10.2;
        pos.z = rz;
      }
    }
  }

  pos.x = THREE.MathUtils.clamp(pos.x, -68.0, 68.0);
  pos.z = THREE.MathUtils.clamp(pos.z, -194.0, 60.0);
}

return { campusGroup, toggleGates, updateCampus, clampPlayerPosition, getGatesOpen: () => gatesOpen };
}

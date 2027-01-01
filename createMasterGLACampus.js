import * as THREE from 'three';

// ============================================================================
// 1. PROCEDURAL PBR TEXTURES & SIGNAGE GENERATORS
// ============================================================================
function createNoiseTexture(baseHex, variance, repeatX = 1, repeatY = 1) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const base = new THREE.Color(baseHex);
  const imgData = ctx.createImageData(size, size);

  for (let i = 0; i < imgData.data.length; i += 4) {
    const n = (Math.random() - 0.5) * variance;
    imgData.data[i] = Math.min(255, Math.max(0, base.r * 255 + n));
    imgData.data[i + 1] = Math.min(255, Math.max(0, base.g * 255 + n));
    imgData.data[i + 2] = Math.min(255, Math.max(0, base.b * 255 + n));
    imgData.data[i + 3] = 255;
  }
  ctx.putImageData(imgData, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  return tex;
}

function createGraniteTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#171b21';
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 3400; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? '#2d3540' : '#0c0e12';
    ctx.fillRect(Math.random() * size, Math.random() * size, 2, 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function createSignTexture(bgColor, textColor, borderColor, lines, fontSize = 54, w = 1024, h = 512) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, w, h);
  if (borderColor) {
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 14;
    ctx.strokeRect(16, 16, w - 32, h - 32);
  }
  ctx.fillStyle = textColor;
  ctx.font = `bold ${fontSize}px Arial, Helvetica, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const startY = h / 2 - ((lines.length - 1) * (fontSize * 1.32)) / 2;
  lines.forEach((line, idx) => ctx.fillText(line, w / 2, startY + idx * (fontSize * 1.32)));
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 8;
  return tex;
}

function createIndianFlagTexture() {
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
  // Ashoka Chakra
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
// 2. SKY DOME & DAYLIGHT RENDERER SETUP
// ============================================================================
export function setupMasterEnvironment(scene, renderer) {
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const skyCanvas = document.createElement('canvas');
  skyCanvas.width = 32;
  skyCanvas.height = 512;
  const sCtx = skyCanvas.getContext('2d');
  const grad = sCtx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, '#4f8ec9');
  grad.addColorStop(0.42, '#a8cce8');
  grad.addColorStop(0.55, '#e3ecf5');
  grad.addColorStop(1.0, '#d5dee6');
  sCtx.fillStyle = grad;
  sCtx.fillRect(0, 0, 32, 512);

  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(380, 32, 24),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(skyCanvas), side: THREE.BackSide, depthWrite: false })
  );
  scene.add(skyDome);
  scene.fog = new THREE.FogExp2(0xdce7f2, 0.0042);

  const hemiLight = new THREE.HemisphereLight(0xf6faff, 0x6f7566, 0.95);
  hemiLight.position.set(0, 70, 0);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfffaf0, 2.05);
  sunLight.position.set(42, 62, 48);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 260;
  const d = 75;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.0004;
  scene.add(sunLight);
}

// ============================================================================
// 3. EXACT GLA UNIVERSITY CAMPUS BUILDER (FROM AERIAL & 360° PHOTO DATA)
// ============================================================================
export function createMasterGLACampus() {
  const campusGroup = new THREE.Group();
  campusGroup.name = 'GLA_University_Mathura_Exact_3D';

  // --- PBR Material Library ---
  const stuccoBump = createNoiseTexture('#808080', 28, 4, 4);
  const graniteMap = createGraniteTexture();
  const roadTex = createNoiseTexture('#cfc9be', 18, 28, 52);
  const asphaltTex = createNoiseTexture('#3a3d42', 22, 40, 10);
  const grassTex = createNoiseTexture('#386629', 32, 60, 60);

  const whiteConcrete = new THREE.MeshStandardMaterial({ color: 0xf8f9fb, bumpMap: stuccoBump, bumpScale: 0.012, roughness: 0.75 });
  const trimConcrete = new THREE.MeshStandardMaterial({ color: 0xe3e6ec, bumpMap: stuccoBump, bumpScale: 0.01, roughness: 0.7 });
  const blackGranite = new THREE.MeshStandardMaterial({ map: graniteMap, bumpMap: graniteMap, bumpScale: 0.006, roughness: 0.2, metalness: 0.28 });
  const graniteGroove = new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.4, metalness: 0.2 });
  const ironBlue = new THREE.MeshStandardMaterial({ color: 0x244975, roughness: 0.34, metalness: 0.72 });
  const signBlue3D = new THREE.MeshStandardMaterial({ color: 0x0a41b5, roughness: 0.25, metalness: 0.48 });
  const roadMat = new THREE.MeshStandardMaterial({ map: roadTex, bumpMap: roadTex, bumpScale: 0.01, roughness: 0.88 });
  const highwayMat = new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 0.9 });
  const jointMat = new THREE.MeshStandardMaterial({ color: 0x8a8882, roughness: 0.95 });
  const grassMat = new THREE.MeshStandardMaterial({ map: grassTex, bumpMap: grassTex, bumpScale: 0.025, roughness: 0.92 });
  const kerbGreen = new THREE.MeshStandardMaterial({ color: 0x16874b, roughness: 0.55 });
  const kerbWhite = new THREE.MeshStandardMaterial({ color: 0xf4f6f8, roughness: 0.6 });
  const hedgeMat = new THREE.MeshStandardMaterial({ color: 0x275922, roughness: 0.88 });
  const redSandstone = new THREE.MeshStandardMaterial({ color: 0x9c4535, roughness: 0.68 });
  const domeBrown = new THREE.MeshStandardMaterial({ color: 0x9e7456, roughness: 0.55, metalness: 0.15 });
  const boothGreenRoof = new THREE.MeshStandardMaterial({ color: 0x0b7a43, roughness: 0.38, metalness: 0.32 });
  const woodDoorMat = new THREE.MeshStandardMaterial({ color: 0x9c5a2b, roughness: 0.55 });
  const redFireMat = new THREE.MeshStandardMaterial({ color: 0xd91e1e, roughness: 0.28, metalness: 0.5 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x1a334d, roughness: 0.14, metalness: 0.88 });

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
  // 1. ENDLESS GROUND, NH-19 HIGHWAY OUTSIDE & DIVIDED DUAL-LANE AVENUE INSIDE
  // ==========================================================================
  const groundPlane = new THREE.Mesh(new THREE.PlaneGeometry(750, 750), grassMat);
  groundPlane.rotation.x = -Math.PI / 2;
  groundPlane.position.y = -0.06;
  groundPlane.receiveShadow = true;
  campusGroup.add(groundPlane);

  // Outer Entrance Plaza & NH-19 Mathura-Delhi Highway (Z = +12 to +48)
  addBox(campusGroup, 42.0, 0.1, 14.0, 0, -0.01, 6.0, roadMat);
  addBox(campusGroup, 450.0, 0.12, 22.0, 0, 0.0, 26.0, highwayMat);
  addBox(campusGroup, 450.0, 0.25, 0.8, 0, 0.12, 26.0, kerbWhite); // Highway median

  // University Bus on NH-19 Highway (seen in Aerial View 1)
  const busGroup = new THREE.Group();
  busGroup.position.set(-14, 0, 21.5);
  addBox(busGroup, 10.5, 2.6, 2.5, 0, 1.65, 0, whiteConcrete);
  addBox(busGroup, 10.55, 0.55, 2.55, 0, 1.1, 0, ironBlue);
  addBox(busGroup, 9.2, 0.95, 2.56, 0.2, 2.15, 0, glassMat);
  [-3.4, 3.4].forEach((wx) => {
    [-1.15, 1.15].forEach((wz) => {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.35, 16), blackGranite);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(wx, 0.48, wz);
      busGroup.add(wheel);
    });
  });
  campusGroup.add(busGroup);

  // Roadside kiosks on NH-19: low-poly stalls with awnings and readable signs.
  const stallCounterMat = new THREE.MeshStandardMaterial({ color: 0x8a5934, roughness: 0.84 });
  const stallPostMat = new THREE.MeshStandardMaterial({ color: 0xd7d5cd, roughness: 0.82 });
  const addRoadsideStall = (px, pz, title, roofColor = 0x1c486f) => {
    const stall = new THREE.Group();
    stall.position.set(px, 0, pz);
    const roof = new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.72 });
    addBox(stall, 5.0, 0.18, 3.4, 0, 3.0, 0, roof);
    addBox(stall, 4.45, 1.15, 2.8, 0, 0.8, 0, stallCounterMat);
    [-2.15, 2.15].forEach((x) => {
      [-1.25, 1.25].forEach((z) => addBox(stall, 0.12, 2.9, 0.12, x, 1.45, z, stallPostMat));
    });
    addBox(stall, 4.15, 0.12, 0.16, 0, 2.35, 1.44, stallPostMat);
    const signTex = createSignTexture("#10242a", "#ffffff", "#e9c77b", [title], 58, 1024, 256);
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(3.6, 0.9),
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.62 })
    );
    sign.position.set(0, 2.72, 1.54);
    stall.add(sign);
    campusGroup.add(stall);
  };
  addRoadsideStall(27, 40.5, "TEA & SNACKS", 0x176b50);
  addRoadsideStall(-31, 40.5, "FRESH JUICE", 0x9a4a28);

  // Main Dual-Lane Concrete Avenue from Gate (Z = 0) to Roundabout Plaza (Z = -108)
  addBox(campusGroup, 26.0, 0.1, 114.0, 0, -0.01, -55.0, roadMat);
  for (let jx = -12; jx <= 12; jx += 3) addBox(campusGroup, 0.04, 0.105, 112.0, jx, -0.01, -55.0, jointMat);
  for (let jz = -108; jz <= 10; jz += 3) addBox(campusGroup, 26.0, 0.105, 0.04, 0, -0.01, jz, jointMat);

// --- ICONIC CENTRAL DIVIDER PLANTER WITH GREEN/WHITE KERBS & DOUBLE-ARM STREETLIGHTS ---
// Starts just behind the speed breaker (Z = -9) and runs straight to Z = -103!
const dividerStartZ = -9.5;
const dividerEndZ = -103.5;
const dividerLen = Math.abs(dividerEndZ - dividerStartZ);
const dividerCenterZ = (dividerStartZ + dividerEndZ) / 2;

// Raised planter box
addBox(campusGroup, 1.7, 0.42, dividerLen, 0, 0.21, dividerCenterZ, grassMat);
// Rounded end caps at both ends of the central divider
[dividerStartZ, dividerEndZ].forEach((capZ) => {
const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.42, 20), kerbWhite);
cap.position.set(0, 0.21, capZ);
campusGroup.add(cap);
});

// Alternating Green & White Kerb Stones along Central Divider & Both Outer Road Edges
let kIdx = 0;
for (let kz = dividerStartZ; kz >= dividerEndZ; kz -= 1.0) {
const kMat = kIdx % 2 === 0 ? kerbGreen : kerbWhite;
addBox(campusGroup, 0.18, 0.46, 0.96, -0.88, 0.23, kz, kMat);
addBox(campusGroup, 0.18, 0.46, 0.96, 0.88, 0.23, kz, kMat);
kIdx++;
}
// Trimmed flowering hedge inside central divider
addBox(campusGroup, 1.25, 0.48, dividerLen - 1.0, 0, 0.56, dividerCenterZ, hedgeMat);

// Outer Road Kerbs (Green & White) + Trimmed Roadside Hedges (Z = -7 to -104)
let okIdx = 0;
for (let kz = -7.0; kz >= -104.0; kz -= 1.0) {
const kMat = okIdx % 2 === 0 ? kerbGreen : kerbWhite;
addBox(campusGroup, 0.35, 0.34, 0.96, -13.15, 0.17, kz, kMat);
addBox(campusGroup, 0.35, 0.34, 0.96, 13.15, 0.17, kz, kMat);
okIdx++;
}
addBox(campusGroup, 0.95, 0.72, 96.0, -13.9, 0.36, -55.5, hedgeMat);
addBox(campusGroup, 0.95, 0.72, 96.0, 13.9, 0.36, -55.5, hedgeMat);

// Double-Arm Street Light Poles along Central Divider (Exact match to Ground Photo!)
const poleSteel = new THREE.MeshStandardMaterial({ color: 0x3b424c, roughness: 0.35, metalness: 0.75 });
const lampGlow = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff3cc, emissiveIntensity: 0.8 });
for (let lz = -16; lz >= -96; lz -= 20) {
addBox(campusGroup, 0.16, 6.8, 0.16, 0, 3.4, lz, poleSteel);
addBox(campusGroup, 2.6, 0.1, 0.1, 0, 6.75, lz, poleSteel);
[-1.25, 1.25].forEach((armX) => addBox(campusGroup, 0.55, 0.12, 0.24, armX, 6.68, lz, lampGlow));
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
[0.7, 1.4, 2.1, 2.82].forEach((gy) => addBox(gateSection, pw + 0.24, 0.055, pillarDepth + 0.24, px, gy, 0, graniteGroove));
addBox(gateSection, pw, 4.75, pillarDepth, px, 5.22, 0, whiteConcrete);
addBox(gateSection, pw - 0.55, 4.15, pillarDepth + 0.08, px, 5.22, 0, trimConcrete);
addBox(gateSection, pw + 0.38, 0.26, pillarDepth + 0.38, px, 7.48, 0, trimConcrete);
});

[-9.8, -1.55, 1.55, 9.8].forEach((bx) => {
addBox(gateSection, 0.95, 0.42, pillarDepth - 0.1, bx, 7.36, 0, whiteConcrete);
addBox(gateSection, 0.58, 0.42, pillarDepth - 0.1, bx + (bx < 0 ? 0.16 : -0.16), 6.96, 0, whiteConcrete);
});

addBox(gateSection, 26.2, 0.25, pillarDepth + 0.32, 0, 7.72, 0, trimConcrete);
addBox(gateSection, 25.8, 1.88, pillarDepth + 0.1, 0, 8.76, 0, whiteConcrete);
addBox(gateSection, 26.5, 0.22, pillarDepth + 0.48, 0, 9.78, 0, trimConcrete);
addBox(gateSection, 27.0, 0.26, pillarDepth + 0.7, 0, 10.02, 0, whiteConcrete);
[-5.5, 0.0, 5.5].forEach((fx) => addBox(gateSection, 0.68, 0.36, 0.36, fx, 10.32, 0, trimConcrete));

// True 3D Extruded "GLA UNIVERSITY" Text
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

// Left Guard Room, Wooden Door, Red Fire Extinguishers & Perimeter Wall
addBox(gateSection, 1.8, 2.85, 2.3, -13.1, 1.425, 0, whiteConcrete);
addBox(gateSection, 0.85, 2.05, 0.08, -13.1, 1.05, 1.16, woodDoorMat);
[-0.35, 0.35].forEach((fz) => {
const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.65, 16), redFireMat);
cyl.position.set(-10.02, 1.35, fz);
gateSection.add(cyl);
});

// Animated Blue Arched Iron Gates
const gateLeaves = [];
const buildGateLeaf = (width, height, hx, hy, hz, openAngleDeg, closedAngleDeg) => {
const leaf = new THREE.Group();
leaf.position.set(hx, hy, hz);
leaf.userData = { openAngle: THREE.MathUtils.degToRad(openAngleDeg), closedAngle: THREE.MathUtils.degToRad(closedAngleDeg) };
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

// Right Security Guard Booth & Welcome Sign
addBox(gateSection, 2.7, 2.55, 3.4, 8.6, 1.275, -4.4, whiteConcrete);
addBox(gateSection, 3.3, 0.16, 4.0, 8.6, 2.68, -4.4, boothGreenRoof, 0, 0, THREE.MathUtils.degToRad(9));
const welcomeTex = createSignTexture('#12161f', '#ffffff', '#ffffff', ['WELCOME', 'TO', 'GLA UNIVERSITY'], 62);
const welcomeSign = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.85), new THREE.MeshStandardMaterial({ map: welcomeTex, roughness: 0.4 }));
welcomeSign.position.set(8.6, 1.85, -2.68);
gateSection.add(welcomeSign);

// Speed Breaker just behind Gate
const sbYellow = new THREE.MeshStandardMaterial({ color: 0xebbc14, roughness: 0.55 });
const sbBlack = new THREE.MeshStandardMaterial({ color: 0x1c1e22, roughness: 0.55 });
let sbIdx = 0;
for (let sbx = -10.2; sbx <= 10.2; sbx += 0.78) {
addBox(gateSection, 0.76, 0.12, 0.55, sbx, 0.08, -6.2, sbIdx % 2 === 0 ? sbYellow : sbBlack);
sbIdx++;
}
campusGroup.add(gateSection);

// ==========================================================================
// 3. PALM TREES, TOPIARY SPHERES & CAMPUS BUILDINGS (CAFETERIA-1, ATM, EC/EE BLOCK)
// ==========================================================================
const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c432e, roughness: 0.9 });
const palmLeafMat = new THREE.MeshStandardMaterial({ color: 0x26632b, roughness: 0.75, side: THREE.DoubleSide });

const createPalmTree = (px, pz, height = 8.2) => {
const palm = new THREE.Group();
palm.position.set(px, 0, pz);
const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.32, height, 10), trunkMat);
trunk.position.y = height / 2;
trunk.castShadow = true;
palm.add(trunk);

// 10 Arching Palm Fronds
for (let f = 0; f < 10; f++) {
const angle = (f / 10) * Math.PI * 2;
const frond = new THREE.Mesh(new THREE.ConeGeometry(0.65, 3.2, 5), palmLeafMat);
frond.position.set(Math.cos(angle) * 1.2, height - 0.1, Math.sin(angle) * 1.2);
frond.rotation.z = -Math.PI / 3;
frond.rotation.y = -angle;
frond.castShadow = true;
palm.add(frond);
}
campusGroup.add(palm);
};

// Line both lawns with Palm Trees (exact match to Aerial & Ground Photos!)
for (let pz = -14; pz >= -98; pz -= 12) {
createPalmTree(-16.8, pz, 8.0 + (Math.abs(pz) % 3) * 0.6);
createPalmTree(16.8, pz, 8.2 + ((Math.abs(pz) + 1) % 3) * 0.6);
}

// Left Side: Cafeteria-1 Building (Seen in Aerial View 1 at Z = -28, X = -28)
const cafeGroup = new THREE.Group();
cafeGroup.position.set(-28, 0, -28);
addBox(cafeGroup, 14, 4.5, 18, 0, 2.25, 0, whiteConcrete);
addBox(cafeGroup, 15.2, 0.5, 19.2, 0, 4.75, 0, redSandstone);
const cafeSign = new THREE.Mesh(
new THREE.PlaneGeometry(5.5, 1.1),
new THREE.MeshStandardMaterial({ map: createSignTexture('#0e7542', '#ffffff', '#ffffff', ['CAFETERIA - 1'], 72, 1024, 256) })
);
cafeSign.position.set(7.05, 3.6, 0);
cafeSign.rotation.y = Math.PI / 2;
cafeGroup.add(cafeSign);
campusGroup.add(cafeGroup);

// Right Side: Front ATM & Student Center Building (Seen in Aerial View 2 at Z = -85, X = +28)
const atmGroup = new THREE.Group();
atmGroup.position.set(28, 0, -85);
addBox(atmGroup, 12, 4.8, 16, 0, 2.4, 0, whiteConcrete);
addBox(atmGroup, 13, 0.45, 17, 0, 4.95, 0, redSandstone);
const atmSign = new THREE.Mesh(
new THREE.PlaneGeometry(5.0, 1.1),
new THREE.MeshStandardMaterial({ map: createSignTexture('#0b43b8', '#ffffff', '#ffffff', ['CAMPUS ATM & BANK'], 62, 1024, 256) })
);
atmSign.position.set(-6.05, 3.8, 0);
atmSign.rotation.y = -Math.PI / 2;
atmGroup.add(atmSign);
campusGroup.add(atmGroup);

// ==========================================================================
// 4. ICONIC RED-SANDSTONE SPIRAL ROUNDABOUT & OCTAGONAL ADMIN BLOCK (Z = -132 to -185)
// ==========================================================================
const rz = -132;
const plazaDisc = new THREE.Mesh(new THREE.CylinderGeometry(32, 32, 0.12, 48), roadMat);
plazaDisc.position.set(0, -0.01, rz);
plazaDisc.receiveShadow = true;
campusGroup.add(plazaDisc);
addBox(campusGroup, 180, 0.1, 22, 0, -0.01, rz, roadMat);

// Black Granite Outer Ring + Colorful Flower Pots (Exact match to Photo 3 & 6!)
const outerRing = new THREE.Mesh(new THREE.CylinderGeometry(9.2, 9.5, 0.38, 48), blackGranite);
outerRing.position.set(0, 0.19, rz);
outerRing.receiveShadow = true;
campusGroup.add(outerRing);

// Red Sandstone Tiered Spiral Petals inside Roundabout
const innerDisc = new THREE.Mesh(new THREE.CylinderGeometry(8.6, 8.6, 0.42, 48), grassMat);
innerDisc.position.set(0, 0.21, rz);
campusGroup.add(innerDisc);

for (let p = 0; p < 8; p++) {
const a = (p / 8) * Math.PI * 2;
const petal = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.55, 6.2), redSandstone);
petal.position.set(Math.cos(a) * 4.5, 0.45, rz + Math.sin(a) * 4.5);
petal.rotation.y = -a + 0.45;
petal.castShadow = true;
campusGroup.add(petal);
}
const centerPedestal = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.4, 0.95, 32), redSandstone);
centerPedestal.position.set(0, 0.48, rz);
campusGroup.add(centerPedestal);

// Colorful Flower Pots around Roundabout Perimeter
const potColors = [0xd9383a, 0xf2b705, 0x16874b, 0x1e6bb8];
for (let fp = 0; fp < 20; fp++) {
const a = (fp / 20) * Math.PI * 2;
const potMat = new THREE.MeshStandardMaterial({ color: potColors[fp % 4], roughness: 0.6 });
const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.45, 12), potMat);
pot.position.set(Math.cos(a) * 9.6, 0.22, rz + Math.sin(a) * 9.6);
campusGroup.add(pot);
}

// --- OCTAGONAL GLA ADMINISTRATIVE BLOCK WITH CENTRAL DOME & WAVING INDIAN FLAG ---
const adminGroup = new THREE.Group();
adminGroup.position.set(0, 0, -172);

// 3-Sided Angled Octagonal Facade (Center + Left Angled Wing + Right Angled Wing)
addBox(adminGroup, 24, 15.0, 22, 0, 7.5, 0, whiteConcrete);
addBox(adminGroup, 25, 0.5, 23, 0, 15.2, 0, trimConcrete);

[-21, 21].forEach((wx) => {
const sideAngle = wx < 0 ? 0.38 : -0.38;
const wing = new THREE.Group();
wing.position.set(wx, 0, 4.2);
wing.rotation.y = sideAngle;
addBox(wing, 22, 14.5, 16, 0, 7.25, 0, whiteConcrete);
[4.8, 9.6, 14.6].forEach((fy) => addBox(wing, 22.8, 0.35, 16.8, 0, fy, 0, trimConcrete));
for (let col = -7.5; col <= 7.5; col += 5.0) {
[2.6, 7.4, 12.2].forEach((wy) => {
addBox(wing, 2.4, 2.6, 0.25, col, wy, 8.05, trimConcrete);
addBox(wing, 2.0, 2.2, 0.3, col, wy, 8.1, glassMat);
});
}
adminGroup.add(wing);
});

// Central Brown Hemispherical Dome on Rooftop (Seen in Aerial View 2!)
const dome = new THREE.Mesh(new THREE.SphereGeometry(6.8, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2), domeBrown);
dome.position.set(0, 15.3, -1.5);
adminGroup.add(dome);

// Hollow rounded central entrance arch: extruded ring with an actual walk-through opening.
const archShape = new THREE.Shape();
archShape.moveTo(-6.25, 0);
archShape.lineTo(-6.25, 6.25);
archShape.absarc(0, 6.25, 6.25, Math.PI, 0, true);
archShape.lineTo(6.25, 0);
archShape.lineTo(-6.25, 0);
const archOpening = new THREE.Path();
archOpening.moveTo(4.2, 0.08);
archOpening.lineTo(4.2, 5.95);
archOpening.absarc(0, 5.95, 4.2, 0, Math.PI, false);
archOpening.lineTo(-4.2, 0.08);
archOpening.lineTo(4.2, 0.08);
archShape.holes.push(archOpening);
const archGeometry = new THREE.ExtrudeGeometry(archShape, {
  depth: 4.5,
  bevelEnabled: true,
  bevelSegments: 2,
  steps: 1,
  bevelSize: 0.08,
  bevelThickness: 0.08
});
const entranceArch = new THREE.Mesh(archGeometry, whiteConcrete);
entranceArch.position.set(0, 0, 9.55);
entranceArch.castShadow = true;
entranceArch.receiveShadow = true;
adminGroup.add(entranceArch);

// GLA crest medallion above the open arch.
const crestCanvas = document.createElement("canvas");
crestCanvas.width = 512;
crestCanvas.height = 512;
const crestCtx = crestCanvas.getContext("2d");
crestCtx.clearRect(0, 0, 512, 512);
crestCtx.fillStyle = "#0b3d73";
crestCtx.beginPath();
crestCtx.arc(256, 256, 218, 0, Math.PI * 2);
crestCtx.fill();
crestCtx.strokeStyle = "#d7b66b";
crestCtx.lineWidth = 18;
crestCtx.stroke();
crestCtx.fillStyle = "#ffffff";
crestCtx.font = "bold 142px Arial, sans-serif";
crestCtx.textAlign = "center";
crestCtx.textBaseline = "middle";
crestCtx.fillText("GLA", 256, 250);
crestCtx.font = "bold 38px Arial, sans-serif";
crestCtx.fillText("UNIVERSITY", 256, 340);
const crestTexture = new THREE.CanvasTexture(crestCanvas);
crestTexture.colorSpace = THREE.SRGBColorSpace;
const crest = new THREE.Mesh(
  new THREE.CircleGeometry(1.28, 48),
  new THREE.MeshStandardMaterial({ map: crestTexture, roughness: 0.42, metalness: 0.18 })
);
crest.position.set(0, 10.9, 14.18);
adminGroup.add(crest);
const crestRim = new THREE.Mesh(new THREE.TorusGeometry(1.34, 0.075, 10, 48), domeBrown);
crestRim.position.copy(crest.position);
adminGroup.add(crestRim);

// Flagpole & Waving Indian National Flag above Central Arch!
addBox(adminGroup, 0.14, 7.5, 0.14, 0, 19.2, 12.2, poleSteel);
const flagGeo = new THREE.PlaneGeometry(3.4, 2.2, 16, 10);
const flagMat = new THREE.MeshStandardMaterial({ map: createIndianFlagTexture(), side: THREE.DoubleSide, roughness: 0.55 });
const indianFlag = new THREE.Mesh(flagGeo, flagMat);
indianFlag.position.set(1.75, 21.6, 12.2);
adminGroup.add(indianFlag);

campusGroup.add(adminGroup);

// Rooftop parapet slots along the central administrative facade.
const parapetSlotMat = new THREE.MeshStandardMaterial({ color: 0xd1d6dc, roughness: 0.72 });
for (let sx = -10.5; sx <= 10.5; sx += 2.1) {
  addBox(adminGroup, 0.72, 0.42, 0.18, sx, 15.45, -11.15, parapetSlotMat);
}

// Two parked VIP cars on the administrative plaza, outside the roundabout island.
const createVipCar = (px, pz, paintHex) => {
  const car = new THREE.Group();
  const paint = new THREE.MeshStandardMaterial({ color: paintHex, roughness: 0.3, metalness: 0.55 });
  const rubber = new THREE.MeshStandardMaterial({ color: 0x17191d, roughness: 0.94 });
  const trim = new THREE.MeshStandardMaterial({ color: 0xb7c0c8, roughness: 0.3, metalness: 0.75 });
  addBox(car, 4.25, 1.05, 7.1, 0, 0.92, 0, paint);
  addBox(car, 3.48, 1.24, 3.72, 0, 2.02, -0.12, glassMat);
  addBox(car, 3.95, 0.16, 6.9, 0, 1.48, 0, trim);
  [-1.82, 1.82].forEach((wx) => {
    [-2.25, 2.25].forEach((wz) => {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.34, 20), rubber);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.53, wz);
      car.add(wheel);
    });
  });
  addBox(car, 0.18, 0.32, 0.5, -1.8, 1.05, 3.58, trim);
  addBox(car, 0.18, 0.32, 0.5, 1.8, 1.05, 3.58, trim);
  car.position.set(px, 0, pz);
  campusGroup.add(car);
};
createVipCar(-15.5, -151.5, 0x202832);
createVipCar(15.5, -151.5, 0x8e2630);

// Landscaped green fields to the right of the administrative precinct.
const rightFields = new THREE.Group();
rightFields.position.set(62, 0, -158);
addBox(rightFields, 58, 0.08, 76, 0, -0.01, 0, grassMat);
const fieldRowMat = new THREE.MeshStandardMaterial({ color: 0x477b32, roughness: 0.96 });
for (let fz = -30; fz <= 30; fz += 10) {
  addBox(rightFields, 52, 0.06, 0.34, 0, 0.06, fz, fieldRowMat);
}
campusGroup.add(rightFields);

// Left 5-Storey Academic Block (EC/EE Dept - Seen in Photo 3 & 6 on Left)
const acadBlock = new THREE.Group();
acadBlock.position.set(-48, 0, -155);
acadBlock.rotation.y = 0.35;
addBox(acadBlock, 18, 22, 46, 0, 11, 0, whiteConcrete);
[4.4, 8.8, 13.2, 17.6, 22.1].forEach((fy) => addBox(acadBlock, 18.8, 0.35, 46.8, 0, fy, 0, trimConcrete));
for (let wz = -18; wz <= 18; wz += 6) {
[2.4, 6.8, 11.2, 15.6, 20.0].forEach((wy) => addBox(acadBlock, 0.3, 2.2, 2.4, 9.05, wy, wz, glassMat));
}
campusGroup.add(acadBlock);

// ==========================================================================
// 5. ANIMATED WALKING STUDENTS + REAL-TIME UPDATE & COLLISION SYSTEM
// ==========================================================================
const students = [];
const shirtColors = [0x1e4d8c, 0xd94848, 0xf2f4f7, 0x2b7a4b, 0x3b3f46];
for (let s = 0; s < 14; s++) {
const st = new THREE.Group();
const sMat = new THREE.MeshStandardMaterial({ color: shirtColors[s % shirtColors.length], roughness: 0.75 });
const pMat = new THREE.MeshStandardMaterial({ color: 0x22262e, roughness: 0.85 });
addBox(st, 0.32, 0.82, 0.2, 0, 0.41, 0, pMat);
addBox(st, 0.38, 0.6, 0.22, 0, 1.12, 0, sMat);
const head = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 12), new THREE.MeshStandardMaterial({ color: 0xc98e6b }));
head.position.set(0, 1.54, 0);
st.add(head);

const laneX = s % 2 === 0 ? -4.5 - (s % 4) : 4.5 + (s % 4);
const startZ = -12 - s * 7.5;
st.position.set(laneX, 0, startZ);
st.userData = { speed: 1.4 + (s % 3) * 0.35, dir: s % 2 === 0 ? -1 : 1 };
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

// 1. Smooth Iron Gate Swing
gateLeaves.forEach((leaf) => {
const target = gatesOpen ? leaf.userData.openAngle : leaf.userData.closedAngle;
leaf.rotation.y += (target - leaf.rotation.y) * Math.min(1, dt * 4.5);
});

// 2. Waving Indian National Flag Vertex Animation
const pos = flagGeo.attributes.position;
for (let i = 0; i < pos.count; i++) {
const x = pos.getX(i) + 1.7;
const wave = Math.sin(x * 2.2 - elapsed * 5.5) * 0.14 * (x / 3.4);
pos.setZ(i, wave);
}
pos.needsUpdate = true;

// 3. Students Walking along Both Lanes of the Avenue
students.forEach((st) => {
st.position.z += st.userData.speed * st.userData.dir * dt;
if (st.position.z < -118) {
st.userData.dir = 1;
st.rotation.y = 0;
} else if (st.position.z > -8) {
st.userData.dir = -1;
st.rotation.y = Math.PI;
}
});
}

function clampPlayerPosition(pos) {
  const playerRadius = 0.55;

  // Keep the player on the campus entrance avenue, roundabout disc and outer entry surface.
  pos.x = THREE.MathUtils.clamp(pos.x, -12.4, 12.4);
  pos.z = THREE.MathUtils.clamp(pos.z, -152.0, 38.0);

  // Central raised divider: maintain a player-sized clearance in either lane.
  if (pos.z <= dividerStartZ + 0.3 && pos.z >= dividerEndZ - 0.3 && Math.abs(pos.x) < 1.7) {
    pos.x = pos.x >= 0 ? 1.7 : -1.7;
  }

  // Main gate's three structural pillars. The two side bays remain traversable.
  if (pos.z >= -1.45 && pos.z <= 1.45) {
    if (Math.abs(pos.x) < 1.8) pos.x = pos.x >= 0 ? 1.8 : -1.8;
    if (pos.x > 9.45 && pos.x < 12.4) pos.x = 9.45;
    if (pos.x < -9.45 && pos.x > -12.4) pos.x = -9.45;
  }

  // Right-side security booth.
  const boothMinX = 7.25 - playerRadius;
  const boothMaxX = 9.95 + playerRadius;
  const boothMinZ = -6.1 - playerRadius;
  const boothMaxZ = -2.7 + playerRadius;
  if (pos.x >= boothMinX && pos.x <= boothMaxX && pos.z >= boothMinZ && pos.z <= boothMaxZ) {
    const leftDistance = Math.abs(pos.x - boothMinX);
    const rightDistance = Math.abs(boothMaxX - pos.x);
    pos.x = leftDistance <= rightDistance ? boothMinX - 0.02 : boothMaxX + 0.02;
    pos.x = THREE.MathUtils.clamp(pos.x, -12.4, 12.4);
  }

  // Keep clear of the planted roundabout center and its outer kerb.
  const dx = pos.x;
  const dz = pos.z - rz;
  const dist = Math.hypot(dx, dz);
  const islandClearance = 10.0 + playerRadius;
  if (dist < islandClearance) {
    if (dist > 0.001) {
      pos.x = (dx / dist) * islandClearance;
      pos.z = rz + (dz / dist) * islandClearance;
    } else {
      pos.x = islandClearance;
      pos.z = rz;
    }
  }

  // The z limit keeps the player in front of the administrative block facade.
  pos.x = THREE.MathUtils.clamp(pos.x, -12.4, 12.4);
  pos.z = THREE.MathUtils.clamp(pos.z, -152.0, 38.0);
}

return { campusGroup, toggleGates, updateCampus, clampPlayerPosition, getGatesOpen: () => gatesOpen };
}

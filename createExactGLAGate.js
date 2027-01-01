import * as THREE from 'three';

function createNoiseTexture(baseHex, variation, repeatX = 1, repeatY = 1) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const base = new THREE.Color(baseHex);
  const imgData = ctx.createImageData(size, size);

  for (let i = 0; i < imgData.data.length; i += 4) {
    const n = (Math.random() - 0.5) * variation;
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
  return tex;
}

function createSignboardTexture(bgColor, textColor, borderColor, lines, fontSize = 54) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  if (borderColor) {
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 14;
    ctx.strokeRect(18, 18, canvas.width - 36, canvas.height - 36);
  }
  ctx.fillStyle = textColor;
  ctx.font = `bold ${fontSize}px Arial, Helvetica, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const startY = canvas.height / 2 - ((lines.length - 1) * (fontSize * 1.35)) / 2;
  lines.forEach((line, idx) => {
    ctx.fillText(line, canvas.width / 2, startY + idx * (fontSize * 1.35));
  });
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 8;
  return tex;
}

export function setupRealisticEnvironment(scene, renderer) {
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  scene.background = new THREE.Color(0xdbe7f2);
  scene.fog = new THREE.FogExp2(0xdbe7f2, 0.0068);

  const hemiLight = new THREE.HemisphereLight(0xffffff, 0x7d8275, 0.9);
  hemiLight.position.set(0, 50, 0);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfffaf0, 1.9);
  sunLight.position.set(32, 48, 36);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 1;
  sunLight.shadow.camera.far = 180;
  const d = 45;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);
}

export function createExactGLAGate() {
  const gateGroup = new THREE.Group();
  gateGroup.name = 'GLA_University_First_Gate_Final';

  // 1. PBR materials
  const stuccoBump = createNoiseTexture('#808080', 32, 4, 4);
  const graniteTex = createNoiseTexture('#1d2229', 24, 3, 3);
  const roadTex = createNoiseTexture('#cfccc4', 16, 24, 40);
  const grassTex = createNoiseTexture('#355e28', 28, 40, 40);

  const whiteConcrete = new THREE.MeshStandardMaterial({ color: 0xf7f8fa, bumpMap: stuccoBump, bumpScale: 0.014, roughness: 0.78 });
  const trimConcrete = new THREE.MeshStandardMaterial({ color: 0xe4e7ed, bumpMap: stuccoBump, bumpScale: 0.01, roughness: 0.72 });
  const blackGranite = new THREE.MeshStandardMaterial({ map: graniteTex, bumpMap: graniteTex, bumpScale: 0.008, roughness: 0.22, metalness: 0.25 });
  const graniteGroove = new THREE.MeshStandardMaterial({ color: 0x454e59, roughness: 0.45, metalness: 0.15 });
  const ironBlue = new THREE.MeshStandardMaterial({ color: 0x264b78, roughness: 0.36, metalness: 0.68 });
  const signBlue3D = new THREE.MeshStandardMaterial({ color: 0x0b43b8, roughness: 0.28, metalness: 0.45 });
  const roadMat = new THREE.MeshStandardMaterial({ map: roadTex, bumpMap: roadTex, bumpScale: 0.01, roughness: 0.88 });
  const jointMat = new THREE.MeshStandardMaterial({ color: 0x8b8983, roughness: 0.95 });
  const grassMat = new THREE.MeshStandardMaterial({ map: grassTex, bumpMap: grassTex, bumpScale: 0.03, roughness: 0.92 });
  const boothCream = new THREE.MeshStandardMaterial({ color: 0xf0eee6, roughness: 0.75 });
  const boothGreenRoof = new THREE.MeshStandardMaterial({ color: 0x0b7a43, roughness: 0.4, metalness: 0.3 });
  const woodDoorMat = new THREE.MeshStandardMaterial({ color: 0x9c5a2b, roughness: 0.55 });
  const redFireMat = new THREE.MeshStandardMaterial({ color: 0xd61c1c, roughness: 0.3, metalness: 0.5 });

  const addBox = (parent, w, h, d, x, y, z, mat, rx = 0, ry = 0, rz = 0) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, rz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  // 2. Three main pillars and granite cladding
  const pillarXs = [-11.2, 0.0, 11.2];
  const pillarWidths = [2.2, 2.5, 2.2];
  const pillarDepth = 2.4;
  pillarXs.forEach((px, idx) => {
    const pw = pillarWidths[idx];
    addBox(gateGroup, pw + 0.18, 2.85, pillarDepth + 0.18, px, 1.425, 0, blackGranite);
    [0.7, 1.4, 2.1, 2.82].forEach((gy) => addBox(gateGroup, pw + 0.24, 0.055, pillarDepth + 0.24, px, gy, 0, graniteGroove));
    addBox(gateGroup, pw, 4.75, pillarDepth, px, 5.22, 0, whiteConcrete);
    addBox(gateGroup, pw - 0.55, 4.15, pillarDepth + 0.08, px, 5.22, 0, trimConcrete);
    addBox(gateGroup, pw + 0.38, 0.26, pillarDepth + 0.38, px, 7.48, 0, trimConcrete);
  });
  [-9.8, -1.55, 1.55, 9.8].forEach((bx) => {
    addBox(gateGroup, 0.95, 0.42, pillarDepth - 0.1, bx, 7.36, 0, whiteConcrete);
    addBox(gateGroup, 0.58, 0.42, pillarDepth - 0.1, bx + (bx < 0 ? 0.16 : -0.16), 6.96, 0, whiteConcrete);
  });

  // 3. Main beam, cornices and rooftop fins
  addBox(gateGroup, 26.2, 0.25, pillarDepth + 0.32, 0, 7.72, 0, trimConcrete);
  addBox(gateGroup, 25.8, 1.88, pillarDepth + 0.1, 0, 8.76, 0, whiteConcrete);
  addBox(gateGroup, 26.5, 0.22, pillarDepth + 0.48, 0, 9.78, 0, trimConcrete);
  addBox(gateGroup, 27.0, 0.26, pillarDepth + 0.7, 0, 10.02, 0, whiteConcrete);
  [-5.5, 0.0, 5.5].forEach((fx) => addBox(gateGroup, 0.68, 0.36, 0.36, fx, 10.32, 0, trimConcrete));

  // 4. Extruded GLA UNIVERSITY lettering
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
      const idx = (r * step * textCanvas.width + c * step) * 4;
      if (imgData[idx] > 128) {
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
  gateGroup.add(instText);

  // 5. Left guard room, door, fire extinguishers and utility pole
  addBox(gateGroup, 1.8, 2.85, 2.3, -13.1, 1.425, 0, whiteConcrete);
  addBox(gateGroup, 0.85, 2.05, 0.08, -13.1, 1.05, 1.16, woodDoorMat);
  [-0.35, 0.35].forEach((fz) => {
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.65, 16), redFireMat);
    cyl.position.set(-10.02, 1.35, fz);
    cyl.castShadow = true;
    gateGroup.add(cyl);
  });
  const poleMat = new THREE.MeshStandardMaterial({ color: 0xb5b8bd, roughness: 0.8 });
  addBox(gateGroup, 0.25, 11.5, 0.25, -16.2, 5.75, 2.2, poleMat);
  [9.8, 10.6, 11.3].forEach((cy) => addBox(gateGroup, 1.6, 0.12, 0.12, -16.2, cy, 2.2, poleMat));

  // 6. Four blue arched iron gate leaves
  const buildGateLeaf = (width, height, hx, hy, hz, angleDeg) => {
    const leaf = new THREE.Group();
    leaf.position.set(hx, hy, hz);
    leaf.rotation.y = THREE.MathUtils.degToRad(angleDeg);
    [0.18, 1.32, height - 0.25].forEach((ry) => addBox(leaf, width, 0.08, 0.08, width / 2, ry, 0, ironBlue));
    [0.04, width - 0.04].forEach((sx) => addBox(leaf, 0.08, height, 0.08, sx, height / 2, 0, ironBlue));
    const bars = 15;
    for (let i = 1; i < bars; i++) {
      const bx = (width / bars) * i;
      const bh = height + 0.32 * Math.sin(Math.PI * (i / bars));
      addBox(leaf, 0.032, bh, 0.032, bx, bh / 2, 0, ironBlue);
    }
    const ringGeo = new THREE.TorusGeometry(0.24, 0.022, 10, 24);
    [0.25, 0.5, 0.75].forEach((frac) => {
      const ring = new THREE.Mesh(ringGeo, ironBlue);
      ring.position.set(width * frac, 1.85, 0);
      ring.castShadow = true;
      leaf.add(ring);
    });
    gateGroup.add(leaf);
  };
  buildGateLeaf(4.3, 2.6, -10.05, 0.05, 0.4, 78);
  buildGateLeaf(4.3, 2.6, -1.3, 0.05, 0.4, 102);
  buildGateLeaf(4.3, 2.6, 1.3, 0.05, 0.4, 78);
  buildGateLeaf(4.3, 2.6, 10.05, 0.05, 0.4, 102);

  // 7. Right guard booth, welcome board, barricade and banner
  addBox(gateGroup, 2.7, 2.55, 3.4, 8.6, 1.275, -4.4, boothCream);
  addBox(gateGroup, 3.3, 0.16, 4.0, 8.6, 2.68, -4.4, boothGreenRoof, 0, 0, THREE.MathUtils.degToRad(9));
  const welcomeTex = createSignboardTexture('#12161f', '#ffffff', '#ffffff', ['WELCOME', 'TO', 'GLA UNIVERSITY'], 62);
  const welcomeSign = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.85), new THREE.MeshStandardMaterial({ map: welcomeTex, roughness: 0.4 }));
  welcomeSign.position.set(8.6, 1.85, -2.68);
  gateGroup.add(welcomeSign);
  const stripeTex = createSignboardTexture('#196b3b', '#ffffff', null, ['', '', ''], 20);
  addBox(gateGroup, 1.7, 0.85, 0.55, 6.9, 0.55, -3.1, new THREE.MeshStandardMaterial({ map: stripeTex, roughness: 0.6 }), 0, THREE.MathUtils.degToRad(-12), 0);
  const bannerTex = createSignboardTexture('#f5f7fa', '#0b43b8', '#0e7542', ['GLA UNIVERSITY, MATHURA', 'WELCOME TO CAMPUS'], 44);
  addBox(gateGroup, 4.2, 2.8, 0.25, 14.5, 2.2, 0.4, whiteConcrete, 0, THREE.MathUtils.degToRad(-18), 0);
  const bannerMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.9, 2.4), new THREE.MeshStandardMaterial({ map: bannerTex, roughness: 0.5 }));
  bannerMesh.position.set(14.45, 2.2, 0.55);
  bannerMesh.rotation.y = THREE.MathUtils.degToRad(-18);
  gateGroup.add(bannerMesh);

  // 8. Three uniformed security guards
  const khakiMat = new THREE.MeshStandardMaterial({ color: 0xb8a37e, roughness: 0.8 });
  const pantMat = new THREE.MeshStandardMaterial({ color: 0x3a362e, roughness: 0.85 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xc98e6b, roughness: 0.65 });
  const capMat = new THREE.MeshStandardMaterial({ color: 0x1c2838, roughness: 0.6 });
  const addGuard = (gx, gz, rotY = 0) => {
    const g = new THREE.Group();
    g.position.set(gx, 0, gz);
    g.rotation.y = rotY;
    addBox(g, 0.36, 0.82, 0.22, 0, 0.41, 0, pantMat);
    addBox(g, 0.42, 0.62, 0.25, 0, 1.12, 0, khakiMat);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 14), skinMat);
    head.position.set(0, 1.56, 0);
    head.castShadow = true;
    g.add(head);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.13, 0.08, 14), capMat);
    cap.position.set(0, 1.67, 0);
    g.add(cap);
    gateGroup.add(g);
  };
  addGuard(-11.6, 1.8, 0.3);
  addGuard(-2.1, 1.6, 0.2);
  addGuard(10.8, 2.2, -0.4);

  // 9. Continuous grass ground, long driveway, curbs and speed breaker
  const groundPlane = new THREE.Mesh(new THREE.PlaneGeometry(450, 450), grassMat);
  groundPlane.rotation.x = -Math.PI / 2;
  groundPlane.position.y = -0.06;
  groundPlane.receiveShadow = true;
  gateGroup.add(groundPlane);
  addBox(gateGroup, 28.0, 0.1, 220.0, 0, -0.01, -50.0, roadMat);
  addBox(gateGroup, 0.4, 0.22, 220.0, -14.2, 0.06, -50.0, trimConcrete);
  addBox(gateGroup, 0.4, 0.22, 220.0, 14.2, 0.06, -50.0, trimConcrete);
  for (let jx = -12; jx <= 12; jx += 3) addBox(gateGroup, 0.04, 0.105, 160.0, jx, -0.01, -40.0, jointMat);
  for (let jz = -120; jz <= 30; jz += 3) addBox(gateGroup, 28.0, 0.105, 0.04, 0, -0.01, jz, jointMat);
  const sbYellow = new THREE.MeshStandardMaterial({ color: 0xebbc14, roughness: 0.55 });
  const sbBlack = new THREE.MeshStandardMaterial({ color: 0x1c1e22, roughness: 0.55 });
  let sbIdx = 0;
  for (let sbx = -10.2; sbx <= 10.2; sbx += 0.78) {
    addBox(gateGroup, 0.76, 0.12, 0.55, sbx, 0.08, -5.8, sbIdx % 2 === 0 ? sbYellow : sbBlack);
    sbIdx++;
  }

  // 10. Distant white academic/admin building through the gate
  const distantBldg = new THREE.Group();
  distantBldg.position.set(-4.5, 0, -95);
  addBox(distantBldg, 36, 14, 18, 0, 7, 0, whiteConcrete);
  addBox(distantBldg, 37, 0.8, 19, 0, 14.2, 0, trimConcrete);
  const windowMat = new THREE.MeshStandardMaterial({ color: 0x263849, roughness: 0.2, metalness: 0.8 });
  for (let wx = -14; wx <= 14; wx += 4) {
    [4, 8, 11.5].forEach((wy) => addBox(distantBldg, 2.2, 1.8, 0.2, wx, wy, 9.05, windowMat));
  }
  gateGroup.add(distantBldg);

  // 11. Layered organic tree crowns lining both sides of the campus road
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4d3726, roughness: 0.9 });
  const leafDark = new THREE.MeshStandardMaterial({ color: 0x1e5224, roughness: 0.85 });
  const leafMid = new THREE.MeshStandardMaterial({ color: 0x2c6e32, roughness: 0.82 });
  const leafLight = new THREE.MeshStandardMaterial({ color: 0x3b8540, roughness: 0.8 });
  const createLushTree = (tx, tz, scale = 1.0) => {
    const tree = new THREE.Group();
    tree.position.set(tx, 0, tz);
    tree.scale.setScalar(scale);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.46, 4.4, 14), trunkMat);
    trunk.position.y = 2.2;
    trunk.castShadow = true;
    tree.add(trunk);
    const puffs = [
      [0, 5.4, 0, 2.2, leafDark],
      [-1.45, 4.7, 0.95, 1.75, leafMid],
      [1.55, 4.8, -0.85, 1.85, leafDark],
      [0.35, 6.4, 0.45, 1.65, leafLight],
      [-0.85, 5.6, -1.25, 1.7, leafMid],
      [1.1, 5.7, 1.1, 1.6, leafLight]
    ];
    puffs.forEach(([cx, cy, cz, r, mat]) => {
      const geo = new THREE.SphereGeometry(r, 18, 14);
      geo.scale(1.15, 0.88, 1.1);
      const crown = new THREE.Mesh(geo, mat);
      crown.position.set(cx, cy, cz);
      crown.castShadow = true;
      crown.receiveShadow = true;
      tree.add(crown);
    });
    gateGroup.add(tree);
  };
  for (let tz = -8; tz >= -92; tz -= 6.5) {
    createLushTree(-16.2 - (Math.abs(tz) % 3), tz, 1.15 + (Math.abs(tz) % 4) * 0.08);
    createLushTree(16.0 + (Math.abs(tz) % 3), tz, 1.1 + ((Math.abs(tz) + 1) % 4) * 0.08);
  }

  return gateGroup;
}

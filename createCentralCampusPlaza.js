import * as THREE from 'three';

function createBuildingSignTexture(text) {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#0b43b8';
  ctx.font = 'bold 110px Arial, Helvetica, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, canvas.width / 2, canvas.height / 2);
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 8;
  return tex;
}

export function createCentralCampusPlaza() {
  const plazaGroup = new THREE.Group();
  plazaGroup.name = 'GLA_Central_Roundabout_And_Admin_Block';

  // 1. Materials
  const whiteFacade = new THREE.MeshStandardMaterial({ color: 0xf7f8fa, roughness: 0.72 });
  const trimStone = new THREE.MeshStandardMaterial({ color: 0xdfe3ea, roughness: 0.68 });
  const darkRoof = new THREE.MeshStandardMaterial({ color: 0x2c3540, roughness: 0.6, metalness: 0.3 });
  const glassWindow = new THREE.MeshStandardMaterial({ color: 0x1e354d, roughness: 0.15, metalness: 0.85 });
  const roadAsphalt = new THREE.MeshStandardMaterial({ color: 0xc9c6be, roughness: 0.88 });
  const curbWhite = new THREE.MeshStandardMaterial({ color: 0xf0f2f5, roughness: 0.7 });
  const curbYellow = new THREE.MeshStandardMaterial({ color: 0xe6b412, roughness: 0.65 });
  const lawnGreen = new THREE.MeshStandardMaterial({ color: 0x2f6b29, roughness: 0.9 });
  const waterBlue = new THREE.MeshStandardMaterial({ color: 0x2986cc, roughness: 0.12, metalness: 0.3, transparent: true, opacity: 0.88 });
  const flowerRed = new THREE.MeshStandardMaterial({ color: 0xd9383a, roughness: 0.8 });
  const flowerYellow = new THREE.MeshStandardMaterial({ color: 0xf2b705, roughness: 0.8 });

  const addBox = (parent, w, h, d, x, y, z, mat, rx = 0, ry = 0, rz = 0) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, rz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  // 2. Central roundabout plaza at Z = -125
  const rz = -125;
  const plazaDisc = new THREE.Mesh(new THREE.CylinderGeometry(28, 28, 0.12, 64), roadAsphalt);
  plazaDisc.position.set(0, -0.01, rz);
  plazaDisc.receiveShadow = true;
  plazaGroup.add(plazaDisc);

  // Left and right campus cross-avenues
  addBox(plazaGroup, 160, 0.1, 20, 0, -0.01, rz, roadAsphalt);

  // Central roundabout island with alternating yellow/white curb stones
  const islandBase = new THREE.Mesh(new THREE.CylinderGeometry(9.5, 9.7, 0.32, 48), curbWhite);
  islandBase.position.set(0, 0.16, rz);
  islandBase.receiveShadow = true;
  plazaGroup.add(islandBase);

  const kerbCount = 36;
  for (let i = 0; i < kerbCount; i++) {
    const angle = (i / kerbCount) * Math.PI * 2;
    const kx = Math.cos(angle) * 9.55;
    const kz = rz + Math.sin(angle) * 9.55;
    addBox(plazaGroup, 1.55, 0.34, 0.35, kx, 0.17, kz, i % 2 === 0 ? curbYellow : curbWhite, 0, -angle + Math.PI / 2, 0);
  }

  // Green island mound and concentric flower beds
  const grassIsland = new THREE.Mesh(new THREE.CylinderGeometry(9.1, 9.2, 0.15, 48), lawnGreen);
  grassIsland.position.set(0, 0.35, rz);
  grassIsland.receiveShadow = true;
  plazaGroup.add(grassIsland);

  for (let f = 0; f < 28; f++) {
    const a = (f / 28) * Math.PI * 2;
    const bush = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 10), f % 2 === 0 ? flowerRed : flowerYellow);
    bush.position.set(Math.cos(a) * 7.6, 0.55, rz + Math.sin(a) * 7.6);
    bush.castShadow = true;
    plazaGroup.add(bush);
  }

  // Tiered central water fountain
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 3.8, 0.75, 40), trimStone);
  basin.position.set(0, 0.72, rz);
  basin.castShadow = true;
  plazaGroup.add(basin);
  const waterSurface = new THREE.Mesh(new THREE.CylinderGeometry(3.95, 3.95, 0.05, 40), waterBlue);
  waterSurface.position.set(0, 1.05, rz);
  plazaGroup.add(waterSurface);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.65, 2.2, 24), whiteFacade);
  stem.position.set(0, 1.8, rz);
  plazaGroup.add(stem);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 0.8, 0.45, 32), trimStone);
  bowl.position.set(0, 2.7, rz);
  plazaGroup.add(bowl);

  // 3. GLA Administrative Block at Z = -168
  const adminGroup = new THREE.Group();
  adminGroup.position.set(0, 0, -168);

  // Left and right three-storey white wings
  [-24, 24].forEach((wx) => {
    addBox(adminGroup, 26, 15.5, 18, wx, 7.75, 0, whiteFacade);
    [5.2, 10.4, 15.6].forEach((fy) => addBox(adminGroup, 26.8, 0.35, 18.8, wx, fy, 0, trimStone));
    addBox(adminGroup, 26.6, 1.1, 18.6, wx, 16.2, 0, whiteFacade);

    for (let col = -9; col <= 9; col += 4.5) {
      [2.8, 7.8, 12.8].forEach((wy) => {
        addBox(adminGroup, 2.1, 2.6, 0.25, wx + col, wy, 9.05, trimStone);
        addBox(adminGroup, 1.7, 2.2, 0.3, wx + col, wy, 9.08, glassWindow);
      });
    }
  });

  // Open central portico: two side piers and a high lintel leave the archway traversable.
  addBox(adminGroup, 4.0, 17.5, 20, -9.0, 8.75, 1.0, whiteFacade);
  addBox(adminGroup, 4.0, 17.5, 20, 9.0, 8.75, 1.0, whiteFacade);
  addBox(adminGroup, 22, 4.6, 20, 0, 15.2, 1.0, whiteFacade);
  addBox(adminGroup, 23.2, 0.6, 21.2, 0, 17.6, 1.0, trimStone);

  // Arched trim ring across the opening
  const arch = new THREE.Mesh(
    new THREE.TorusGeometry(6.7, 0.42, 12, 48, Math.PI),
    trimStone
  );
  arch.position.set(0, 9.1, 11.15);
  arch.castShadow = true;
  plazaGroup.add(arch);
  // Keep the arch ring attached to the administrative block's coordinate frame.
  arch.position.z += adminGroup.position.z;
  // Re-parenting after the world-space placement keeps its transform stable.
  plazaGroup.remove(arch);
  adminGroup.add(arch);
  
  // Four grand front pillars flanking the entrance
  [-8.5, -4.5, 4.5, 8.5].forEach((px) => {
    addBox(adminGroup, 1.2, 14.5, 1.2, px, 7.5, 11.4, whiteFacade);
    addBox(adminGroup, 1.5, 0.45, 1.5, px, 14.8, 11.4, trimStone);
    addBox(adminGroup, 1.5, 0.45, 1.5, px, 0.45, 11.4, trimStone);
  });

  // Entrance steps and recessed central glass doors
  for (let s = 0; s < 5; s++) {
    addBox(adminGroup, 14 - s * 0.4, 0.22, 3.2 - s * 0.45, 0, 0.11 + s * 0.22, 11.8 - s * 0.2, trimStone);
  }
  addBox(adminGroup, 7.2, 5.5, 0.4, 0, 3.8, 10.9, glassWindow);

  const adminSignTex = createBuildingSignTexture('ADMINISTRATIVE BLOCK');
  const adminSign = new THREE.Mesh(
    new THREE.PlaneGeometry(14.5, 1.8),
    new THREE.MeshStandardMaterial({ map: adminSignTex, transparent: true, roughness: 0.3 })
  );
  adminSign.position.set(0, 16.2, 11.15);
  adminGroup.add(adminSign);
  plazaGroup.add(adminGroup);

  // 4. Directional signs at the roundabout
  const createDirectionPost = (x, z, rotY, label) => {
    const post = new THREE.Group();
    post.position.set(x, 0, z);
    post.rotation.y = rotY;
    addBox(post, 0.14, 3.4, 0.14, 0, 1.7, 0, darkRoof);
    const boardTex = createBuildingSignTexture(label);
    const boardMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 });
    addBox(post, 3.6, 0.9, 0.12, 0, 3.0, 0, boardMat);
    const txt = new THREE.Mesh(
      new THREE.PlaneGeometry(3.5, 0.5),
      new THREE.MeshStandardMaterial({ map: boardTex, transparent: true })
    );
    txt.position.set(0, 3.0, 0.07);
    post.add(txt);
    plazaGroup.add(post);
  };

  createDirectionPost(-13.5, rz + 12, 0.4, '← ACADEMIC BLOCKS 1-8');
  createDirectionPost(13.5, rz + 12, -0.4, 'CENTRAL LIBRARY & HOSTELS →');

  return plazaGroup;
}

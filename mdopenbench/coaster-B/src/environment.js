import * as THREE from 'three';
import { getTerrainHeight } from './track.js';

function createTerrainDetailTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#dcdcdc';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3200; i++) {
    const x = (Math.sin(i * 12.9898) * 43758.5453 % 1 + 1) % 1 * 256;
    const y = (Math.sin(i * 78.233) * 24634.6345 % 1 + 1) % 1 * 256;
    const v = 195 + ((i * 37) % 55);
    ctx.fillStyle = `rgba(${v},${v},${v},0.35)`;
    ctx.fillRect(x, y, 3, 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(60, 60);
  return tex;
}

function createSoftParticleTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
  g.addColorStop(0, 'rgba(255,250,235,0.95)');
  g.addColorStop(0.45, 'rgba(255,240,210,0.45)');
  g.addColorStop(1, 'rgba(255,240,210,0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(canvas);
}

function createCraggyBoulderGeo(radius, seed) {
  const geo = new THREE.IcosahedronGeometry(radius, 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const n = Math.sin(x * 0.55 + seed) * Math.cos(y * 0.65 - seed * 0.7) * Math.sin(z * 0.45 + seed * 1.3);
    const strata = Math.sin(y * 1.3 + seed) * 0.08;
    const scale = 1.0 + n * 0.24 + strata;
    pos.setXYZ(i, x * scale, y * scale, z * scale);
  }
  geo.computeVertexNormals();
  return geo;
}

function createSignTexture(title, subtitle) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 1024, 256);
  grad.addColorStop(0, '#182130');
  grad.addColorStop(1, '#2d1c27');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 256);

  ctx.strokeStyle = '#ffbe55';
  ctx.lineWidth = 10;
  ctx.strokeRect(14, 14, 996, 228);

  ctx.fillStyle = '#ffbe55';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(subtitle, 512, 82);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 84px system-ui, sans-serif';
  ctx.fillText(title, 512, 182);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createEnvironment(scene) {
  const sunDir = new THREE.Vector3(-0.78, 0.21, -0.58).normalize();

  // 1. Custom GLSL Sunset Sky Dome
  const skyGeo = new THREE.SphereGeometry(920, 48, 32);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uSunDir: { value: sunDir },
      uTime: { value: 0 }
    },
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uSunDir;
      uniform float uTime;
      varying vec3 vWorldDir;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash(i);
        float b = hash(i + vec2(1.0, 0.0));
        float c = hash(i + vec2(0.0, 1.0));
        float d = hash(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }
      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p *= 2.04;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 d = normalize(vWorldDir);
        float h = clamp(d.y, -0.2, 1.0);

        vec3 zenith = vec3(0.08, 0.14, 0.30);
        vec3 midSky = vec3(0.42, 0.28, 0.44);
        vec3 horizon = vec3(0.98, 0.52, 0.28);
        vec3 glowHoriz = vec3(1.0, 0.78, 0.45);

        vec3 col = mix(horizon, midSky, smoothstep(0.0, 0.26, h));
        col = mix(col, zenith, smoothstep(0.22, 0.78, h));

        float sunDot = max(dot(d, normalize(uSunDir)), 0.0);
        col += glowHoriz * pow(sunDot, 5.0) * 0.52;
        col += vec3(1.0, 0.92, 0.76) * pow(sunDot, 90.0) * 1.1;
        float sunDisc = smoothstep(0.9985, 0.9994, sunDot);
        col = mix(col, vec3(1.0, 0.97, 0.88), sunDisc);

        // Soft wispy sunset clouds
        if (d.y > 0.02) {
          vec2 uv = d.xz / (d.y + 0.16) * 1.35 + vec2(uTime * 0.006, uTime * 0.002);
          float c = fbm(uv);
          float cloudMask = smoothstep(0.46, 0.78, c) * smoothstep(0.02, 0.18, d.y) * smoothstep(0.85, 0.25, d.y);
          vec3 cloudLit = mix(vec3(0.45, 0.28, 0.38), vec3(1.0, 0.68, 0.42), pow(sunDot, 1.8) * 0.85 + 0.15);
          col = mix(col, cloudLit, cloudMask * 0.58);
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  const skyMesh = new THREE.Mesh(skyGeo, skyMat);
  scene.add(skyMesh);

  // 2. Sculpted Coastal Cliff & Canyon Terrain
  const terrainSize = 960;
  const segs = 200;
  const terrainGeo = new THREE.PlaneGeometry(terrainSize, terrainSize, segs, segs);
  terrainGeo.rotateX(-Math.PI * 0.5);
  const posAttr = terrainGeo.attributes.position;
  const colors = new Float32Array(posAttr.count * 3);

  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i) + 60; // center around coaster mid-Z
    posAttr.setZ(i, z);
    const y = getTerrainHeight(x, z);
    posAttr.setY(i, y);
  }
  terrainGeo.computeVertexNormals();

  const normAttr = terrainGeo.attributes.normal;
  const cTmp = new THREE.Color();
  const cSeabed = new THREE.Color(0x1f363d);
  const cSand = new THREE.Color(0xd7ba8e);
  const cGrass = new THREE.Color(0x3f6638);
  const cCliff = new THREE.Color(0xb85e3c);
  const cRockDark = new THREE.Color(0x6e4334);

  for (let i = 0; i < posAttr.count; i++) {
    const y = posAttr.getY(i);
    const ny = normAttr.getY(i); // steepness: 1 = flat, < 0.78 = cliff
    if (y < 0.3) {
      cTmp.copy(cSeabed).lerp(cSand, Math.max(0, (y + 2.5) / 2.8));
    } else if (y < 2.2) {
      cTmp.copy(cSand);
    } else if (ny < 0.80 || y > 18) {
      const rockMix = Math.min(1, Math.max(0, (0.84 - ny) * 4.5 + (y - 16) * 0.06));
      cTmp.copy(cCliff).lerp(cRockDark, (1 - ny) * 0.9);
      if (rockMix < 1) cTmp.lerp(cGrass, 1 - rockMix);
    } else {
      cTmp.copy(cGrass).lerp(cCliff, Math.max(0, (y - 11) / 14) * 0.35);
    }
    colors[i * 3] = cTmp.r;
    colors[i * 3 + 1] = cTmp.g;
    colors[i * 3 + 2] = cTmp.b;
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const terrainDetailTex = createTerrainDetailTexture();
  const terrainMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    map: terrainDetailTex,
    roughness: 0.92,
    metalness: 0.03
  });
  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
  terrainMesh.receiveShadow = true;
  scene.add(terrainMesh);

  // 3. Custom GLSL Animated Coastal Ocean at Y = 0
  const waterGeo = new THREE.PlaneGeometry(1400, 1400, 96, 96);
  waterGeo.rotateX(-Math.PI * 0.5);
  const waterMat = new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      uTime: { value: 0 },
      uSunDir: { value: sunDir }
    },
    vertexShader: `
      uniform float uTime;
      varying vec3 vWorldPos;
      varying float vWaveH;
      void main() {
        vec3 p = position;
        float w1 = sin(p.x * 0.075 + uTime * 1.4) * cos(p.z * 0.065 + uTime * 1.1) * 0.22;
        float w2 = sin(p.x * 0.16 - p.z * 0.14 + uTime * 2.1) * 0.09;
        p.y += w1 + w2;
        vWaveH = w1 + w2;
        vec4 wp = modelMatrix * vec4(p, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uSunDir;
      varying vec3 vWorldPos;
      varying float vWaveH;

      void main() {
        vec2 p = vWorldPos.xz;
        // Analytical normal perturbation for shimmering ripples
        float nx = cos(p.x * 0.28 + uTime * 1.8) * 0.08 + cos(p.x * 0.62 - p.y * 0.48 + uTime * 2.5) * 0.045;
        float nz = sin(p.y * 0.25 + uTime * 1.5) * 0.08 + sin(p.y * 0.58 + p.x * 0.42 - uTime * 2.2) * 0.045;
        vec3 N = normalize(vec3(-nx, 1.0, -nz));
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 L = normalize(uSunDir);
        vec3 H = normalize(L + V);

        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 4.0);
        vec3 deepWater = vec3(0.03, 0.20, 0.29);
        vec3 shallowTeal = vec3(0.08, 0.44, 0.48);
        vec3 skyReflect = vec3(0.92, 0.56, 0.36);

        float coveMix = smoothstep(140.0, 20.0, length(p - vec2(-15.0, 215.0)));
        vec3 baseCol = mix(deepWater, shallowTeal, coveMix * 0.72 + clamp(vWaveH * 1.5, 0.0, 0.3));
        vec3 col = mix(baseCol, skyReflect, fresnel * 0.62);

        // Crisp sun glitter path
        float spec = pow(max(dot(N, H), 0.0), 160.0);
        float broadSpec = pow(max(dot(N, H), 0.0), 22.0);
        col += vec3(1.0, 0.85, 0.55) * (spec * 1.6 + broadSpec * 0.22);

        float distFade = smoothstep(260.0, 650.0, length(p));
        gl_FragColor = vec4(col, mix(0.90, 0.98, distFade));
      }
    `
  });
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.position.set(0, 0.0, 60);
  scene.add(waterMesh);

  // 4. Aurelia Station Pavilion at (35, 12, -40..-10)
  const stationGroup = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x7b4c2f, roughness: 0.78 });
  const timberDarkMat = new THREE.MeshStandardMaterial({ color: 0x452b1c, roughness: 0.85 });
  const deckMat = new THREE.MeshStandardMaterial({ color: 0x9c714e, roughness: 0.82 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x2a3545, metalness: 0.45, roughness: 0.45 });
  const lanternMat = new THREE.MeshStandardMaterial({
    color: 0xffe4a8,
    emissive: 0xffb84d,
    emissiveIntensity: 1.8
  });

  // Main boarding platform to the right (+X) and left (-X) of station track (35, 12, -40..-10)
  const platformR = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.8, 32), deckMat);
  platformR.position.set(39.4, 11.4, -25);
  platformR.receiveShadow = true;
  platformR.castShadow = true;
  stationGroup.add(platformR);

  const platformL = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.8, 32), deckMat);
  platformL.position.set(32.1, 11.4, -25);
  platformL.receiveShadow = true;
  stationGroup.add(platformL);

  // Platform foundation pillars down to terrace
  for (const px of [31.2, 33.0, 37.0, 41.8]) {
    for (const pz of [-39, -29, -19, -11]) {
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.45, 4.0, 0.45), timberDarkMat);
      pil.position.set(px, 9.4, pz);
      stationGroup.add(pil);
    }
  }

  // Canopy posts + pitched pavilion roof + glowing lanterns
  for (const pz of [-38, -29.5, -20.5, -12]) {
    for (const px of [31.2, 41.8]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.34, 5.4, 0.34), timberDarkMat);
      post.position.set(px, 14.3, pz);
      post.castShadow = true;
      stationGroup.add(post);
    }
    const truss = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.35, 0.32), timberDarkMat);
    truss.position.set(36.5, 16.9, pz);
    stationGroup.add(truss);

    // Warm station lantern
    const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), lanternMat);
    lantern.position.set(35.0, 16.45, pz);
    stationGroup.add(lantern);
  }

  // Pitched station roof panels (clear above 17m so train at 12..13.5m has >3.5m headroom)
  const roofL = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.24, 32.5), roofMat);
  roofL.position.set(33.7, 17.7, -25);
  roofL.rotation.z = 0.24;
  roofL.castShadow = true;
  const roofR = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.24, 32.5), roofMat);
  roofR.position.set(39.3, 17.7, -25);
  roofR.rotation.z = -0.24;
  roofR.castShadow = true;
  stationGroup.add(roofL, roofR);

  // Station entrance & exit marquee sign
  const signTex = createSignTexture('SOLARIS COASTER', 'AURELIA BAY');
  const signMat = new THREE.MeshStandardMaterial({
    map: signTex,
    emissive: 0xffffff,
    emissiveMap: signTex,
    emissiveIntensity: 0.45,
    roughness: 0.4
  });
  const signBoard = new THREE.Mesh(new THREE.BoxGeometry(6.2, 1.55, 0.22), signMat);
  signBoard.position.set(35.0, 16.1, -9.2);
  stationGroup.add(signBoard);

  // Warm station point light
  const stationLight = new THREE.PointLight(0xffb454, 45, 36, 1.4);
  stationLight.position.set(35, 16.0, -25);
  stationGroup.add(stationLight);

  scene.add(stationGroup);

  // 5. Dramatic Red-Rock Canyon Arch spanning over the track at (-46, 13.0, 166)
  const archGroup = new THREE.Group();
  const archRockMat = new THREE.MeshStandardMaterial({
    color: 0xb65839,
    roughness: 0.94,
    metalness: 0.02,
    flatShading: true
  });
  const archStrataMat = new THREE.MeshStandardMaterial({
    color: 0x99432b,
    roughness: 0.95,
    metalness: 0.02,
    flatShading: true
  });

  // Left & Right craggy sandstone pillar stacks
  const pillarParts = [
    [-56.5, 6.0, 166, 6.0, 1.0, 1.3, 1.1, 1],
    [-55.2, 14.5, 166.5, 4.8, 0.9, 1.25, 1.0, 2],
    [-52.0, 21.0, 165.5, 4.4, 1.1, 0.85, 0.95, 3],
    [-35.5, 6.0, 166, 5.8, 1.0, 1.3, 1.1, 4],
    [-36.8, 14.5, 165.5, 4.6, 0.9, 1.2, 1.0, 5],
    [-40.0, 21.0, 166.5, 4.4, 1.1, 0.85, 0.95, 6],
    [-46.0, 24.4, 166.0, 5.2, 1.75, 0.62, 1.05, 7]
  ];
  pillarParts.forEach(([x, y, z, r, sx, sy, sz, seed], idx) => {
    const rock = new THREE.Mesh(createCraggyBoulderGeo(r, seed * 1.7), idx % 2 === 0 ? archRockMat : archStrataMat);
    rock.scale.set(sx, sy, sz);
    rock.position.set(x, y, z);
    rock.castShadow = true;
    rock.receiveShadow = true;
    archGroup.add(rock);
  });

  const archLantern = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), lanternMat);
  archLantern.position.set(-46, 19.8, 166);
  const archGlow = new THREE.PointLight(0xff9c44, 34, 28, 1.5);
  archGlow.position.set(-46, 19.5, 166);

  archGroup.add(archLantern, archGlow);
  scene.add(archGroup);

  // 6. Central Lagoon Boardwalk Pier & Glowing Rotating Ferris Wheel at (-12, 2.4, 212)
  const pierGroup = new THREE.Group();
  const pierDeck = new THREE.Mesh(new THREE.BoxGeometry(11, 0.6, 44), deckMat);
  pierDeck.position.set(-12, 2.2, 212);
  pierDeck.receiveShadow = true;
  pierDeck.castShadow = true;
  pierGroup.add(pierDeck);

  // Pier lamp posts & warm festive bulbs
  for (const px of [-16.6, -7.4]) {
    for (let pz = 192; pz <= 232; pz += 8) {
      const pile = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 6.0, 8), timberDarkMat);
      pile.position.set(px, 0.0, pz);
      pierGroup.add(pile);

      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.8, 6), timberDarkMat);
      post.position.set(px, 3.8, pz);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), lanternMat);
      bulb.position.set(px, 5.25, pz);
      pierGroup.add(post, bulb);
    }
  }

  // Ferris wheel base & A-frame legs
  const ferrisCenter = new THREE.Vector3(-12, 19.5, 215);
  const frameMat = new THREE.MeshStandardMaterial({ color: 0xf4f6f9, metalness: 0.4, roughness: 0.35 });
  for (const side of [-1, 1]) {
    const legA = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.34, 18.8, 8), frameMat);
    legA.position.set(ferrisCenter.x + side * 2.2, 10.6, ferrisCenter.z - 4.2);
    legA.rotation.x = 0.23;
    const legB = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.34, 18.8, 8), frameMat);
    legB.position.set(ferrisCenter.x + side * 2.2, 10.6, ferrisCenter.z + 4.2);
    legB.rotation.x = -0.23;
    pierGroup.add(legA, legB);
  }

  const wheelRotor = new THREE.Group();
  wheelRotor.position.copy(ferrisCenter);
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xffc857,
    emissive: 0xff8a2b,
    emissiveIntensity: 0.85,
    metalness: 0.5,
    roughness: 0.28
  });
  for (const side of [-1.2, 1.2]) {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(13.5, 0.22, 8, 40), rimMat);
    rim.position.x = side;
    rim.rotation.y = Math.PI * 0.5;
    wheelRotor.add(rim);
  }

  const gondolaColors = [0xff595e, 0xffca3a, 0x8ac926, 0x1982c4, 0x6a4c93, 0x34d6c8];
  const gondolas = [];
  const spokeCount = 12;
  for (let i = 0; i < spokeCount; i++) {
    const ang = (i / spokeCount) * Math.PI * 2;
    const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 27.0, 6), frameMat);
    spoke.rotation.x = ang;
    wheelRotor.add(spoke);

    const gPivot = new THREE.Group();
    gPivot.position.set(0, Math.cos(ang) * 13.5, Math.sin(ang) * 13.5);
    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, 1.5, 1.5),
      new THREE.MeshStandardMaterial({
        color: gondolaColors[i % gondolaColors.length],
        emissive: gondolaColors[i % gondolaColors.length],
        emissiveIntensity: 0.35,
        roughness: 0.35
      })
    );
    cabin.position.y = -0.9;
    gPivot.add(cabin);
    wheelRotor.add(gPivot);
    gondolas.push(gPivot);
  }
  pierGroup.add(wheelRotor);
  scene.add(pierGroup);

  // 7. Coastal Lighthouse with Rotating Volumetric-style Light Beam at (-124, ..., 248)
  const lhGroup = new THREE.Group();
  const lhX = -124;
  const lhZ = 248;
  const lhBaseY = Math.max(2.5, getTerrainHeight(lhX, lhZ));
  const rockIsland = new THREE.Mesh(new THREE.DodecahedronGeometry(11, 1), archRockMat);
  rockIsland.scale.set(1.4, 0.7, 1.4);
  rockIsland.position.set(lhX, lhBaseY - 2.0, lhZ);
  lhGroup.add(rockIsland);

  const lhTowerWhite = new THREE.Mesh(
    new THREE.CylinderGeometry(2.1, 3.2, 22, 16),
    new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.6 })
  );
  lhTowerWhite.position.set(lhX, lhBaseY + 10.5, lhZ);
  lhTowerWhite.castShadow = true;
  lhGroup.add(lhTowerWhite);

  const lhStripe = new THREE.Mesh(
    new THREE.CylinderGeometry(2.42, 2.74, 6.2, 16),
    new THREE.MeshStandardMaterial({ color: 0xd93829, roughness: 0.55 })
  );
  lhStripe.position.set(lhX, lhBaseY + 12.0, lhZ);
  lhGroup.add(lhStripe);

  const lhLanternRoom = new THREE.Mesh(
    new THREE.CylinderGeometry(1.9, 1.9, 3.2, 14),
    lanternMat
  );
  lhLanternRoom.position.set(lhX, lhBaseY + 23.0, lhZ);
  lhGroup.add(lhLanternRoom);

  const lhCap = new THREE.Mesh(
    new THREE.ConeGeometry(2.5, 2.6, 14),
    new THREE.MeshStandardMaterial({ color: 0x222933, roughness: 0.4 })
  );
  lhCap.position.set(lhX, lhBaseY + 25.6, lhZ);
  lhGroup.add(lhCap);

  // Lighthouse rotating soft-fading beam (zero hard cone edges!)
  const beamPivot = new THREE.Group();
  beamPivot.position.set(lhX, lhBaseY + 23.0, lhZ);
  const beamGeo = new THREE.ConeGeometry(16, 110, 24, 1, true);
  beamGeo.translate(0, -55, 0);
  beamGeo.rotateX(Math.PI * 0.5);
  const beamMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormalW;
      varying vec3 vWorldPos;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vNormalW = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      varying vec3 vNormalW;
      varying vec3 vWorldPos;
      void main() {
        vec3 V = normalize(cameraPosition - vWorldPos);
        float edgeFade = pow(abs(dot(normalize(vNormalW), V)), 1.6);
        float lenFade = pow(clamp(vUv.y, 0.0, 1.0), 1.8) * smoothstep(0.0, 0.08, 1.0 - vUv.y);
        float alpha = edgeFade * lenFade * 0.24;
        gl_FragColor = vec4(1.0, 0.90, 0.62, alpha);
      }
    `
  });
  const beam1 = new THREE.Mesh(beamGeo, beamMat);
  const beam2 = new THREE.Mesh(beamGeo, beamMat);
  beam2.rotation.y = Math.PI;
  beamPivot.add(beam1, beam2);
  lhGroup.add(beamPivot);
  scene.add(lhGroup);

  // 8. Instanced Coastal Pine / Cypress Trees (skipping track corridor & water!)
  const treePositions = [];
  let rng = 4219;
  const nextRand = () => {
    rng = (rng * 16807) % 2147483647;
    return (rng - 1) / 2147483646;
  };
  for (let i = 0; i < 650 && treePositions.length < 240; i++) {
    const tx = (nextRand() - 0.5) * 440;
    const tz = (nextRand() - 0.35) * 480;
    const ty = getTerrainHeight(tx, tz);
    if (ty < 2.8 || ty > 28) continue;
    // Keep clear of station & track bands
    if (Math.abs(tx - 35) < 11 && tz > -75 && tz < 270) continue;
    if (Math.abs(tx + 46) < 12 && tz > -95 && tz < 255) continue;
    if (tz > -110 && tz < -65 && tx > -40 && tx < 45) continue;
    treePositions.push({ x: tx, y: ty, z: tz, s: 0.75 + nextRand() * 0.85 });
  }

  if (treePositions.length > 0) {
    const trunkGeo = new THREE.CylinderGeometry(0.24, 0.38, 2.4, 6);
    trunkGeo.translate(0, 1.2, 0);
    const crownGeo = new THREE.ConeGeometry(1.75, 5.8, 7);
    crownGeo.translate(0, 4.6, 0);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4b3423, roughness: 0.92 });
    const crownMat = new THREE.MeshStandardMaterial({ color: 0x264b2e, roughness: 0.88 });

    const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, treePositions.length);
    const crownInst = new THREE.InstancedMesh(crownGeo, crownMat, treePositions.length);
    crownInst.castShadow = true;
    crownInst.receiveShadow = true;

    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const p = new THREE.Vector3();
    const sc = new THREE.Vector3();
    for (let i = 0; i < treePositions.length; i++) {
      const t = treePositions[i];
      p.set(t.x, t.y - 0.2, t.z);
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), nextRand() * Math.PI * 2);
      sc.set(t.s, t.s, t.s);
      m.compose(p, q, sc);
      trunkInst.setMatrixAt(i, m);
      crownInst.setMatrixAt(i, m);
    }
    trunkInst.instanceMatrix.needsUpdate = true;
    crownInst.instanceMatrix.needsUpdate = true;
    scene.add(trunkInst, crownInst);
  }

  // 9. Moored Sailboats in the Bay
  const boats = [];
  const boatCoords = [
    [-110, 160, 0.4],
    [-145, 290, -0.8],
    [-85, 345, 1.1],
    [15, 360, -0.3]
  ];
  const sailMat = new THREE.MeshStandardMaterial({ color: 0xfbf8f1, roughness: 0.65, side: THREE.DoubleSide });
  const hullMat = new THREE.MeshStandardMaterial({ color: 0x264b6e, roughness: 0.45 });
  for (const [bx, bz, rot] of boatCoords) {
    const boat = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.0, 6.2), hullMat);
    hull.position.y = 0.2;
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 7.2, 6), frameMat);
    mast.position.y = 4.0;
    const sail = new THREE.Mesh(new THREE.ConeGeometry(2.2, 5.8, 3), sailMat);
    sail.scale.set(0.05, 1.0, 1.1);
    sail.position.set(0, 4.2, -0.6);
    boat.add(hull, mast, sail);
    boat.position.set(bx, 0.0, bz);
    boat.rotation.y = rot;
    scene.add(boat);
    boats.push({ mesh: boat, baseRot: rot, phase: bx * 0.1 });
  }

  // 10. Wheeling Seagulls in the Golden Sky
  const gullGeo = new THREE.BufferGeometry();
  gullGeo.setAttribute(
    'position',
    new THREE.BufferAttribute(new Float32Array([-0.8, 0.15, 0, 0, 0, 0.22, 0, 0, -0.22, 0.8, 0.15, 0, 0, 0, 0.22, 0, 0, -0.22]), 3)
  );
  gullGeo.computeVertexNormals();
  const gullMat = new THREE.MeshBasicMaterial({ color: 0xfff3e0, side: THREE.DoubleSide });
  const gulls = [];
  for (let i = 0; i < 16; i++) {
    const g = new THREE.Mesh(gullGeo, gullMat);
    scene.add(g);
    gulls.push({
      mesh: g,
      cx: -35 + (i % 4) * 28,
      cz: 140 + Math.floor(i / 4) * 38,
      cy: 38 + (i % 5) * 6,
      r: 22 + (i % 3) * 14,
      speed: 0.18 + (i % 4) * 0.04,
      phase: i * 0.9
    });
  }

  // 11. Subtle Speed Air-Streak Particles (parented to active camera in main.js)
  const streakCount = 72;
  const streakGeo = new THREE.BufferGeometry();
  const streakPositions = new Float32Array(streakCount * 3);
  for (let i = 0; i < streakCount; i++) {
    const ang = Math.random() * Math.PI * 2;
    const rad = 2.6 + Math.random() * 4.5;
    streakPositions[i * 3] = Math.cos(ang) * rad;
    streakPositions[i * 3 + 1] = Math.sin(ang) * rad * 0.7;
    streakPositions[i * 3 + 2] = -Math.random() * 24 - 2;
  }
  streakGeo.setAttribute('position', new THREE.BufferAttribute(streakPositions, 3));
  const streakMat = new THREE.PointsMaterial({
    color: 0xfff5e4,
    map: createSoftParticleTexture(),
    size: 0.16,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const speedParticles = new THREE.Points(streakGeo, streakMat);

  function update(time, speed, isFrontView) {
    skyMat.uniforms.uTime.value = time;
    waterMat.uniforms.uTime.value = time;

    // Rotate Ferris wheel & counter-rotate gondolas so they stay upright
    wheelRotor.rotation.x = time * 0.14;
    for (let i = 0; i < gondolas.length; i++) {
      gondolas[i].rotation.x = -wheelRotor.rotation.x;
    }

    // Rotate lighthouse beacon
    beamPivot.rotation.y = time * 0.65;

    // Bob sailboats gently
    for (const b of boats) {
      b.mesh.position.y = Math.sin(time * 1.4 + b.phase) * 0.16;
      b.mesh.rotation.z = Math.sin(time * 1.1 + b.phase) * 0.045;
      b.mesh.rotation.x = Math.cos(time * 0.9 + b.phase) * 0.03;
    }

    // Circle seagulls
    for (const g of gulls) {
      const a = time * g.speed + g.phase;
      g.mesh.position.set(
        g.cx + Math.cos(a) * g.r,
        g.cy + Math.sin(time * 1.2 + g.phase) * 1.5,
        g.cz + Math.sin(a) * g.r
      );
      g.mesh.rotation.y = -a;
      g.mesh.scale.y = 0.6 + Math.sin(time * 6.5 + g.phase) * 0.5;
    }

    // Speed particles in camera-local space
    const intensity = isFrontView ? Math.max(0, (speed - 14) / 20) : 0;
    streakMat.opacity = Math.min(0.45, intensity * 0.45);
    if (intensity > 0.01) {
      const arr = streakGeo.attributes.position.array;
      const stepZ = speed * 0.038;
      for (let i = 0; i < streakCount; i++) {
        arr[i * 3 + 2] += stepZ;
        if (arr[i * 3 + 2] > -0.8) {
          const ang = Math.random() * Math.PI * 2;
          const rad = 2.6 + Math.random() * 4.5;
          arr[i * 3] = Math.cos(ang) * rad;
          arr[i * 3 + 1] = Math.sin(ang) * rad * 0.7;
          arr[i * 3 + 2] = -24 - Math.random() * 8;
        }
      }
      streakGeo.attributes.position.needsUpdate = true;
    }
  }

  return {
    sunDir,
    speedParticles,
    update
  };
}

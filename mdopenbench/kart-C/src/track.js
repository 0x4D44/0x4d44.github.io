import * as THREE from "three";

export const ROAD_HALF_WIDTH = 9.0;
export const WALL_HALF_WIDTH = 12.2;
const SAMPLE_COUNT = 1200;

function makeCanvasTexture(w, h, drawFn, repeatX = 1, repeatY = 1) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRoadTexture() {
  return makeCanvasTexture(512, 512, (ctx, w, h) => {
    // Rich asphalt base
    ctx.fillStyle = "#262b36";
    ctx.fillRect(0, 0, w, h);

    // Subtle aggregate grain
    for (let i = 0; i < 4500; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const v = 30 + Math.floor(Math.random() * 34);
      ctx.fillStyle = `rgb(${v},${v + 4},${v + 10})`;
      ctx.fillRect(x, y, 2, 2);
    }

    // Left & right rumble curbs
    const curbW = 38;
    const segs = 4;
    const segH = h / segs;
    for (let i = 0; i < segs; i++) {
      ctx.fillStyle = i % 2 === 0 ? "#ef4444" : "#f8fafc";
      ctx.fillRect(0, i * segH, curbW, segH);
      ctx.fillRect(w - curbW, i * segH, curbW, segH);
    }

    // Crisp white edge lines
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(curbW + 4, 0, 8, h);
    ctx.fillRect(w - curbW - 12, 0, 8, h);

    // Subtle center dashed lane line
    ctx.fillStyle = "rgba(255, 255, 255, 0.28)";
    ctx.fillRect(w / 2 - 4, 24, 8, h / 2 - 48);
    ctx.fillRect(w / 2 - 4, h / 2 + 24, 8, h / 2 - 48);
  }, 1, 1);
}

function createCheckerTexture() {
  return makeCanvasTexture(256, 64, (ctx, w, h) => {
    const cols = 16;
    const rows = 4;
    const cw = w / cols;
    const ch = h / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? "#ffffff" : "#111827";
        ctx.fillRect(c * cw, r * ch, cw, ch);
      }
    }
  });
}

function createBoostTexture() {
  return makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#082f49";
    ctx.fillRect(0, 0, w, h);

    // Glowing chevrons pointing along -V / +V
    const colors = ["#00e5ff", "#38bdf8", "#ffd43b"];
    for (let i = 0; i < 3; i++) {
      const yBase = 48 + i * 74;
      ctx.strokeStyle = colors[i];
      ctx.lineWidth = 24;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(36, yBase + 42);
      ctx.lineTo(w / 2, yBase);
      ctx.lineTo(w - 36, yBase + 42);
      ctx.stroke();
    }
  });
}

function createSafetyBridgeTexture() {
  return makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#f59e0b";
    for (let i = -2; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(0, i * 64);
      ctx.lineTo(w, i * 64 + 64);
      ctx.lineTo(w, i * 64 + 92);
      ctx.lineTo(0, i * 64 + 28);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
    ctx.fillRect(28, 0, w - 56, h);
  });
}

export class Track {
  constructor(scene) {
    this.scene = scene;
    this.samples = [];
    this.totalLength = 0;
    this.boostPads = [];
    this.pickupSpawns = [];
    this.startLights = [];
    this.gapStartIdx = 0;
    this.gapEndIdx = 0;

    this._buildSplineAndSamples();
    this._buildSkyAndLighting();
    this._buildEnvironment();
    this._buildTrackMeshes();
    this._buildStartGantry();
    this._buildBoostPads();
    this._definePickupSpawns();
    this._buildScenery();
  }

  _buildSplineAndSamples() {
    // Closed circuit with coastal straight, mountain climb to y=36,
    // dramatic canyon ski jump from y=22.5 down to y=5, and canyon S-curves.
    const controlPoints = [
      new THREE.Vector3(0, 2, 0),        // 0: Start/Finish line (tangent -Z)
      new THREE.Vector3(0, 2, -98),      // 1: End of main straight
      new THREE.Vector3(52, 7, -195),    // 2: Sweeping Turn 1 right
      new THREE.Vector3(158, 18, -228),  // 3: Climbing ridge East
      new THREE.Vector3(256, 30, -172),  // 4: High NE bend
      new THREE.Vector3(286, 36, -58),   // 5: Summit overlook (peak height!)
      new THREE.Vector3(250, 33, 62),    // 6: Summit SE bend
      new THREE.Vector3(186, 24, 148),   // 7: Downhill chute
      new THREE.Vector3(122, 18, 196),   // 8: Jump approach
      new THREE.Vector3(60, 21, 216),    // 9: Jump launch ramp lip
      new THREE.Vector3(-18, 5, 212),    // 10: Canyon landing deck
      new THREE.Vector3(-98, 3, 206),    // 11: Canyon runout
      new THREE.Vector3(-142, 5, 154),   // 12: Canyon hairpin right
      new THREE.Vector3(-94, 4, 114),    // 13: Canyon S-curve
      new THREE.Vector3(-22, 2, 116),    // 14: Final left onto straight
      new THREE.Vector3(0, 2, 66)        // 15: Straight approach
    ];

    this.curve = new THREE.CatmullRomCurve3(controlPoints, true, "centripetal", 0.5);
    const arcLengths = this.curve.getLengths(SAMPLE_COUNT);
    this.totalLength = arcLengths[arcLengths.length - 1];

    // Uniform arc-length sampling
    const rawPts = [];
    for (let i = 0; i < SAMPLE_COUNT; i++) {
      const u = i / SAMPLE_COUNT;
      rawPts.push(this.curve.getPointAt(u));
    }

    // Find launch lip index near controlPoints[9] (60, 21, 216)
    let launchIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < SAMPLE_COUNT; i++) {
      const d = rawPts[i].distanceToSquared(controlPoints[9]);
      if (d < bestDist) {
        bestDist = d;
        launchIdx = i;
      }
    }

    // Sculpt a crisp ski-jump kick leading to launchIdx, then a 27-sample open canyon gap!
    const rampLen = 20;
    for (let k = 0; k <= rampLen; k++) {
      const idx = (launchIdx - rampLen + k + SAMPLE_COUNT) % SAMPLE_COUNT;
      const t = k / rampLen;
      rawPts[idx].y += Math.pow(t, 1.8) * 3.0;
    }

    const gapLen = 26; // ~31m gap
    this.gapStartIdx = (launchIdx + 1) % SAMPLE_COUNT;
    this.gapEndIdx = (launchIdx + gapLen) % SAMPLE_COUNT;

    const launchY = rawPts[launchIdx].y;
    const landIdx = (launchIdx + gapLen + 1) % SAMPLE_COUNT;
    const landY = rawPts[landIdx].y;

    // Build sample frames
    const upRef = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < SAMPLE_COUNT; i++) {
      const prev = rawPts[(i - 1 + SAMPLE_COUNT) % SAMPLE_COUNT];
      const curr = rawPts[i];
      const next = rawPts[(i + 1) % SAMPLE_COUNT];

      const tangent = new THREE.Vector3().subVectors(next, prev).normalize();
      const flatRight = new THREE.Vector3().crossVectors(tangent, upRef).normalize();
      const normal = new THREE.Vector3().crossVectors(flatRight, tangent).normalize();

      // Curvature sign for gentle turn banking
      const tPrev = new THREE.Vector3().subVectors(curr, prev).normalize();
      const tNext = new THREE.Vector3().subVectors(next, curr).normalize();
      const turnCross = tPrev.x * tNext.z - tPrev.z * tNext.x;
      const curvature = THREE.MathUtils.clamp(turnCross * 16, -1, 1);

      const distToStart = Math.min(i, SAMPLE_COUNT - i);
      const inGap = this._isIndexInRange(i, this.gapStartIdx, this.gapEndIdx);
      const bankFade = (distToStart < 50 || inGap) ? 0 : 1;
      const bankAngle = curvature * 0.16 * bankFade;

      const right = flatRight.clone().applyAxisAngle(tangent, bankAngle).normalize();
      const up = new THREE.Vector3().crossVectors(right, tangent).normalize();

      let safetyY = curr.y;
      if (inGap) {
        // Canyon catch floor smoothly connects beneath the jump
        const step = (i - this.gapStartIdx + SAMPLE_COUNT) % SAMPLE_COUNT;
        const frac = step / (gapLen + 1);
        const lowFloor = Math.min(landY + 0.5, 5.2);
        safetyY = THREE.MathUtils.lerp(lowFloor, landY, frac);
      }

      this.samples.push({
        index: i,
        s: (i / SAMPLE_COUNT) * this.totalLength,
        pos: curr.clone(),
        tangent,
        right,
        up,
        curvature,
        bankAngle,
        isGap: inGap,
        isLaunchLip: i === launchIdx || i === (launchIdx - 1 + SAMPLE_COUNT) % SAMPLE_COUNT,
        safetyY,
        launchY
      });
    }
  }

  _isIndexInRange(idx, start, end) {
    if (start <= end) return idx >= start && idx <= end;
    return idx >= start || idx <= end;
  }

  getSampleAtS(s) {
    const wrapped = ((s % this.totalLength) + this.totalLength) % this.totalLength;
    const f = (wrapped / this.totalLength) * SAMPLE_COUNT;
    const i0 = Math.floor(f) % SAMPLE_COUNT;
    return this.samples[i0];
  }

  queryTrack(x, z, hintIdx = -1) {
    let bestIdx = 0;
    let bestDistSq = Infinity;

    if (hintIdx >= 0 && hintIdx < SAMPLE_COUNT) {
      const window = 50;
      for (let d = -window; d <= window; d++) {
        const idx = (hintIdx + d + SAMPLE_COUNT) % SAMPLE_COUNT;
        const p = this.samples[idx].pos;
        const dx = x - p.x;
        const dz = z - p.z;
        const d2 = dx * dx + dz * dz;
        if (d2 < bestDistSq) {
          bestDistSq = d2;
          bestIdx = idx;
        }
      }
    }

    // Fallback full search if far from hint
    if (bestDistSq > 900) {
      bestDistSq = Infinity;
      for (let i = 0; i < SAMPLE_COUNT; i++) {
        const p = this.samples[i].pos;
        const dx = x - p.x;
        const dz = z - p.z;
        const d2 = dx * dx + dz * dz;
        if (d2 < bestDistSq) {
          bestDistSq = d2;
          bestIdx = i;
        }
      }
    }

    const s0 = this.samples[bestIdx];
    const dx = x - s0.pos.x;
    const dz = z - s0.pos.z;
    const lateral = dx * s0.right.x + dz * s0.right.z;
    const forwardDelta = dx * s0.tangent.x + dz * s0.tangent.z;

    const groundY = s0.isGap
      ? s0.safetyY
      : s0.pos.y + lateral * Math.sin(s0.bankAngle);

    return {
      index: bestIdx,
      sample: s0,
      s: (s0.s + forwardDelta + this.totalLength) % this.totalLength,
      lateral,
      groundY,
      absDist: Math.abs(lateral),
      isGap: s0.isGap
    };
  }

  _buildSkyAndLighting() {
    this.scene.background = new THREE.Color(0x52a8e8);
    this.scene.fog = new THREE.FogExp2(0x7ec8f2, 0.00145);

    // Procedural Sky Dome with sunset-to-zenith gradient
    const skyGeo = new THREE.SphereGeometry(950, 24, 16);
    const skyCanvas = document.createElement("canvas");
    skyCanvas.width = 4;
    skyCanvas.height = 256;
    const sctx = skyCanvas.getContext("2d");
    const grad = sctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0.0, "#1d4ed8");
    grad.addColorStop(0.42, "#38bdf8");
    grad.addColorStop(0.68, "#bae6fd");
    grad.addColorStop(0.84, "#fde68a");
    grad.addColorStop(1.0, "#fb923c");
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, 4, 256);
    const skyTex = new THREE.CanvasTexture(skyCanvas);
    skyTex.colorSpace = THREE.SRGBColorSpace;
    const skyMat = new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false });
    this.scene.add(new THREE.Mesh(skyGeo, skyMat));

    // Hemisphere + Directional Sun Light (shadow camera tracks player)
    const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x4d7c0f, 1.25);
    this.scene.add(hemi);

    this.sunLight = new THREE.DirectionalLight(0xfff7ed, 2.2);
    this.sunLight.position.set(120, 180, 90);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    this.sunLight.shadow.camera.near = 20;
    this.sunLight.shadow.camera.far = 360;
    const d = 85;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0007;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);
  }

  updateShadowTarget(x, y, z) {
    this.sunLight.position.set(x + 90, y + 140, z + 70);
    this.sunLight.target.position.set(x, y, z);
    this.sunLight.target.updateMatrixWorld();
  }

  _computeTerrainHeight(wx, wz) {
    let minDist = Infinity;
    let nearestY = 0;
    for (let s = 0; s < SAMPLE_COUNT; s += 6) {
      const sp = this.samples[s].pos;
      const dx = wx - sp.x;
      const dz = wz - sp.z;
      const d2 = dx * dx + dz * dz;
      if (d2 < minDist) {
        minDist = d2;
        nearestY = this.samples[s].isGap ? this.samples[s].safetyY : sp.y;
      }
    }
    const dist = Math.sqrt(minDist);
    const edgeDist = Math.hypot((wx - 70) / 380, wz / 340);
    let h = -3.8;

    if (edgeDist < 1.05) {
      const falloff = Math.max(0, 1 - edgeDist);
      const hills =
        Math.sin(wx * 0.018) * Math.cos(wz * 0.02) * 7.5 +
        Math.sin(wx * 0.045 + wz * 0.03) * 3.0;
      h = (falloff * 14 - 3) + hills;

      if (dist < 42) {
        const targetTrackFloor = nearestY - 2.7;
        if (dist < 20) {
          h = Math.min(h, targetTrackFloor);
        } else {
          const tBlend = (dist - 20) / 22;
          h = THREE.MathUtils.lerp(targetTrackFloor, Math.min(h, targetTrackFloor + 2.5), tBlend);
        }
      }
    }
    return { h, dist };
  }

  _buildEnvironment() {
    // Vibrant coastal ocean plane
    const waterGeo = new THREE.PlaneGeometry(2400, 2400);
    const waterMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      roughness: 0.25,
      metalness: 0.18
    });
    const water = new THREE.Mesh(waterGeo, waterMat);
    water.rotation.x = -Math.PI / 2;
    water.position.set(60, -2.2, 0);
    water.receiveShadow = true;
    this.scene.add(water);

    // Island terrain beneath the circuit (sculpted gently away from road)
    const islandGeo = new THREE.PlaneGeometry(820, 740, 110, 110);
    islandGeo.rotateX(-Math.PI / 2);
    const pos = islandGeo.attributes.position;
    const colors = [];
    const cGrass = new THREE.Color(0x3a9d4f);
    const cSand = new THREE.Color(0xe9c46a);
    const cRock = new THREE.Color(0xb45309);
    const cPeak = new THREE.Color(0x64748b);
    const tmp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const wx = pos.getX(i) + 60;
      const wz = pos.getZ(i);
      pos.setX(i, wx);

      const { h } = this._computeTerrainHeight(wx, wz);
      pos.setY(i, h);

      if (h < 0.6) tmp.copy(cSand);
      else if (h < 15) tmp.copy(cGrass).lerp(cRock, Math.max(0, (h - 8.5) / 9));
      else tmp.copy(cRock).lerp(cPeak, Math.min(1, (h - 15) / 18));
      colors.push(tmp.r, tmp.g, tmp.b);
    }

    islandGeo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    islandGeo.computeVertexNormals();
    const islandMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.92,
      metalness: 0.02
    });
    const island = new THREE.Mesh(islandGeo, islandMat);
    island.receiveShadow = true;
    this.scene.add(island);
  }

  _buildTrackMeshes() {
    const roadTex = createRoadTexture();
    const roadMat = new THREE.MeshStandardMaterial({
      map: roadTex,
      roughness: 0.78,
      metalness: 0.05
    });

    const deckMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.85
    });

    const railRedMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45 });
    const railWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });

    // Build road segments skipping the canyon gap
    const roadPositions = [];
    const roadNormals = [];
    const roadUVs = [];
    const roadIndices = [];

    const deckPositions = [];
    const deckNormals = [];
    const deckIndices = [];

    const railPositions = [];
    const railNormals = [];
    const railIndices = [];

    let vRoad = 0;
    let vDeck = 0;
    let vRail = 0;

    const addQuad = (posArr, normArr, idxArr, baseIdx, p0, p1, p2, p3, n) => {
      posArr.push(
        p0.x, p0.y, p0.z,
        p1.x, p1.y, p1.z,
        p2.x, p2.y, p2.z,
        p3.x, p3.y, p3.z
      );
      for (let k = 0; k < 4; k++) normArr.push(n.x, n.y, n.z);
      idxArr.push(baseIdx, baseIdx + 1, baseIdx + 2, baseIdx, baseIdx + 2, baseIdx + 3);
      return baseIdx + 4;
    };

    for (let i = 0; i < SAMPLE_COUNT; i++) {
      const a = this.samples[i];
      const b = this.samples[(i + 1) % SAMPLE_COUNT];
      if (a.isGap || b.isGap) continue;

      const aL = a.pos.clone().addScaledVector(a.right, -WALL_HALF_WIDTH);
      const aR = a.pos.clone().addScaledVector(a.right, WALL_HALF_WIDTH);
      const bL = b.pos.clone().addScaledVector(b.right, -WALL_HALF_WIDTH);
      const bR = b.pos.clone().addScaledVector(b.right, WALL_HALF_WIDTH);

      // Road top surface
      roadPositions.push(
        aL.x, aL.y, aL.z,
        aR.x, aR.y, aR.z,
        bR.x, bR.y, bR.z,
        bL.x, bL.y, bL.z
      );
      for (let k = 0; k < 4; k++) {
        const up = k < 2 ? a.up : b.up;
        roadNormals.push(up.x, up.y, up.z);
      }
      const v0 = (i * 0.25) % 1;
      const v1 = v0 + 0.25;
      roadUVs.push(0, v0, 1, v0, 1, v1, 0, v1);
      roadIndices.push(vRoad, vRoad + 1, vRoad + 2, vRoad, vRoad + 2, vRoad + 3);
      vRoad += 4;

      // Side skirt / thickness of road deck (so elevated viaduct looks solid)
      const thick = 2.4;
      const aLB = aL.clone().addScaledVector(a.up, -thick);
      const aRB = aR.clone().addScaledVector(a.up, -thick);
      const bLB = bL.clone().addScaledVector(b.up, -thick);
      const bRB = bR.clone().addScaledVector(b.up, -thick);

      vDeck = addQuad(deckPositions, deckNormals, deckIndices, vDeck, aLB, aL, bL, bLB, a.right.clone().negate());
      vDeck = addQuad(deckPositions, deckNormals, deckIndices, vDeck, aR, aRB, bRB, bR, a.right);
      vDeck = addQuad(deckPositions, deckNormals, deckIndices, vDeck, aRB, aLB, bLB, bRB, a.up.clone().negate());

      // Low-profile guardrails on outer shoulders
      const railH = 0.85;
      const aLT = aL.clone().addScaledVector(a.up, railH);
      const bLT = bL.clone().addScaledVector(b.up, railH);
      const aRT = aR.clone().addScaledVector(a.up, railH);
      const bRT = bR.clone().addScaledVector(b.up, railH);

      vRail = addQuad(railPositions, railNormals, railIndices, vRail, aL, aLT, bLT, bL, a.right);
      vRail = addQuad(railPositions, railNormals, railIndices, vRail, aRT, aR, bR, bRT, a.right.clone().negate());
    }

    const roadGeo = new THREE.BufferGeometry();
    roadGeo.setAttribute("position", new THREE.Float32BufferAttribute(roadPositions, 3));
    roadGeo.setAttribute("normal", new THREE.Float32BufferAttribute(roadNormals, 3));
    roadGeo.setAttribute("uv", new THREE.Float32BufferAttribute(roadUVs, 2));
    roadGeo.setIndex(roadIndices);
    const roadMesh = new THREE.Mesh(roadGeo, roadMat);
    roadMesh.receiveShadow = true;
    this.scene.add(roadMesh);

    const deckGeo = new THREE.BufferGeometry();
    deckGeo.setAttribute("position", new THREE.Float32BufferAttribute(deckPositions, 3));
    deckGeo.setAttribute("normal", new THREE.Float32BufferAttribute(deckNormals, 3));
    deckGeo.setIndex(deckIndices);
    const deckMesh = new THREE.Mesh(deckGeo, deckMat);
    deckMesh.castShadow = true;
    deckMesh.receiveShadow = true;
    this.scene.add(deckMesh);

    const railGeo = new THREE.BufferGeometry();
    railGeo.setAttribute("position", new THREE.Float32BufferAttribute(railPositions, 3));
    railGeo.setAttribute("normal", new THREE.Float32BufferAttribute(railNormals, 3));
    railGeo.setIndex(railIndices);
    const railMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.4,
      side: THREE.DoubleSide
    });
    const railMesh = new THREE.Mesh(railGeo, railMat);
    railMesh.castShadow = true;
    this.scene.add(railMesh);

    // Canyon Safety Bridge under the jump gap
    this._buildSafetyBridge(railRedMat, railWhiteMat);

    // Support pillars beneath elevated track sections
    const pillarGeo = new THREE.CylinderGeometry(1.4, 1.9, 1, 8);
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.85 });
    const pillarPositions = [];
    for (let i = 0; i < SAMPLE_COUNT; i += 28) {
      const s = this.samples[i];
      if (!s.isGap && s.pos.y > 7) {
        pillarPositions.push(s);
      }
    }
    const pillars = new THREE.InstancedMesh(pillarGeo, pillarMat, pillarPositions.length);
    const dummy = new THREE.Object3D();
    pillarPositions.forEach((s, idx) => {
      const h = s.pos.y + 4;
      dummy.position.set(s.pos.x, s.pos.y - h / 2 - 1.5, s.pos.z);
      dummy.scale.set(1, h, 1);
      dummy.updateMatrix();
      pillars.setMatrixAt(idx, dummy.matrix);
    });
    pillars.castShadow = true;
    pillars.receiveShadow = true;
    this.scene.add(pillars);
  }

  _buildSafetyBridge(railRedMat, railWhiteMat) {
    const tex = createSafetyBridgeTexture();
    const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 });
    const pos = [];
    const norm = [];
    const uvs = [];
    const idx = [];
    let v = 0;

    const start = (this.gapStartIdx - 2 + SAMPLE_COUNT) % SAMPLE_COUNT;
    const end = (this.gapEndIdx + 2) % SAMPLE_COUNT;
    let i = start;
    while (i !== end) {
      const next = (i + 1) % SAMPLE_COUNT;
      const a = this.samples[i];
      const b = this.samples[next];
      const ay = a.isGap ? a.safetyY : Math.min(a.pos.y - 0.1, a.safetyY);
      const by = b.isGap ? b.safetyY : Math.min(b.pos.y - 0.1, b.safetyY);

      const aPos = new THREE.Vector3(a.pos.x, ay, a.pos.z);
      const bPos = new THREE.Vector3(b.pos.x, by, b.pos.z);
      const aL = aPos.clone().addScaledVector(a.right, -WALL_HALF_WIDTH);
      const aR = aPos.clone().addScaledVector(a.right, WALL_HALF_WIDTH);
      const bL = bPos.clone().addScaledVector(b.right, -WALL_HALF_WIDTH);
      const bR = bPos.clone().addScaledVector(b.right, WALL_HALF_WIDTH);

      pos.push(aL.x, aL.y, aL.z, aR.x, aR.y, aR.z, bR.x, bR.y, bR.z, bL.x, bL.y, bL.z);
      for (let k = 0; k < 4; k++) norm.push(0, 1, 0);
      uvs.push(0, 0, 1, 0, 1, 0.3, 0, 0.3);
      idx.push(v, v + 1, v + 2, v, v + 2, v + 3);
      v += 4;
      i = next;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("normal", new THREE.Float32BufferAttribute(norm, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(idx);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.receiveShadow = true;
    this.scene.add(mesh);

    // Glowing jump lip warning marker at launch edge
    const lipSample = this.samples[(this.gapStartIdx - 1 + SAMPLE_COUNT) % SAMPLE_COUNT];
    const lipGeo = new THREE.BoxGeometry(WALL_HALF_WIDTH * 1.9, 0.45, 1.4);
    const lipMat = new THREE.MeshStandardMaterial({
      color: 0xffd43b,
      emissive: 0xff8800,
      emissiveIntensity: 0.7
    });
    const lip = new THREE.Mesh(lipGeo, lipMat);
    lip.position.copy(lipSample.pos).addScaledVector(lipSample.up, 0.14);
    const m = new THREE.Matrix4().makeBasis(
      lipSample.right,
      lipSample.up,
      lipSample.tangent.clone().negate()
    );
    lip.quaternion.setFromRotationMatrix(m);
    this.scene.add(lip);

    // Tall checkered canyon jump flags on left & right of launch lip
    const flagPoleGeo = new THREE.CylinderGeometry(0.25, 0.3, 9, 8);
    [-1, 1].forEach((side) => {
      const pole = new THREE.Mesh(flagPoleGeo, side > 0 ? railRedMat : railWhiteMat);
      pole.position
        .copy(lipSample.pos)
        .addScaledVector(lipSample.right, side * (WALL_HALF_WIDTH + 0.5))
        .add(new THREE.Vector3(0, 4.5, 0));
      pole.castShadow = true;
      this.scene.add(pole);
    });
  }

  _buildStartGantry() {
    const s0 = this.samples[0];
    const gantry = new THREE.Group();
    gantry.position.copy(s0.pos);
    const rotMat = new THREE.Matrix4().makeBasis(s0.right, s0.up, s0.tangent.clone().negate());
    gantry.quaternion.setFromRotationMatrix(rotMat);

    // Checkered finish line strip on the asphalt
    const checkerTex = createCheckerTexture();
    const strip = new THREE.Mesh(
      new THREE.PlaneGeometry(ROAD_HALF_WIDTH * 2.1, 4.2),
      new THREE.MeshStandardMaterial({ map: checkerTex, roughness: 0.65 })
    );
    strip.rotation.x = -Math.PI / 2;
    strip.position.y = 0.04;
    strip.receiveShadow = true;
    gantry.add(strip);

    // Gantry pillars & crossbar
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.5, roughness: 0.35 });
    const pillarGeo = new THREE.BoxGeometry(1.4, 11, 1.4);
    [-1, 1].forEach((side) => {
      const p = new THREE.Mesh(pillarGeo, pillarMat);
      p.position.set(side * (WALL_HALF_WIDTH + 0.6), 5.5, 0);
      p.castShadow = true;
      gantry.add(p);
    });

    const bannerGeo = new THREE.BoxGeometry(WALL_HALF_WIDTH * 2 + 2.6, 2.6, 1.6);
    const bannerMat = new THREE.MeshStandardMaterial({ map: checkerTex, roughness: 0.4 });
    const banner = new THREE.Mesh(bannerGeo, bannerMat);
    banner.position.set(0, 10.6, 0);
    banner.castShadow = true;
    gantry.add(banner);

    // Starting light pods (3 orbs)
    const podGeo = new THREE.SphereGeometry(0.65, 16, 12);
    for (let i = -1; i <= 1; i++) {
      const mat = new THREE.MeshStandardMaterial({
        color: 0x334155,
        emissive: 0x000000,
        emissiveIntensity: 1.5
      });
      const orb = new THREE.Mesh(podGeo, mat);
      orb.position.set(i * 2.4, 8.6, 0.9);
      gantry.add(orb);
      this.startLights.push(orb);
    }

    this.scene.add(gantry);
  }

  setStartLightState(mode) {
    // mode: "off" | "red" | "yellow" | "green"
    const colorMap = {
      off: 0x000000,
      red: 0xff2e4c,
      yellow: 0xffd43b,
      green: 0x22c55e
    };
    const hex = colorMap[mode] ?? 0x000000;
    this.startLights.forEach((orb) => {
      orb.material.emissive.setHex(hex);
      orb.material.color.setHex(mode === "off" ? 0x334155 : hex);
    });
  }

  _buildBoostPads() {
    const boostTex = createBoostTexture();
    this.boostTex = boostTex;
    const padMat = new THREE.MeshStandardMaterial({
      map: boostTex,
      emissive: 0x00aaff,
      emissiveMap: boostTex,
      emissiveIntensity: 0.85,
      roughness: 0.3
    });

    const padSpecs = [
      { frac: 0.09, lateral: 2.5 },
      { frac: 0.27, lateral: -2.5 },
      { frac: 0.44, lateral: 0.0 },
      { frac: 0.59, lateral: 0.0 }, // Right on the approach to the big jump!
      { frac: 0.635, lateral: 0.0 }, // Right at the jump launch lip!
      { frac: 0.84, lateral: 2.0 }
    ];

    const padGeo = new THREE.PlaneGeometry(5.2, 10.5);
    padSpecs.forEach((spec) => {
      const s = this.getSampleAtS(spec.frac * this.totalLength);
      if (s.isGap) return;
      const mesh = new THREE.Mesh(padGeo, padMat);
      mesh.position
        .copy(s.pos)
        .addScaledVector(s.right, spec.lateral)
        .addScaledVector(s.up, 0.06);
      const basis = new THREE.Matrix4().makeBasis(s.right, s.up, s.tangent.clone().negate());
      mesh.quaternion.setFromRotationMatrix(basis);
      mesh.rotateX(-Math.PI / 2);
      this.scene.add(mesh);

      this.boostPads.push({
        pos: mesh.position.clone(),
        s: s.s,
        lateral: spec.lateral,
        radius: 4.5
      });
    });
  }

  _definePickupSpawns() {
    // 5 strategic pickup rows across the circuit, 4 types clearly color-coded
    const rowFracs = [0.16, 0.35, 0.52, 0.74, 0.91];
    const kinds = ["turbo", "shield", "rocket", "nova"];
    const laterals = [-5.0, -1.7, 1.7, 5.0];

    rowFracs.forEach((frac, rIdx) => {
      const sample = this.getSampleAtS(frac * this.totalLength);
      if (sample.isGap) return;
      laterals.forEach((lat, lIdx) => {
        const kind = kinds[(rIdx + lIdx) % kinds.length];
        const pos = sample.pos
          .clone()
          .addScaledVector(sample.right, lat)
          .addScaledVector(sample.up, 1.35);
        this.pickupSpawns.push({
          kind,
          pos,
          s: sample.s,
          lateral: lat
        });
      });
    });
  }

  _buildScenery() {
    // 1. Stylized Pine & Palm Trees via InstancedMesh
    const trunkGeo = new THREE.CylinderGeometry(0.45, 0.75, 5.5, 7);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 });
    const crownGeo = new THREE.ConeGeometry(3.2, 8.5, 7);
    const crownMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.82 });

    const treePositions = [];
    for (let i = 0; i < 180; i++) {
      const sIdx = Math.floor((i / 180) * SAMPLE_COUNT);
      const s = this.samples[sIdx];
      const side = i % 2 === 0 ? 1 : -1;
      const dist = 20 + ((i * 37) % 34);
      const tx = s.pos.x + s.right.x * side * dist;
      const tz = s.pos.z + s.right.z * side * dist;

      const { h, dist: trackDist } = this._computeTerrainHeight(tx, tz);
      if (trackDist > 17 && h > 0.6) {
        treePositions.push({ x: tx, y: h - 0.4, z: tz, scale: 0.8 + ((i * 19) % 7) * 0.12 });
      }
    }

    const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treePositions.length);
    const crowns = new THREE.InstancedMesh(crownGeo, crownMat, treePositions.length);
    const dummy = new THREE.Object3D();
    treePositions.forEach((t, idx) => {
      dummy.position.set(t.x, t.y + 2.75 * t.scale, t.z);
      dummy.scale.set(t.scale, t.scale, t.scale);
      dummy.rotation.set(0, idx * 0.7, 0);
      dummy.updateMatrix();
      trunks.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(t.x, t.y + 7.2 * t.scale, t.z);
      dummy.updateMatrix();
      crowns.setMatrixAt(idx, dummy.matrix);
    });
    trunks.castShadow = true;
    crowns.castShadow = true;
    this.scene.add(trunks, crowns);

    // 2. Canyon Boulders / Cliffs planted firmly on terrain
    const rockGeo = new THREE.DodecahedronGeometry(4.5, 0);
    const rockMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.92 });
    const rockList = [];
    for (let i = 0; i < 64; i++) {
      const s = this.samples[(i * 19) % SAMPLE_COUNT];
      const side = i % 2 === 0 ? -1 : 1;
      const offset = 24 + (i % 5) * 8;
      const rx = s.pos.x + s.right.x * side * offset;
      const rz = s.pos.z + s.right.z * side * offset;
      const { h, dist: trackDist } = this._computeTerrainHeight(rx, rz);
      if (trackDist > 19 && h > -0.5) {
        rockList.push({ x: rx, y: h + 0.8, z: rz, i });
      }
    }
    const rocks = new THREE.InstancedMesh(rockGeo, rockMat, rockList.length);
    rockList.forEach((r, idx) => {
      dummy.position.set(r.x, r.y, r.z);
      dummy.scale.set(1.2 + (r.i % 3) * 0.5, 1.3 + (r.i % 4) * 0.55, 1.1 + (r.i % 2) * 0.5);
      dummy.rotation.set(r.i * 0.4, r.i * 0.9, 0);
      dummy.updateMatrix();
      rocks.setMatrixAt(idx, dummy.matrix);
    });
    rocks.castShadow = true;
    rocks.receiveShadow = true;
    this.scene.add(rocks);

    // 3. Grandstand next to the Start/Finish straight
    const standGroup = new THREE.Group();
    const standBase = new THREE.Mesh(
      new THREE.BoxGeometry(10, 8, 56),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 })
    );
    standBase.position.set(-22, 5, -24);
    standBase.castShadow = true;
    standBase.receiveShadow = true;
    standGroup.add(standBase);

    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(13, 1.2, 60),
      new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.4 })
    );
    roof.position.set(-20.5, 13.5, -24);
    roof.castShadow = true;
    standGroup.add(roof);
    this.scene.add(standGroup);

    // 4. Stylized Clouds & Floating Sky Blimp
    const cloudGeo = new THREE.SphereGeometry(9, 10, 8);
    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xe0f2fe,
      emissiveIntensity: 0.6,
      roughness: 1.0,
      flatShading: true
    });
    const clouds = new THREE.InstancedMesh(cloudGeo, cloudMat, 28);
    for (let i = 0; i < 28; i++) {
      const ang = (i / 28) * Math.PI * 2;
      const rad = 240 + (i % 4) * 75;
      dummy.position.set(
        70 + Math.cos(ang) * rad,
        92 + (i % 5) * 14,
        Math.sin(ang) * rad
      );
      dummy.scale.set(2.2 + (i % 3) * 0.7, 0.85, 1.4);
      dummy.rotation.set(0, ang, 0);
      dummy.updateMatrix();
      clouds.setMatrixAt(i, dummy.matrix);
    }
    this.scene.add(clouds);

    // Sky Blimp circling overhead
    this.blimp = new THREE.Group();
    const hull = new THREE.Mesh(
      new THREE.SphereGeometry(12, 18, 12),
      new THREE.MeshStandardMaterial({ color: 0x00e5ff, roughness: 0.35 })
    );
    hull.scale.set(1, 0.65, 2.4);
    this.blimp.add(hull);
    const gondola = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 2.2, 8),
      new THREE.MeshStandardMaterial({ color: 0x0f172a })
    );
    gondola.position.y = -7.8;
    this.blimp.add(gondola);
    this.blimp.position.set(120, 95, 10);
    this.scene.add(this.blimp);
  }

  updateVisuals(time, dt) {
    if (this.boostTex) {
      this.boostTex.offset.y -= dt * 2.4;
    }
    if (this.blimp) {
      const a = time * 0.08;
      this.blimp.position.set(90 + Math.cos(a) * 190, 96 + Math.sin(time * 0.6) * 2.5, Math.sin(a) * 190);
      this.blimp.rotation.y = -a;
    }
  }
}

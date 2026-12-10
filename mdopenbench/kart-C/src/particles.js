import * as THREE from "three";

const MAX_PARTICLES = 520;

export class ParticleSystem {
  constructor(scene) {
    const geo = new THREE.OctahedronGeometry(0.26, 0);
    const mat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.92
    });

    this.mesh = new THREE.InstancedMesh(geo, mat, MAX_PARTICLES);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false;

    const zeroColor = new THREE.Color(0xffffff);
    const zeroMat = new THREE.Matrix4().makeScale(0, 0, 0);
    for (let i = 0; i < MAX_PARTICLES; i++) {
      this.mesh.setMatrixAt(i, zeroMat);
      this.mesh.setColorAt(i, zeroColor);
    }
    scene.add(this.mesh);

    this.pool = new Array(MAX_PARTICLES);
    for (let i = 0; i < MAX_PARTICLES; i++) {
      this.pool[i] = {
        active: false,
        life: 0,
        maxLife: 1,
        x: 0, y: 0, z: 0,
        vx: 0, vy: 0, vz: 0,
        gravity: 0,
        sizeStart: 1,
        sizeEnd: 0,
        color: new THREE.Color(0xffffff)
      };
    }
    this.cursor = 0;
    this._dummy = new THREE.Object3D();
    this._color = new THREE.Color();
  }

  emit(x, y, z, vx, vy, vz, hexColor, sizeStart = 1.0, sizeEnd = 0.05, maxLife = 0.4, gravity = -12) {
    const p = this.pool[this.cursor];
    this.cursor = (this.cursor + 1) % MAX_PARTICLES;

    p.active = true;
    p.life = 0;
    p.maxLife = maxLife;
    p.x = x; p.y = y; p.z = z;
    p.vx = vx; p.vy = vy; p.vz = vz;
    p.gravity = gravity;
    p.sizeStart = sizeStart;
    p.sizeEnd = sizeEnd;
    p.color.setHex(hexColor);
  }

  burst(x, y, z, count, hexColor, speed = 10, size = 1.1, life = 0.45) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const up = 0.25 + Math.random() * 0.85;
      const sp = speed * (0.45 + Math.random() * 0.65);
      this.emit(
        x, y, z,
        Math.cos(a) * sp,
        up * sp,
        Math.sin(a) * sp,
        hexColor,
        size,
        0.02,
        life * (0.7 + Math.random() * 0.5),
        -18
      );
    }
  }

  update(dt) {
    const dummy = this._dummy;
    let dirtyMatrix = false;
    let dirtyColor = false;

    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = this.pool[i];
      if (!p.active) continue;

      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        dummy.scale.set(0, 0, 0);
        dummy.updateMatrix();
        this.mesh.setMatrixAt(i, dummy.matrix);
        dirtyMatrix = true;
        continue;
      }

      const t = p.life / p.maxLife;
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;

      const s = p.sizeStart + (p.sizeEnd - p.sizeStart) * t;
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(p.life * 6, p.life * 4, 0);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      this.mesh.setMatrixAt(i, dummy.matrix);
      this.mesh.setColorAt(i, p.color);
      dirtyMatrix = true;
      dirtyColor = true;
    }

    if (dirtyMatrix) this.mesh.instanceMatrix.needsUpdate = true;
    if (dirtyColor && this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }
}

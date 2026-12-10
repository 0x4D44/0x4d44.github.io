import * as THREE from 'three';

const MAX = 1000;

export function createFX(scene) {
  const pos = new Float32Array(MAX * 3);
  const col = new Float32Array(MAX * 3);
  const alp = new Float32Array(MAX);
  const siz = new Float32Array(MAX);
  const life = new Float32Array(MAX);
  const maxLife = new Float32Array(MAX);
  const size0 = new Float32Array(MAX);
  const vel = new Float32Array(MAX * 3);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('aAlpha', new THREE.BufferAttribute(alp, 1));
  geo.setAttribute('aSize', new THREE.BufferAttribute(siz, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: `
      attribute vec3 aColor; attribute float aAlpha; attribute float aSize;
      varying vec3 vC; varying float vA;
      void main() {
        vC = aColor; vA = aAlpha;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = aSize * 420.0 / max(1.0, -mv.z);
      }`,
    fragmentShader: `
      varying vec3 vC; varying float vA;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        gl_FragColor = vec4(vC, vA * smoothstep(0.5, 0.1, d));
      }`,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  scene.add(points);
  let cursor = 0;

  return {
    spawn(x, y, z, vx, vy, vz, r, g, b, lt, size) {
      const i = cursor;
      cursor = (cursor + 1) % MAX;
      pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
      vel[i * 3] = vx; vel[i * 3 + 1] = vy; vel[i * 3 + 2] = vz;
      col[i * 3] = r; col[i * 3 + 1] = g; col[i * 3 + 2] = b;
      life[i] = lt; maxLife[i] = lt; size0[i] = size;
    },
    update(dt) {
      for (let i = 0; i < MAX; i++) {
        if (life[i] > 0) {
          life[i] -= dt;
          const f = Math.max(0, life[i] / maxLife[i]);
          pos[i * 3] += vel[i * 3] * dt;
          pos[i * 3 + 1] += vel[i * 3 + 1] * dt;
          pos[i * 3 + 2] += vel[i * 3 + 2] * dt;
          const drag = Math.exp(-2 * dt);
          vel[i * 3] *= drag; vel[i * 3 + 2] *= drag;
          vel[i * 3 + 1] = vel[i * 3 + 1] * drag + 1.2 * dt;
          alp[i] = f * 0.9;
          siz[i] = size0[i] * (1.6 - f * 0.6);
        } else {
          alp[i] = 0;
          siz[i] = 0;
        }
      }
      geo.attributes.position.needsUpdate = true;
      geo.attributes.aColor.needsUpdate = true;
      geo.attributes.aAlpha.needsUpdate = true;
      geo.attributes.aSize.needsUpdate = true;
    },
    clear() {
      life.fill(0);
    },
  };
}

// The stage: turns a Kit into GPU meshes and draws a frame.
import * as THREE from '../../vendor/three.min.js';
import * as S from './shaders.js';
import { Post } from './post.js';
import { noiseTexture } from './noise.js';
import { fallbackLightVolume } from './volume.js';
import { dayState, MOON } from './day.js';
import { cell24, tesseract4, rotor, slice } from '../kit/polytope.js';

const V3 = (v = [0, 0, 0]) => new THREE.Vector3(...v),
  lin = (h) => {
    const c = new THREE.Color(h);
    return new THREE.Vector3(c.r, c.g, c.b);
  };
const CASTS = new Set(['stone', 'metal', 'crystal']);
// Turn a slice (triangle fans, one per facet) into fans about each facet's centre, so that "edge" can run from 0 there to 1 on the rim.
function facets(into, at, size, P, N, E) {
  const I = into.positions,
    M = into.normals;
  let q = 0,
    k = 0,
    e = 0;
  const put = (x, y, z, n, v) => {
    P[k] = at[0] + x * size;
    P[k + 1] = at[1] + y * size;
    P[k + 2] = at[2] + z * size;
    N[k] = M[n];
    N[k + 1] = M[n + 1];
    N[k + 2] = M[n + 2];
    E[e] = v;
    k += 3;
    e += 4;
  };
  while (q < into.vertexCount) {
    const a = q * 3,
      ring = [a];
    let r = q;
    while (
      r < into.vertexCount &&
      I[r * 3] === I[a] &&
      I[r * 3 + 1] === I[a + 1] &&
      I[r * 3 + 2] === I[a + 2] &&
      M[r * 3] === M[a] &&
      M[r * 3 + 1] === M[a + 1]
    ) {
      ring.push(r * 3 + 3);
      r += 3;
    }
    ring.push((r - 1) * 3);
    const n = ring.length,
      c = [0, 1, 2].map((j) => ring.reduce((s, i) => s + I[i + j], 0) / n);
    for (let i = 0; i < n; i++) {
      const u = ring[i],
        v = ring[(i + 1) % n];
      put(c[0], c[1], c[2], a, 0);
      put(I[u], I[u + 1], I[u + 2], a, 255);
      put(I[v], I[v + 1], I[v + 2], a, 255);
    }
    q = r;
  }
  return k / 3;
}
const BIAS = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);

export const TIERS = {
  low: { samples: 0, shadow: 1024, ao: false, shafts: false, pixels: 1.0e6, dpr: 2 },
  mid: { samples: 2, shadow: 2048, ao: true, shafts: false, pixels: 2.0e6, dpr: 1.5 },
  high: { samples: 4, shadow: 2048, ao: true, shafts: true, pixels: 4.2e6, dpr: 2 },
};

/** The same model, sharing its data, with an iDrift for its copies: see SLIDE in shaders.js. */
const riding = (g, drift) => {
  const s = new THREE.BufferGeometry();
  for (const n in g.attributes) s.setAttribute(n, g.attributes[n]);
  s.setIndex(g.index);
  s.boundingSphere = g.boundingSphere;
  s.setAttribute('iDrift', drift);
  return s;
};
export class Stage {
  constructor(canvas, { tier = 'high' } = {}) {
    this.canvas = canvas;
    const r = (this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      alpha: false,
      stencil: false,
      depth: false,
      powerPreference: 'high-performance',
    }));
    r.outputColorSpace = THREE.LinearSRGBColorSpace;
    r.toneMapping = THREE.NoToneMapping;
    r.autoClear = false;
    r.shadowMap.enabled = false;
    r.info.autoReset = false;
    this.scene = new THREE.Scene();
    this.scene.matrixWorldAutoUpdate = true;
    this.hour = 7.3;
    this.w = 0;
    this.time = 0;
    this.lag = 0;
    this.easy = false;
    this.movers = [];
    this.cells = [];
    this.flash = 0;
    this.warp = 0;
    this.flashColor = new THREE.Color(0.8, 0.75, 1.6);
    const vol = fallbackLightVolume();
    const u = (value) => ({ value });
    this.u = {
      uCam: u(V3()),
      uSunDir: u(V3([0, 1, 0])),
      uSkyDir: u(V3([0, 1, 0])),
      uSunCol: u(V3()),
      uZen: u(V3()),
      uHor: u(V3()),
      uGnd: u(V3()),
      uSunGlow: u(V3()),
      uLacusCol: u(V3()),
      uMistCol: u(V3()),
      uHardCol: u(V3()),
      uTime: u(0),
      uW: u(0),
      uNight: u(0),
      uHaze: u(0),
      uMist: u(0),
      uGlowGain: u(1),
      uFill: u(1.6),
      uFrame: u(0),
      uNoise: u(noiseTexture()),
      uStones: u(null),
      uStone: u(lin('#72787B')),
      uVolA: u(vol.texA),
      uVolB: u(vol.texB),
      uVolC: u(vol.texC),
      uVolMin: u(vol.min),
      uVolSize: u(vol.size),
      uVolScale: u(vol.scale),
      uShadowNear: u(null),
      uShadowFar: u(null),
      uShadowNearM: u(new THREE.Matrix4()),
      uShadowFarM: u(new THREE.Matrix4()),
      uShadowTexel: u(new THREE.Vector2(1, 1)),
    };
    const pre = {
      transparent: true,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendEquation: THREE.AddEquation,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      blendSrcAlpha: THREE.ZeroFactor,
      blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
    };
    const gl = r.getContext(),
      info = /ANGLE/.test(gl.getParameter(gl.RENDERER)) ? null : gl.getExtension('WEBGL_debug_renderer_info'),
      defines = /Direct3D/.test(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)) ? { D3D: 1 } : {};
    const M = (fragmentShader, o = {}, uniforms = this.u) =>
      new THREE.ShaderMaterial({ vertexShader: S.CITY_VERT, fragmentShader, uniforms, defines, ...o });
    const set = () => ({
      stone: M(S.STONE_FRAG),
      metal: M(S.STONE_FRAG, {}, { ...this.u, uStone: u(lin('#3b3129')) }),
      light: M(S.LIGHT_FRAG, { ...pre, polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -2 }),
      glow: M(S.GLOW_FRAG, { polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -2 }),
      crystal: M(S.CRYSTAL_FRAG),
      portal: M(S.PORTAL_FRAG),
      water: M(S.WATER_FRAG),
      holo: M(S.HOLO_FRAG, { ...pre, side: THREE.DoubleSide }),
    });
    this.mat = set();
    this.matI = set(); // copies have materials of their own: a material that serves both kinds is looked up anew at every change
    this.depthMat = new THREE.ShaderMaterial({
      vertexShader: S.DEPTH_VERT,
      fragmentShader: S.DEPTH_FRAG,
      uniforms: { uStones: this.u.uStones, uW: this.u.uW },
      polygonOffset: true,
      polygonOffsetFactor: 2,
      polygonOffsetUnits: 4,
      side: THREE.DoubleSide,
    });
    this._sky(M, pre);
    this.post = new Post(r, this.u);
    this.setTier(tier);
    this.near = { r: 0, c: V3([1e9, 0, 0]) };
    this.dirty = { near: true, far: true };
    this.setHour(this.hour);
  }
  _sky(M, pre) {
    const g = new THREE.SphereGeometry(1, 48, 32),
      u = (value) => ({ value });
    const ringN = V3([0, 0, 1]); // the ring runs from the eastern horizon over the zenith to the west
    const sky = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({
        vertexShader: S.SKY_VERT,
        fragmentShader: S.SKY_FRAG,
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          ...this.u,
          uRingN: u(ringN),
          uMoonDir: u(V3(MOON).normalize()),
          uRingTint: u(V3([0.62, 0.68, 0.7])),
        },
      }),
    );
    sky.frustumCulled = false;
    sky.renderOrder = 5;
    this.scene.add(sky);
    const p = new THREE.PlaneGeometry(1, 1);
    p.rotateX(-Math.PI / 2);
    [0, 13, 30, 52].forEach((height, i) => {
      const m = new THREE.Mesh(
        p,
        new THREE.ShaderMaterial({
          vertexShader: S.LACUS_VERT,
          fragmentShader: S.LACUS_FRAG,
          uniforms: { ...this.u, uLayer: u(i) },
          ...(i ? { ...pre, side: THREE.DoubleSide } : {}),
        }),
      );
      m.scale.setScalar(i ? 11000 : 26000);
      m.position.y = -150 + height;
      m.renderOrder = i ? 6 + i : 1;
      m.frustumCulled = false;
      this.scene.add(m);
    });
  }
  setTier(name) {
    const t = (this.tier = TIERS[name]);
    this.tierName = name;
    this.post.ao = t.ao;
    this.post.shafts = t.shafts;
    if (this.maps && this.maps.size !== t.shadow) {
      for (const k of ['near', 'far']) {
        this.maps[k].depthTexture.dispose();
        this.maps[k].dispose();
      }
      this.maps = null;
    }
    if (!this.maps) {
      const mk = () => {
        const d = new THREE.DepthTexture(t.shadow, t.shadow, THREE.UnsignedIntType);
        d.format = THREE.DepthFormat;
        d.compareFunction = THREE.LessEqualCompare;
        d.minFilter = d.magFilter = THREE.LinearFilter;
        return new THREE.WebGLRenderTarget(t.shadow, t.shadow, {
          format: THREE.RedFormat,
          type: THREE.UnsignedByteType,
          minFilter: THREE.NearestFilter,
          magFilter: THREE.NearestFilter,
          depthTexture: d,
          generateMipmaps: false,
        });
      };
      this.maps = { near: mk(), far: mk(), size: t.shadow };
      this.u.uShadowNear.value = this.maps.near.depthTexture;
      this.u.uShadowFar.value = this.maps.far.depthTexture;
      this.shadowCam = this.shadowCam || new THREE.OrthographicCamera();
      this.dirty = { near: true, far: true };
    }
    this.resize();
  }
  setLightVolume(v) {
    const u = this.u;
    this.vol = v;
    u.uVolA.value = v.texA;
    u.uVolB.value = v.texB;
    u.uVolC.value = v.texC;
    u.uVolMin.value = v.min;
    u.uVolSize.value = v.size;
    u.uVolScale.value = v.scale;
  }
  /** How open the sky is around a point, 0 to 1, read from the baked volume. */
  openness(p) {
    const v = this.vol;
    if (!v || !v.texB.image) return 1;
    const { data, width: X, height: Y, depth: Z } = v.texB.image,
      q = [((p.x - v.min.x) / v.size.x) * X, ((p.y - v.min.y) / v.size.y) * Y, ((p.z - v.min.z) / v.size.z) * Z];
    if (q[0] < 2 || q[2] < 2 || q[1] < 0 || q[0] > X - 2 || q[2] > Z - 2 || q[1] > Y - 1) return 1;
    let s = 0;
    for (const [a, b, c] of [
      [0, 0, 0],
      [1, 0, 0],
      [-1, 0, 0],
      [0, 0, 1],
      [0, 0, -1],
      [0, 1, 0],
    ])
      s +=
        data[
          (Math.min(X - 1, Math.max(0, Math.floor(q[0]) + a)) +
            X * (Math.min(Y - 1, Math.max(0, Math.floor(q[1]) + b)) + Y * Math.min(Z - 1, Math.max(0, Math.floor(q[2]) + c)))) *
            4
        ];
    return Math.min(1, (s / 6 / 255) * 2);
  }
  /** World position seen at a point of the canvas (0..1 from the top left) in the last frame, or null for the sky. */
  pick(camera, x, y) {
    const d = this.post.depthAt(x, 1 - y);
    return d > 0.99995 ? null : new THREE.Vector3(x * 2 - 1, 1 - y * 2, d * 2 - 1).unproject(camera);
  }
  resize(scale = this.scale || 1) {
    this.scale = scale;
    const c = this.canvas,
      w = c.clientWidth || c.width,
      h = c.clientHeight || c.height,
      t = this.tier;
    let k = Math.min(this.forceDpr || window.devicePixelRatio || 1, t.dpr);
    const px = w * h * k * k;
    if (px > t.pixels) k *= Math.sqrt(t.pixels / px);
    k *= scale;
    const W = Math.max(2, Math.round(w * k)),
      H = Math.max(2, Math.round(h * k));
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(W, H, false);
    this.post.resize(W, H, this.forceSamples ?? t.samples);
    this.aspect = w / h;
  }
  setW(w) {
    if (w === this.w) return;
    this.w = w;
    this.u.uW.value = w;
    this.dirty.near = this.dirty.far = true;
  }
  setHour(h) {
    this.hour = h = ((h % 24) + 24) % 24;
    const d = (this.day = dayState(h)),
      u = this.u,
      n = d.night;
    u.uSunDir.value.set(...d.sunDir).normalize();
    u.uSkyDir.value.set(...d.skyDir).normalize();
    u.uSunCol.value.set(...d.sunCol);
    u.uZen.value.set(...d.zenith);
    u.uHor.value.set(...d.horizon);
    u.uGnd.value.set(...d.ground);
    u.uSunGlow.value.set(...d.sunGlow);
    const L = d.lacus,
      H = d.horizon;
    u.uLacusCol.value.set(0.16 * L, 0.86 * L, 0.74 * L).multiplyScalar(d.glow);
    u.uMistCol.value.set(0.01 * L + H[0] * 0.05, 0.15 * L + H[1] * 0.075, 0.136 * L + H[2] * 0.075).multiplyScalar(d.glow);
    u.uHardCol.value.setScalar(8.4 * d.glow);
    u.uNight.value = n;
    u.uGlowGain.value = d.glow;
    u.uHaze.value = 0.0003 * d.haze;
    u.uMist.value = 0.0042;
    u.uFill.value = d.fill;
    this.dirty.near = this.dirty.far = true;
  }

  // ---------------------------------------------------------------- kit -> meshes
  /** stones: the table that M's stone numbers count in, base: where they begin in the table on the card. */
  _geometry(M, base, stones) {
    const g = new THREE.BufferGeometry(),
      n = M.vertexCount,
      N = M.nrm.a,
      q = new Int8Array(n * 4),
      sid = new Float32Array(n);
    let last = -1,
      drift = 0;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < 3; j++) q[i * 4 + j] = Math.round(N[i * 3 + j] * 127);
      const s = M.sid.a[i];
      if (s !== last) drift = Math.max(drift, Math.hypot(...stones[(last = s)].drift));
      sid[i] = s + base;
    }
    g.setAttribute('position', new THREE.BufferAttribute(M.pos.view().slice(), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(q, 4, true));
    g.setAttribute('uv', new THREE.BufferAttribute(M.uv.view().slice(), 2));
    g.setAttribute('aAttr', new THREE.BufferAttribute(M.attr.view().slice(), 4, true));
    g.setAttribute('aCol', new THREE.BufferAttribute(M.col.view().slice(), 4, true));
    g.setAttribute('aSid', new THREE.BufferAttribute(sid, 1));
    g.setIndex(new THREE.BufferAttribute(n < 65536 ? new Uint16Array(M.idx.view()) : M.idx.view().slice(), 1));
    g.computeBoundingSphere();
    g.boundingSphere.radius += S.REACH * drift; // drawn while any of it is in sight, also when its stones have moved off along the fourth axis
    for (const a of [g.index, ...Object.values(g.attributes)])
      a.onUpload(function () {
        this.array = null;
      });
    return g; // the card has it now
  }
  add(kit) {
    const all = [...kit.assemblies, ...[...kit.protos.values()].map((p) => p.assembly)];
    let count = 0;
    for (const a of all) {
      a.base = count;
      count += a.stones.length;
    }
    const rows = Math.ceil(count / S.STONES_PER_ROW),
      T = new Float32Array(1024 * rows * 4);
    for (const a of all) a.stones.forEach((s, i) => T.set([...s.pivot, s.span[0], ...s.drift, s.span[1]], (a.base + i) * 8));
    const tex = new THREE.DataTexture(T, 1024, rows, THREE.RGBAFormat, THREE.FloatType);
    tex.minFilter = tex.magFilter = THREE.NearestFilter;
    tex.generateMipmaps = false;
    tex.needsUpdate = true;
    this.u.uStones.value = tex;
    const stat = { draws: 0, tris: 0, stones: count, by: {} };
    const put = (mesh, k, name, copies = 1) => {
      mesh.name = name + '.' + k;
      mesh.matrixAutoUpdate = false;
      // glass roofs let the sun in, their ribs draw the shadow
      if (CASTS.has(k) && !(k === 'crystal' && (name === 'basilica' || name === 'odeon'))) mesh.layers.enable(1);
      mesh.renderOrder = { glow: 1, light: 20, holo: 21 }[k] ?? 0;
      this.scene.add(mesh);
      stat.draws++;
      const t = (mesh.geometry.index.count / 3) * copies;
      stat.tris += t;
      stat.by[name] = (stat.by[name] || 0) + t;
      return mesh;
    };
    for (const a of kit.assemblies)
      for (const k in a.meshes)
        if (a.meshes[k].triangleCount) put(new THREE.Mesh(this._geometry(a.meshes[k], a.base, a.stones), this.mat[k]), k, a.name);
    for (const p of kit.protos.values())
      for (const k in p.assembly.meshes) {
        p.geo = p.geo || {};
        let g = (p.geo[k] = this._geometry(p.assembly.meshes[k], p.assembly.base, p.assembly.stones));
        if (!p.matrices.length) continue;
        const D = new Float32Array(p.drifts);
        let far = 0;
        for (let i = 0; i < D.length; i += 3) far = Math.max(far, Math.hypot(D[i], D[i + 1], D[i + 2]));
        if (far) g = riding(g, new THREE.InstancedBufferAttribute(D, 3)); // the fourth number is 1 when it is not given
        const m = new THREE.InstancedMesh(g, this.matI[k], p.matrices.length);
        p.matrices.forEach((x, i) => m.setMatrixAt(i, x));
        m.computeBoundingSphere();
        m.boundingSphere.radius += S.REACH * far;
        put(m, k, p.key, p.matrices.length);
      }
    for (const a of kit.assemblies)
      for (const v of a.movers) {
        const meshes = Object.keys(v.proto.assembly.meshes).map((k) => {
          const m = new THREE.InstancedMesh(
            riding(v.proto.geo[k], new THREE.InstancedBufferAttribute(new Uint8Array(4), 4, false, v.n)),
            this.matI[k],
            v.n,
          );
          m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
          m.frustumCulled = false;
          put(m, k, v.proto.key + '*', v.n);
          if (!v.still) m.layers.disable(1);
          return m;
        });
        this.movers.push({ ...v, meshes });
      }
    const POLY = { cell24: cell24({ size: 1 }), tesseract: tesseract4({ size: 1 }) };
    for (const a of kit.assemblies)
      for (const c of a.cells) {
        const poly = POLY[c.kind],
          k = poly.maxSliceVertices,
          n = k * 3,
          g = new THREE.BufferGeometry(),
          into = { positions: new Float32Array(k * 3), normals: new Float32Array(k * 3) },
          attr = new Uint8Array(n * 4),
          col = new Uint8Array(n * 4),
          sid = new Float32Array(n).fill(a.base + c.sid);
        for (let i = 0; i < n; i++) {
          attr.set([0, 255, 0, 0], i * 4);
          col.set([...c.color, Math.round(c.strength * 255)], i * 4);
        }
        const dyn = (A, size, norm) => new THREE.BufferAttribute(A, size, norm).setUsage(THREE.DynamicDrawUsage);
        g.setAttribute('position', dyn(new Float32Array(n * 3), 3));
        g.setAttribute('normal', dyn(new Float32Array(n * 3), 3));
        g.setAttribute('aAttr', dyn(attr, 4, true));
        g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
        g.setAttribute('aCol', new THREE.BufferAttribute(col, 4, true));
        g.setAttribute('aSid', new THREE.BufferAttribute(sid, 1));
        g.setIndex([...Array(n).keys()]);
        g.boundingSphere = new THREE.Sphere(V3(c.p), c.size * 1.3 + S.REACH * Math.hypot(...a.stones[c.sid].drift));
        const mesh = put(new THREE.Mesh(g, this.mat.crystal), 'crystal', a.name + '.cell');
        mesh.layers.disable(1);
        this.cells.push({ ...c, poly, into, mesh }); // they turn and they glow: no shadow
      }
    for (const a of all) a.meshes = {}; // the movers hold on to their models, and those to the whole kit
    this.dirty.near = this.dirty.far = true;
    return stat;
  }

  /** Have every program compiled beside the page, instead of all of them inside the first frame. */
  compile(camera) {
    const r = this.renderer,
      jobs = [r.compileAsync(this.scene, camera)],
      C = this.scene.children;
    for (const copies of [true, false]) {
      const m = C.find((m) => !!m.isInstancedMesh === copies),
        own = m.material;
      m.material = this.depthMat;
      jobs.push(r.compileAsync(m, camera));
      m.material = own;
    } // the shadow pass
    for (const m of Object.values(this.post.m)) {
      this.post.quad.material = m;
      jobs.push(r.compileAsync(this.post.scene, this.post.cam));
    }
    return Promise.all(jobs);
  }

  // ---------------------------------------------------------------- frame
  _shadow(which, center, radius) {
    const c = this.shadowCam,
      m = this.maps[which],
      s = this.u.uSunDir.value,
      size = this.maps.size,
      tex = (radius * 2) / size;
    c.left = c.bottom = -radius;
    c.right = c.top = radius;
    c.near = 0;
    c.far = 4000;
    c.position.copy(center).addScaledVector(s, 2000);
    c.up.set(0, Math.abs(s.y) > 0.97 ? 0 : 1, Math.abs(s.y) > 0.97 ? 1 : 0);
    c.lookAt(center);
    c.updateMatrixWorld();
    // snap to whole texels so that edges do not crawl
    const e = c.matrixWorld.elements,
      X = V3([e[0], e[1], e[2]]),
      Y = V3([e[4], e[5], e[6]]),
      snap = (a) => Math.round(center.dot(a) / tex) * tex - center.dot(a);
    c.position.addScaledVector(X, snap(X)).addScaledVector(Y, snap(Y));
    c.updateMatrixWorld();
    c.updateProjectionMatrix();
    c.matrixWorldInverse.copy(c.matrixWorld).invert();
    c.layers.set(1);
    const r = this.renderer;
    r.setRenderTarget(m);
    r.setClearColor(0xffffff, 1);
    r.clear(true, true, false);
    this.scene.overrideMaterial = this.depthMat;
    r.render(this.scene, c);
    this.scene.overrideMaterial = null;
    this.u[which === 'near' ? 'uShadowNearM' : 'uShadowFarM'].value.copy(BIAS).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    this.u.uShadowTexel.value[which === 'near' ? 'x' : 'y'] = tex;
  }
  /** focus: the point the viewer is looking at; reach: how far around it the sharp shadow map should cover. */
  render(camera, { time = this.time, focus = null, reach = 260, dt = null } = {}) {
    this.time = time;
    const u = this.u,
      r = this.renderer;
    r.info.reset();
    u.uTime.value = time;
    camera.updateMatrixWorld();
    u.uCam.value.setFromMatrixPosition(camera.matrixWorld);
    const env = { w: this.w, hour: this.hour, night: this.day.night, eye: u.uCam.value.toArray() },
      m = this._m4 || (this._m4 = new THREE.Matrix4());
    for (const v of this.movers) {
      if (v.still && v.at === this.w) continue;
      v.at = this.w;
      let n = 0;
      for (let i = 0; i < v.n; i++) {
        m.identity();
        if (v.fn(i, time, m, env) === false) continue;
        m.premultiply(v.frame);
        for (const q of v.meshes) q.setMatrixAt(n, m);
        n++;
      }
      // only what is drawn goes to the graphics card
      for (const q of v.meshes) {
        q.count = n;
        q.visible = n > 0;
        if (!n) continue;
        const b = q.instanceMatrix;
        b.clearUpdateRanges();
        b.addUpdateRange(0, n * 16);
        b.needsUpdate = true;
      }
    }
    for (const c of this.cells) {
      const q = (time / c.turn) * 6.2831853 + c.phase;
      slice(
        c.poly,
        rotor({ xw: q, yz: q * 0.618, yw: q * 0.37 + 0.5, zw: q * 0.23 + 0.3 }, c.rot || (c.rot = new Float64Array(16))),
        this.w * (c.kind === 'tesseract' ? 0.46 : 0.62),
        c.into,
      );
      const { position, normal, aAttr } = c.mesh.geometry.attributes,
        count = facets(c.into, c.p, c.size, position.array, normal.array, aAttr.array);
      position.needsUpdate = normal.needsUpdate = aAttr.needsUpdate = true;
      c.mesh.geometry.setDrawRange(0, count);
    }
    // while a slider moves, the large shadow map follows a few frames behind: its matrix always belongs to its picture
    const late = this.dirty.far && this.easy && this.maps.drawn && this.lag < 5;
    this.lag = late ? this.lag + 1 : 0;
    if (this.dirty.far && !late) {
      this._shadow('far', V3([0, 20, 0]), 720);
      this.maps.drawn = true;
      this.dirty.far = false;
    }
    const f = focus || V3(),
      q = Math.pow(1.25, Math.round(Math.log(reach) / Math.log(1.25))),
      n = this.near;
    if (this.dirty.near || n.r !== q || n.c.distanceTo(f) > q * 0.18) {
      this._shadow('near', f, q);
      n.r = q;
      n.c.copy(f);
      this.dirty.near = false;
    }
    // the eye opens in the shade of a hall
    const open = this.openness(camera.getWorldPosition(this._v || (this._v = V3()))),
      want = Math.min(this.eyeMax || 3, 1 + 2 * Math.pow(1 - open, 1.6) * (1 - 0.62 * this.day.night));
    this.eye = dt === null || !this.eye ? want : this.eye + (want - this.eye) * (1 - Math.exp(-dt / 0.7));
    this.u.uFrame.value = (this.u.uFrame.value + 1) % 64;
    const settle = this.post.jitter(camera);
    r.setRenderTarget(this.post.main);
    r.setClearColor(0, 0);
    r.clear(true, true, false);
    camera.layers.set(0);
    r.render(this.scene, camera);
    this.post.run(camera, {
      carried: this.carried,
      exposure: this.day.exposure * this.eye,
      time,
      flash: this.flash,
      keep: this.easy ? 0.8 : 1,
      flashColor: this.flashColor,
      warp: this.warp,
    });
    settle();
  }
}

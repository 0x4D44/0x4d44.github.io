// The mesh core. An Assembly collects geometry for one building, sorted by material.
// Everything it emits belongs to a "stone": a group with a pivot, a drift and a span along the
// fourth axis. The vertex shader reads those from a table, so the whole city can slide along w
// without touching a vertex buffer.
import * as THREE from '../../vendor/three.min.js';

export const SILVER = 1 + Math.SQRT2;
export const LIGHT = { stand: '#6EE7CF', cross: '#9A8CFF', watch: '#FFA24D', rise: '#FFF6E4', rose: '#FF9DB8', smoke: '#9FB4BC', deep: '#2E8F8A' };

class Grow {
  constructor(Type, n) {
    this.a = new Type(n);
    this.n = 0;
  }
  room(k) {
    if (this.n + k > this.a.length) {
      const b = new this.a.constructor(Math.max(this.a.length * 2, this.n + k));
      b.set(this.a);
      this.a = b;
    }
  }
  view() {
    return this.a.subarray(0, this.n);
  }
}

export class MeshData {
  constructor(material) {
    this.material = material;
    this.pos = new Grow(Float32Array, 3072);
    this.nrm = new Grow(Float32Array, 3072);
    this.uv = new Grow(Float32Array, 2048);
    this.attr = new Grow(Uint8Array, 4096); // edge, ao, glow, block
    this.col = new Grow(Uint8Array, 4096); // r, g, b, strength
    this.sid = new Grow(Float32Array, 1024); // stone id
    this.idx = new Grow(Uint32Array, 3072);
  }
  get vertexCount() {
    return this.sid.n;
  }
  get triangleCount() {
    return this.idx.n / 3;
  }
}

const hexCache = new Map();
export function rgb(c) {
  if (Array.isArray(c)) return c;
  let v = hexCache.get(c);
  if (!v) {
    const h = LIGHT[c] || c;
    v = [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    hexCache.set(c, v);
  }
  return v;
}

const u8 = (v) => (v <= 0 ? 0 : v >= 1 ? 255 : Math.round(v * 255));
const _v = new THREE.Vector3(),
  _q = new THREE.Quaternion(),
  _s = new THREE.Vector3(),
  _e = new THREE.Euler();

export function matrix({ p = [0, 0, 0], rx = 0, ry = 0, rz = 0, s = 1, order = 'YXZ' } = {}) {
  const k = typeof s === 'number' ? [s, s, s] : s;
  return new THREE.Matrix4().compose(_v.set(p[0], p[1], p[2]), _q.setFromEuler(_e.set(rx, ry, rz, order)), _s.set(k[0], k[1], k[2]));
}

export class Kit {
  /** detail: 0 phone, 1 normal, 2 stills */
  constructor({ detail = 1 } = {}) {
    this.detail = detail;
    this.protos = new Map(); // key -> { assembly, matrices: [], buildings: [], drifts: [] }
    this.assemblies = [];
  }
  assembly(name) {
    const a = new Assembly(this, name);
    this.assemblies.push(a);
    return a;
  }
  /** Same geometry many times: built once per key, drawn instanced. */
  proto(key, build) {
    let p = this.protos.get(key);
    if (!p) {
      const a = new Assembly(this, key);
      build(a);
      p = { key, assembly: a, matrices: [], buildings: [], drifts: [] };
      this.protos.set(key, p);
    }
    return p;
  }
}

export class Assembly {
  constructor(kit, name) {
    this.kit = kit;
    this.name = name;
    this.meshes = {};
    this.stones = []; // { pivot:[3], drift:[3], span:[2] }
    this.m = new THREE.Matrix4(); // current transform
    this.flip = false; // current transform mirrors
    this.st = { mat: 'stone', color: [110, 231, 207], strength: 1, block: 0, fret: 0, ao: 1, glow: 0, edge: 0 };
    this.cur = this._newStone([0, 0, 0], [-9, 9]);
    this.markers = {}; // named points for cameras, labels, moving things
    this.movers = []; // small things that travel: see mover()
    this.cells = []; // four-dimensional crystals: see cell()
  }
  get detail() {
    return this.kit.detail;
  }

  // ---------------------------------------------------------------- scopes
  /** Run fn in a moved frame: A.at({p:[x,y,z], ry, rx, rz, s}, fn) */
  at(t, fn) {
    const m0 = this.m,
      f0 = this.flip;
    const k = t.isMatrix4 ? t : matrix(t);
    this.m = m0.clone().multiply(k);
    this.flip = this.m.determinant() < 0;
    fn(this);
    this.m = m0;
    this.flip = f0;
    return this;
  }
  /** n copies about the y axis; fn(i, angle). Copy 0 faces +z. */
  around(n, fn, { a0 = 0, r = 0, y = 0 } = {}) {
    for (let i = 0; i < n; i++) {
      const a = a0 + (i * 2 * Math.PI) / n;
      this.at({ p: [Math.sin(a) * r, y, Math.cos(a) * r], ry: a }, () => fn(i, a));
    }
    return this;
  }
  /** Mirror pair in x: fn(+1), then fn(-1) in a mirrored frame. */
  mirror(fn) {
    fn(1);
    this.at({ s: [-1, 1, 1] }, () => fn(-1));
    return this;
  }
  /** Draw with another material or face style: A.use('light', {color:'stand', strength:1}, fn) */
  use(mat, opts, fn) {
    if (typeof opts === 'function') {
      fn = opts;
      opts = {};
    }
    const s0 = this.st;
    this.st = { ...s0, ...opts, mat };
    if (opts.color) this.st.color = rgb(opts.color);
    fn(this);
    this.st = s0;
    return this;
  }
  /** Change face style without changing material: A.style({block:30, ao:.8}, fn) */
  style(opts, fn) {
    return this.use(this.st.mat, opts, fn);
  }
  /**
   * Everything emitted in fn is one four-dimensional stone.
   * drift: local-frame displacement per unit of w, added to the drift of the enclosing stone.
   * span:  [w0, w1] during which it exists. pivot: point it swells from (default: centre).
   */
  stone({ drift = [0, 0, 0], span = null, pivot = null } = {}, fn) {
    const c0 = this.cur,
      parent = this.stones[c0];
    const d = _v.set(drift[0], drift[1], drift[2]);
    const e = this.m.elements;
    const wd = [e[0] * d.x + e[4] * d.y + e[8] * d.z, e[1] * d.x + e[5] * d.y + e[9] * d.z, e[2] * d.x + e[6] * d.y + e[10] * d.z];
    this.cur = this._newStone([parent.drift[0] + wd[0], parent.drift[1] + wd[1], parent.drift[2] + wd[2]], span || parent.span);
    const marks = {};
    for (const k in this.meshes) marks[k] = this.meshes[k].vertexCount;
    fn(this);
    const st = this.stones[this.cur];
    if (pivot) {
      _v.set(...pivot).applyMatrix4(this.m);
      st.pivot = [_v.x, _v.y, _v.z];
    } else {
      const lo = [1e9, 1e9, 1e9],
        hi = [-1e9, -1e9, -1e9];
      let any = false;
      for (const k in this.meshes) {
        const M = this.meshes[k],
          P = M.pos.a,
          S = M.sid.a;
        for (let i = marks[k] || 0; i < M.vertexCount; i++) {
          if (S[i] !== this.cur) continue;
          any = true;
          for (let c = 0; c < 3; c++) {
            const x = P[i * 3 + c];
            if (x < lo[c]) lo[c] = x;
            if (x > hi[c]) hi[c] = x;
          }
        }
      }
      if (any) st.pivot = [0, 1, 2].map((c) => (lo[c] + hi[c]) / 2);
    }
    this.cur = c0;
    return this;
  }
  _newStone(drift, span) {
    this.stones.push({ pivot: [0, 0, 0], drift, span });
    return this.stones.length - 1;
  }

  /** Draw shared geometry here, instanced. build(P) runs once per key. */
  place(key, build, t) {
    const m = t ? this.m.clone().multiply(t.isMatrix4 ? t : matrix(t)) : this.m.clone(),
      left = m.determinant() < 0;
    // in a mirrored frame the shape itself has to be built mirrored, or it would be drawn inside out
    const p = left ? this.kit.proto(key + '~', (P) => P.at({ s: [-1, 1, 1] }, () => build(P))) : this.kit.proto(key, build);
    if (left) m.scale(_v.set(-1, 1, 1));
    p.matrices.push(m);
    p.buildings.push(this.name);
    p.drifts.push(...this.stones[this.cur].drift); // a copy rides on the stone it stands on
    return this;
  }
  /**
   * n copies of a shared shape that move. fn(i, t, m, env) fills the Matrix4 m (in the current frame) for time t in
   * seconds and returns false to hide copy i. env = { w, hour, night, eye: [x, y, z] of the viewer in the city's frame }.
   * still: true for copies that move with w alone and not with time. They are worked out once per w and cast shadows.
   */
  mover(key, build, n, fn, { still = false } = {}) {
    this.movers.push({ proto: this.kit.proto(key, build), n, fn, still, frame: this.m.clone() });
    return this;
  }
  /**
   * A true four-dimensional crystal: the live cross-section of a 24-cell (or tesseract) at p.
   * size: circumradius in metres. turn: seconds for one slow 4D revolution. phase: where in the turn it starts.
   */
  cell({ p = [0, 0, 0], size = 5, kind = 'cell24', color = 'stand', strength = 1, turn = 90, phase = 0, drift = [0, 0, 0] } = {}) {
    let id = 0;
    this.stone({ drift, pivot: p }, () => {
      id = this.cur;
    });
    _v.set(...p).applyMatrix4(this.m);
    this.cells.push({ p: [_v.x, _v.y, _v.z], size, kind, color: rgb(color), strength, turn, phase, sid: id });
    return this;
  }
  /** Remember a named point (building-local) for cameras, labels, moving things. */
  mark(name, p) {
    _v.set(...p).applyMatrix4(this.m);
    this.markers[name] = [_v.x, _v.y, _v.z];
    return this;
  }

  // ---------------------------------------------------------------- raw faces
  _mesh() {
    const k = this.st.mat;
    return this.meshes[k] || (this.meshes[k] = new MeshData(k));
  }

  /**
   * One planar face. pts: 3+ points [x,y,z], counter-clockwise seen from outside.
   * o: { edge, ao, glow, block, fret, uv:[[u,v]..], n:[x,y,z], tris:[i,j,k..] } ; edge/ao/glow may be per-vertex arrays.
   * block: height of a masonry course in decimetres. fret: size in metres of a scored, never repeating pattern
   * (then glow is the share of its cells that are filled with light).
   */
  face(pts, o = {}) {
    const n = pts.length;
    if (n < 3) return this;
    const M = this._mesh(),
      st = this.st,
      e = this.m.elements;
    M.pos.room(n * 3);
    M.nrm.room(n * 3);
    M.uv.room(n * 2);
    M.attr.room(n * 4);
    M.col.room(n * 4);
    M.sid.room(n);
    const base = M.vertexCount,
      P = M.pos.a;
    let q = M.pos.n;
    for (let i = 0; i < n; i++) {
      const x = pts[i][0],
        y = pts[i][1],
        z = pts[i][2];
      P[q++] = e[0] * x + e[4] * y + e[8] * z + e[12];
      P[q++] = e[1] * x + e[5] * y + e[9] * z + e[13];
      P[q++] = e[2] * x + e[6] * y + e[10] * z + e[14];
    }
    // Newell normal on transformed points
    let nx = 0,
      ny = 0,
      nz = 0;
    const b0 = base * 3;
    for (let i = 0; i < n; i++) {
      const a = b0 + i * 3,
        b = b0 + ((i + 1) % n) * 3;
      nx += (P[a + 1] - P[b + 1]) * (P[a + 2] + P[b + 2]);
      ny += (P[a + 2] - P[b + 2]) * (P[a] + P[b]);
      nz += (P[a] - P[b]) * (P[a + 1] + P[b + 1]);
    }
    let l = Math.hypot(nx, ny, nz);
    if (Number.isNaN(l)) M.lost = (M.lost || 0) + 1;
    if (!(l > 1e-9)) return this; // degenerate: drop it (nothing was committed)
    if (this.flip) l = -l;
    nx /= l;
    ny /= l;
    nz /= l;
    if (o.n) {
      // explicit normal (faces with holes)
      const v = o.n;
      nx = e[0] * v[0] + e[4] * v[1] + e[8] * v[2];
      ny = e[1] * v[0] + e[5] * v[1] + e[9] * v[2];
      nz = e[2] * v[0] + e[6] * v[1] + e[10] * v[2];
      l = Math.hypot(nx, ny, nz) || 1;
      nx /= l;
      ny /= l;
      nz /= l;
    }
    M.pos.n = q;
    const N = M.nrm.a;
    let nq = M.nrm.n;
    if (o.normals) {
      for (let i = 0; i < n; i++) {
        const v = o.normals[i];
        let x = e[0] * v[0] + e[4] * v[1] + e[8] * v[2],
          y = e[1] * v[0] + e[5] * v[1] + e[9] * v[2],
          z = e[2] * v[0] + e[6] * v[1] + e[10] * v[2];
        const k = 1 / (Math.hypot(x, y, z) || 1);
        N[nq++] = x * k;
        N[nq++] = y * k;
        N[nq++] = z * k;
      }
    } else
      for (let i = 0; i < n; i++) {
        N[nq++] = nx;
        N[nq++] = ny;
        N[nq++] = nz;
      }
    M.nrm.n = nq;
    // uv in metres: along the horizontal tangent, and up the slope
    const U = M.uv.a;
    let uq = M.uv.n;
    if (o.uv)
      for (let i = 0; i < n; i++) {
        U[uq++] = o.uv[i][0];
        U[uq++] = o.uv[i][1];
      }
    else if (Math.abs(ny) > 0.9)
      for (let i = 0; i < n; i++) {
        U[uq++] = P[b0 + i * 3];
        U[uq++] = P[b0 + i * 3 + 2];
      }
    else {
      const h = Math.hypot(nx, nz),
        tx = nz / h,
        tz = -nx / h; // tangent
      const bx = ny * tz,
        by = nz * tx - nx * tz,
        bz = -ny * tx; // n x t
      for (let i = 0; i < n; i++) {
        const x = P[b0 + i * 3],
          y = P[b0 + i * 3 + 1],
          z = P[b0 + i * 3 + 2];
        U[uq++] = x * tx + z * tz;
        U[uq++] = x * bx + y * by + z * bz;
      }
    }
    M.uv.n = uq;
    const get = (v, d, i) => (v === undefined ? d : Array.isArray(v) ? v[i] : v);
    const A = M.attr.a,
      C = M.col.a,
      S = M.sid.a;
    let aq = M.attr.n,
      sq = M.sid.n;
    const fret = o.fret ?? (o.block === undefined ? st.fret : 0),
      block = fret ? 128 + Math.min(127, Math.max(1, Math.round(fret * 10))) : Math.min(127, Math.round(o.block ?? st.block));
    for (let i = 0; i < n; i++) {
      A[aq] = u8(get(o.edge, st.edge, i));
      A[aq + 1] = u8(get(o.ao, st.ao, i));
      A[aq + 2] = u8(get(o.glow, st.glow, i));
      A[aq + 3] = block;
      C[aq] = st.color[0];
      C[aq + 1] = st.color[1];
      C[aq + 2] = st.color[2];
      C[aq + 3] = u8(get(o.strength, st.strength, i));
      aq += 4;
      S[sq++] = this.cur;
    }
    M.attr.n = aq;
    M.col.n = aq;
    M.sid.n = sq;
    const T = o.tris,
      k = T ? T.length : (n - 2) * 3;
    M.idx.room(k);
    const I = M.idx.a;
    let iq = M.idx.n;
    if (T)
      for (let i = 0; i < k; i += 3) {
        I[iq++] = base + T[i];
        if (this.flip) {
          I[iq++] = base + T[i + 2];
          I[iq++] = base + T[i + 1];
        } else {
          I[iq++] = base + T[i + 1];
          I[iq++] = base + T[i + 2];
        }
      }
    else
      for (let i = 1; i < n - 1; i++) {
        I[iq++] = base;
        if (this.flip) {
          I[iq++] = base + i + 1;
          I[iq++] = base + i;
        } else {
          I[iq++] = base + i;
          I[iq++] = base + i + 1;
        }
      }
    M.idx.n = iq;
    return this;
  }
  quad(a, b, c, d, o) {
    return this.face([a, b, c, d], o);
  }
  tri(a, b, c, o) {
    return this.face([a, b, c], o);
  }

  /** Totals for budgets and tests. */
  stats() {
    let tris = 0;
    const by = {};
    for (const k in this.meshes) {
      by[k] = this.meshes[k].triangleCount;
      tris += by[k];
    }
    return { name: this.name, tris, by, stones: this.stones.length };
  }
  /** Signed volume of a material: positive when closed solids face outward. */
  volume(mat = 'stone') {
    const M = this.meshes[mat];
    if (!M) return 0;
    const P = M.pos.a,
      I = M.idx.a;
    let v = 0;
    for (let i = 0; i < M.idx.n; i += 3) {
      const a = I[i] * 3,
        b = I[i + 1] * 3,
        c = I[i + 2] * 3;
      v +=
        P[a] * (P[b + 1] * P[c + 2] - P[b + 2] * P[c + 1]) +
        P[a + 1] * (P[b + 2] * P[c] - P[b] * P[c + 2]) +
        P[a + 2] * (P[b] * P[c + 1] - P[b + 1] * P[c]);
    }
    return v / 6;
  }
}

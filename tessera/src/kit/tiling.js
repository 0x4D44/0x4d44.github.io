// The Ammann-Beenker tiling as a slice of the four-dimensional cubic lattice Z^4.
//
// A lattice point n = (n0, n1, n2, n3) has two shadows:
//
//   on the ground        g(n) = sum n_k e_k,  e_k = (cos 45k, sin 45k)      (x, z), times `edge`
//   in the hidden plane  h(n) = sum n_k f_k,  f_k = (cos 135k, sin 135k)    `perp`, unscaled
//
// A vertex, edge or tile of the lattice is part of the city when its hidden shadow falls inside a window.
// The window for a face with direction set D is the zonotope spanned by the f_l with l not in D, centred on
// s(w) = s0 + w v. For vertices that is a regular octagon of side 1, for tiles a unit parallelogram.
// Changing w moves the window along a straight line, so each face exists for one interval of w.
//
// Exactness: every window border is a line  cross(p, f_l) = A + B * sqrt(1/2)  with A and B exact in binary
// (half integers). The w at which a face appears or vanishes is computed from A and B alone, so the tiles that
// leave and the tiles that replace them get bit-identical times, and the half-open rule  w0 <= w < w1
// gives a true tiling at every w, including at the instant of a change.
//
// The three offsets that matter for a border can never be zero for lattice points (A is never an integer), so
// s0 = 0 is already a regular position: at w = 0 the pattern has exact 8-fold symmetry about the origin.

export const SILVER = 1 + Math.SQRT2;

/**
 * How far the window moves between w = 0 and w = 1, in units of the hidden tile edge.
 * 0.21 replaces about a third of the tiles and is just short enough for the star at the origin to survive.
 */
export const DEFAULT_TRAVEL = 0.21;

/** w0 and w1 are clamped to plus or minus this. */
export const W_FAR = 9;

const R = Math.SQRT1_2;
const NONE = [];
const PAIRS = [
  [0, 1],
  [0, 2],
  [0, 3],
  [1, 2],
  [1, 3],
  [2, 3],
];
const F = [
  [1, 0],
  [-R, R],
  [0, -1],
  [R, R],
];

// cross(f_m, f_l) = CROSS_A[m][l] + CROSS_B[m][l] * sqrt(1/2)
const CROSS_A = [
  [0, 0, -1, 0],
  [0, 0, 0, -1],
  [1, 0, 0, 0],
  [0, 1, 0, 0],
];
const CROSS_B = [
  [0, 1, 0, 1],
  [-1, 0, 1, 0],
  [0, -1, 0, 1],
  [-1, 0, -1, 0],
];

const cross = (a, b) => a[0] * b[1] - a[1] * b[0];

// Window description for a face with directions D: one strip per remaining direction l,
// |cross(p - s, f_l)| < halfA + halfB * sqrt(1/2).
function makeWindow(dirs) {
  const free = [0, 1, 2, 3].filter((k) => !dirs.includes(k));
  const strips = free.map((l) => {
    let a = 0;
    let b = 0;
    for (const m of free) {
      a += Math.abs(CROSS_A[m][l]) / 2;
      b += Math.abs(CROSS_B[m][l]) / 2;
    }
    return { l, a, b, half: a + b * R };
  });
  return { dirs, strips };
}

const VERTEX_WINDOW = makeWindow(NONE);
const EDGE_WINDOWS = [0, 1, 2, 3].map((k) => makeWindow([k]));
const TILE_WINDOWS = PAIRS.map((pair) => makeWindow(pair));

function random(seed) {
  let t = (seed * 0x9e3779b1) >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let x = Math.imul(t ^ (t >>> 15), t | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * The path of the window centre: s(w) = s0 + w * v.
 * seed 0 (default): s0 = 0, the 8-fold symmetric patch. Any other seed: another region of the same tiling,
 * moving another way. Pass the result as `opts` to abDepth to avoid recomputing it.
 */
export function abSlice({ travel = DEFAULT_TRAVEL, seed = 0 } = {}) {
  // Directions at multiples of 22.5 degrees are symmetric and would make crossing rows change together.
  let angle = 0.2713;
  let s0 = [0, 0];
  if (seed) {
    const rnd = random(seed);
    angle = Math.floor(rnd() * 8) * (Math.PI / 4) + 0.12 + rnd() * 0.2;
    s0 = [rnd() - 0.5, rnd() - 0.5];
  }
  return { s0, v: [travel * Math.cos(angle), travel * Math.sin(angle)] };
}

// The interval of w in which the face at n with this window exists, or null when it never does within [-1, 1].
function lifetime(n, win, sliceS, sliceV) {
  let lo = -Infinity;
  let hi = Infinity;
  for (const { l, a: halfA, b: halfB } of win.strips) {
    let a = 0;
    let b = 0;
    for (let m = 0; m < 4; m++) {
      const c = win.dirs.includes(m) ? n[m] + 0.5 : n[m];
      a += c * CROSS_A[m][l];
      b += c * CROSS_B[m][l];
    }
    // Inside while  lower < cross(s, f_l) < upper
    const lower = a - halfA + (b - halfB) * R - sliceS[l];
    const upper = a + halfA + (b + halfB) * R - sliceS[l];
    const speed = sliceV[l];
    if (speed === 0) {
      if (lower > 0 || upper <= 0) return null;
      continue;
    }
    lo = Math.max(lo, (speed > 0 ? lower : upper) / speed);
    hi = Math.min(hi, (speed > 0 ? upper : lower) / speed);
    if (lo >= hi || lo > 1 || hi <= -1) return null;
  }
  return [Math.max(lo, -W_FAR), Math.min(hi, W_FAR)];
}

// 1 at the window centre, 0 on its border, negative outside.
function windowDepth(px, py, strips, sx, sy) {
  let depth = 1;
  for (const { l, half } of strips) {
    const c = (px - sx) * F[l][1] - (py - sy) * F[l][0];
    depth = Math.min(depth, 1 - Math.abs(c) / half);
  }
  return depth;
}

const groundX = (n) => n[0] + (n[1] - n[3]) * R;
const groundZ = (n) => n[2] + (n[1] + n[3]) * R;
const hiddenX = (n) => n[0] + (n[3] - n[1]) * R;
const hiddenY = (n) => (n[1] + n[3]) * R - n[2];

/** Ground position of lattice point n (array of 4). Shared corners come out bit-identical. */
export const abGround = (n, edge = 1) => [edge * groundX(n), edge * groundZ(n)];

/** True while an item with a lifetime (tile, vertex or edge) is part of the tiling. */
export const abPresent = (item, w) => item.w0 <= w && w < item.w1;

// Calls visit(n, slice, sliceS, sliceV) for each lattice point that can be a vertex for some w in [-1, 1] and
// lies within rMax (in edges) plus a margin of one tile. n is reused between calls.
function eachLatticePoint(opts, visit) {
  const { edge = 1, rMax = 150 } = opts;
  const { s0, v } = abSlice(opts);
  const sliceS = F.map((f) => cross(s0, f));
  const sliceV = F.map((f) => cross(v, f));
  const reach = rMax / edge + 1.5;
  const half = SILVER / 2 + 1e-9; // half width of the octagon window
  const [loX, hiX] = [s0[0] - Math.abs(v[0]) - half, s0[0] + Math.abs(v[0]) + half];
  const [loY, hiY] = [s0[1] - Math.abs(v[1]) - half, s0[1] + Math.abs(v[1]) + half];
  // n_k = (ground . e_k + hidden . f_k) / 2
  const hiddenReach = Math.hypot(Math.max(-loX, hiX), Math.max(-loY, hiY));
  const limit = Math.ceil((reach + hiddenReach) / 2);
  const n = [0, 0, 0, 0];
  for (let n1 = -limit; n1 <= limit; n1++) {
    for (let n3 = -limit; n3 <= limit; n3++) {
      const dx = (n3 - n1) * R;
      const dy = (n1 + n3) * R;
      // Math.ceil can give -0; + 0 turns it into 0, so that n is safe to compare and to hash.
      for (let n0 = Math.ceil(loX - dx) + 0; n0 <= hiX - dx; n0++) {
        for (let n2 = Math.ceil(dy - hiY) + 0; n2 <= dy - loY; n2++) {
          if (Math.hypot(n0 - dx, n2 + dy) > reach) continue;
          n[0] = n0;
          n[1] = n1;
          n[2] = n2;
          n[3] = n3;
          visit(n, s0, sliceS, sliceV);
        }
      }
    }
  }
}

function faceCentre(n, dirs) {
  const c = [n[0], n[1], n[2], n[3]];
  for (const k of dirs) c[k] += 0.5;
  return c;
}

/**
 * All tiles with their centre in rMin <= r <= rMax that exist for some w in [-1, 1].
 *
 * @returns {{kind:'square'|'rhomb', i:number, j:number, n:number[], corners:number[][], center:number[],
 *            w0:number, w1:number, perp:number[], depth:number}[]}
 *
 * corners are [x, z] pairs, counter-clockwise when seen from above (from +y, looking down, x right, z towards
 * you). The normal of (c0, c1, c2) as three dimensional points (x, 0, z) is therefore +y. In a plain x,z graph
 * with z drawn upwards the same order looks clockwise, i.e. the shoelace area in (x, z) is negative.
 * The order is n, n+e_j, n+e_i+e_j, n+e_i with i < j.
 */
export function abTiles(opts = {}) {
  const { edge = 1, rMin = 0, rMax = 150 } = opts;
  const tiles = [];
  eachLatticePoint(opts, (n, s0, sliceS, sliceV) => {
    for (const win of TILE_WINDOWS) {
      const life = lifetime(n, win, sliceS, sliceV);
      if (!life) continue;
      const [i, j] = win.dirs;
      const mid = faceCentre(n, win.dirs);
      const center = abGround(mid, edge);
      const r = Math.hypot(center[0], center[1]);
      if (r < rMin || r > rMax) continue;
      const corner = (di, dj) => {
        const m = [n[0], n[1], n[2], n[3]];
        m[i] += di;
        m[j] += dj;
        return abGround(m, edge);
      };
      const perp = [hiddenX(mid), hiddenY(mid)];
      tiles.push({
        kind: j - i === 2 ? 'square' : 'rhomb',
        i,
        j,
        n: n.slice(),
        corners: [corner(0, 0), corner(0, 1), corner(1, 1), corner(1, 0)],
        center,
        w0: life[0],
        w1: life[1],
        perp,
        depth: windowDepth(perp[0], perp[1], win.strips, s0[0], s0[1]),
      });
    }
  });
  return tiles;
}

/**
 * How deep a vertex with hidden position `perp` is inside the octagon at time w:
 * 0 on the border (or outside), 1 at the centre. opts: { travel, seed } or the result of abSlice().
 */
export function abDepth(perp, w, opts = {}) {
  const { s0, v } = opts.s0 ? opts : abSlice(opts);
  const depth = windowDepth(perp[0], perp[1], VERTEX_WINDOW.strips, s0[0] + w * v[0], s0[1] + w * v[1]);
  return depth > 0 ? depth : 0;
}

/** All vertices in rMin <= r <= rMax that exist for some w in [-1, 1]. depthAt(w) is 0..1, see abDepth. */
export function abVertices(opts = {}) {
  const { edge = 1, rMin = 0, rMax = 150 } = opts;
  const slice = abSlice(opts);
  const vertices = [];
  eachLatticePoint(opts, (n, s0, sliceS, sliceV) => {
    const life = lifetime(n, VERTEX_WINDOW, sliceS, sliceV);
    if (!life) return;
    const [x, z] = abGround(n, edge);
    const r = Math.hypot(x, z);
    if (r < rMin || r > rMax) return;
    const perp = [hiddenX(n), hiddenY(n)];
    vertices.push({ x, z, n: n.slice(), perp, w0: life[0], w1: life[1], depthAt: (w) => abDepth(perp, w, slice) });
  });
  return vertices;
}

/** All edges with their midpoint in rMin <= r <= rMax that exist for some w in [-1, 1]. b = a + edge * e_dir. */
export function abEdges(opts = {}) {
  const { edge = 1, rMin = 0, rMax = 150 } = opts;
  const edges = [];
  eachLatticePoint(opts, (n, s0, sliceS, sliceV) => {
    for (let dir = 0; dir < 4; dir++) {
      const win = EDGE_WINDOWS[dir];
      const life = lifetime(n, win, sliceS, sliceV);
      if (!life) continue;
      const [mx, mz] = abGround(faceCentre(n, win.dirs), edge);
      const r = Math.hypot(mx, mz);
      if (r < rMin || r > rMax) continue;
      const end = n.slice();
      end[dir] += 1;
      edges.push({ a: abGround(n, edge), b: abGround(end, edge), dir, n: n.slice(), w0: life[0], w1: life[1] });
    }
  });
  return edges;
}

/** The plan of the city: a tesseract of edge length a seen corner-on (its Petrie projection). */
export function tesseract(a) {
  const vertices = [];
  for (let id = 0; id < 16; id++) {
    const signs = [0, 1, 2, 3].map((k) => (id & (1 << k) ? 1 : -1));
    const [x, z] = abGround(signs, a / 2);
    const r = Math.hypot(x, z);
    vertices.push({
      id,
      signs,
      x,
      z,
      r,
      ring: r < a ? 'inner' : 'outer',
      neighbours: [0, 1, 2, 3].map((k) => id ^ (1 << k)),
    });
  }
  const edges = [];
  for (const p of vertices) {
    for (let axis = 0; axis < 4; axis++) {
      const q = vertices[p.id ^ (1 << axis)];
      if (q.id < p.id) continue;
      const kind = p.ring !== q.ring ? 'link' : p.ring === 'inner' ? 'star' : 'ring';
      edges.push({ a: p.id, b: q.id, axis, kind });
    }
  }
  return { vertices, edges };
}

/** Number of pad-to-pad hops between two tesseract vertices (0..4). */
export function hops(idA, idB) {
  let x = idA ^ idB;
  let count = 0;
  for (; x; x &= x - 1) count++;
  return count;
}

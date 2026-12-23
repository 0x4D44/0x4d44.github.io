// Three-dimensional cross-sections of four-dimensional solids.
//
// The boundary of a 4D polytope is made of 3D cells (the 24-cell has 24 octahedra, the tesseract 8 cubes).
// Cutting the polytope with a hyperplane cuts each cell in a flat polygon, and those polygons are exactly the
// facets of the cross-section. So the convex hull comes for free: one cell, one facet, one normal, and the
// normal is the shadow of the cell's own normal. Nothing has to be searched, merged or guessed.

const PLANES = [
  ['xy', 0, 1],
  ['xz', 0, 2],
  ['xw', 0, 3],
  ['yz', 1, 2],
  ['yw', 1, 3],
  ['zw', 2, 3],
];

const dot4 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];

/**
 * Describes a convex 4D polytope, centred on the origin, from its vertices and its outward cell normals.
 * All edges must have the same length, which must be the smallest distance between two vertices, and there
 * may be at most 31 vertices. The cells must be octahedra, cubes or tetrahedra.
 */
export function polytope4(vertices, cellNormals) {
  if (vertices.length > 31) throw new Error('polytope4: at most 31 vertices');
  const size = Math.max(...vertices.map((v) => Math.sqrt(dot4(v, v))));
  const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3]);

  let shortest = Infinity;
  for (let a = 0; a < vertices.length; a++) {
    for (let b = 0; b < a; b++) shortest = Math.min(shortest, distance(vertices[a], vertices[b]));
  }
  const edges = [];
  for (let a = 0; a < vertices.length; a++) {
    for (let b = a + 1; b < vertices.length; b++) {
      if (distance(vertices[a], vertices[b]) < shortest * 1.0001) edges.push([a, b]);
    }
  }

  const cells = cellNormals.map((raw) => {
    const length = Math.sqrt(dot4(raw, raw));
    const normal = raw.map((c) => c / length);
    const offset = Math.max(...vertices.map((v) => dot4(v, normal)));
    const onCell = vertices.map((v) => dot4(v, normal) > offset - size * 1e-6);
    return {
      normal,
      vertices: vertices.map((_, k) => k).filter((k) => onCell[k]),
      edges: edges.map((_, k) => k).filter((k) => onCell[edges[k][0]] && onCell[edges[k][1]]),
    };
  });

  // The cells here are octahedra or cubes. A plane cuts either in a hexagon at most, so four triangles.
  const maxCorners = 6;
  return {
    size,
    vertices,
    edges,
    cells,
    maxSliceVertices: cells.length * (maxCorners - 2) * 3,
    scratch: {
      rotated: new Float64Array(vertices.length * 4),
      side: new Int8Array(vertices.length),
      points: new Float64Array((vertices.length + edges.length) * 3),
      used: new Uint8Array(vertices.length + edges.length),
      ring: new Int32Array(vertices.length + edges.length),
      angle: new Float64Array(vertices.length + edges.length),
      flatMasks: new Int32Array(cells.length),
    },
  };
}

/** The 24-cell: all permutations of (+-1, +-1, 0, 0), scaled so that every vertex is `size` from the centre. */
export function cell24({ size = 1 } = {}) {
  const c = size / Math.SQRT2;
  const vertices = [];
  for (let a = 0; a < 4; a++) {
    for (let b = a + 1; b < 4; b++) {
      for (const sa of [1, -1]) {
        for (const sb of [1, -1]) {
          const v = [0, 0, 0, 0];
          v[a] = sa * c;
          v[b] = sb * c;
          vertices.push(v);
        }
      }
    }
  }
  return polytope4(vertices, [...axisNormals(), ...cornerSigns()]);
}

/** The tesseract with circumradius `size` (edge length = size). */
export function tesseract4({ size = 1 } = {}) {
  return polytope4(
    cornerSigns().map((v) => v.map((s) => (s * size) / 2)),
    axisNormals(),
  );
}

function axisNormals() {
  const normals = [];
  for (let k = 0; k < 4; k++) {
    for (const s of [1, -1]) normals.push([0, 1, 2, 3].map((m) => (m === k ? s : 0)));
  }
  return normals;
}

function cornerSigns() {
  return Array.from({ length: 16 }, (_, id) => [0, 1, 2, 3].map((k) => (id & (1 << k) ? 1 : -1)));
}

/**
 * A 4D rotation matrix from up to six plane angles in radians: { xy, xz, xw, yz, yw, zw }, missing ones are 0.
 * Row-major, 16 numbers, applied as M * v. The rotations are applied to a vector in the order listed
 * (xy first, zw last); a positive angle in plane ab turns axis a towards axis b.
 * Turns in xw, yw, zw reach into the fourth dimension and change the shape of the slice; the other three only
 * turn it around.
 */
export function rotor(planeAngles = {}, out = new Float64Array(16)) {
  for (let k = 0; k < 16; k++) out[k] = k % 5 === 0 ? 1 : 0;
  for (const [name, a, b] of PLANES) {
    const angle = planeAngles[name] || 0;
    if (!angle) continue;
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    for (let col = 0; col < 4; col++) {
      const p = out[a * 4 + col];
      const q = out[b * 4 + col];
      out[a * 4 + col] = c * p - s * q;
      out[b * 4 + col] = s * p + c * q;
    }
  }
  return out;
}

/**
 * Cuts a polytope, turned by `matrix`, with the hyperplane "fourth coordinate = w".
 *
 * Returns { positions, normals, faceCount, vertexCount, cornerCount }:
 *   positions, normals  Float32Array, 3 numbers per vertex, non-indexed triangles, counter-clockwise from
 *                       outside, one flat outward normal per facet
 *   faceCount           number of true (merged) facets
 *   vertexCount         number of triangle vertices written, for a draw range
 *   cornerCount         number of distinct corners of the solid
 *
 * Without `into` the arrays are exactly as long as needed. With into = { positions, normals }, each at least
 * poly.maxSliceVertices * 3 long, nothing is allocated: the arrays are overwritten, the unused tail is set to
 * zero, the counts are stored on `into`, and `into` is returned.
 * A plane that misses the solid, or only touches it at a point, an edge or a flat polygon, gives no triangles.
 */
export function slice(poly, matrix, w, into) {
  const { rotated, side, points, used, ring, angle, flatMasks } = poly.scratch;
  const { vertices, edges, cells } = poly;
  const nv = vertices.length;
  // Vertices this close to the plane count as lying on it. That only has to absorb rounding (below 1e-13): with a
  // wider band a cell that is almost parallel to the plane gets some corners snapped and others not, and the mesh
  // tears open.
  const eps = poly.size * 1e-12;
  const target = into || {
    positions: new Float32Array(poly.maxSliceVertices * 3),
    normals: new Float32Array(poly.maxSliceVertices * 3),
  };
  const { positions, normals } = target;

  // Corners of the slice: vertices on the plane (id = vertex index) and crossed edges (id = nv + edge index).
  for (let k = 0; k < nv; k++) {
    const v = vertices[k];
    for (let row = 0; row < 4; row++) {
      rotated[k * 4 + row] = matrix[row * 4] * v[0] + matrix[row * 4 + 1] * v[1] + matrix[row * 4 + 2] * v[2] + matrix[row * 4 + 3] * v[3];
    }
    const d = rotated[k * 4 + 3] - w;
    side[k] = d > eps ? 1 : d < -eps ? -1 : 0;
    points[k * 3] = rotated[k * 4];
    points[k * 3 + 1] = rotated[k * 4 + 1];
    points[k * 3 + 2] = rotated[k * 4 + 2];
  }
  for (let k = 0; k < edges.length; k++) {
    const [a, b] = edges[k];
    if (side[a] * side[b] >= 0) continue;
    const da = rotated[a * 4 + 3] - w;
    const db = rotated[b * 4 + 3] - w;
    const t = da / (da - db);
    for (let c = 0; c < 3; c++) {
      points[(nv + k) * 3 + c] = rotated[a * 4 + c] + t * (rotated[b * 4 + c] - rotated[a * 4 + c]);
    }
  }

  used.fill(0);
  let at = 0; // write position in the output arrays
  let faceCount = 0;
  let flatCount = 0;

  for (const cell of cells) {
    let count = 0;
    let mask = 0;
    let above = false;
    let below = false;
    for (const k of cell.vertices) {
      if (side[k] > 0) above = true;
      else if (side[k] < 0) below = true;
      else {
        ring[count++] = k;
        mask |= 1 << k;
      }
    }
    if (!above && !below) continue; // the whole cell lies in the plane: its neighbours bound the slice
    if (above && below) {
      for (const k of cell.edges) {
        if (side[edges[k][0]] * side[edges[k][1]] < 0) ring[count++] = nv + k;
      }
    }
    if (count < 3) continue;
    if (!(above && below)) {
      // The plane contains a whole 2D face, which belongs to two cells. Use it once.
      let seen = false;
      for (let k = 0; k < flatCount; k++) seen = seen || flatMasks[k] === mask;
      if (seen) continue;
      flatMasks[flatCount++] = mask;
    }

    // Facet normal: the cell normal, turned, without its fourth coordinate.
    const m = cell.normal;
    let nx = matrix[0] * m[0] + matrix[1] * m[1] + matrix[2] * m[2] + matrix[3] * m[3];
    let ny = matrix[4] * m[0] + matrix[5] * m[1] + matrix[6] * m[2] + matrix[7] * m[3];
    let nz = matrix[8] * m[0] + matrix[9] * m[1] + matrix[10] * m[2] + matrix[11] * m[3];
    const length = Math.sqrt(nx * nx + ny * ny + nz * nz);
    if (length < 1e-14) continue; // parallel to the plane; a cell that is really cut gives more than 1e-12
    nx /= length;
    ny /= length;
    nz /= length;

    // Sort the corners by angle around their centre, counter-clockwise about the normal.
    let cx = 0;
    let cy = 0;
    let cz = 0;
    for (let k = 0; k < count; k++) {
      cx += points[ring[k] * 3] / count;
      cy += points[ring[k] * 3 + 1] / count;
      cz += points[ring[k] * 3 + 2] / count;
    }
    // u is any direction perpendicular to n, v = n x u.
    let ux = 0;
    let uy = 0;
    let uz = 0;
    if (Math.abs(nx) < 0.6) {
      uy = nz;
      uz = -ny;
    } else {
      ux = -nz;
      uz = nx;
    }
    const ul = Math.sqrt(ux * ux + uy * uy + uz * uz);
    ux /= ul;
    uy /= ul;
    uz /= ul;
    const vx = ny * uz - nz * uy;
    const vy = nz * ux - nx * uz;
    const vz = nx * uy - ny * ux;
    for (let k = 0; k < count; k++) {
      const id = ring[k];
      const dx = points[id * 3] - cx;
      const dy = points[id * 3 + 1] - cy;
      const dz = points[id * 3 + 2] - cz;
      const turn = Math.atan2(dx * vx + dy * vy + dz * vz, dx * ux + dy * uy + dz * uz);
      let slot = k;
      for (; slot > 0 && angle[slot - 1] > turn; slot--) {
        angle[slot] = angle[slot - 1];
        ring[slot] = ring[slot - 1];
      }
      angle[slot] = turn;
      ring[slot] = id;
    }

    for (let k = 0; k < count; k++) used[ring[k]] = 1;
    for (let k = 1; k < count - 1; k++) {
      for (let corner = 0; corner < 3; corner++) {
        const id = ring[corner === 0 ? 0 : k + corner - 1];
        positions[at] = points[id * 3];
        positions[at + 1] = points[id * 3 + 1];
        positions[at + 2] = points[id * 3 + 2];
        normals[at] = nx;
        normals[at + 1] = ny;
        normals[at + 2] = nz;
        at += 3;
      }
    }
    faceCount++;
  }

  let cornerCount = 0;
  if (faceCount < 4) {
    // Fewer than four facets enclose nothing: the plane only touches the solid.
    at = 0;
    faceCount = 0;
  } else {
    for (let k = 0; k < used.length; k++) cornerCount += used[k];
  }

  if (into) {
    positions.fill(0, at);
    normals.fill(0, at);
    into.faceCount = faceCount;
    into.vertexCount = at / 3;
    into.cornerCount = cornerCount;
    return into;
  }
  return {
    positions: positions.slice(0, at),
    normals: normals.slice(0, at),
    faceCount,
    vertexCount: at / 3,
    cornerCount,
  };
}

/** Volume enclosed by a slice. */
export function sliceVolume({ positions: p, vertexCount }) {
  let six = 0;
  for (let k = 0; k < vertexCount * 3; k += 9) {
    six +=
      p[k] * (p[k + 4] * p[k + 8] - p[k + 5] * p[k + 7]) +
      p[k + 1] * (p[k + 5] * p[k + 6] - p[k + 3] * p[k + 8]) +
      p[k + 2] * (p[k + 3] * p[k + 7] - p[k + 4] * p[k + 6]);
  }
  return six / 6;
}

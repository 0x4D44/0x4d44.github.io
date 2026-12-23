// The Thermae: the baths, at the west. Three cross-vaulted bays, seen end to end as three half suns standing on one
// horizon, held between buttress walls that go on above the roof as canted blades. The vaults come apart at the crown,
// so that steam and light can leave. In front lies the natatio, whose water has forgotten which way is down.
import { ngon, oct, rect, fluted, section, sectionEdges, lerp, mix3, vec, archShape, rng, ccw, inset2, area2 } from '../kit/solids.js';
import { ORDERS, ENTABLATURE } from '../kit/orders.js';

const { sin, cos, tan, PI, hypot, abs, max, min, sqrt, round } = Math,
  DEG = PI / 180;
const D = 2.4,
  YF = 3.6,
  YE = YF + ORDERS.parted.h * D,
  YS = YE + ENTABLATURE.h * D + 0.3; // module, floor, top of the order, springing of the vaults
const R = 16,
  T = 1.4,
  WALL = 17.7,
  BX = [-36, 0, 36],
  PX = [-54, -18, 18, 54]; // vault radius and thickness, wall line, bays, pier lines
const RISE = ORDERS.parted.rise * D,
  UP = RISE + 0.35; // how far the entablature, and all that stands on it, climbs with w
const GLASS = '#8adccb',
  POOL = '#2f7076',
  AQUA = '#4f9aa0',
  DW = 2,
  YW = YF + ORDERS.seated.h * DW,
  CZ = -50; // glass and waters; the wings: module, top of the columns; the caldarium: centre

// ------------------------------------------------------------------ cutting stone
/** Convex solid between two loops of n points each. Face 0 is hi, face 1 is lo, face 2 + i stands on the edge from point i to the next. */
const box = (lo, hi) => {
  const n = lo.length,
    mid = (l) => l.reduce((a, p) => vec.add(a, p, 1 / n), [0, 0, 0]),
    F = [lo.map((_, i) => n + i), lo.map((_, i) => n - 1 - i), ...lo.map((_, i) => [i, (i + 1) % n, n + ((i + 1) % n), n + i])];
  const out = vec.dot(vec.cross(vec.sub(hi[1], hi[0]), vec.sub(hi[2], hi[0])), vec.sub(mid(hi), mid(lo))) > 0;
  return { V: [...lo, ...hi], F: out ? F : F.map((f) => f.slice().reverse()) };
};
/** Keep the part of a convex solid where n.p <= d. The other faces keep their order. */
function cut({ V, F }, n, d) {
  const h = V.map((p) => vec.dot(n, p) - d),
    W = [],
    G = [],
    id = new Map(),
    next = new Map(),
    loop = [];
  if (h.every((x) => x <= 0)) return { V, F };
  const put = (k, p) => {
    if (!id.has(k)) {
      id.set(k, W.length);
      W.push(p());
    }
    return id.get(k);
  };
  for (const f of F) {
    const g = [];
    let out = -1,
      back = -1;
    f.forEach((i, q) => {
      const j = f[(q + 1) % f.length],
        a = h[i] <= 0,
        b = h[j] <= 0;
      if (a) g.push(put(i, () => V[i]));
      if (a !== b) {
        const m = put(min(i, j) + '.' + max(i, j), () => mix3(V[i], V[j], h[i] / (h[i] - h[j])));
        g.push(m);
        if (a) out = m;
        else back = m;
      }
    });
    G.push(g);
    if (out >= 0) next.set(back, out);
  }
  for (let i = next.keys().next().value; i !== undefined && !loop.includes(i); i = next.get(i)) loop.push(i);
  return { V: W, F: [...G, loop].filter((f) => f.length > 2) };
}
/** Drop edges shorter than e, so that every edge that is left has room for its bevel. */
function tidy({ V, F }, e) {
  const to = V.map((_, i) => i),
    root = (i) => (to[i] === i ? i : root(to[i]));
  for (const f of F)
    f.forEach((i, q) => {
      const a = root(i),
        b = root(f[(q + 1) % f.length]);
      if (a !== b && hypot(...vec.sub(V[a], V[b])) < e) to[max(a, b)] = min(a, b);
    });
  return { V, F: F.map((f) => f.map(root).filter((v, q, g) => v !== g[(q + 1) % g.length])).filter((f) => f.length > 2) };
}
/** The same figure twice: a coffer sunk from below, a low pyramid raised from above. */
const SUNK = (A, m, line = 0) =>
  A.detail
    ? [
        { m, c: m * 1.8, d: 0.36, s: 0.2, line },
        { m: m * 0.8, d: 0.28, s: 0.16 },
      ]
    : [{ m, c: m * 1.8, d: 0.55, s: 0.25 }];
const RAISED = (A, m, apex) => [{ m, d: -0.12, s: 0.05, fill: 'pyramid', apex }];
/** A slab of a vault or a dome, moved off its bed by the vector off. */
function slab(A, S, off, drift, { b = 0.09, sunk, raised } = {}) {
  const V = S.V.map((p) => vec.add(p, off)),
    face = {};
  for (let i = 2; i < S.F.length; i++) face[i] = { glow: 0.5 };
  A.stone({ drift }, () => A.solid(V, S.F, { b: A.detail ? b : 0, face, panel: { ...(raised ? { 0: raised } : {}), ...(sunk ? { 1: sunk } : {}) } }));
}
/** Voussoirs between the radii r0 and r1 in the xy plane, from angle a0 to a1. each(i) may lift a stone, change its material, or drop it (null). */
function voussoirs(A, { r0, r1, z0, z1, a0 = 0, a1 = PI, n, gap = 0.1, b = 0.13, drift = 0.3, panel = {}, each = () => ({}) }) {
  for (let i = 0; i < n; i++) {
    const o = each(i);
    if (!o) continue;
    const st = (a1 - a0) / n,
      k = o.key || 0,
      h = (k ? 0.36 : gap) / r0,
      p = a0 + i * st + h,
      q = a0 + (i + 1) * st - h,
      m = (p + q) / 2,
      u = [cos(m), sin(m) * 1.25],
      l = o.lift || 0,
      dr = drift + l;
    const at = (r, a, z) => [cos(a) * r + u[0] * l, sin(a) * r + u[1] * l, z],
      loop = (r) => [at(r, q, z1 + k), at(r, p, z1 + k), at(r, p, z0), at(r, q, z0)];
    A.stone({ drift: [u[0] * dr, u[1] * dr, 0] }, () =>
      A.use(o.mat || 'stone', o.mat ? { color: '#5fb9ab', strength: 0.12 } : {}, () =>
        A.hexa(loop(r0 - k), loop(r1 + k * 1.4), { b, face: { left: { glow: 0.5 }, right: { glow: 0.5 } }, panel: o.mat ? {} : panel }),
      ),
    );
  }
}
/** Bend a moulding [[r, z]..] round an arch in the xy plane; angles run from the crown. */
const bend = (A, sec, a0, a1, seg, edges) =>
  A.revolve(
    sec.map(([r, z]) => [r, -z]),
    { a0, a1, seg, edges, map: (r, a, y) => [sin(a) * r, cos(a) * r, -y] },
  );
/** Steam and light leaving an opening: six half veils round an axis, brightest in the middle of the foot. One uv for all keeps the tracery off them. */
const NOUV = Array(8).fill([0.31, 0.17]);
const plume = (A, r, y0, y1, s) =>
  A.use('light', { color: 'rise' }, () => {
    const m = 5,
      y = (i) => lerp(y0, y1, (i / m) ** 1.4),
      w = (i) => r * (0.8 + (0.9 * i) / m),
      q = (i) => s * (1 - i / m) ** 1.6;
    for (let k = 0; k < 6; k++)
      A.at({ ry: (k * PI) / 3 + 0.2 }, () => {
        for (let i = 0; i < m; i++)
          A.quad([0, y(i), 0], [w(i), y(i), 0], [w(i + 1), y(i + 1), 0], [0, y(i + 1), 0], { uv: NOUV, strength: [q(i), 0, 0, q(i + 1)] }).quad(
            [w(i), y(i), 0],
            [0, y(i), 0],
            [0, y(i + 1), 0],
            [w(i + 1), y(i + 1), 0],
            { uv: NOUV, strength: [0, q(i), q(i + 1), 0] },
          );
      });
  });
const smooth = (a, b, x) => {
  const t = min(1, max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/** Colour a shape by position: fn(x, y, z) gives [r, g, b, inner light], 0 to 255. */
const tint = (P, mat, fn) => {
  const M = P.meshes[mat],
    e = M.pos.a;
  for (let i = 0; i < M.vertexCount; i++) M.col.a.set(fn(e[3 * i], e[3 * i + 1], e[3 * i + 2]), 4 * i);
};

// ------------------------------------------------------------------ the order
/** The two orders of the baths. Seated is cut here with fewer facets than the kit's, because so many stand in rows; on small machines both are plain. */
function column(A, order, m, p) {
  if (A.detail && order === 'parted') return A.column(order, m, p);
  return A.place(
    'thermae.column.' + order,
    (P) => {
      const hi = P.detail > 0,
        H = ORDERS[order].h,
        up = ORDERS[order].rise,
        sit = order === 'seated',
        y1 = H - (sit ? 0.52 : 0.92),
        slab = (w, d, h, y) =>
          hi
            ? P.block(w, h, d, { y, c: 0.24, b: 0.03 })
            : P.loft(rect(w, d, 0.22), [
                [0, y],
                [0, y + h],
              ]);
      slab(1.44, 1.44, 0.17, 0);
      P.stone({ drift: [0, 0.03, 0] }, () =>
        P.loft(
          oct(0.62),
          hi
            ? [
                [0.03, 0.205, 0, 0.5],
                [0, 0.235, 1],
                [0, 0.29],
                [0.1, 0.36, 1],
                [0.035, 0.42],
                [0.09, 0.475, 1, 0.8],
              ]
            : [
                [0, 0.2],
                [0, 0.29],
                [0.1, 0.47],
              ],
          { capGlow: [0.4, 1] },
        ),
      );
      P.use('glow', {}, () =>
        P.loft(
          oct(0.33),
          [
            [0, 0.46],
            [0, 0.66],
          ],
          { cap: [false, false] },
        ),
      );
      P.stone({ drift: [0, 0.17, 0] }, () =>
        P.loft(
          hi ? fluted(0.5, 0.1, 0.5) : oct(0.48),
          hi
            ? [
                [0.94, 0.647, 0, 1],
                [1, 0.675, 1, 0.7],
                [0.95, lerp(1, y1, 0.55), 0, 0],
                [0.84, y1 - 0.05, 0, 0],
                [0.79, y1, 1, 0],
              ]
            : [
                [1, 0.65],
                [0.95, H * 0.5],
                [0.83, y1],
              ],
          { scale: true, capGlow: [1, 0], cap: [true, !sit] },
        ),
      );
      P.stone({ drift: [0, up, 0] }, () => {
        if (sit)
          P.loft(
            oct(0.42),
            hi
              ? [
                  [0, y1 - 0.02],
                  [-0.03, y1 + 0.05, 1],
                  [0, y1 + 0.09],
                  [-0.2, y1 + 0.27, 1],
                  [-0.2, y1 + 0.3],
                ]
              : [
                  [0, y1],
                  [-0.2, y1 + 0.3],
                ],
            { cap: [false, true] },
          );
        else for (const s of [-1, 1]) P.diamond({ h: 0.62, w: 0.5, d: 1.2, x: s * 0.56, y: y1 + 0.4, mat: 'stone' });
        slab(...(sit ? [1.34, 1.34] : [1.7, 1.24]), 0.2, H - 0.2);
      });
    },
    { p, s: m },
  );
}
const triglyph = (lift) => (P) =>
  P.stone({ drift: [0, lift, 0] }, () =>
    P.loft(
      [
        [-0.21, 0],
        [-0.21, 0.13],
        [-0.1, 0.13],
        [-0.07, 0.08],
        [-0.04, 0.13],
        [0.04, 0.13],
        [0.07, 0.08],
        [0.1, 0.13],
        [0.21, 0.13],
        [0.21, 0],
      ],
      [
        [0, 0],
        [0, 0.5],
      ],
      { cap: [true, false] },
    ),
  );
const modillion = (lift) => (P) =>
  P.stone({ drift: [0, lift, 0] }, () =>
    P.loft(
      rect(0.2, 0.42),
      [
        [0, 0],
        [0, 0.2],
      ],
      { cap: [true, false] },
    ),
  );
const ARCHI = [
  [-0.03, 0],
  [0, 0.03, 1],
  [0, 0.3],
  [0.05, 0.33, 1],
  [0.05, 0.62],
  [0.13, 0.67, 1],
  [0.13, 0.72],
];
const CORNI = [
  [0.02, 1.38],
  [0.1, 1.44, 1],
  [0.1, 1.64],
  [0.52, 1.7],
  [0.56, 1.74, 1],
  [0.56, 1.93],
  [0.72, 2.12, 1],
  [0.72, 2.2],
];
/** Architrave, a frieze that is only light, and cornice over a rectangle w x d, standing on y. n: triglyphs on [front, right, back, left]. */
function entablature(A, w, d, m, y, { n = [0, 0, 0, 0], c = 0.16 * m, rise = ORDERS.parted.rise, light = 0.8 } = {}) {
  const loft = (prof, o) =>
    A.loft(
      rect(w, d, c),
      prof.map(([out, h, e]) => [-out * m, y + h * m, e]),
      o,
    );
  A.stone({ drift: [0, rise * m, 0] }, () => loft(A.detail ? ARCHI : [ARCHI[0], ARCHI[2], ARCHI[6]]));
  A.use('light', { strength: light }, () =>
    A.loft(
      rect(w - 0.3 * m, d - 0.3 * m, c),
      [
        [0, y + 0.76 * m],
        [0, y + 1.34 * m],
      ],
      { cap: [false, false] },
    ),
  );
  A.stone({ drift: [0, (rise + 0.09) * m, 0] }, () => loft(A.detail ? CORNI : [CORNI[0], CORNI[2], CORNI[4], CORNI[7]]));
  A.around(4, (i) => {
    const L = i % 2 ? d : w,
      H = i % 2 ? w : d,
      k = round(L / (0.62 * m));
    if (!n[i]) return;
    A.each(n[i], (j) =>
      A.place('thermae.triglyph.' + rise, triglyph(rise + 0.03), {
        p: [((j + 0.5) / n[i] - 0.5) * (L - 0.2 * m), y + 0.79 * m, H / 2 - 0.14 * m],
        s: m,
      }),
    );
    if (A.detail)
      A.each(k, (j) =>
        A.place('thermae.modillion.' + rise, modillion(rise + 0.07), { p: [((j + 0.5) / k - 0.5) * L, y + 1.44 * m, H / 2 + 0.3 * m], s: m }),
      );
  });
}

// ------------------------------------------------------------------ the thermal window
/** A half sun, 24 m wide: voussoirs with a dark keystone, a bent cornice that stops short of the crown, two mullions, hard light. Springs at y = 0, faces +z. */
const lunette = (P) =>
  P.stone({ drift: [0, UP, 0] }, () => {
    const hi = P.detail > 0,
      n = hi ? 15 : 9,
      Q = PI / 2;
    P.style({ strength: 0.85 }, () =>
      bend(
        P,
        hi
          ? [
              [12, -0.9],
              [12, 0.35],
              [12.2, 0.5],
              [12.75, 0.5],
              [12.75, -0.9],
            ]
          : [
              [12, -0.6],
              [12, 0.4],
              [12.75, 0.4],
            ],
        -Q,
        Q,
        hi ? 20 : 12,
        [0, 1, 0, 0, 0],
      ),
    );
    voussoirs(P, {
      r0: 12.85,
      r1: 14.75,
      z0: -1.4,
      z1: 1,
      n,
      gap: 0.045,
      b: hi ? 0.1 : 0,
      each: (i) => (i === (n - 1) / 2 ? { mat: 'crystal', key: 0.55 } : {}),
    });
    // a split pediment bent into a half circle, with its diamond
    const S = hi
        ? [
            [15.1, -1.4],
            [15.1, 1.2],
            [15.25, 1.4],
            [15.95, 1.4],
            [16.1, 1.6],
            [16.1, 2.1],
            [16.55, 2.95],
            [17.2, 2.95],
            [17.3, 3.1],
            [17.75, 3.5],
            [17.95, 3.5],
            [17.95, -1.4],
          ]
        : [
            [15.1, -1.4],
            [15.1, 1.4],
            [16.1, 1.6],
            [16.5, 2.9],
            [17.9, 3.4],
            [17.9, -1.4],
          ],
      E = hi ? [0, 1, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0] : null;
    for (const s of [-1, 1])
      for (let i = 0; i < 4; i++) {
        const a = 11.5 + i * 13.4,
          m = (a + 6.7) * DEG;
        P.stone({ drift: [s * sin(m) * 0.5, cos(m) * 0.6 + 0.1 * (3 - i), 0] }, () =>
          bend(P, S, s > 0 ? a * DEG : -(a + 13) * DEG, s > 0 ? (a + 13) * DEG : -a * DEG, hi ? 2 : 1, E),
        );
      }
    P.stone({ drift: [0, 1.4, 0] }, () => P.diamond({ h: 4.4, w: 2.2, d: 1.8, y: 17.3, z: 1.6, strength: 0.6 }));
    P.use('glow', { strength: 0.5 }, () => {
      const k = hi ? 20 : 10,
        p = (r, i) => [cos((PI * i) / k) * r, sin((PI * i) / k) * r, 0.2];
      for (let i = 0; i < k; i++) P.quad(p(14.6, i), p(15.3, i), p(15.3, i + 1), p(14.6, i + 1));
    });
    P.mirror(() => {
      P.stone({ drift: [0.3, 0, 0] }, () =>
        P.extrude(
          [
            [15.12, 0],
            [16.1, 0],
            [16.1, 6.9],
            [13.75, 6.3],
            [14.75, 3.6],
          ],
          { depth: 2.4, b: hi ? 0.14 : 0 },
        ),
      );
      for (const [y0, y1, y2] of [
        [0, 6.2, 6.2],
        [6.45, 11.2, 10.7],
      ])
        P.stone({ drift: [0, y0 * 0.05, 0.15] }, () =>
          P.extrude(
            [
              [3.65, y0],
              [4.75, y0],
              [4.75, y2],
              [3.65, y1],
            ],
            { depth: 2.1, b: 0.24 },
          ),
        );
    });
    // panes: a hub and two rings of eight, cut by the mullions
    const at = (r, a) => [cos(a) * r, sin(a) * r],
      cells = [[...Array(9).keys()].map((i) => at(4.5, (PI * i) / 8))];
    for (const [r0, r1] of [
      [4.75, 8.1],
      [8.35, 12.15],
    ])
      for (let i = 0; i < 8; i++) {
        const a = (PI * i) / 8 + 0.12 / r0,
          b = (PI * (i + 1)) / 8 - 0.12 / r0;
        cells.push([at(r0, a), at(r1, a), at(r1, b), at(r0, b)]);
      }
    for (const [x0, x1] of [
      [-12.2, -4.6],
      [-3.8, 3.8],
      [4.6, 12.2],
    ])
      for (const c of cells) {
        const q = clip(clip(clip(c, [1, 0], x1), [-1, 0], -x0), [0, -1], -0.1);
        const e = q.length > 2 ? (2 * abs(area2(q))) / q.reduce((l, a, i) => l + hypot(...vec.sub([...a, 0], [...q[(i + 1) % q.length], 0])), 0) : 0;
        if (e > 0.25)
          P.lightPane(
            q.map(([x, y]) => [x, y, -0.2]),
            { color: GLASS, strength: 0.36, border: min(0.2, e * 0.4), two: true },
          );
      }
  });
/** Keep the part of a convex polygon where n.p <= d. */
function clip(p, n, d) {
  const o = [];
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length],
      ha = n[0] * a[0] + n[1] * a[1] - d,
      hb = n[0] * b[0] + n[1] * b[1] - d;
    if (ha <= 0) o.push(a);
    if (ha * hb < 0) {
      const t = ha / (ha - hb);
      o.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t)]);
    }
  });
  return o.filter((a, i) => {
    const b = o[(i + 1) % o.length];
    return hypot(a[0] - b[0], a[1] - b[1]) > 0.15;
  });
}

// ------------------------------------------------------------------ walls
/** The beam across a bay: three lengths of architrave on two Seated columns, moulded on both faces. */
const beam = (P) => {
  const h = 1.15,
    both = (prof) => {
      const s = prof.map(([o, y]) => [h + o * D, y * D]);
      return [...s, ...s.map(([z, y]) => [-z, y]).reverse()];
    },
    thin = (p) => (P.detail ? p : p.filter((_, i) => i % 3 === 0 || i === p.length - 1));
  for (const [a, b] of [
    [-12, -4.3],
    [-4.1, 4.1],
    [4.3, 12],
  ])
    P.stone({ drift: [(a + b) * 0.01, RISE, 0] }, () => P.beam(both(thin(ARCHI)), a, b, {}));
  P.stone({ drift: [0, RISE + 0.09 * D, 0] }, () => P.beam(both(thin(CORNI)), -12, 12, {}));
  P.use('light', { strength: 0.75 }, () => {
    for (const s of [0, PI])
      P.at({ ry: s }, () =>
        P.quad([-12, 0.76 * D, 0.75], [12, 0.76 * D, 0.75], [12, 1.34 * D, 0.75], [-12, 1.34 * D, 0.75], { edge: [1, 1, 0.4, 0.4] }),
      );
  });
  P.each(6, (i) => {
    for (const s of [0, PI])
      P.at({ p: [(i - 2.5) * 4, 0.79 * D, 0], ry: s }, () =>
        P.at({ p: [0, 0, 0.72], s: D }, () =>
          P.detail
            ? triglyph(RISE / D + 0.03)(P)
            : P.stone({ drift: [0, RISE / D, 0] }, () => P.quad([-0.21, 0, 0.13], [0.21, 0, 0.13], [0.21, 0.5, 0.13], [-0.21, 0.5, 0.13])),
        ),
      );
  });
};
/** Water standing upright in an arched niche 5 m wide, in folds, palest at the foot where it leaves the trough. Faces +z. */
const curtain = (P) => {
  const n = P.detail ? 16 : 6,
    w = 5,
    h = 11.2,
    x = (i) => w * (i / n - 0.5),
    z = (i) => 0.14 * sin(i * 2.6) + 0.05 * sin(i * 1.1 + 1),
    nn = (i) => [-0.55 * cos(i * 2.6), 0.05, 1],
    top = (i) => h + sqrt(max(0, (w * w) / 4 - x(i) ** 2)),
    T = [0, 0.18, 0.5, 1];
  P.use('water', {}, () => {
    for (let i = 0; i < n; i++)
      for (let j = 0; j < 3; j++)
        P.quad(
          ...[
            [i, j],
            [i + 1, j],
            [i + 1, j + 1],
            [i, j + 1],
          ].map(([a, b]) => [x(a), top(a) * T[b], z(a)]),
          { normals: [nn(i), nn(i + 1), nn(i + 1), nn(i)] },
        );
  });
  tint(P, 'water', (x, y) => {
    const t = smooth(0, 9, y + 0.7 * sin(x * 2.3) + 0.4 * sin(x * 5 + 1));
    return [lerp(176, 58, t), lerp(224, 122, t), lerp(219, 128, t), lerp(170, 70, t)];
  });
};
/** One bay of wall seen from outside (+z): jambs, screen, thermal window. */
function bay(A, open, out = 1.6) {
  for (const s of [-1, 1])
    for (const [y0, y1, k] of [
      [YF, 9.6, 0],
      [9.9, YE - 0.3, 0],
      [YE, YS - 0.25, 1],
    ])
      A.stone({ drift: [0, k ? RISE : 0.1, 0] }, () => A.style({ block: 24 }, () => A.block(3.5, y1 - y0, 2.8, { x: s * 13.95, y: y0, b: 0.22 })));
  if (open) {
    for (const s of [-1, 1]) column(A, 'seated', (YE - YF) / 7, [s * 4.2, YF, 0]);
    for (const x of [-8.1, 0, 8.1])
      A.stone({ drift: [0, 0.05, 0] }, () =>
        tile(
          A,
          rect(7.9, out + 1.4, 0.4).map(([a, b]) => [a + x, b + out / 2 - 0.7]),
          YF,
          0,
        ),
      );
  } else {
    // the closed bays: three niches in which water stands up out of a trough and climbs the wall
    const N = [-8, 0, 8].map((x) => archShape(5, 10.4, { x, y: YF + 1.4, n: A.detail ? 12 : 8 }));
    A.stone({ drift: [0, 0.1, 0] }, () =>
      A.style({ block: 24 }, () =>
        A.extrude(
          [
            [-12, YF],
            [12, YF],
            [12, YE - 0.3],
            [-12, YE - 0.3],
          ],
          { depth: 1.5, holes: N.map((o) => o.slice()), b: 0.2 },
        ),
      ),
    );
    for (const x of [-8, 0, 8])
      A.stone({ drift: [0, 0, 0.5] }, () =>
        A.hexa(
          [
            [x - 3.3, YF, 1.7],
            [x + 3.3, YF, 1.7],
            [x + 3.3, YF, 0.95],
            [x - 3.3, YF, 0.95],
          ],
          [
            [x - 3.3, YE - 0.9, 1.5],
            [x + 3.3, YE - 0.9, 1.5],
            [x + 3.3, YE - 0.9, 0.95],
            [x - 3.3, YE - 0.9, 0.95],
          ],
          {
            b: 0.18,
            panel: {
              front: [
                { m: 0.7, c: 0.8, d: 0.25 },
                { m: 0.5, d: -0.12, fret: 1.2, lit: 0.08 },
              ],
            },
          },
        ),
      );
    for (const x of [-8, 0, 8]) A.place('thermae.curtain', curtain, { p: [x, YF + 0.6, -0.35], ry: PI });
    A.stone({ drift: [0, 0.2, 0] }, () => A.block(23.4, 0.95, 2, { y: YF, z: -2.1, c: 0.4, b: 0.09 }));
    A.use('water', { color: AQUA, strength: 0.7 }, () =>
      A.face(
        ring(
          rect(22.6, 1.3, 0.3).map(([x, z]) => [x, z - 2.1]),
          YF + 0.98,
        ),
      ),
    );
  }
  A.place('thermae.beam', beam, { p: [0, YE, 0] });
  A.place('thermae.lunette', lunette, { p: [0, YS, 0] });
}
/** Buttress wall on a pier line. Outside it carries two columns, a Victory and a blade; inside it leans into the hall and becomes a rib. */
function pier(A, x, front) {
  const end = abs(x) > 20 ? Math.sign(x) : 0,
    X = [x - 2.1 - (end < 0 ? 3.2 : 0), x + 2.1 + (end > 0 ? 3.2 : 0)];
  const course = (y0, y1, o0, o1, i0, i1, g = 0, opt = {}) =>
    A.hexa(
      [
        [X[0] - g, y0, o0],
        [X[1] + g, y0, o0],
        [X[1] + g, y0, i0],
        [X[0] - g, y0, i0],
      ],
      [
        [X[0] - g, y1, o1],
        [X[1] + g, y1, o1],
        [X[1] + g, y1, i1],
        [X[0] - g, y1, i1],
      ],
      { b: 0.3, ...opt },
    );
  A.style({ block: 24 }, () => {
    course(YF, 6, 25, 25, 15, 15, 0.35);
    A.stone({ drift: [0, 0.2, 0] }, () =>
      course(
        6.3,
        14.4,
        24.6,
        24.3,
        15.6,
        15.5,
        0,
        A.detail
          ? {
              panel: {
                back: [
                  { m: 0.75, c: 0.6, d: 0.3 },
                  { m: 0.45, d: -0.14, fret: 1.1, lit: 0.08 },
                ],
              },
            }
          : {},
      ),
    );
    A.stone({ drift: [0, 0.4, 0] }, () => course(14.75, YE - 0.3, 24.3, 24, 15.4, 13.6));
  });
  if (end)
    A.at({ p: [end > 0 ? X[1] : X[0], 0, 21.4], ry: (end * PI) / 2 }, () =>
      A.stone({ drift: [0, 0, 0.6] }, () =>
        A.hexa(
          [
            [-2.2, 7.2, 1],
            [2.2, 7.2, 1],
            [2.2, 7.2, 0.45],
            [-2.2, 7.2, 0.45],
          ],
          [
            [-2.2, 21.2, 0.9],
            [2.2, 21.2, 0.9],
            [2.2, 21.2, 0.45],
            [-2.2, 21.2, 0.45],
          ],
          {
            b: 0.14,
            panel: {
              front: [
                { m: 0.5, c: 0.6, d: 0.2 },
                { m: 0.35, d: -0.1, fret: 0.9, lit: 0.12 },
              ],
            },
            face: { back: { glow: 0.6 }, left: { glow: 0.3 }, right: { glow: 0.3 } },
          },
        ),
      ),
    );
  A.at({ p: [x, 0, 16.4] }, () => entablature(A, 4.2, 5.4, D, YE, { n: [0, 0, 1, 0] }));
  if (front) {
    for (const s of [-1, 1]) column(A, 'parted', D, [x + s * 2.9, YF, 26.6]);
    A.at({ p: [x, 0.06, 24] }, () => entablature(A, 8, 7.4, D, YE, { n: [3, 2, 0, 2] }));
    A.stone({ drift: [0, UP, 0] }, () => A.block(3.4, 1.1, 3.2, { x, y: YS - 0.2, z: 26, c: 0.7, b: 0.12 }));
    if (A.detail || !end) A.place('thermae.victory', figure('victory', UP / 8.6), { p: [x, YS + 0.95, 26], s: 8.6 });
  } else A.at({ p: [x + end * 1.6, 0.03, 22] }, () => entablature(A, X[1] - X[0] + 0.4, 4.9, D, YE));
  blade(A, x, end ? 0.84 : 1);
}
/** A figure of the kit, one unit tall, on a stone of its own, so that it climbs with the masonry it stands on. */
const figure = (kind, climb) => (P) => P.stone({ drift: [0, climb, 0] }, () => P[kind].call({ place: (_, shape) => shape(P) }, 1));
/** The buttress goes on above the roof: its inner edge follows the back of the vault, its outer edge leans away, and it thins to a chisel. */
function blade(A, x, k) {
  const S = [
    [
      [18.75, 0],
      [24.1, 0],
      [24.1, 5],
      [18.2, 5],
    ],
    [
      [18.1, 5.4],
      [24.15, 5.4],
      [24.9, 14.2],
      [13.7, 14.2],
    ],
    [
      [13.6, 14.6],
      [24.95, 14.6],
      [26.7, 24],
      [19.6, 24],
    ],
    [
      [19.95, 24.4],
      [26.8, 24.4],
      [28.2, 32],
      [27.7, 34],
      [26.5, 33.2],
    ],
  ];
  const flank = (i) =>
      i ? [{ m: i > 2 ? 0.55 : 0.7, d: 0.3, s: 0.22 }, ...(i > 2 ? [] : [{ m: 0.45, d: -0.14, s: 0.12, fret: 1.1, lit: 0.1 }])] : null,
    edge = (i) => (i ? [{ m: 0.8 - 0.1 * i, d: 0.34, s: 0.1, line: 0.9, color: 'rise' }] : null);
  A.stone({ drift: [0, UP, 0] }, () =>
    A.at({ p: [x, YS, 0] }, () =>
      S.forEach((P, i) => {
        const L = (s) => P.map(([u, y]) => [s * (1.75 - 0.034 * y), y * (i ? k : 1), u]),
          { V, F } = box(L(-1), L(1)),
          f = A.detail ? flank(i) : null;
        A.stone({ drift: [0, 0.5 * (i + 1), 0.45 * i] }, () =>
          A.solid(V, F, { b: A.detail ? 0.34 - 0.03 * i : 0.4, panel: f ? { 0: f, 1: f, 3: edge(i) } : {} }),
        );
      }),
    ),
  );
}

// ------------------------------------------------------------------ vaults
/** One web of a cross vault, springing from the wall at +z and meeting its neighbours on the groins z = |x|. The slabs let go of each other toward the crown. */
function web(A, rnd, open) {
  const n = A.detail ? 4 : 3,
    cuts = [...Array(n + 1).keys()].map((i) => (36 + (54 * i) / n) * DEG),
    g = 1.5,
    q = 0.15,
    O = 5.2,
    zs = [15.75, ...cuts.slice(1, n - 1).map((a) => 16.2 * cos(a) + g), O - 0.15];
  for (const s of [-1, 1])
    for (let i = 0; i < n; i++)
      for (let j = 0; j <= min(i, n - 2); j++) {
        const a0 = cuts[i] + q / R,
          a1 = i < n - 1 ? cuts[i + 1] - q / R : PI / 2 - 1.4 / R,
          z0 = zs[j + 1] + q,
          z1 = zs[j] - (j ? q : 0),
          m = (a0 + a1) / 2;
        const loop = (r) =>
          [
            [a0, z0],
            [a1, z0],
            [a1, z1],
            [a0, z1],
          ].map(([a, z]) => [s * r * cos(a), r * sin(a), z]);
        const S = tidy(cut(box(loop(R), loop(R + T)), [s, 0, -1], -g), 0.5),
          k = i / (n - 1),
          c = j / (n - 2),
          e = open * k ** 2.2 * (0.06 + 1.04 * c * c) * (0.95 + 0.1 * rnd()),
          u = [s * cos(m) * 0.8, 1.15 * sin(m), 0],
          d = 0.3 + 0.7 * e + 0.8 * k;
        slab(
          A,
          S,
          u.map((v) => v * e),
          u.map((v) => v * d),
          { sunk: i === n - 1 ? [{ m: 0.42, c: 0.75, d: 0.5, s: 0.24, line: 0.45 }] : SUNK(A, 0.38), raised: RAISED(A, 0.34, 0.16) },
        );
      }
  // glazing: the crown line is a strip of crystal, never built on
  for (let j = 0; j < n - 1; j++)
    A.stone({ drift: [0, 0.5 + j * 0.6, 0] }, () =>
      A.use('crystal', { color: 'stand', strength: 0.35 }, () =>
        A.at({ p: [0, 0, (zs[j] + zs[j + 1]) / 2] }, () =>
          A.extrude(
            [
              [-1.1, 16.2],
              [0, 15.6],
              [1.1, 16.2],
              [0, 17.6],
            ],
            { depth: zs[j] - zs[j + 1] - 0.4, b: A.detail ? 0.07 : 0 },
          ),
        ),
      ),
    );
  // the last stone of the web has tipped up and let the steam out
  A.stone({ drift: [0, 0.8 * open, 1.1] }, () =>
    A.at({ p: [0, R + 0.5, O - 0.3], rx: 0.5 + 0.28 * open }, () =>
      slab(
        A,
        tidy(
          cut(
            cut(
              box(
                [
                  [-5, 0, 0],
                  [5, 0, 0],
                  [0.45, 0, -4.5],
                  [-0.45, 0, -4.5],
                ],
                [
                  [-5, 1.1, 0],
                  [5, 1.1, 0],
                  [0.45, 1.1, -4.5],
                  [-0.45, 1.1, -4.5],
                ],
              ),
              [1, 0, 0],
              4.3,
            ),
            [-1, 0, 0],
            4.3,
          ),
          0.3,
        ),
        [0, 0, 0],
        [0, 0, 0],
        { sunk: SUNK(A, 0.4, 0.6), raised: RAISED(A, 0.34, 0.5) },
      ),
    ),
  );
}
function vaults(A) {
  const Z = 15.72 * Math.SQRT2;
  BX.forEach((x, b) =>
    A.at({ p: [x, YS, 0] }, () =>
      A.stone({ drift: [0, UP, 0] }, () => {
        const rnd = rng(11 + b * 7),
          open = b === 1 ? 1.45 : 1;
        A.around(4, () => web(A, rnd, open));
        A.around(
          4,
          () => {
            // springers, the corner stones the vault grows from, and groin ribs
            A.stone({ drift: [0, 0.1, 0] }, () =>
              A.rings(
                [
                  [0.3, 0],
                  [0.8, 4.6],
                  [1.9, 7.4],
                  [2.8, 9.1],
                ].map(([k, y], i) => ({
                  y,
                  glow: i ? 0 : 0.6,
                  poly: [
                    [-0.3, Z],
                    [0.3, Z],
                    [k + 0.3, Z - k],
                    [0.55, Z - k * 1.8],
                    [-0.55, Z - k * 1.8],
                    [-k - 0.3, Z - k],
                  ],
                })),
              ),
            );
            const c = [37, 49, 61, 71.5],
              hw = 0.7;
            for (let i = 0; i < 3; i++) {
              const e = [0, 0.1, 0.4][i] * open,
                f = (r) =>
                  [
                    [-hw, c[i] + 0.4],
                    [hw, c[i] + 0.4],
                    [hw, c[i + 1] - 0.4],
                    [-hw, c[i + 1] - 0.4],
                  ].map(([sx, a]) => [sx, r * sin(a * DEG) + e, 1.41421 * r * cos(a * DEG)]);
              A.stone({ drift: [0, 0.35 + e, 0.1] }, () => A.hexa(f(15.2), f(18), { b: 0.15 }));
            }
          },
          { a0: PI / 4 },
        );
        plume(A, 5, R + 1.5, 41, 0.26 * open);
      }),
    ),
  );
  // transverse arches on the pier lines; the crown of each has slipped upward
  for (const x of PX)
    A.at({ p: [x, YS, 0], ry: PI / 2 }, () =>
      A.stone({ drift: [0, UP, 0] }, () =>
        voussoirs(A, {
          r0: 13.9,
          r1: 18.3,
          z0: -1.7,
          z1: 1.7,
          n: A.detail ? 13 : 9,
          b: 0.2,
          gap: 0.09,
          drift: 0.4,
          panel: A.detail ? { bottom: [{ m: 0.42, c: 0.5, d: 0.3, line: 0.5 }], top: [{ m: 0.4, d: 0.2 }] } : {},
          each: (i) => ({ lift: [0, 0.2, 0.7][max(0, 2 - abs(i - (A.detail ? 6 : 4)))] }),
        }),
      ),
    );
}

// ------------------------------------------------------------------ floors
/** A plan polygon moved inward by d, as a loop at height y, counter-clockwise from above. */
const ring = (poly, y, d = 0) => inset2(ccw(poly.map(([x, z]) => [x, -z])), d).map(([x, z]) => [x, y, -z]);
const tile = (A, poly, y, fret = 2.2) => {
  A.loft(
    poly,
    [
      [0, y - 0.42, 0, 0.8],
      [0, y - 0.07],
      [0.07, y, 1],
    ],
    { cap: [false, !fret] },
  );
  if (fret) A.face(ring(poly, y, 0.07), { fret, glow: 0.05 });
};
/** A floor of cut-cornered slabs that hover over light, as Roman bath floors stood on little piers over the furnace. */
function suspensura(A, x0, x1, nx, z0, z1, nz, keep = () => true) {
  const w = (x1 - x0) / nx,
    d = (z1 - z0) / nz,
    g = 0.11,
    c = 0.12 * min(w, d),
    y = YF - 0.46;
  A.use('glow', { strength: 0.3 }, () => A.quad([x0 + 0.3, y, z1 - 0.3], [x1 - 0.3, y, z1 - 0.3], [x1 - 0.3, y, z0 + 0.3], [x0 + 0.3, y, z0 + 0.3]));
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nz; j++) {
      const x = x0 + (i + 0.5) * w,
        z = z0 + (j + 0.5) * d;
      if (!keep(x, z)) continue;
      A.stone({ drift: [0, 0.02 * ((i * 7 + j * 5) % 3), 0] }, () =>
        tile(
          A,
          rect(w - 2 * g, d - 2 * g, c).map(([a, b]) => [a + x, b + z]),
          YF,
        ),
      );
    }
}

// ------------------------------------------------------------------ small things
const lamp = (P) => {
  P.block(1.3, 0.45, 1.3, { c: 0.3, b: P.detail ? 0.06 : 0 });
  P.stone({ drift: [0, 0.2, 0] }, () =>
    P.loft(
      oct(0.42),
      [
        [0.05, 0.6, 0, 1],
        [0, 0.7, 1, 0.5],
        [0.14, 2.1],
        [-0.1, 2.4, 1],
      ],
      { capGlow: [1, 1] },
    ),
  );
  P.stone({ drift: [0, 0.5, 0] }, () => P.crystal({ h: 1.2, r: 0.3, n: 5, y: 2.6, color: 'watch', strength: 0.9, skew: 0.03 }));
};
/** A labrum: the wide shallow bowl of a Roman bath, with its foot taken away. */
const labrum = (P) => {
  const hi = P.detail > 0,
    n = hi ? 12 : 8;
  P.block(2.6, 0.6, 2.6, { c: 0.6, b: hi ? 0.1 : 0 });
  P.use('glow', { strength: 0.6 }, () =>
    P.loft(
      oct(0.5),
      [
        [0, 0.6],
        [0, 0.95],
      ],
      { cap: [false, false] },
    ),
  );
  P.stone({ drift: [0, 0.4, 0] }, () => {
    P.loft(
      ngon(n, 1),
      hi
        ? [
            [0.7, 0.95, 0, 0.8],
            [0.95, 1.05, 1],
            [1.9, 1.6],
            [2.35, 2.2],
            [2.4, 2.4, 1],
            [2.3, 2.5, 1],
            [2.05, 2.42],
          ]
        : [
            [0.8, 0.95, 0, 0.8],
            [1.9, 1.6],
            [2.4, 2.45],
            [2.05, 2.42],
          ],
      { scale: true, cap: [true, false] },
    );
    P.use('water', { color: POOL, strength: 0.5 }, () => P.face(ring(ngon(n, 2.08), 2.44)));
  });
};
const bench = (P) => {
  const b = P.detail ? 0.05 : 0;
  for (const x of [-1.5, 1.5]) P.block(0.7, 0.42, 1, { x, b });
  P.stone({ drift: [0, 0.25, 0] }, () => P.block(4.6, 0.26, 1.3, { y: 0.52, c: 0.2, b }));
};

// ------------------------------------------------------------------ the natatio
function natatio(A) {
  const line = [
    [-56.7, 31],
    [-56.7, 56.7],
    [-49.7, 63.7],
    [49.7, 63.7],
    [56.7, 56.7],
    [56.7, 31],
  ];
  const rim = (sec, o) => A.run(line, sec, { closed: false, gap: 0.22, len: A.detail ? 9.2 : 25, ...o });
  rim(
    [
      [-1.7, 0.2],
      [1.7, 0.2],
      [1.7, 1.18],
      [1.58, 1.3],
      [-1.35, 1.3],
      [-1.7, 1.12],
    ],
    { lift: 0.03, drift: 0.12, edges: [0, 0, 1, 0, 1, 0] },
  );
  rim(
    [
      [1.9, 0],
      [3, 0],
      [3, 0.8],
      [2.9, 0.9],
      [1.9, 0.9],
    ],
    { lift: 0.02, drift: 0.2, edges: [0, 0, 1, 0, 0] },
  );
  rim(
    [
      [3.2, -0.1],
      [4.3, -0.1],
      [4.3, 0.4],
      [4.2, 0.5],
      [3.2, 0.5],
    ],
    { edges: [0, 0, 1, 0, 0] },
  );
  A.use('glow', { strength: 0.55 }, () =>
    A.run(
      line,
      [
        [-1.95, 0.99],
        [-1.6, 0.99],
        [-1.6, 1.07],
        [-1.95, 1.07],
      ],
      { closed: false, gap: 0 },
    ),
  );
  A.use('water', { color: POOL, strength: 0.4 }, () =>
    A.face(
      ring(
        [
          [-55.4, 30.4],
          [-55.4, 56.2],
          [-49.2, 62.4],
          [49.2, 62.4],
          [55.4, 56.2],
          [55.4, 30.4],
        ],
        0.97,
      ),
    ),
  );
  // three flights go down into the water, between plinths that carry the pier lines out to its edge
  for (const x of BX) A.at({ p: [x, 0, 0] }, () => A.stairs({ w: 24.4, n: 7, rise: 0.4, run: 0.86, y: 0.8, z: 36.4 }));
  for (const x of PX)
    A.at({ p: [x, 0, 0] }, () => {
      A.style({ block: 24 }, () => {
        A.block(10.6, 3.6, 4.2, { y: 0, z: 32.6, c: 0.9, b: 0.16 });
        A.block(8.6, 2.1, 3, { y: 0, z: 36.5, c: 0.9, b: 0.16 });
      });
      A.place('thermae.labrum', labrum, { p: [0, 3.6, 32.7] });
    });
  // the crossing: hard light over the water, the only straight way in
  for (let i = 0; i < 9; i++)
    A.lightSlab(
      rect(6.4, 2.3, 0.5).map(([x, z]) => [x, z + 38.6 + i * 2.75]),
      1.16,
      1.3,
      { strength: 0.5, border: 0.22 },
    );
  for (const s of [-1, 1])
    for (const [x, z, y] of [
      [5.4, 63.7, 1.3],
      [48.2, 63.7, 1.3],
    ])
      A.place('thermae.lamp', lamp, { p: [s * x, y, z] });
}

// ------------------------------------------------------------------ the plunge pool
/** The round pool in the middle of the hall: eight kerbs, eight treads, and the hole in the floor they leave. */
function plunge(A) {
  const t = tan(PI / 8),
    arc = (r0, r1, g) => [
      [-r1 * t + g, r1],
      [r1 * t - g, r1],
      [r0 * t - g, r0],
      [g - r0 * t, r0],
    ],
    seat = (r0, r1, y0, y1, b) =>
      A.hexa(
        arc(r0, r1, 0.09).map(([x, z]) => [x, y0, z]),
        arc(r0, r1, 0.09).map(([x, z]) => [x, y1, z]),
        { b, face: { bottom: { glow: 0.5 } } },
      );
  A.around(8, () => {
    A.stone({ drift: [0, 0.3, 0.1] }, () => seat(5.6, 7.1, YF - 0.3, YF + 0.86, A.detail ? 0.1 : 0));
    A.stone({ drift: [0, 0.1, 0.1] }, () => seat(7.35, 8.3, YF - 0.4, YF + 0.42, A.detail ? 0.08 : 0));
  });
  A.use('water', { color: POOL, strength: 0.8 }, () => A.face(ring(ngon(8, 5.75), YF + 0.5)));
  A.use('glow', { strength: 0.35 }, () => A.face(ring(rect(15.6, 15.6), YF - 0.5)));
  for (const a of [0, 1, 2, 3])
    A.at({ ry: (a * PI) / 2 }, () => {
      tile(
        A,
        [
          [7.85, 7.85],
          [7.85, 4.2],
          [4.2, 7.85],
        ],
        YF,
        0,
      );
      if (!A.detail && a % 2 === 0)
        tile(
          A,
          rect(15.8, 7.6, 1.6).map(([x, z]) => [x, z + 12]),
          YF,
        );
    });
  for (const s of [-1, 1])
    for (const [x, z] of [
      [18, 13.6],
      [54, 13.6],
    ])
      for (const e of [-1, 1]) A.place('thermae.bench', bench, { p: [s * x, YF, e * z] });
}

// ------------------------------------------------------------------ the wings
/** Panels of a dome between the angles a0 and a1 (0 = +z), letting go toward the top. */
function conch(A, { R: r, t, y, gores, rows, p0, p1, a0, a1, up = [], sunk, raised }) {
  const P = (q, a, p) => [sin(a) * cos(p) * q, y + sin(p) * q, cos(a) * cos(p) * q],
    g = 0.1;
  for (let i = 0; i < gores; i++)
    for (let j = 0; j < rows; j++) {
      const u0 = lerp(a0, a1, i / gores),
        u1 = lerp(a0, a1, (i + 1) / gores),
        v0 = lerp(p0, p1, j / rows) + g / r,
        v1 = lerp(p0, p1, (j + 1) / rows) - g / r,
        m = (u0 + u1) / 2,
        k = (v0 + v1) / 2,
        w = (v) => g / r / cos(v),
        e = up[j] || 0,
        n = P(1, m, k);
      n[1] -= y;
      const loop = (q) => [P(q, u0 + w(v0), v0), P(q, u1 - w(v0), v0), P(q, u1 - w(v1), v1), P(q, u0 + w(v1), v1)];
      slab(
        A,
        box(loop(r), loop(r + t)),
        n.map((v) => v * e),
        n.map((v) => v * (0.3 + e + 0.3 * j)),
        { sunk, raised },
      );
    }
}
function wing(A, s) {
  const hi = A.detail > 0,
    X = (x) => s * x,
    yS = 14.8;
  A.style({ block: 26 }, () =>
    A.loft(
      rect(40.4, 50, 3).map(([x, z]) => [x + X(81), z + 1]),
      [
        [0, -0.3],
        [0, 2.9],
        [0.3, 3.1, 1],
      ],
      { cap: [false, true] },
    ),
  );
  const x0 = min(X(60.2), X(100.8));
  suspensura(A, x0, x0 + 40.6, hi ? 6 : 4, -9.5, 25.4, hi ? 5 : 3);
  A.at({ p: [X(75.6), 0, 0] }, () => A.stairs({ w: 27, n: 9, rise: 0.4, run: 0.8, z: 33.3 }));
  // the screen: Seated columns toward the pool and round the outer side
  for (let i = 0; i < 4; i++) column(A, 'seated', DW, [X(66.4 + i * 6.6), YF, 21.4]);
  for (let i = 0; i < 3; i++) column(A, 'seated', DW, [X(96.2), YF, 10.2 - i * 6.6]);
  const opt = (n) => ({ n, rise: ORDERS.seated.rise, light: 0.7 });
  A.at({ p: [X(75.7), 0, 21.4] }, () => entablature(A, 31, 1.9, DW, YW, opt([hi ? 11 : 7, 0, 0, 0])));
  A.at({ p: [X(96.2), -0.03, 3.2] }, () => entablature(A, 1.9, 24.6, DW, YW, opt(s > 0 ? [0, hi ? 9 : 5, 0, 0] : [0, 0, 0, hi ? 9 : 5])));
  // the pavilion that stops the long front
  A.at({ p: [X(96), 0, 20.2] }, () => {
    const P = [
      { m: 1.1, c: 1, d: 0.35 },
      { m: 0.7, d: -0.14, fret: 1.3, lit: 0.1 },
    ];
    A.style({ block: 24 }, () => {
      A.block(9.4, 2.2, 9.4, { y: YF, c: 1, b: 0.18 });
      A.stone({ drift: [0, 0.2, 0] }, () => A.block(8.2, YW - YF - 2.8, 8.2, { y: YF + 2.5, b: 0.5, panel: hi ? P : [P[0]] }));
    });
    entablature(A, 8, 8, DW, YW, opt([3, s > 0 ? 3 : 0, 0, s > 0 ? 0 : 3]));
    A.stone({ drift: [0, 0.7, 0] }, () => A.block(7.6, 1.3, 7.6, { y: 22.3, c: 1.1, b: 0.18, taper: 0.4, panelTop: [{ m: 0.6, c: 0.7, d: -0.25 }] }));
    A.stone({ drift: [0, 0.9, 0] }, () => A.block(3.6, 1, 3.6, { y: 24.1, c: 0.7, b: 0.12 }));
    A.place('thermae.vigil', figure('vigil', 1.1 / 7.6), { p: [0, 25.3, 0], s: 7.6 });
  });
  // the exedra: a half dome over a bench, open to the court and to the morning
  A.at({ p: [X(79.4), 0, -9.4] }, () => {
    const E = { a0: PI / 2, a1: PI * 1.5, seg: 8, edges: sectionEdges };
    A.style({ block: 24 }, () => {
      for (const [y0, y1, r] of [
        [YF, 5, 12.4],
        [5.25, 9.4, 12],
        [9.65, 13.4, 12],
      ])
        A.stone({ drift: [0, y0 * 0.02, 0] }, () => A.revolve(section(9.8, r, y0, y1, 0.14), E));
    });
    A.stone({ drift: [0, 0.4, 0] }, () =>
      A.revolve(
        [
          [9.4, 13.65],
          [12.4, 13.65],
          [12.4, 14.5],
          [9, 14.5],
          [9, 14.1],
          [9.4, 13.95],
        ],
        { ...E, edges: [0, 0, 0, 0, 1, 1] },
      ),
    );
    A.stone({ drift: [0, 0.3, 0] }, () => A.revolve(section(7.6, 9.2, YF + 0.45, YF + 0.8, 0.07), E));
    for (let i = -2; i <= 2; i++)
      A.at({ ry: PI + i * 0.56 }, () =>
        A.at({ p: [0, YF + 1.8, 9.45] }, () =>
          A.stone({ drift: [0, 0, -0.3] }, () =>
            A.hexa(
              [
                [2, 0, -0.35],
                [-2, 0, -0.35],
                [-2, 0, 0.1],
                [2, 0, 0.1],
              ],
              [
                [2, 7.4, -0.35],
                [-2, 7.4, -0.35],
                [-2, 7.4, 0.1],
                [2, 7.4, 0.1],
              ],
              { b: 0.09 },
            ),
          ),
        ),
      );
    A.stone({ drift: [0, 0.5, 0] }, () => {
      conch(A, {
        R: 9.8,
        t: 1.2,
        y: yS,
        gores: hi ? 8 : 6,
        rows: hi ? 3 : 2,
        p0: 0.02,
        p1: 1.4,
        a0: PI / 2,
        a1: PI * 1.5,
        up: [0, 0.1, 0.5],
        sunk: SUNK(A, 0.36, 0.4),
        raised: RAISED(A, 0.3, 0.3),
      });
      A.at({ p: [0, yS, 1.5] }, () =>
        voussoirs(A, {
          r0: 9.8,
          r1: 12.2,
          z0: -1.4,
          z1: 1,
          n: hi ? 13 : 9,
          gap: 0.06,
          b: hi ? 0.12 : 0,
          each: (i) => (i === (hi ? 6 : 4) ? { mat: 'crystal', key: 0.4 } : {}),
        }),
      );
    });
    for (const e of [-1, 1])
      A.style({ block: 24 }, () => {
        A.block(4, yS - YF - 0.4, 3.6, { x: e * 12.1, y: YF, z: 1.4, b: 0.3 });
        A.stone({ drift: [0, 0.4, 0] }, () => A.block(2.8, 21.8 - yS, 3, { x: e * 14.2, y: yS, z: 1.2, b: 0.3 }));
      });
  });
  A.place('thermae.labrum', labrum, { p: [X(79.4), YF, -11.2], s: 1.3 });
  for (const [x, z, h] of [
    [70, 15.2, 11.5],
    [88.4, 15.2, 12.5],
    [69.6, 7, 12.5],
    [88.6, 7, 11],
  ])
    A.tree(h, [X(x), YF, z], { seed: (x + z * s) | 0 });
}

// ------------------------------------------------------------------ the caldarium
function caldarium(A) {
  const hi = A.detail > 0,
    N = 16,
    a = PI / N,
    yC = 18.2,
    yD = 20.8;
  A.style({ block: 26 }, () =>
    A.loft(
      ngon(N, 25.5),
      [
        [0, -0.3],
        [0, 2.9],
        [0.3, 3.1, 1],
      ],
      { cap: [false, true] },
    ),
  );
  A.around(N, (i) => {
    if (i % 2)
      A.stone({ drift: [0, 0.15, 0.3] }, () =>
        A.style({ block: 24 }, () =>
          A.hexa(
            [
              [-4.5, YF, 21.4],
              [4.5, YF, 21.4],
              [3.55, YF, 18.3],
              [-3.55, YF, 18.3],
            ],
            [
              [-4.2, yC - 0.3, 20.8],
              [4.2, yC - 0.3, 20.8],
              [3.55, yC - 0.3, 18.3],
              [-3.55, yC - 0.3, 18.3],
            ],
            {
              b: 0.3,
              panel: {
                front: [
                  { m: 0.9, c: 0.9, d: 0.35 },
                  { m: 0.6, d: -0.14 },
                ],
                back: [{ m: 0.8, c: 0.8, d: 0.4 }],
              },
            },
          ),
        ),
      );
    else if (i)
      A.at({ p: [0, 0, 19.5] }, () => {
        const o = archShape(4.4, 7.6, { y: 6, n: hi ? 12 : 8 });
        A.style({ block: 24 }, () =>
          A.extrude(
            [
              [-3.4, YF],
              [3.4, YF],
              [3.4, yC - 0.3],
              [-3.4, yC - 0.3],
            ],
            { depth: 2, holes: [o], b: 0.16 },
          ),
        );
        A.lightPane(
          o.map(([x, y]) => [x, y, -0.2]),
          { color: GLASS, strength: 0.36, border: 0.3, two: true },
        );
      });
    else
      A.at({ p: [0, 0, 19.5] }, () =>
        A.style({ block: 24 }, () =>
          A.extrude(
            [
              [-3.4, YF - 0.45],
              [3.4, YF - 0.45],
              [3.4, yC - 0.3],
              [-3.4, yC - 0.3],
            ],
            { depth: 2, holes: [archShape(5, 7.6, { y: YF - 0.2, n: hi ? 12 : 8 })], b: 0.16 },
          ),
        ),
      );
  });
  A.around(
    8,
    () =>
      A.stone({ drift: [0, 0.3, 0.5] }, () => {
        const L = (s) =>
            [
              [22, YF],
              [24.7, YF],
              [26.4, 18],
              [26.6, 27.4],
              [25.9, 26.8],
              [23.5, 18],
            ].map(([z, y]) => [s * (1.05 - 0.024 * y), y, z]),
          { V, F } = box(L(-1), L(1));
        A.solid(V, F, { b: hi ? 0.2 : 0, panel: hi ? { 0: [{ m: 0.5, d: 0.16, s: 0.12 }], 1: [{ m: 0.5, d: 0.16, s: 0.12 }] } : {} });
      }),
    { a0: 2 * a },
  );
  // two courses of cornice, inside and out; then a stepped ring that keeps clear of the dome, so that the dome floats on a line of light
  const C = (r, q, k, y0, y1, e) =>
    A.around(N, () => {
      const w = tan(a) * 0.985;
      A.stone({ drift: [0, 0.5 + k * 0.25, 0.3] }, () =>
        A.hexa(
          [
            [-r * w, y0, r],
            [r * w, y0, r],
            [q * w, y0, q],
            [-q * w, y0, q],
          ],
          [
            [-(r + e) * w, y1, r + e],
            [(r + e) * w, y1, r + e],
            [q * w, y1, q],
            [-q * w, y1, q],
          ],
          { b: 0.12, face: { bottom: { glow: 0.4 } } },
        ),
      );
    });
  C(21.2, 17.6, 0, yC, yC + 1.1, 0.2);
  C(22, 16.8, 1, yC + 1.35, yC + 2.4, 0.6);
  A.around(N, () =>
    A.stone({ drift: [0, 1, 0.3] }, () => {
      A.revolve(
        [
          [19.4, 20.85],
          [21.6, 20.85],
          [21.4, 22],
          [21.2, 22.2],
          [20.5, 22.2],
          [20.35, 23.2],
          [20.15, 23.4],
          [19.4, 23.4],
        ],
        { a0: -a + 0.003, a1: a - 0.003, seg: 1, edges: [0, 0, 1, 0, 0, 1, 0, 0] },
      );
      A.use('glow', { strength: 0.55 }, () => {
        const z = 18.9,
          w = z * tan(a);
        A.quad([w, 20.95, z], [-w, 20.95, z], [-w, 22, z], [w, 22, z]);
      });
    }),
  );
  A.stone({ drift: [0, 1.2, 0] }, () =>
    hi
      ? A.dome({
          R: 17.6,
          t: 1.5,
          y: yD,
          gores: 16,
          rows: 3,
          phi0: 0.06,
          phi1: 1.14,
          gap: 0.03,
          light: 0.7,
          spread: 0.6,
          lift: (i, j) => [0, 0.3, 1.5][j] * (1 + 0.2 * sin(i * 2.4 + j)),
        })
      : conch(A, {
          R: 17.6,
          t: 1.5,
          y: yD,
          gores: 12,
          rows: 3,
          p0: 0.06,
          p1: 1.14,
          a0: 0,
          a1: 2 * PI,
          up: [0, 0.3, 1.5],
          sunk: SUNK(A, 0.6),
          raised: RAISED(A, 0.5, 0.3),
        }),
  );
  // the hot pool, and the steam that leaves by the eye
  A.stone({}, () => A.revolve(section(10.6, 12.6, 3.1, 4.1, 0.1), { seg: N, a0: a, a1: a + 2 * PI, edges: sectionEdges }));
  A.around(N, () =>
    A.stone({ drift: [0, 0.1, 0] }, () =>
      tile(
        A,
        [
          [-12.8 * tan(a) + 0.1, 12.8],
          [12.8 * tan(a) - 0.1, 12.8],
          [18.2 * tan(a) - 0.1, 18.2],
          [0.1 - 18.2 * tan(a), 18.2],
        ],
        YF,
        1.6,
      ),
    ),
  );
  A.use('glow', { strength: 0.3 }, () => A.face(ring(ngon(N, 20), 3.12)));
  A.use('water', { strength: 0.9 }, () => A.face(ring(ngon(N, 10.8), 3.9)));
  plume(A, 6, 37, 78, 0.4);
  for (let i = 0; i < 3; i++)
    A.stone({ drift: [0, 0.1, 0] }, () =>
      tile(
        A,
        rect(10.8, 3.9, 0.5).map(([x, z]) => [x, z + 20.4 + i * 4.05]),
        YF,
        i % 2 ? 0 : 1.3,
      ),
    );
}

// ------------------------------------------------------------------ water that has forgotten which way is down
/** A closed smooth surface of unit size: f(i, j) is a point for the angle i of n and the row j of m; rows 0 and m are the poles. */
function skin(P, n, m, f) {
  const nrm = (i, j) => {
    const e = 0.05,
      u = vec.sub(f(i + e, j), f(i - e, j)),
      v = vec.sub(f(i, min(m, j + e)), f(i, max(0, j - e))),
      c = vec.cross(u, v);
    return hypot(...c) > 1e-7 ? vec.norm(c) : [0, j ? 1 : -1, 0];
  };
  for (let j = 0; j < m; j++)
    for (let i = 0; i < n; i++) {
      const q =
        j === 0
          ? [
              [i, 0],
              [i + 1, 1],
              [i, 1],
            ]
          : j === m - 1
            ? [
                [i, j],
                [i + 1, j],
                [i, m],
              ]
            : [
                [i, j],
                [i + 1, j],
                [i + 1, j + 1],
                [i, j + 1],
              ];
      P.face(
        q.map((k) => f(...k)),
        { normals: q.map((k) => nrm(...k)) },
      );
    }
}
/** A drop of radius 1. It is a lens, so it holds the world upside down: the lacus hangs in its upper half, the sky lies in the lower and gathers there. */
const drop = (big) => (P) => {
  const n = !P.detail ? 14 : big ? 28 : 20,
    m = !P.detail ? 9 : big ? 16 : 11;
  P.use('water', {}, () =>
    skin(P, n, m, (i, j) => {
      const a = (2 * PI * i) / n,
        q = (2 * j) / m - 1,
        p = (PI / 2) * q * abs(q) ** 0.35,
        c = cos(p),
        k = 1 + 0.018 * sin(2 * a + 1) * c * c + 0.022 * sin(2 * p + a) * c + 0.007 * sin(4 * a - 3 * p) * c * c;
      return [sin(a) * c * k, sin(p) * k, cos(a) * c * k];
    }),
  );
  const sky = [
      [156, 206, 204, 130],
      [228, 250, 246, 185],
    ],
    lacus = [
      [80, 176, 166, 130],
      [28, 90, 96, 45],
    ];
  tint(P, 'water', (x, y, z) => {
    const a = Math.atan2(x, z),
      v = y + 0.05 * sin(3 * a + 1) + 0.03 * sin(7 * a),
      h = smooth(-0.2, 0.02, v),
      u = smooth(0, 0.93, v),
      b = smooth(-0.05, -0.9, v) * 0.85 + 0.15 * sin(2 * a + 5 * v) ** 2;
    return [0, 1, 2, 3].map((k) => lerp(lerp(sky[0][k], sky[1][k], b), lerp(lacus[0][k], lacus[1][k], u), h));
  });
};
/** The end of a thread, where water lets go of water: a horn of radius 1 at y = 0, drawn out to a point at y = 1, coloured from the water it leaves to the pale of the thread. */
const horn = (from) => (P) => {
  const n = P.detail ? 8 : 6,
    m = P.detail ? 9 : 5,
    to = [186, 232, 226, 150];
  P.use('water', {}, () =>
    wall(
      P,
      n,
      m,
      (i, j) => {
        const a = (2 * PI * i) / n,
          t = (j / m) ** 2.4,
          r = 0.055 * (1 - t ** 3) + 0.945 * (1 - t ** 0.36) ** 2.6,
          w = 0.16 * sin(7 * t) * t;
        return [sin(a) * r + w, t, cos(a) * r + w * 0.6];
      },
      1.6,
    ),
  );
  tint(P, 'water', (x, y) => from.map((c, k) => lerp(c, to[k], smooth(0, 0.25, y))));
};
/** An open smooth tube. Its normals tip upward by k at the foot. */
const wall = (P, n, m, f, k = 0) => {
  for (let j = 0; j < m; j++)
    for (let i = 0; i < n; i++) {
      const o = (i, j) => {
        const a = (2 * PI * i) / n;
        return [sin(a), k * (1 - j / m) ** 2 + 0.05, cos(a)];
      };
      P.quad(f(i, j), f(i + 1, j), f(i + 1, j + 1), f(i, j + 1), { normals: [o(i, j), o(i + 1, j), o(i + 1, j + 1), o(i, j + 1)] });
    }
};
const bead = (P) => {
  const n = P.detail ? 6 : 4,
    m = P.detail ? 4 : 2;
  P.use('water', { color: '#c4e8e3', strength: 0.5 }, () =>
    skin(P, n, m, (i, j) => {
      const a = (2 * PI * i) / n,
        p = PI * (j / m - 0.5);
      return [sin(a) * cos(p), sin(p), cos(a) * cos(p)];
    }),
  );
};
/** One ring of ripples, a low ridge of radius 1. */
const ripple = (P) => {
  const n = P.detail ? 18 : 12,
    f = (r, y, i) => [sin((2 * PI * i) / n) * r, y, cos((2 * PI * i) / n) * r];
  P.use('water', { color: '#7fbcba', strength: 0.35 }, () => {
    for (let i = 0; i < n; i++) {
      P.quad(f(1.07, -1, i), f(1.07, -1, i + 1), f(1, 1, i + 1), f(1, 1, i));
      P.quad(f(1, 1, i), f(1, 1, i + 1), f(0.93, -1, i + 1), f(0.93, -1, i));
    }
  });
};
/** Radius, height, centre and size of the loop, where on it (degrees), sense of turning. Four over the natatio, in pairs that leave the axis empty; two in the hall, which begin on it, one above the other; one is the lens in the eye of the caldarium. */
const DROPS = [
  [9, 15.6, -31, 49, 11, 4, 200, 1],
  [3.4, 31.5, -31, 49, 15, 5, 20, 1],
  [6, 25, 31, 49, 12, 5, 330, -1],
  [4.2, 12.4, 31, 49, 14, 5, 150, -1],
  [3.4, 15.6, 0, 0, 2.9, 2.9, 270, -1],
  [3, 24, 0, 0, 2.9, 2.9, 90, -1],
  [4.8, 41, 0, CZ, 0, 0, 0, 1],
];
/** Beads on the threads, a little over 2 m apart: which drop they rise to, and where in the queue. */
const BEADS = DROPS.flatMap(([r, y], i) => {
  const n = round((y - r) / 2.25);
  return [...Array(n).keys()].map((k) => [i, (k + 0.35 * sin(k * 5)) / n]);
});
/** Drop i at t seconds: centre, radius, the level its thread rises from, and the length of the thread. Each is one slice of a ball in four dimensions: along w it swells or dwindles. */
function dropAt(i, t, w) {
  const [r0, y0, cx, cz, ax, az, a0, c] = DROPS[i],
    a = a0 * DEG + c * t * 0.006,
    y = y0 + 0.05 * r0 * sin(t * 0.21 + i * 2.1),
    r = r0 * sqrt(max(0, 1 - 0.55 * ((w - 0.5 * c) ** 2 - 0.25)));
  const y1 = i < 4 ? 0.97 : i < 6 ? YF + 0.5 : 3.9;
  return { x: cx + ax * cos(a), y, z: cz + az * sin(a), r, y1, h: y - r * 0.95 - y1 };
}
function waters(A) {
  const all = [0, 1, 2, 3, 4, 5, 6],
    each = (key, shape, list, fn) =>
      A.mover('thermae.' + key, shape, list.length, (k, t, m, { w }) => {
        const i = list[k],
          d = dropAt(i, t, w);
        return d.r < 0.1 ? false : fn(d, t, m, i, k);
      });
  const put = (m, x, y, z, k, h, a = 0) => m.set(k * cos(a), 0, k * sin(a), x, 0, h, 0, y, -k * sin(a), 0, k * cos(a), z, 0, 0, 0, 1);
  for (const [key, list] of [
    ['drop', [0, 2]],
    ['droplet', [1, 3, 4, 5, 6]],
  ])
    each(key, drop(key === 'drop'), list, ({ x, y, z, r }, t, m, i) => {
      const q = (j) => r * (1 + 0.032 * sin(t * (0.9 + 0.13 * j) + i * 1.7 + j * 2.1));
      m.makeRotationY(t * 0.05 + i).scale({ x: q(0), y: q(1), z: q(2) });
      m.setPosition(x, y, z);
    });
  each('horn', horn([44, 106, 112, 100]), all, (d, t, m) =>
    put(m, d.x, d.y1 - 0.02, d.z, d.r * 0.3 * (1 + 0.06 * sin(t * 1.3)), 0.46 * d.h, t * 0.7),
  );
  each('neck', horn([224, 248, 244, 170]), all, (d, t, m) => {
    const q = d.r * 0.36;
    m.set(q, 0, 0, d.x, 0, -0.36 * d.h, 0, d.y - d.r * 0.935, 0, 0, -q, d.z, 0, 0, 0, 1);
  });
  each(
    'bead',
    bead,
    BEADS.map((b) => b[0]),
    (d, t, m, i, k) => {
      const q = ((t * 1.5) / d.h + BEADS[k][1]) % 1,
        r = (0.16 + 0.018 * d.r) * (0.65 + 0.7 * ((k * 0.618) % 1)) * sin(PI * q) ** 0.3;
      put(m, d.x, d.y1 + d.h * q, d.z, r, 1.2 * r);
    },
  );
  // rings on the pool run inward, toward the foot of the thread, and climb it: a drip seen backwards
  each('ripple', ripple, [...all, ...all], (d, t, m, i, k) => {
    const q = (t * 0.1 + (k > 6 ? 0.5 : 0) + i * 0.37) % 1;
    put(m, d.x, d.y1 + lerp(-0.075, 0.03, q), d.z, lerp(min(5.2, 1.6 + 0.6 * d.r), 0.5, q), 0.06);
  });
}

export function build(A) {
  const hi = A.detail > 0;
  // --- stylobate and floors
  A.style({ block: 26 }, () =>
    A.loft(
      rect(121, 54.6, 3).map(([x, z]) => [x, z + 3]),
      [
        [0, -0.3],
        [0, 2.9],
        [0.3, 3.1, 1],
      ],
      { cap: [false, true] },
    ),
  );
  suspensura(A, -56, 56, hi ? 14 : 7, -16, 16, hi ? 4 : 2, (x, z) => abs(x) > 8 || (hi && abs(z) > 8));
  plunge(A);
  suspensura(A, -60, 60, hi ? 14 : 8, 19.4, 30.2, hi ? 2 : 1);
  natatio(A);
  // --- the hall: walls, buttresses, vaults
  for (const f of [0, 1])
    A.at({ ry: f * PI }, () => {
      for (const x of BX) A.at({ p: [x, 0, WALL] }, () => bay(A, !f || !x));
      for (const x of PX) pier(A, x, !f);
    });
  for (const s of [-1, 1]) A.at({ p: [s * 57.6, 0, 0], ry: (s * PI) / 2 }, () => bay(A, true, 2.3));
  vaults(A);
  for (const s of [-1, 1]) wing(A, s);
  A.at({ p: [0, 0, CZ] }, () => caldarium(A));
  waters(A);
  A.mark('forecourt', [0, 1.7, 76]);
  A.mark('crossing', [0, 3, 58]);
  A.mark('hall', [-13, YF + 1.8, 9]);
  A.mark('vault', [-36, YF + 1.8, 9]);
  A.mark('caldarium', [4, YF + 1.8, CZ + 13.5]);
  A.mark('court', [84, YF + 1.8, 12]);
}

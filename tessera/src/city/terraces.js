// The ground: the Forum, eight precinct terraces, their paving, kerbs, walls and hanging roots.
// Paving is one Ammann-Beenker tiling per scale, shared by every terrace: each terrace is a window onto it.
import { abTiles } from '../kit/tiling.js';
import { ccw, inset2, oct, rect, rng, lerp } from '../kit/solids.js';
import { SLOTS, STAR, EDGE, forumPoly, precinctPoly } from './plan.js';

const { sin, cos, PI, hypot, abs, max } = Math;

/** Clip a convex polygon by a convex window (both counter-clockwise, 2D). */
function clip(p, win) {
  for (let i = 0; i < win.length && p.length; i++) {
    const a = win[i],
      b = win[(i + 1) % win.length],
      ex = b[0] - a[0],
      ey = b[1] - a[1],
      side = (q) => ex * (q[1] - a[1]) - ey * (q[0] - a[0]),
      out = [];
    for (let k = 0; k < p.length; k++) {
      const c = p[k],
        d = p[(k + 1) % p.length],
        sc = side(c),
        sd = side(d);
      if (sc >= 0) out.push(c);
      if (sc * sd < 0) {
        const t = sc / (sc - sd);
        out.push([lerp(c[0], d[0], t), lerp(c[1], d[1], t)]);
      }
    }
    p = out;
  }
  return p;
}
const cleanup = (p, e = 0.25) =>
  p.filter((q, i) => {
    const r = p[(i + 1) % p.length];
    return hypot(q[0] - r[0], q[1] - r[1]) > e;
  });
const area = (p) => {
  let s = 0;
  for (let i = 0; i < p.length; i++) {
    const a = p[i],
      b = p[(i + 1) % p.length];
    s += a[0] * b[1] - b[0] * a[1];
  }
  return abs(s) / 2;
};

/** Lay tiles inside a window polygon [[x,z]..] at height y. hole(x,z) true = leave out. */
function pave(A, tiles, win, y, { gap = 0.15, thick = 0.5, bevel = 0.09, hole = null, accent = true } = {}) {
  const W = ccw(win.map(([x, z]) => [x, -z]));
  for (const t of tiles) {
    if (hole && hole(t.center[0], t.center[1])) continue;
    let p = ccw(t.corners.map(([x, z]) => [x, -z]));
    const whole = area(p);
    p = cleanup(clip(p, W));
    if (p.length < 3) continue;
    const cut = area(p) < whole * 0.999;
    if (area(p) < whole * 0.06) continue;
    const q = inset2(p, gap).map(([x, z]) => [x, -z]);
    const boss = accent && !cut && t.kind === 'square' && t.depth > 0.62,
      dy = t.kind === 'square' ? 0.06 : 0,
      s = hypot(t.corners[0][0] - t.corners[1][0], t.corners[0][1] - t.corners[1][1]);
    const scored = A.detail && area(p) > whole * 0.6 && (t.kind === 'square' || t.depth > 0.12);
    A.style({ strength: t.kind === 'square' ? 1 : 0.8 }, () =>
      A.stone({ span: [t.w0, t.w1], pivot: [t.center[0], y - 0.2, t.center[1]], drift: [0, 0, 0] }, () =>
        A.loft(
          q,
          A.detail
            ? [
                [0, y - thick],
                [0, y - bevel + dy],
                [bevel, y + dy, 1],
              ]
            : [
                [0, y - thick],
                [0, y + dy, 1],
              ],
          {
            cap: [false, true],
            capPanel: !boss
              ? scored
                ? [t.kind === 'square' ? { m: s * 0.07, d: 0.05, s: 0.05, fret: s * 0.16, lit: 0.1 } : { m: s * 0.06, d: 0, fret: s * 0.24 }]
                : null
              : A.detail
                ? [
                    { m: s * 0.1, c: s * 0.13, d: s * 0.035, line: 0.5 },
                    { m: s * 0.1, d: -s * 0.02, fill: 'pyramid', apex: s * 0.05 },
                  ]
                : [{ m: s * 0.1, c: s * 0.13, d: s * 0.035, line: 0.5 }],
          },
        ),
      ),
    );
  }
}

// kerb: a chamfered block with a sunk panel, about 9 m long, as at the edge of every terrace
const kerb = (L) => (P) => {
  if (!P.detail) {
    P.stone({ drift: [0, 0.18, 0] }, () =>
      P.rings(
        [
          { poly: rect(L - 0.4, 3.2, 0.55), y: 0.15, glow: 0.7, edge: 1 },
          { poly: rect(L - 0.4, 3.2, 0.55), y: 0.85 },
          { poly: rect(L - 0.8, 2.5, 0.5), y: 1.35, edge: 1 },
        ],
        { capPanel: [{ m: 0.32, c: 0.3, d: 0.18 }] },
      ),
    );
    return;
  }
  P.stone({ drift: [0, 0.18, 0] }, () =>
    P.rings(
      [
        { poly: rect(L - 0.5, 3.0, 0.5), y: 0.1, glow: 0.7 },
        { poly: rect(L - 0.4, 3.2, 0.55), y: 0.25, edge: 1 },
        { poly: rect(L - 0.4, 3.2, 0.55), y: 0.85 },
        { poly: rect(L - 0.8, 2.5, 0.5), y: 1.35, edge: 1 },
      ],
      {
        capPanel: [
          { m: 0.32, c: 0.3, d: 0.18 },
          { m: 0.5, d: -0.06 },
        ],
      },
    ),
  );
};
const post = (P) => {
  const b = P.detail ? 0.12 : 0;
  P.block(4, 1.1, 4, { c: 0.8, b });
  P.stone({ drift: [0, 0.35, 0] }, () =>
    P.block(3.4, 1.5, 3.4, {
      y: 1.35,
      c: 0.8,
      b,
      taper: 0.25,
      panelTop: b
        ? [
            { m: 0.3, c: 0.35, d: 0.16, line: 0.7 },
            { m: 0.25, d: -0.05, fill: 'pyramid', apex: 0.5 },
          ]
        : [{ m: 0.3, c: 0.35, d: 0.1, fill: 'pyramid', apex: 0.5 }],
    }),
  );
  P.use('glow', { color: 'stand', strength: 0.8 }, () =>
    P.loft(
      rect(2.2, 2.2, 0.5),
      [
        [0, 1.05],
        [0, 1.4],
      ],
      { cap: [false, false] },
    ),
  );
};
/** Kerb stones along every side of a polygon, with openings: open(i) -> [[from, to]..] in metres from the middle of side i. */
function kerbs(A, poly, y, open, corner = 0) {
  A.at({ p: [0, y, 0] }, () =>
    A.run(poly, null, {
      each: (i, L) => {
        const holes = open(i, L) || [],
          c0 = corner || 2.6;
        let x = -L / 2 + c0;
        const end = L / 2 - c0,
          spans = [];
        for (const [a, b] of holes) {
          spans.push([x, a]);
          x = b;
        }
        spans.push([x, end]);
        for (const [a, b] of spans) {
          const len = b - a;
          if (len < 3) continue;
          const n = max(1, Math.round(len / 9.4)),
            w = len / n,
            k = Math.round(w * 2) / 2;
          for (let j = 0; j < n; j++) A.place('kerb.' + k, kerb(k), { p: [a + (j + 0.5) * w, 0, -1.9], s: [w / k, 1, 1] });
        }
        for (const [a, b] of holes) for (const h of [a - 0.2, b + 0.2]) A.place('kerbpost', post, { p: [h, 0, -2.1] });
        if (corner)
          for (const s of [-1, 1]) A.place('kerbpost', post, { p: [s * (L / 2 - corner + 0.4), 0, -2.1] }); // the corner stays open: a pad hangs there
        else A.place('kerbpost', post, { p: [-L / 2, 0, -2.2], ry: -PI / 8 });
      },
    }),
  );
}

// one bay of retaining wall, 12 m wide, 14 m high, facing +z with its face at z = 0
const wallBay = (P) => {
  const b = P.detail ? 0.12 : 0;
  P.stone({ drift: [0, 0, 0.5] }, () =>
    P.hexa(
      [
        [-2.3, -13.6, 1.5],
        [2.3, -13.6, 1.5],
        [2.3, -13.6, 0.1],
        [-2.3, -13.6, 0.1],
      ],
      [
        [-1.9, -1.9, 0.9],
        [1.9, -1.9, 0.9],
        [1.9, -1.9, 0.1],
        [-1.9, -1.9, 0.1],
      ],
      { b: b && 0.16, panel: { front: [{ m: 0.55, c: 0.7, d: 0.3 }, ...(b ? [{ m: 0.5, c: 0, d: -0.12 }] : [])] } },
    ),
  );
  for (const s of [-1, 1])
    P.stone({ drift: [s * 0.15, 0, 0.3] }, () =>
      P.hexa(
        [
          [s * 4.2 - 1.45, -12.4, 0.75],
          [s * 4.2 + 1.45, -12.4, 0.75],
          [s * 4.2 + 1.45, -12.4, 0.12],
          [s * 4.2 - 1.45, -12.4, 0.12],
        ],
        [
          [s * 4.2 - 1.45, -3, 0.6],
          [s * 4.2 + 1.45, -3, 0.6],
          [s * 4.2 + 1.45, -3, 0.12],
          [s * 4.2 - 1.45, -3, 0.12],
        ],
        { b, panel: { front: b ? [{ m: 0.35, c: 0.5, d: 0.2 }] : null } },
      ),
    );
  for (const s of [-1, 1]) P.bar([s * 2.62, -12.2, 0.2], [s * 2.45, -3.2, 0.2], 0.16, { strength: 0.8 });
};
// a root: an octagonal prism that hangs under a terrace, one unit high (so its drift is in units of its height too)
const root = (k) => (P) => {
  const R = [7.2, 6.2, 5.4][k];
  P.stone({ drift: [0, -0.07, 0] }, () => {
    P.loft(
      oct(R),
      P.detail
        ? [
            [1.2, -1],
            [0, -0.955, 1],
            [0, -0.52],
            [0.35, -0.512, 1],
            [0.35, -0.505],
            [0, -0.497, 1],
            [0, 0],
          ]
        : [
            [1.2, -1],
            [0, -0.955, 1],
            [0, 0],
          ],
      { cap: [true, false], capGlow: [0.6, 0] },
    );
  });
  P.around(8, (i) => {
    if ((i + k) % 2) return;
    P.use('glow', { color: 'stand', strength: 0.55 }, () =>
      P.quad([-0.22, -0.9, R + 0.08], [0.22, -0.9, R + 0.08], [0.22, -0.56, R + 0.08], [-0.22, -0.56, R + 0.08]),
    );
  });
};
/** Stepped underside with hanging prisms. */
function roots(A, poly, y, seed) {
  const R = rng(seed),
    P = ccw(poly.map(([x, z]) => [x, -z]));
  const inPoly = (x, z, d) => {
    const q = inset2(P, d);
    for (let i = 0; i < q.length; i++) {
      const a = q[i],
        b = q[(i + 1) % q.length];
      if ((b[0] - a[0]) * (-z - a[1]) - (b[1] - a[1]) * (x - a[0]) < 0) return false;
    }
    return true;
  };
  A.style({ block: 0 }, () => {
    A.stone({ drift: [0, -2, 0] }, () =>
      A.loft(
        poly,
        [
          [17, y - 27, 0, 0.35],
          [14.5, y - 24.5, 1],
          [14.5, y - 16.2],
          [16, y - 15, 1, 0.8],
        ],
        { capGlow: [0.25, 0.8] },
      ),
    );
    A.stone({ drift: [0, -4, 0] }, () =>
      A.loft(
        poly,
        [
          [36, y - 43, 0, 0.35],
          [33, y - 40, 1],
          [33, y - 29.2],
          [35, y - 28, 1, 0.8],
        ],
        { capGlow: [0.25, 0.8] },
      ),
    );
  });
  A.use('glow', { strength: 0.55 }, () => {
    A.loft(
      poly,
      [
        [18, y - 15.2],
        [18, y - 14.2],
      ],
      { cap: [false, false] },
    );
    A.loft(
      poly,
      [
        [37, y - 28.2],
        [37, y - 26.8],
      ],
      { cap: [false, false] },
    );
  });
  const s = 15.5;
  for (let i = -9; i <= 9; i++)
    for (let j = -9; j <= 9; j++) {
      const x = (i + (j % 2) * 0.5) * s + (R() - 0.5) * 3,
        z = j * s * 0.87 + (R() - 0.5) * 3,
        r = R(),
        k = (i * 7 + j * 13 + 700) % 3;
      if (r < 0.3 || !inPoly(x, z, 24)) continue;
      const deep = inPoly(x, z, 40),
        H = (deep ? 62 : 34) * lerp(0.55, 1.3, R());
      A.place('root.' + k, root(k), { p: [x, y - (deep ? 41 : 25), z], s: [1, H, 1], ry: ((i % 2) * PI) / 8 });
    }
}

/** The body of a terrace: cornice, wall, light under the paving. */
function body(A, poly, y) {
  A.style({ block: 28 }, () =>
    A.loft(
      poly,
      [
        [2.2, y - 14.6],
        [0, y - 13.6, 1],
        [0, y - 2.4],
        [1.2, y - 1.9, 1, 0.4],
        [1.2, y - 1.55, 0, 1],
      ],
      { capGlow: [0, 0] },
    ),
  );
  A.at({ p: [0, y, 0] }, () =>
    A.run(
      poly,
      [
        [-6.4, -1.25],
        [0.9, -1.25],
        [1.4, -0.95],
        [1.4, -0.35],
        [0.7, 0.06],
        [-3.4, 0.06],
        [-3.4, -0.3],
        [-6.4, -0.3],
      ],
      { gap: 0.5, len: 14, drift: 0.1, edges: [0, 1, 0, 1, 0, 0, 0, 0] },
    ),
  );
  A.use('glow', { color: 'stand', strength: 0.1 }, () =>
    A.loft(
      poly,
      [
        [2, y - 0.72],
        [2.05, y - 0.7],
      ],
      { cap: [false, true] },
    ),
  );
  A.at({ p: [0, y, 0] }, () =>
    A.run(poly, null, {
      each: (i, L) => {
        const n = max(1, Math.floor((L - 3) / 12.2));
        for (let j = 0; j < n; j++) A.place('wallbay', wallBay, { p: [(j - (n - 1) / 2) * 12.2, -0.4, 0] });
      },
    }),
  );
}

export function build(A) {
  const travel = undefined;
  // --- the Forum
  const fine = abTiles({ edge: 6.2, rMin: 56, rMax: 172, travel }),
    F = forumPoly();
  body(A, F, 0);
  roots(A, F, 0, 5);
  pave(A, fine, forumPoly(-3.7), 0, { hole: (x, z) => hypot(x, z) < 60 });
  kerbs(
    A,
    F,
    0.05,
    (i) => {
      const k = i % 2 ? 19 : 9.5;
      return [[-k, k]];
    },
    7,
  ); // odd sides face the four cardinal bridges
  // the eight inner edges of the tesseract, inlaid in light; they clear the Rotunda
  for (let k = 0; k < 8; k++)
    A.at({ ry: (k * PI) / 4 }, () =>
      A.at({ p: [0, 0, STAR] }, () => A.lightSlab(rect(EDGE - 34, 1.5), 0.16, 0.3, { strength: 0.75, border: 0.35, under: false })),
    );

  // --- eight precincts
  const coarse = abTiles({ edge: 6.2 * (1 + Math.SQRT2), rMin: 280, rMax: 520, travel });
  for (const s of ['s', 'n', 'e', 'w', 'ne', 'nw', 'se', 'sw']) {
    const S = SLOTS[s],
      y = S.p[1],
      c = cos(S.ry),
      n = sin(S.ry);
    const world = precinctPoly(-3.7).map(([x, z]) => [x * c + z * n + S.p[0], -x * n + z * c + S.p[2]]);
    const [cx, , cz] = S.p,
      near = coarse.filter((t) => hypot(t.center[0] - cx, t.center[1] - cz) < 150);
    pave(A, near, world, y, { gap: 0.2, thick: 0.6, bevel: 0.14 });
    A.at({ p: [cx, 0, cz], ry: S.ry }, () => {
      const P = precinctPoly();
      body(A, P, y);
      roots(A, P, y, s.charCodeAt(0) * 3 + s.length);
      const front = s.length > 1 ? 9.5 : 19;
      kerbs(A, P, y + 0.05, (i, L) => (L > 120 ? (i === 1 || s === 'ne' || s === 'nw' ? [[-front, front]] : []) : L > 80 ? [[-8, 8]] : []));
    });
  }
}

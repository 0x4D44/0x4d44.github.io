// The crossings. Four ranks, each with less stone in it than the one before.
// Cardinal: a Roman bridge that has let go. The Forum's paving runs out over the void, every stone cut back further until at mid-span
// only its outline is left, in light. An entablature on each side, and under it an arch of exactly one eighth of a circle. It stops
// short of both abutments, which hang under the pylons; only the line of thrust still runs on, in light. Towards w = -1 the missing
// stones come back and it is a Roman bridge again.
// Diagonal: the negative of that. The same tiling, but here the tiles are light and the joints are stone, in a rank of ribs, each 1/√2
// of the last. Links: a thread of light between stone kerbs, crossing in pairs above the axes in a round temple with an eye for a floor.
// Ring: gangways to the outer pads, with a gate for the tram, which skips the monuments.
import { matrix } from '../kit/mesh.js';
import { abTiles, abEdges } from '../kit/tiling.js';
import { ngon, oct, rect, lerp, ccw, inset2, clamp, smooth } from '../kit/solids.js';
import { EDGE, TES, FORUM, PRECINCT, SLOTS, PAD_R } from './plan.js';
import { PADS, fin } from './pads.js';

const { sin, cos, PI, tan, atan2, abs, max, min, hypot, sign, sqrt, SQRT2 } = Math;
const AP = PAD_R * cos(PI / 8) + 0.25,
  KNOT = EDGE * (1 - 1 / SQRT2),
  RK = EDGE / SQRT2; // rim of a pad; where two links cross: along the link, from the centre

// ------------------------------------------------------------------ the lines everything stands on (used by life.js too)
/** The eight radial bridges. a: bearing, local +z leads away from the Forum's edge. L: length. y(z): height of the deck. */
export const RADIALS = Object.entries(SLOTS)
  .filter(([, S]) => S.r)
  .map(([k, S]) => {
    const main = k.length === 1,
      L = S.r - PRECINCT.d / 2 - FORUM.apothem,
      H = S.p[1],
      c = main ? 1.2 : 1.8;
    const R = { k, main, a: atan2(S.dir[0], S.dir[1]), L, H, c, y: (z) => (H * z) / L + (4 * c * z * (L - z)) / (L * L) };
    const out = PADS.filter((p) => p.ring === 'outer' && cos(p.a - R.a) > 0.9),
      m = (out[0].p[1] + out[1].p[1]) / 2;
    R.knot = max(R.y(RK - FORUM.apothem) + 8.6, lerp(0.62, m, KNOT / EDGE) + 11.6); // floor of the belvedere above it
    return R;
  });
/** The sixteen links. s runs from the centre of the inner pad to the centre of the outer one. */
export const LINKS = TES.edges
  .filter((e) => e.kind === 'link')
  .map((e) => {
    const [p, q] = PADS[e.a].ring === 'inner' ? [PADS[e.a], PADS[e.b]] : [PADS[e.b], PADS[e.a]],
      d = [(q.p[0] - p.p[0]) / EDGE, (q.p[2] - p.p[2]) / EDGE];
    const at = (s) => [p.p[0] + d[0] * s, p.p[2] + d[1] * s],
      [kx, kz] = at(KNOT),
      R = RADIALS.find((r) => hypot(sin(r.a) * RK - kx, cos(r.a) * RK - kz) < 1);
    const y0 = p.p[1],
      y1 = q.p[1],
      yk = R.knot,
      s0 = AP,
      s1 = KNOT - 7.9,
      s2 = KNOT + 7.9,
      s3 = EDGE - AP,
      B = 0.05 * (s3 - s2) + yk - y1;
    const y = (s) => {
      if (s < s2) {
        const u = clamp((s - s0) / (s1 - s0));
        return y0 + (yk - y0) * u * (1 + 0.35 * (1 - u));
      }
      const u = clamp((s - s2) / (s3 - s2));
      return lerp(yk, y1, u) + B * u * (1 - u);
    };
    return { from: p, to: q, d, ry: atan2(d[0], d[1]), s0, s1, s2, s3, at, y, R };
  });
/** The way from a precinct's side opening to an outer pad, in the slot's own frame. s = +1 or -1: which side. */
export const GANGS = RADIALS.flatMap((R) =>
  [1, -1].map((s) => {
    const S = SLOTS[R.k],
      c = cos(S.ry),
      n = sin(S.ry),
      loc = (p) => {
        const x = p[0] - S.p[0],
          z = p[2] - S.p[2];
        return [x * c - z * n, p[1] - S.p[1], x * n + z * c];
      };
    const pad = PADS.filter((p) => p.ring === 'outer')
      .map((p) => ({ p, l: loc(p.p) }))
      .reduce((a, b) => (hypot(a.l[0] - s * 160, a.l[2]) < hypot(b.l[0] - s * 160, b.l[2]) ? a : b));
    const x0 = PRECINCT.w / 2 + 1.0,
      x1 = 160 - AP,
      [, yp, zp] = pad.l;
    return {
      slot: R.k,
      s,
      pad: pad.p,
      x0,
      x1,
      at: (u) => {
        const e = u * u * (3 - 2 * u);
        return [s * lerp(x0, x1, u), lerp(0.1, yp, u), zp * e];
      },
      half: (u) => lerp(5.7, 2.65, smooth(0, 0.85, u)),
    };
  }),
);
const GATE_U = 0.1; // where on a gangway the tram's gate stands
/** The tram's line past each outer pad: gate, stop, gate. It passes outside the rim, never through the middle, where people arrive. */
export const STOPS = PADS.filter((p) => p.ring === 'outer')
  .sort((a, b) => a.a - b.a)
  .map((pad) => {
    const ends = GANGS.filter((g) => g.pad === pad).map((g) => {
      const S = SLOTS[g.slot],
        c = cos(S.ry),
        n = sin(S.ry),
        [x, y, z] = g.at(GATE_U);
      return { p: [x * c + z * n + S.p[0], y + S.p[1], -x * n + z * c + S.p[2]], d: [g.s * c, -g.s * n], g };
    });
    const t = [cos(pad.a), -sin(pad.a)],
      mid = [pad.p[0] + sin(pad.a) * 9.9, pad.p[1] - 0.1, pad.p[2] + cos(pad.a) * 9.9];
    if ((ends[0].p[0] - mid[0]) * t[0] + (ends[0].p[2] - mid[2]) * t[1] > 0) ends.reverse();
    const H = (p, tp, q, tq, u) => {
      const a = u * u * (3 - 2 * u),
        b = u * (1 - u) * (1 - u),
        c = -u * u * (1 - u);
      return [lerp(p[0], q[0], a) + tp[0] * b + tq[0] * c, lerp(p[1], q[1], u + u * u - u * u * u), lerp(p[2], q[2], a) + tp[1] * b + tq[1] * c];
    };
    const [A, B] = ends,
      T = (v) => [v[0] * 44, v[1] * 44];
    // u: 0 at the first gate, 1 at the stop, 2 at the second gate
    return { pad, at: (u) => (u < 1 ? H(A.p, T(A.d), mid, T(t), u) : H(B.p, T(B.d), mid, T([-t[0], -t[1]]), 2 - u)) };
  });

// ------------------------------------------------------------------ small tools
// frames that follow a slope while uprights stay upright: along z, along x
const tiltZ = (z, y, k, s = 1) => matrix().set(1, 0, 0, 0, 0, 1, k * s, y, 0, 0, s, z, 0, 0, 0, 1);
const tiltX = (x, y, k, s = 1) => matrix().set(s, 0, 0, x, k * s, 1, 0, y, 0, 0, 1, 0, 0, 0, 0, 1);
// the camber of a bridge as height and slope, z (or x) from mid-span
const camber = (R) => {
  const hw = R.L / 2;
  return [(z) => R.c * (1 - (z / hw) ** 2), (z) => (-2 * R.c * z) / (hw * hw), hw];
};
// clip a convex polygon to a rectangle [x0, x1, y0, y1]
const crop = (p, x0, x1, y0, y1) =>
  [
    [0, x0, 1],
    [0, x1, -1],
    [1, y0, 1],
    [1, y1, -1],
  ]
    .reduce(
      (q, [k, v, s]) =>
        q.flatMap((a, i) => {
          const b = q[(i + 1) % q.length],
            da = (a[k] - v) * s,
            db = (b[k] - v) * s,
            out = da >= 0 ? [a] : [];
          if (da * db < 0) {
            const t = da / (da - db);
            out.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t)]);
          }
          return out;
        }),
      p,
    )
    .filter((q, i, P) => hypot(q[0] - P[(i + 1) % P.length][0], q[1] - P[(i + 1) % P.length][1]) > 0.2);
// clip a line p + t D to the same kind of rectangle: [t0, t1] or null
const trim = (p, D, W) => {
  let a = 0,
    b = 1;
  for (const [k, v, s] of [
    [0, W[0], 1],
    [0, W[1], -1],
    [1, W[2], 1],
    [1, W[3], -1],
  ]) {
    const f = (p[k] - v) * s,
      g = D[k] * s;
    if (abs(g) < 1e-6) {
      if (f < 0) return null;
    } else if (g > 0) a = max(a, -f / g);
    else b = min(b, -f / g);
  }
  return b > a ? [a, b] : null;
};
/** A straight course like the kit's beam, sec [[out, y]..] counter-clockwise, with a choice of faces: skip some, score others. */
function course(P, sec, x0, x1, { edges = [], fret = {}, skip = [], caps = true } = {}) {
  const n = sec.length,
    L = sec.map(([z, y]) => [x0, y, z]),
    R = sec.map(([z, y]) => [x1, y, z]);
  for (let j = 0; j < n; j++)
    if (!skip.includes(j)) {
      const k = (j + 1) % n;
      P.quad(L[j], R[j], R[k], L[k], fret[j] ? { fret: fret[j], glow: 0.05 } : { edge: edges[j] || 0 });
    }
  if (caps) {
    P.cap(L, sec);
    P.cap(R.slice().reverse(), sec.map(([z, y]) => [-z, y]).reverse());
  }
}
/** The same section swept from point p to point q; out: the horizontal unit vector its first coordinate is measured along. */
function sweep(A, p, q, out, sec, { edges = [], skip = [], caps = false } = {}) {
  if ((q[2] - p[2]) * out[0] - (q[0] - p[0]) * out[2] > 0) [p, q] = [q, p];
  const at = (e, [u, v]) => [e[0] + out[0] * u, e[1] + v, e[2] + out[2] * u],
    n = sec.length,
    L = sec.map((c) => at(p, c)),
    R = sec.map((c) => at(q, c));
  for (let j = 0; j < n; j++)
    if (!skip.includes(j)) {
      const k = (j + 1) % n;
      A.quad(L[j], R[j], R[k], L[k], { edge: edges[j] || 0 });
    }
  if (caps) {
    A.face(L, { block: 0 });
    A.face(R.slice().reverse(), { block: 0 });
  }
}
/** A path of hard light along pts [[z, y, x, half-width]..] between stone kerbs, one stone to a chord, with thin luminous rails; none on the side `open`. */
function path(A, pts, { strength = 0.28, rail = 1.1, gap = 0.05, first = 0, open = 0 } = {}) {
  A.use('light', { strength }, () => {
    for (let i = 1; i < pts.length; i++) {
      const [z0, y0, x0, w0] = pts[i - 1],
        [z1, y1, x1, w1] = pts[i],
        P = (s, k, d) => (k ? [x1 + s * w1, y1 - d, z1] : [x0 + s * w0, y0 - d, z0]);
      A.quad(P(-1, 1, 0), P(1, 1, 0), P(1, 0, 0), P(-1, 0, 0), { edge: 0 });
      A.quad(P(-1, 0, 0.12), P(1, 0, 0.12), P(1, 1, 0.12), P(-1, 1, 0.12), { edge: 0.1 });
    }
  });
  for (const s of [1, -1])
    for (let i = 1; i < pts.length; i++) {
      const [z0, y0, x0, w0] = pts[i - 1],
        [z1, y1, x1, w1] = pts[i],
        p = [x0 + s * w0, y0, z0],
        q = [x1 + s * w1, y1, z1],
        l = hypot(q[0] - p[0], q[2] - p[2]),
        e = (t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t)],
        out = [(s * (q[2] - p[2])) / l, 0, (-s * (q[0] - p[0])) / l];
      A.stone({ drift: [s * 0.25, 0, 0] }, () =>
        sweep(
          A,
          e(gap / l),
          e(1 - gap / l),
          out,
          [
            [-0.2, -0.34],
            [0.14, -0.34],
            [0.24, 0.1],
            [-0.14, 0.2],
          ],
          { caps: true },
        ),
      );
      if (i > first && s !== open)
        A.use('glow', { strength: 0.55 }, () =>
          sweep(
            A,
            p,
            q,
            out,
            [
              [-0.045, rail],
              [0.045, rail],
              [0, rail + 0.08],
            ],
            { skip: [0] },
          ),
        );
    }
}

/** The deck of a radial bridge: hard light 2 w wide that follows the camber. Its own tracery is stretched out of sight, because here the paving draws the pattern. */
function sheet(A, R, w, e, y, n, { strength, border }) {
  const [yc] = camber(R),
    face = (P, edge) => A.face(P, { uv: P.map(([x, , z]) => [x * 0.03, z * 0.03]), edge });
  A.use('light', { strength }, () => {
    for (let j = 0; j < n; j++) {
      const a = lerp(-e, e, j / n),
        b = lerp(-e, e, (j + 1) / n),
        P = (x0, x1, d) => [
          [x0, yc(b) + y - d, b],
          [x1, yc(b) + y - d, b],
          [x1, yc(a) + y - d, a],
          [x0, yc(a) + y - d, a],
        ];
      face(P(-w, border - w, 0), [1, 0, 0, 1]);
      face(P(border - w, w - border, 0), 0);
      face(P(w - border, w, 0), [0, 1, 1, 0]);
      face(P(-w, w, 0.14).reverse(), 0.1);
    }
  });
}

// ------------------------------------------------------------------ the paving that runs out
/** The lattice between the edge of the Forum and the precincts, in the frame of one bridge: x across, v = -z from mid-span. */
function lattice(R, LAT) {
  const c = cos(R.a),
    s = sin(R.a),
    r0 = FORUM.apothem + R.L / 2,
    loc = ([x, z]) => [x * c - z * s, -(x * s + z * c - r0)],
    near = ([x, v]) => abs(x) < 20 && abs(v) < R.L / 2 + 5;
  return {
    tiles: LAT.tiles.map((t) => ({ ...t, q: ccw(t.corners.map(loc)), m: loc(t.center) })).filter((t) => near(t.m)),
    edges: LAT.edges.map((e) => ({ ...e, p: loc(e.a), q: loc(e.b) })).filter((e) => near(e.p) || near(e.q)),
  };
}
/** Stones inside the windows W, cut back by cut(u, depth); u = 0 at the ends of the bridge, 1 at mid-span. */
function tiles(A, R, lat, windows, cut) {
  const [yc, kc, hw] = camber(R),
    hi = A.detail > 0;
  for (const W of windows)
    for (const t of lat.tiles) {
      const p = crop(t.q, ...W);
      if (p.length < 3) continue;
      const m = p.reduce((s, q) => [s[0] + q[0] / p.length, s[1] + q[1] / p.length], [0, 0]),
        d = cut(1 - abs(m[1]) / hw, t.depth),
        q = inset2(p, d);
      if (
        q.some((a, i) => {
          const b = q[(i + 1) % q.length],
            e = p[i],
            f = p[(i + 1) % p.length],
            l = hypot(f[0] - e[0], f[1] - e[1]);
          return ((b[0] - a[0]) * (f[0] - e[0]) + (b[1] - a[1]) * (f[1] - e[1])) / l < 0.3;
        })
      )
        continue; // cut away altogether
      const z = -m[1];
      A.at(tiltZ(z, yc(z), kc(z)), () =>
        A.stone({ span: [t.w0, t.w1], drift: [0, -0.05 - d * 0.1, 0] }, () =>
          A.loft(
            q.map(([x, v]) => [x, -v - z]),
            hi
              ? [
                  [0.05, -0.46],
                  [0, -0.08],
                  [0.08, 0, 1],
                ]
              : [
                  [0, -0.42],
                  [0, 0],
                ],
            { cap: [hi, true] },
          ),
        ),
      );
    }
}
/** The joints of the same paving inside the windows: draw(e, p, q, u, l) with both ends as [x, y, z], u as above, l the length. */
function joints(A, R, lat, windows, draw) {
  const [yc, , hw] = camber(R);
  for (const W of windows)
    for (const e of lat.edges) {
      const D = [e.q[0] - e.p[0], e.q[1] - e.p[1]],
        t = trim(e.p, D, W),
        l = t ? (t[1] - t[0]) * hypot(...D) : 0;
      if (l < 0.5) continue;
      const at = (k) => {
          const x = e.p[0] + D[0] * k,
            z = -e.p[1] - D[1] * k;
          return [x, yc(z), z];
        },
        p = at(t[0]),
        q = at(t[1]);
      A.stone({ span: [e.w0, e.w1] }, () => draw(p, q, 1 - abs(p[2] + q[2]) / 2 / hw, l));
    }
}

// ------------------------------------------------------------------ cardinal bridges: stones that repeat
const RIB = 15.4,
  BAY = 9.94; // centre line of a side rib; length of a bay
// one bay of a side rib. x along the bridge, y = 0 at the deck, z outward from the centre line
const bay = (P) => {
  const X = BAY / 2 - 0.17,
    B = BAY / 2,
    hi = P.detail > 0;
  // footway and cornice in one stone, its walking face scored
  P.stone({ drift: [0, 0.02, 0.22] }, () =>
    hi
      ? course(
          P,
          [
            [-1.55, -0.5],
            [1.5, -0.5],
            [1.62, -0.36],
            [2.3, -0.2],
            [2.3, 0.02],
            [2.14, 0.16],
            [-1.55, 0.16],
          ],
          -X,
          X,
          { edges: [0, 1, 0, 0, 1, 0, 0], fret: { 5: 1.3 } },
        )
      : course(
          P,
          [
            [-1.55, -0.5],
            [1.5, -0.5],
            [2.3, -0.2],
            [2.3, 0.16],
            [-1.55, 0.16],
          ],
          -X,
          X,
          { fret: { 3: 1.3 }, caps: false },
        ),
  );
  // the frieze is only light, with prisms standing in it
  P.use('light', { strength: 0.9 }, () => {
    P.quad([-B, -1.06, 1.22], [B, -1.06, 1.22], [B, -0.5, 1.22], [-B, -0.5, 1.22], { edge: 0.6 });
    P.quad([B, -1.06, -1.3], [-B, -1.06, -1.3], [-B, -0.5, -1.3], [B, -0.5, -1.3], { edge: 0.6 });
  });
  if (hi)
    for (const x of [-3.2, 0, 3.2]) {
      const q = (y) => [
        [x - 0.36, y, 1.66],
        [x + 0.36, y, 1.66],
        [x + 0.36, y, 1.26],
        [x - 0.36, y, 1.26],
      ];
      P.hexa(q(-1.02), q(-0.54), { b: 0, skip: [2, 4, 5] });
    }
  P.stone({ drift: [0, -0.3, 0.1] }, () =>
    hi
      ? course(
          P,
          [
            [-1.55, -2.5],
            [1.38, -2.5],
            [1.5, -2.38],
            [1.5, -1.84],
            [1.66, -1.76],
            [1.66, -1.2],
            [1.8, -1.06],
            [-1.55, -1.06],
          ],
          -X,
          X,
          { edges: [0, 1, 0, 1, 0, 1, 0, 0] },
        )
      : course(
          P,
          [
            [-1.55, -2.5],
            [1.5, -2.5],
            [1.62, -1.3],
            [1.8, -1.06],
            [-1.55, -1.06],
          ],
          -X,
          X,
          { caps: false },
        ),
  );
  // the balustrade
  P.stone({ drift: [0, 0.3, 0.3] }, () => {
    if (!hi)
      return P.lightPane(
        [
          [-X, 0.2, 1.7],
          [X, 0.2, 1.7],
          [X, 1.2, 1.7],
          [-X, 1.2, 1.7],
        ],
        { strength: 0.5, border: 0.12 },
      );
    course(
      P,
      [
        [1.36, 0.18],
        [2.04, 0.18],
        [2.04, 0.34],
        [1.94, 0.42],
        [1.46, 0.42],
        [1.36, 0.34],
      ],
      -X,
      X,
      { edges: [0, 0, 1, 0, 1, 0], caps: false, skip: [0] },
    );
    for (let i = -2; i <= 2; i++)
      P.at({ p: [i * 1.62, 0, 1.7], ry: PI / 4 }, () =>
        P.loft(
          rect(0.5, 0.5),
          [
            [0.14, 0.42],
            [0, 0.68],
            [0.16, 1.18],
          ],
          { cap: [false, false] },
        ),
      );
  });
  P.stone({ drift: [0, 0.45, 0.3] }, () =>
    hi
      ? course(
          P,
          [
            [1.32, 1.2],
            [2.08, 1.2],
            [2.16, 1.34],
            [2.02, 1.46],
            [1.38, 1.46],
            [1.24, 1.34],
          ],
          -X,
          X,
          { edges: [0, 0, 1, 0, 1, 0], caps: false },
        )
      : course(
          P,
          [
            [1.24, 1.2],
            [2.16, 1.2],
            [2.16, 1.44],
            [1.24, 1.44],
          ],
          -X,
          X,
          { caps: false },
        ),
  );
  // a festoon from die to die: eight links of light, seen from outside only
  if (hi)
    P.stone({ drift: [0, -0.5, 0.5] }, () =>
      P.use('glow', { strength: 0.85 }, () => {
        for (let i = 0; i < 8; i++) {
          const t = (i + 0.5) / 8,
            k = 0.42 * (0.62 + 0.6 * sin(PI * t)),
            c = [lerp(-4.35, 4.35, t), -1.0 - 1.95 * 4 * t * (1 - t)],
            g = Math.atan((-1.95 * 4 * (1 - 2 * t)) / 8.7),
            q = (a, b, z) => [c[0] + a * cos(g) - b * sin(g), c[1] + a * sin(g) + b * cos(g), z],
            o = q(0, 0, 2.24),
            L = [q(-k, 0, 2.06), q(0, -k * 0.52, 2.06), q(k, 0, 2.06), q(0, k * 0.52, 2.06)];
          for (let j = 0; j < 4; j++) P.tri(L[j], L[(j + 1) % 4], o);
        }
      }),
    );
};
// between two bays: a die on the balustrade, and under it the bracket the festoons hang from
const die = (P) =>
  P.stone({ drift: [0, 0.35, 0.3] }, () => {
    P.at({ p: [0, 0, 1.7] }, () =>
      P.detail > 0
        ? P.loft(
            rect(1.3, 1.16, 0.24),
            [
              [0, 0.19],
              [0, 1.6],
              [0.32, 1.94, 0.6],
            ],
            { cap: [false, true] },
          )
        : P.loft(
            rect(1.3, 1.16),
            [
              [0, 0.19],
              [0, 1.6],
              [0.3, 1.94],
            ],
            { cap: [false, true] },
          ),
    );
    if (P.detail > 0)
      P.hexa(
        [
          [-0.3, -1.95, 1.95],
          [0.3, -1.95, 1.95],
          [0.3, -1.95, 1.5],
          [-0.3, -1.95, 1.5],
        ],
        [
          [-0.5, -0.56, 2.24],
          [0.5, -0.56, 2.24],
          [0.5, -0.56, 1.5],
          [-0.5, -0.56, 1.5],
        ],
        { b: 0, skip: [2] },
      );
  });
// a lamp: a tuning fork of two small blades with an amber crystal between them
const lamp = (P) =>
  P.at({ p: [0, 1.95, 1.7] }, () => {
    if (!P.detail) {
      P.loft(
        rect(0.4, 0.4),
        [
          [0, 0],
          [0.08, 2],
        ],
        { cap: [false, false] },
      );
      return P.diamond({ h: 1.1, w: 0.42, d: 0.42, y: 2.6, color: 'watch', strength: 0.95 });
    }
    P.stone({ drift: [0, 0.6, 0.3] }, () =>
      P.loft(
        ngon(6, 0.26),
        [
          [-0.04, 0.05, 0, 0.6],
          [0.05, 1.75],
          [-0.08, 1.95, 1],
        ],
        { cap: [false, true] },
      ),
    );
    P.stone({ drift: [0, 1.1, 0.3] }, () => {
      for (const s of [1, -1]) {
        const q = (x, y, z) => [x * s, y, z * s];
        P.hexa(
          [q(0.12, 2.05, 0.1), q(0.3, 2.05, 0.1), q(0.3, 2.05, -0.1), q(0.12, 2.05, -0.1)],
          [q(0.36, 3.1, 0.06), q(0.44, 3.1, 0.06), q(0.44, 3.1, -0.06), q(0.36, 3.1, -0.06)],
          { b: 0 },
        );
      }
    });
    P.diamond({ h: 0.95, w: 0.4, d: 0.4, y: 2.6, color: 'watch', strength: 0.95 });
  });
// two sizes of slab for the spine, half of each: an octagon and a square, split along the axis. The axis itself is left open
const slab = (poly, relief) => (P) => {
  const hi = P.detail > 0;
  P.stone({ drift: [0.24, -0.06, 0] }, () =>
    P.loft(
      poly,
      hi
        ? [
            [0.06, -0.5],
            [0, -0.1],
            [0.09, 0.02, 1],
          ]
        : [
            [0, -0.46],
            [0, 0.02],
          ],
      { cap: [hi, true], capPanel: hi ? relief : null },
    ),
  );
};
const slabL = slab(
  [
    [0.34, -4],
    [2.3, -4],
    [3.5, -2.8],
    [3.5, 2.8],
    [2.3, 4],
    [0.34, 4],
  ],
  [{ m: 0.36, d: 0.06, s: 0.06, fret: 0.62, lit: 0.1 }],
);
const slabS = slab([
  [0.34, -2.55],
  [2.34, -2.55],
  [2.64, -2.25],
  [2.64, 2.25],
  [2.34, 2.55],
  [0.34, 2.55],
]);

// ------------------------------------------------------------------ the pylons
const colonnette = (P) => {
  // the Seated order: one gap, under the shaft
  const hi = P.detail > 0;
  P.loft(
    ngon(hi ? 8 : 4, 0.78),
    [
      [0, 0],
      [0.04, 0.46],
    ],
    { cap: [false, true] },
  );
  P.stone({ drift: [0, 0.14, 0] }, () =>
    P.loft(
      ngon(hi ? 8 : 4, 0.52),
      [
        [0, 0.62, 0, 1],
        [0.07, 6.15],
      ],
      { cap: [false, false] },
    ),
  );
  P.stone({ drift: [0, 0.26, 0] }, () =>
    P.loft(
      ngon(hi ? 8 : 4, 0.46),
      hi
        ? [
            [0, 6.15],
            [-0.3, 6.6, 1],
            [-0.32, 6.9],
          ]
        : [
            [0, 6.15],
            [-0.32, 6.9],
          ],
      { cap: [false, false] },
    ),
  );
};
// local +z looks along the bridge towards mid-span
const pylon = (P) => {
  const hi = P.detail > 0,
    R = (w, c, prof, o) => P.loft(rect(w, w, hi ? c : 0), hi ? prof : prof.filter((r) => !r[2]), o);
  // socle: plinth, die with a slab hovering off each face, cap
  R(
    5.5,
    1.2,
    [
      [0, 0.1],
      [0, 0.62],
      [0.16, 0.76, 1],
    ],
    { cap: [false, true] },
  );
  P.stone({ drift: [0, 0.2, 0] }, () => {
    R(
      4.7,
      1.0,
      [
        [0, 0.95, 0, 0.8],
        [0, 2.75],
      ],
      { cap: [false, false] },
    );
    R(
      5.3,
      1.15,
      [
        [0.3, 2.75],
        [0, 3.05],
        [0.12, 3.25, 1],
      ],
      { cap: [false, true] },
    );
  });
  if (hi)
    P.around(4, () =>
      P.stone({ drift: [0, 0.2, 0.35] }, () => {
        const q = (y, w) => [
          [-w, y, 2.72],
          [w, y, 2.72],
          [w, y, 2.5],
          [-w, y, 2.5],
        ];
        P.hexa(q(1.0, 1.25), q(2.58, 1.25), { b: 0, skip: [2, 5], panel: { front: [{ m: 0.22, d: 0.09 }] } });
      }),
    );
  // shaft: a pier of ashlar between four columns
  P.stone({ drift: [0, 0.5, 0] }, () => {
    P.style({ block: 14 }, () =>
      R(
        2.5,
        0.55,
        [
          [0, 3.42, 0, 0.7],
          [0, 5, 0, 0],
          [0, 10.45],
        ],
        { cap: [false, false] },
      ),
    );
    P.around(4, () => P.stone({ drift: [0, 0, 0.25] }, () => P.at({ p: [0, 3.42, 2.2] }, () => colonnette(P))), { a0: PI / 4 });
    P.around(4, () => P.use('glow', { strength: 0.6 }, () => P.quad([-0.08, 4.4, 1.27], [0.08, 4.4, 1.27], [0.08, 9.4, 1.27], [-0.08, 9.4, 1.27])));
  });
  // entablature: architrave, light, cornice; then the attic
  P.stone({ drift: [0, 0.9, 0] }, () =>
    R(
      4.5,
      0.7,
      [
        [0, 10.8],
        [-0.02, 11.18],
        [-0.1, 11.26, 1],
        [-0.1, 11.5],
      ].filter((_, i) => i !== 2),
      {},
    ),
  );
  P.use('light', { strength: 0.8 }, () =>
    R(
      4.1,
      0.6,
      [
        [0, 11.5],
        [0, 12.0],
      ],
      { cap: [false, false] },
    ),
  );
  P.stone({ drift: [0, 1.3, 0] }, () => {
    R(
      4.7,
      0.75,
      [
        [0, 12.0, 0, 0.6],
        [-0.5, 12.36, 1],
        [-0.62, 12.9],
      ],
      { capGlow: [0.6, 0] },
    );
    R(
      3.5,
      0.7,
      [
        [0, 13.1],
        [0.1, 14.3],
        [0.28, 14.45, 1],
      ],
      { cap: [false, true] },
    );
  });
  // the abutment: what should press on the ground hangs in the void, and its foot is cut square to a thrust that never arrives
  P.stone({ drift: [0, -0.4, 0] }, () =>
    R(
      5.0,
      1.1,
      [
        [0.35, -4.6, 0, 0.5],
        [0.1, -4.3, 1],
        [0, -0.4],
        [0.12, -0.16, 1, 0.8],
      ],
      { capGlow: [0.6, 0.8] },
    ),
  );
  P.stone({ drift: [0, -0.9, 0] }, () =>
    P.style({ block: 16 }, () =>
      R(
        4.4,
        0.95,
        [
          [0, -10.2, 0, 0.5],
          [0, -5.25],
          [0.15, -5.05, 1, 0.8],
        ],
        { cap: [true, false], capGlow: [0.5, 0] },
      ),
    ),
  );
  P.stone({ drift: [0, -1.4, 0] }, () =>
    P.style({ block: 16 }, () =>
      R(
        4.4,
        0.95,
        [
          [0, -16.0, 0, 0.5],
          [0, -10.75],
          [0.1, -10.6, 1, 0.8],
        ],
        { cap: [true, false], capGlow: [0.5, 0] },
      ),
    ),
  );
  P.use('glow', { strength: 0.6 }, () => {
    for (const [w, a, b] of [
      [3.0, -5.06, -4.6],
      [3.0, -10.62, -10.2],
      [3.0, -16.6, -16.0],
      [4.0, 0.74, 0.98],
    ])
      R(
        w,
        0,
        [
          [0, a],
          [0, b],
        ],
        { cap: [false, false] },
      );
  });
  P.stone({ drift: [0, -1.9, 0] }, () =>
    P.at({ ry: -PI / 2 }, () => {
      // elevation: x leads to mid-span
      P.extrude(
        [
          [-2.3, -16.55],
          [2.29, -16.55],
          [4.51, -21.9],
          [3.7, -23.0],
          [0.2, -23.0],
          [-2.3, -20.4],
        ],
        { depth: 4.2, b: hi ? 0.2 : 0 },
      );
      P.at({ p: [3.4, -19.23, 0], rz: PI / 8 }, () => {
        P.quad([0.05, -1.7, 1.2], [0.05, -1.7, -1.2], [0.05, 1.7, -1.2], [0.05, 1.7, 1.2], { ao: 0.6, glow: 0.5 });
        P.use('glow', { strength: 0.8 }, () => P.quad([0.09, -0.5, 0.5], [0.09, -0.5, -0.5], [0.09, 0.5, -0.5], [0.09, 0.5, 0.5]));
      });
    }),
  );
  P.stone({ drift: [0, -2.4, 0] }, () => P.at({ p: [0, 0, 1.6] }, () => P.diamond({ h: 4.4, w: 1.2, d: 1.2, y: -25.6, strength: 0.4 })));
};
// what stands on them. Forum side: a Victory of few stones. Precinct side: an obelisk split from top to bottom, with light in the cut
const nike = (P) => {
  const skirt = (a, b, r0, r1) =>
    P.loft(
      oct(1),
      [
        [r0 * 0.95, a],
        [r0, a + 0.012, 1],
        [lerp(r0, r1, 0.55) * 0.92, lerp(a, b, 0.5)],
        [r1, b],
      ],
      { scale: true },
    );
  skirt(0, 0.17, 0.17, 0.135);
  P.stone({ drift: [0, 0.03, 0] }, () => skirt(0.185, 0.45, 0.135, 0.062));
  P.stone({ drift: [0, 0.06, 0] }, () => {
    P.hexa(
      [
        [-0.056, 0.47, 0.055],
        [0.056, 0.47, 0.055],
        [0.05, 0.47, -0.035],
        [-0.05, 0.47, -0.035],
      ],
      [
        [-0.105, 0.655, 0.1],
        [0.105, 0.655, 0.1],
        [0.095, 0.665, -0.025],
        [-0.095, 0.665, -0.025],
      ],
      { b: 0.014 },
    );
    P.loft(
      oct(0.045),
      [
        [0, 0.675],
        [0.014, 0.72, 1],
      ],
      {},
    );
  });
  P.stone({ drift: [0, 0.12, 0] }, () => P.diamond({ h: 0.16, w: 0.09, d: 0.09, y: 0.815, z: 0.05, strength: 1 }));
  for (const s of [1, -1])
    for (let i = 0; i < 6; i++) {
      const a = lerp(1.36, -0.05, i / 5),
        L = lerp(0.74, 0.32, (i / 5) ** 1.2),
        w = lerp(0.085, 0.055, i / 5);
      P.stone({ drift: [s * (0.06 * cos(a) + 0.02), 0.06 * sin(a) + 0.02, -0.02] }, () =>
        P.at({ p: [s * (0.1 + 0.012 * i), 0.64 - 0.02 * i, -0.05 - 0.014 * i], rz: s > 0 ? a : PI - a, ry: s * 0.25 }, () =>
          P.extrude(
            [
              [0.02, -w * 0.3 * s],
              [L * 0.5, -w * 0.62 * s],
              [L, w * 0.1 * s],
              [L * 0.86, w * 0.42 * s],
              [0.02, w * 0.36 * s],
            ],
            { depth: 0.022, b: 0 },
          ),
        ),
      );
    }
};
const obelisk = (P) => {
  const hi = P.detail > 0,
    half = hi
      ? [
          [0.15, -1],
          [0.74, -1],
          [1, -0.74],
          [1, 0.74],
          [0.74, 1],
          [0.15, 1],
        ]
      : [
          [0.15, -1],
          [1, -1],
          [1, 1],
          [0.15, 1],
        ],
    S = (f, y, e) => [f, y, e];
  P.loft(
    rect(2.9, 2.9, hi ? 0.6 : 0),
    [
      [0, 0],
      [0.1, 0.54],
    ],
    { cap: [false, true] },
  );
  for (const f of [0, 1])
    P.at({ ry: f * PI }, () => {
      for (const [y0, y1, a, b, d] of hi
        ? [
            [0.75, 3.7, 1.08, 0.96, 0.1],
            [3.84, 6.5, 0.95, 0.84, 0.3],
          ]
        : [[0.75, 6.5, 1.08, 0.84, 0.2]])
        P.stone({ drift: [d, d, 0] }, () => P.loft(half, [S(a, y0), S(b, y1)], { scale: true }));
      P.stone({ drift: [0.55, 0.7, 0] }, () => P.loft(half, [S(0.83, 6.66), S(0.74, 8.9), S(0.06, 10.4)], { scale: true, cap: [true, false] }));
    });
  if (hi)
    P.use('light', { strength: 0.7 }, () => {
      for (const z of [1, -1])
        P.quad([-0.17 * z, 0.75, 0.62 * z], [0.17 * z, 0.75, 0.62 * z], [0.12 * z, 8.8, 0.44 * z], [-0.12 * z, 8.8, 0.44 * z], { edge: 0.5 });
    });
};

// ------------------------------------------------------------------ one side of a cardinal bridge, seen in elevation
function side(A, R) {
  const [yc, kc, hw] = camber(R),
    run = R.L - 16.4,
    n = Math.round(run / BAY),
    w = run / n,
    hi = A.detail > 0;
  for (let j = 0; j < n; j++) {
    const x = (j - (n - 1) / 2) * w;
    A.place('bridge.bay', bay, tiltX(x, yc(x), kc(x), w / BAY));
  }
  for (let j = 1; j < n; j++) {
    const x = (j - n / 2) * w,
      k = min(j, n - j);
    A.place('bridge.die', die, tiltX(x, yc(x), kc(x)));
    if (k % 2 && k < (n - 1) / 2) A.place('bridge.lamp', lamp, { p: [x, yc(x), 0] });
  }
  // the arch: one eighth of a circle, twenty-one stones, looser towards the ends, every second one standing proud
  const m = 10,
    h = PI / 8,
    r = (hw - 13.4) / sin(h),
    y0 = R.c - 3.15 - r,
    st = (2 * h) / (2 * m + 1),
    P = (q, a, z) => [sin(a) * q, y0 + cos(a) * q, z];
  const ring = (q) => 3.1 + 2.0 * (q / m) ** 1.6,
    gap = (q) => 0.035 + 0.1 * (q / m) ** 2.2; // depth of stone q; share of its arc left open at each end
  const wedge = (a0, a1, r0, r1, z, o) =>
    A.hexa([P(r0, a0, z), P(r0, a1, z), P(r0, a1, -z), P(r0, a0, -z)], [P(r1, a0, z), P(r1, a1, z), P(r1, a1, -z), P(r1, a0, -z)], o);
  for (let i = -m; i <= m; i++) {
    const q = abs(i),
      key = !i,
      odd = q % 2 === 1,
      g = gap(q),
      t = ring(q),
      z = key ? 1.7 : odd ? 1.62 : 1.4;
    A.stone({ drift: [sign(i) * q * 0.12, -0.3 - 0.06 * q, key ? 0 : odd ? 0.45 : -0.15] }, () => {
      const a0 = (i - 0.5 + g) * st,
        a1 = (i + 0.5 - g) * st;
      if (key) A.use('crystal', { strength: 0.16 }, () => wedge(a0, a1, r - t - 0.7, r + 0.35, z, { b: hi ? 0.55 : 0 }));
      else if (odd || !hi)
        wedge(a0, a1, r - t - (odd ? 0.3 : 0), r + (odd ? 0.3 : 0), z, {
          b: hi ? 0.24 : 0,
          face: { left: { glow: 0.5 }, right: { glow: 0.5 } },
          panel: hi ? { front: [{ m: 0.5, c: 0.55, d: 0.16, fret: 0.66, lit: 0.07 }] } : {},
        });
      else A.extrude([P(r - t, a0, 0), P(r - t, a1, 0), P(r, a1, 0), P(r, a0, 0)], { depth: 2 * z, b: 0.26 });
    });
    // what w = -1 gives back: the stone between this one and the next, and a last one at each end
    if (hi && q > 4)
      A.stone({ span: [-9, -0.3], drift: [sign(i) * q * 0.12, -0.3 - 0.06 * q, 0] }, () => {
        const e = sign(i),
          a = (q + 0.5 - g) * st,
          b = q < m ? (q + 0.5 + gap(q + 1)) * st : (q + 1.6) * st;
        wedge(e > 0 ? a : -b, e > 0 ? b : -a, r - t + 0.1, r - 0.1, 1.3, { b: 0 });
      });
  }
  // the line of thrust, threaded through all of them and on to the abutment
  const L = (i) => P(r - ring(min(m, abs(i))) / 2, i * st, 0),
    s = hi ? 2.1 : 3;
  for (let i = -m - 0.5; i < m + 0.5; i += s) A.bar(L(i), L(min(m + 0.5, i + s)), 0.3, { strength: 0.75 });
  for (const e of [1, -1]) {
    const p = L(e * (m + 0.5)),
      d = hw - 5 - 3.35 - abs(p[0]);
    A.bar(p, [p[0] + e * d, p[1] - d * tan(h) * 1.04, 0], 0.3, { strength: 0.75 });
  }
  // spandrel: slender struts, three to a bay, that reach for the arch and stop
  for (let j = 1; j < n * 3; j++) {
    const x = ((j - n * 1.5) * w) / 3,
      main = j % 3 === 0,
      top = yc(x) - 2.8,
      foot = y0 + sqrt(r * r - x * x) + 0.62,
      H = top - foot;
    if (H < 1 || abs(x) > hw - 14 || (!main && !hi)) continue;
    const a = main ? 0.5 : 0.3,
      d = main ? 1.1 : 0.85;
    A.stone({ drift: [0, -0.35, 0] }, () =>
      A.loft(
        [
          [x - a, -d],
          [x + a, -d],
          [x + a, d],
          [x - a, d],
        ],
        [
          [0, foot, 0, 0.6],
          [0, top],
        ],
        { capGlow: [0.8, 0], cap: [true, false] },
      ),
    );
  }
}

function cardinal(A, R, lat) {
  const [yc, kc, hw] = camber(R),
    e = hw - 8.2,
    hi = A.detail > 0;
  A.at(tiltZ(hw, R.H / 2, R.H / R.L), () => {
    // origin at mid-span, sloping with the bridge
    // the deck of light; and the solid floor that only w = -1 has
    const n = hi ? 15 : 7;
    sheet(A, R, 13.65, hw - 1.9, -0.15, n, { strength: 0.32, border: 0.3 });
    for (let j = 0; j < n; j++) {
      const l = (2 * (hw - 1.9)) / n,
        z = (j - (n - 1) / 2) * l;
      A.at(tiltZ(z, yc(z), kc(z)), () =>
        A.stone({ span: [-9, -0.42] }, () =>
          A.style({ fret: 2.4 }, () =>
            A.loft(
              rect(27.0, l - 0.3),
              [
                [0, -0.6],
                [0, -0.07],
              ],
              {},
            ),
          ),
        ),
      );
    }
    tiles(
      A,
      R,
      lat,
      [
        [3.85, 13.5, -e, e],
        [-13.5, -3.85, -e, e],
      ],
      (u, depth) => 0.15 + 2.6 * smooth(0.12, 0.92, u) * (1.25 - 0.8 * depth),
    );
    tiles(
      A,
      R,
      lat,
      [
        [-12.6, 12.6, e + 0.1, hw - 1.95],
        [-12.6, 12.6, -hw + 1.95, -e - 0.1],
      ],
      () => 0.15,
    );
    joints(
      A,
      R,
      lat,
      [
        [3.85, 13.5, -e, e],
        [-13.5, -3.85, -e, e],
      ],
      (p, q, u, l) =>
        u < 0.22
          ? 0
          : A.use('glow', { strength: 0.5 }, () => {
              const n = [((q[2] - p[2]) / l) * 0.065, ((p[0] - q[0]) / l) * 0.065],
                P = (a, s) => [a[0] + n[0] * s, a[1] - 0.13, a[2] + n[1] * s];
              A.quad(P(p, -1), P(q, -1), P(q, 1), P(p, 1));
            }),
    );
    // the spine: long and short slabs in the order of the lattice's own lines, LSL for L and L for S, so that it never settles into a beat
    let word = 'L';
    for (let i = 0; i < 3; i++) word = [...word].map((q) => (q === 'L' ? 'LSL' : 'L')).join('');
    const u = (2 * e) / [...word].reduce((s, q) => s + (q === 'L' ? SQRT2 : 1), 0);
    let z = -e;
    for (const q of word) {
      const l = u * (q === 'L' ? SQRT2 : 1),
        m = z + l / 2,
        k = (l - 0.4) / (q === 'L' ? 8 : 5.1);
      z += l;
      for (const f of [0, 1]) A.place('bridge.slab' + q, q === 'L' ? slabL : slabS, tiltZ(m, yc(m), kc(m), k).multiply(matrix({ ry: f * PI })));
    }
    for (const s of [1, -1]) A.at({ p: [s * RIB, 0, 0], ry: (s * PI) / 2 }, () => side(A, R));
  });
  // sills of light across the gap at both ends, and the four pylons
  for (const [z, y, s] of [
    [0, 0, 1],
    [R.L, R.H, -1],
  ]) {
    A.lightSlab(
      rect(27, 1.7).map(([x, q]) => [x, z + s * (1.45 + q)]),
      y + 0.08,
      y + 0.16,
      { strength: 0.36, border: 0.16 },
    );
    for (const x of [RIB, -RIB]) {
      const y = R.y(z + s * 5),
        p = [x, y, z + s * 5];
      A.place('bridge.pylon', pylon, { p, ry: s > 0 ? 0 : PI });
      if (s > 0 && hi) A.place('bridge.nike', nike, { p: [x, y + 14.55, p[2]], s: 6.8, ry: PI });
      else A.place('bridge.obelisk', obelisk, { p: [x, y + 14.55, p[2]] });
    }
  }
}

// ------------------------------------------------------------------ diagonal bridges
const edge = (P) =>
  P.stone({ drift: [0, 0.1, 0.25] }, () =>
    P.detail > 0
      ? course(
          P,
          [
            [-0.42, -0.55],
            [0.28, -0.55],
            [0.42, -0.4],
            [0.42, 0.08],
            [0.28, 0.24],
            [-0.32, 0.24],
            [-0.42, 0.14],
          ],
          -5.85,
          5.85,
          { edges: [0, 1, 0, 1, 0, 1, 0] },
        )
      : course(
          P,
          [
            [-0.42, -0.55],
            [0.42, -0.5],
            [0.42, 0.24],
            [-0.42, 0.24],
          ],
          -5.85,
          5.85,
        ),
  );
// half a rib: a raking beam under the deck that stops short of the axis, and a fin that rises outside the edge
const rib = (H) => (P) => {
  P.stone({ drift: [0.35, -0.4, 0] }, () =>
    P.extrude(
      [
        [0.55, -3.1],
        [4.6, -2.25],
        [8.0, -1.35],
        [8.0, -0.95],
        [0.55, -1.75],
      ],
      { depth: 0.85, b: 0 },
    ),
  );
  P.at({ p: [8.5, 0.35, 0] }, () => fin(P, { h: H, w: 0.75 + 0.1 * H, t: 0.75, foot: 1.6 + 0.12 * H, line: 'stand' }));
};
function diagonal(A, R, lat) {
  const [yc, kc, hw] = camber(R),
    e = hw - 1.95,
    hi = A.detail > 0;
  A.at(tiltZ(hw, R.H / 2, R.H / R.L), () => {
    const n = 8,
      w = (2 * e) / n;
    sheet(A, R, 7.4, e, 0, n, { strength: 0.36, border: 0.3 });
    for (let j = 0; j < n; j++) {
      const z = (j - (n - 1) / 2) * w,
        H = 11 * SQRT2 ** (abs(j - (n - 1) / 2) - (n - 1) / 2); // from both ends inward each pair is 1/√2 of the last
      for (const f of [0, 1]) A.place('bridge.rib' + Math.round(H * 10), rib(H), { p: [0, yc(z), z], ry: f * PI });
      A.stone({ drift: [0, -0.8, 0] }, () => A.diamond({ h: 2.0, w: 0.8, d: 0.6, y: yc(z) - 2.45, z, strength: 0.6 }));
    }
    // near the ends the tiles are stone and shrink away; towards the middle their joints turn to stone instead
    const W = [[-7.15, 7.15, -e, e]];
    tiles(A, R, lat, W, (u, depth) => 0.15 + 3.2 * smooth(0.0, 0.34, u) * (1.2 - 0.7 * depth));
    joints(A, R, lat, W, (p, q, u, l) => {
      // each a needle with a keel; where they meet, their points leave a star of light
      const a = 0.33 * smooth(0.06, 0.32, u),
        D = [(q[0] - p[0]) / l, (q[1] - p[1]) / l, (q[2] - p[2]) / l],
        t = a * 2.4;
      if (a < 0.08) return;
      const P = (o, k, s, y) => [o[0] + D[0] * k + D[2] * s, o[1] + D[1] * k + y, o[2] + D[2] * k - D[0] * s],
        c = 0.12,
        [p0, l0, r0, b0, q0, l1, r1, b1] = [
          P(p, c, 0, 0.1),
          P(p, t + c, -a, 0.1),
          P(p, t + c, a, 0.1),
          P(p, t + c, 0, -0.42),
          P(q, -c, 0, 0.1),
          P(q, -t - c, -a, 0.1),
          P(q, -t - c, a, 0.1),
          P(q, -t - c, 0, -0.42),
        ];
      if (l < 2 * t + 0.6) return;
      A.face([p0, l0, l1, q0, r1, r0], { edge: 0.35 });
      if (!hi) return;
      A.quad(l0, b0, b1, l1);
      A.quad(r1, b1, b0, r0);
      A.tri(p0, b0, l0);
      A.tri(r0, b0, p0);
      A.tri(l1, b1, q0);
      A.tri(q0, b1, r1);
    });
    for (const s of [1, -1])
      A.at({ p: [s * 7.75, 0, 0], ry: (s * PI) / 2 }, () => {
        for (let j = 0; j < 12; j++) {
          const x = ((j - 5.5) * 2 * e) / 12;
          A.place('bridge.edge', edge, tiltX(x, yc(x), kc(x), (2 * e) / 12 / 11.95));
        }
      });
    A.use('glow', { strength: 0.55 }, () => {
      for (const s of [1, -1])
        for (let i = 0; i < 8; i++) {
          const a = lerp(-e, e, i / 8),
            b = lerp(-e, e, (i + 1) / 8);
          sweep(
            A,
            [s * 7.75, yc(a), a],
            [s * 7.75, yc(b), b],
            [s, 0, 0],
            [
              [-0.05, 1.15],
              [0.05, 1.15],
              [0, 1.24],
            ],
          );
        }
    });
  });
  for (const [z, y, s] of [
    [0, 0, 1],
    [R.L, R.H, -1],
  ])
    A.lightSlab(
      rect(14.4, 1.7).map(([x, q]) => [x, z + s * (1.45 + q)]),
      y + 0.08,
      y + 0.16,
      { strength: 0.36, border: 0.16 },
    );
}

// ------------------------------------------------------------------ belvederes, where two links cross over an axis
// A round temple of eight columns with an eye for a floor and no dome. The bays on the axis are open and their cornice is missing,
// so whoever stands on the bridge below still sees straight through it.
const belvedere = (P) => {
  const hi = P.detail > 0,
    T8 = tan(PI / 8),
    rc = 7.2,
    ap = rc * cos(PI / 8),
    hl = ap * T8;
  const wedge = (r1, r0, y, g = 0.15) => [
    [-r1 * T8 + g, y, r1],
    [r1 * T8 - g, y, r1],
    [r0 * T8 - g, y, r0],
    [-r0 * T8 + g, y, r0],
  ];
  P.around(8, (i) => {
    P.stone({ drift: [0, 0, 0.3] }, () =>
      P.hexa(wedge(6.7, 3.75, -1.1), wedge(7.6, 3.5, 0), {
        b: hi ? 0.12 : 0,
        face: { bottom: { fret: 1.1, glow: 0.14 }, top: { fret: 1.6, glow: 0.04 } },
      }),
    );
    if (hi) P.stone({ drift: [0, -0.6, 0.2] }, () => P.hexa(wedge(4.9, 3.9, -2.2), wedge(5.7, 3.8, -1.45), { b: 0, face: { top: { glow: 0.6 } } }));
    // entablature: a ring of stone, a ring of light, and a cornice that breaks off over the axis
    P.at({ p: [0, 7.5, ap] }, () => {
      const m = [T8, T8],
        g = 0.14;
      P.stone({ drift: [0, 0.6, 0.15] }, () =>
        P.beam(
          hi
            ? [
                [-0.42, 0],
                [0.42, 0],
                [0.5, 0.1],
                [0.5, 0.66],
                [-0.42, 0.66],
              ]
            : [
                [-0.42, 0],
                [0.5, 0],
                [0.5, 0.66],
                [-0.42, 0.66],
              ],
          -hl + g,
          hl - g,
          { miter: m, edges: hi ? [0, 1, 0, 0, 0] : [] },
        ),
      );
      P.use('light', { strength: 0.8 }, () => {
        P.quad([-hl, 0.66, 0.1], [hl, 0.66, 0.1], [hl, 1.0, 0.1], [-hl, 1.0, 0.1], { edge: 0.6 });
        P.quad([hl, 0.66, -0.1], [-hl, 0.66, -0.1], [-hl, 1.0, -0.1], [hl, 1.0, -0.1], { edge: 0.6 });
      });
      if (i % 4)
        P.stone({ drift: [0, 1.0, 0.4] }, () =>
          P.beam(
            hi
              ? [
                  [-0.5, 1.0],
                  [0.5, 1.0],
                  [0.98, 1.24],
                  [0.98, 1.46],
                  [0.78, 1.64],
                  [-0.5, 1.64],
                ]
              : [
                  [-0.5, 1.0],
                  [0.6, 1.0],
                  [0.98, 1.64],
                  [-0.5, 1.64],
                ],
            -hl + g,
            hl - g,
            { miter: m, edges: hi ? [0, 1, 0, 1, 0, 0] : [] },
          ),
        );
    });
    // a parapet on the sides no link arrives at: glass towards the axis, stone across it
    if (i % 2 === 0)
      P.at({ p: [0, 0, 7.05] }, () => {
        P.stone({ drift: [0, 0.3, 0.2] }, () =>
          P.beam(
            hi
              ? [
                  [-0.2, 0.98],
                  [0.2, 0.98],
                  [0.3, 1.12],
                  [0.12, 1.24],
                  [-0.12, 1.24],
                  [-0.3, 1.12],
                ]
              : [
                  [-0.26, 0.98],
                  [0.26, 0.98],
                  [0.2, 1.24],
                  [-0.2, 1.24],
                ],
            -2.3,
            2.3,
            { edges: hi ? [0, 0, 1, 0, 1, 0] : [] },
          ),
        );
        if (i % 4)
          P.hexa(
            [
              [-2.2, 0.1, 0.2],
              [2.2, 0.1, 0.2],
              [2.2, 0.1, -0.2],
              [-2.2, 0.1, -0.2],
            ],
            [
              [-2.2, 0.86, 0.2],
              [2.2, 0.86, 0.2],
              [2.2, 0.86, -0.2],
              [-2.2, 0.86, -0.2],
            ],
            { b: 0 },
          );
        else
          P.lightPane(
            [
              [-2.2, 0.15, 0],
              [2.2, 0.15, 0],
              [2.2, 0.95, 0],
              [-2.2, 0.95, 0],
            ],
            { strength: 0.5, border: 0.1, two: true },
          );
      });
  });
  // the columns, Parted order: a gap below the shaft and a gap above it
  P.around(
    8,
    () => {
      const N = hi ? 6 : 4,
        c = (r, prof, top = false) => P.loft(ngon(N, r), prof, { cap: [false, top] });
      c(
        0.68,
        [
          [0, 0],
          [0, 0.42],
        ],
        true,
      );
      P.stone({ drift: [0, 0.14, 0] }, () =>
        c(0.47, [
          [0, 0.58, 0, 1],
          [0.06, 6.3],
        ]),
      );
      P.stone({ drift: [0, 0.4, 0] }, () =>
        c(
          0.38,
          hi
            ? [
                [0, 6.46, 0, 1],
                [-0.3, 7.08],
                [-0.32, 7.36],
              ]
            : [
                [0, 6.46, 0, 1],
                [-0.32, 7.36],
              ],
        ),
      );
    },
    { a0: PI / 8, r: rc },
  );
  // the eye: a kerb of stone round an open middle, with a curtain of light hanging from it
  P.stone({ drift: [0, 0.25, 0] }, () => {
    P.loft(
      ngon(8, 3.95),
      [
        [0, 0.04],
        [0, 0.42],
        [0.62, 0.42],
      ],
      { cap: [false, false] },
    );
    P.rings(
      [
        { poly: ngon(8, 3.3), y: 0.42 },
        { poly: ngon(8, 3.3), y: 0.04 },
      ],
      { cap: [false, false] },
    );
  });
  P.use('holo', {}, () => {
    const h = (i, y) => {
      const a = ((i + 0.5) * PI) / 4;
      return [sin(a) * 3.3, y, cos(a) * 3.3];
    };
    for (let i = 0; i < 8; i++) P.quad(h(i, -7), h(i + 1, -7), h(i + 1, 0.4), h(i, 0.4), { strength: [0, 0, 0.26, 0.26] });
  });
};

// ------------------------------------------------------------------ links and gangways
// a stone laid across a path of light, with two posts for the rails and a keel that hangs below it, not quite touching
const tie = (P) => {
  const hi = P.detail > 0;
  P.stone({ drift: [0, -0.05, 0] }, () => {
    P.loft(rect(5.7, 1.0), [
      [0, -0.3],
      [0.05, 0.1],
    ]);
    if (hi)
      for (const s of [1, -1])
        P.loft(
          [
            [s * 2.7, 0.17],
            [s * 2.7, -0.17],
            [s * 2.42, 0],
          ],
          [
            [0, 0.1],
            [0.04, 1.24],
          ],
          { cap: [false, true] },
        );
  });
  P.stone({ drift: [0, -0.5, 0] }, () =>
    P.extrude(
      [
        [-2.3, -0.5],
        [2.3, -0.5],
        [0.42, -1.75],
        [-0.42, -1.75],
      ],
      { depth: 0.5, b: 0 },
    ),
  );
  if (hi) P.diamond({ h: 1.1, w: 0.4, d: 0.36, y: -2.5, strength: 0.6 });
};
function link(A, K) {
  const hi = A.detail > 0,
    y = K.y;
  A.at({ p: [K.from.p[0], 0, K.from.p[2]], ry: K.ry }, () => {
    for (const [a, b, n] of [
      [K.s0, K.s1, 4],
      [K.s2, K.s3, 10],
    ]) {
      const pts = [];
      for (let i = 0; i <= n; i++) {
        const s = lerp(a, b, i / n);
        pts.push([s, y(s), 0, 2.5]);
        if (i % 2) A.place('link.tie', tie, { p: [0, y(s), s] });
      }
      path(A, hi ? pts : pts.filter((_, i) => i % 2 === 0), {});
    }
  });
}
// the tram's gate: two blades that hold a portal between them. The line skips the precinct and comes out at its twin on the far side
const gate = (P) => {
  for (const s of [1, -1]) {
    P.at({ p: [s * 2.06, 0.12, 0], ry: s > 0 ? 0 : PI }, () => fin(P, { h: 9.4, w: 1.55, t: 1.5, lean: 0.17, cut: 0.4, line: 'cross' }));
    P.stone({ drift: [s * 0.4, 0.4, 0] }, () =>
      P.extrude(
        [
          [2.04, 3.5],
          [2.28, 4.15],
          [1.3, 5.3],
          [0.6, 5.3],
          [0.6, 4.56],
          [1.17, 4.56],
        ].map(([x, y]) => [x * s, y]),
        { depth: 1.1, b: 0 },
      ),
    );
  }
  P.stone({ drift: [0, 0.8, 0] }, () => P.diamond({ h: 2.2, w: 0.85, d: 0.7, y: 5.5, color: 'cross', strength: 0.95 }));
  const o = [
    [-1.98, 0.1],
    [1.98, 0.1],
    [1.98, 3.42],
    [1.12, 4.48],
    [-1.12, 4.48],
    [-1.98, 3.42],
  ];
  P.use('portal', { color: 'cross', strength: 0.75 }, () =>
    P.face(
      o.map(([x, y]) => [x, y, 0.15]),
      { uv: o.map(([x, y]) => [x / 4, y / 4.5]) },
    ),
  );
};
function gangway(A, G) {
  const S = SLOTS[G.slot],
    n = A.detail > 0 ? 5 : 3,
    pts = [],
    at = (u) => {
      const [x, y, z] = G.at(u);
      return [abs(x), y, -G.s * z];
    };
  A.at({ p: S.p, ry: S.ry }, () =>
    A.at({ ry: (G.s * PI) / 2 }, () => {
      // local +z now leads to the pad
      for (let i = 0; i <= n; i++) pts.push([...at(i / n), G.half(i / n)]);
      path(A, pts, { first: 1, open: G.s }); // the tram leaves on the outer side
      const [z, y, x] = at(GATE_U);
      A.place('tram.gate', gate, { p: [x, y, z] });
      {
        const [z, y, x] = at(0.7);
        A.place('link.tie', tie, { p: [x, y, z], s: [G.half(0.7) / 2.5, 1, 1] });
      }
    }),
  );
}
// the tram's line: two bright threads and a breath of light between them, round the outside of a pad. It carries nothing until the tram comes
function track(A, T) {
  const n = A.detail > 0 ? 24 : 14,
    side = (u) => {
      const a = T.at(max(0, u - 0.01)),
        b = T.at(min(2, u + 0.01)),
        l = hypot(b[0] - a[0], b[2] - a[2]);
      return [(b[2] - a[2]) / l, -(b[0] - a[0]) / l];
    };
  for (const [k0, k1, strength, edge] of [
    [-0.95, -0.8, 0.6, 1],
    [-0.8, 0.8, 0.17, 0],
    [0.8, 0.95, 0.6, 1],
  ])
    A.use('light', { color: 'cross', strength }, () => {
      for (let i = 0; i < n; i++) {
        const u = (2 * i) / n,
          v = (2 * (i + 1)) / n,
          p = T.at(u),
          q = T.at(v),
          s0 = side(u),
          s1 = side(v),
          P = (p, s, k) => [p[0] + s[0] * k, p[1], p[2] + s[1] * k],
          o = [P(p, s0, k1), P(q, s1, k1), P(q, s1, k0), P(p, s0, k0)],
          uv = o.map(([x, , z]) => [x * 0.03, z * 0.03]);
        A.face(o, { uv, edge });
        A.face(o.slice().reverse(), { uv: uv.slice().reverse(), edge });
      }
    });
}

export function build(A) {
  const region = { edge: 6.2, rMin: 145, rMax: 312 },
    LAT = { tiles: abTiles(region), edges: abEdges(region) }; // the same tiling as the Forum's floor
  for (const R of RADIALS)
    A.at({ ry: R.a }, () =>
      A.at({ p: [0, 0, FORUM.apothem] }, () => {
        const lat = lattice(R, LAT);
        (R.main ? cardinal : diagonal)(A, R, lat);
        A.place('bridge.belvedere', belvedere, { p: [0, R.knot, RK - FORUM.apothem] });
        A.mark('bridge.' + R.k, [0, R.y(R.L * 0.22) + 0.1, R.L * 0.22]);
        A.mark('belvedere.' + R.k, [0, R.knot, RK - FORUM.apothem - 5]);
      }),
    );
  for (const K of LINKS) link(A, K);
  for (const G of GANGS) gangway(A, G);
  for (const T of STOPS) track(A, T);
}

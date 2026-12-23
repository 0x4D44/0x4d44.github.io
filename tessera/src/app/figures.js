// The live figures of the pattern book: the floor that never repeats, cut from the four-dimensional lattice, and what a slice is.
import { abTiles, abSlice } from '../kit/tiling.js';

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/** Draws the paving on a canvas for any slice w. Tiles near the end of their life shrink into the gap. */
export function pavingFigure(canvas) {
  const ctx = canvas.getContext('2d'),
    sliceOf = abSlice({});
  let tiles = [],
    edge = 30,
    size = '',
    w = 0,
    wait = 0,
    mid = [0, 0];
  const layout = () => {
    const W = canvas.clientWidth,
      H = canvas.clientHeight,
      k = Math.min(2, window.devicePixelRatio || 1),
      key = `${W}x${H}x${k}`;
    if (!W || key === size) return;
    size = key;
    canvas.width = Math.round(W * k);
    canvas.height = Math.round(H * k);
    edge = W < 520 ? 24 : 31;
    // the window stands off the centre: the pattern is symmetrical about that one point, and from there it would look regular
    mid = [11.3 * edge, 6.7 * edge];
    ctx.setTransform(k, 0, 0, k, (W / 2 - mid[0]) * k, (H / 2 - mid[1]) * k);
    tiles = abTiles({ edge, rMax: Math.hypot(W, H) / 2 + edge + Math.hypot(...mid), travel: sliceOf.travel }).filter(
      (t) => Math.abs(t.center[0] - mid[0]) < W / 2 + edge && Math.abs(t.center[1] - mid[1]) < H / 2 + edge,
    );
  };
  const draw = () => {
    wait = 0;
    layout();
    const W = canvas.clientWidth,
      H = canvas.clientHeight;
    if (!W) return;
    const tone = [css('--tile-a'), css('--tile-b')],
      lit = css('--stand');
    ctx.clearRect(mid[0] - W / 2, mid[1] - H / 2, W, H);
    for (const t of tiles) {
      const e = smooth(0, Math.min(0.05, (t.w1 - t.w0) / 2), Math.min(w - t.w0, t.w1 - w));
      if (e <= 0) continue;
      const [cx, cz] = t.center,
        g = edge * 0.045,
        k = e,
        sq = t.kind === 'square',
        a = t.corners;
      // inset by the gap, measured from the middle of the tile to its nearest side
      const near = edge * (sq ? 0.5 : Math.SQRT1_2 * 0.5),
        q = k * (1 - g / near);
      ctx.beginPath();
      a.forEach(([x, z], i) => ctx[i ? 'lineTo' : 'moveTo'](cx + (x - cx) * q, cz + (z - cz) * q));
      ctx.closePath();
      ctx.fillStyle = tone[sq ? 0 : 1];
      ctx.fill();
      if (e < 1) {
        ctx.globalAlpha = 1 - e;
        ctx.fillStyle = lit;
        ctx.fill();
        ctx.globalAlpha = 1;
      } else if (sq) {
        const s = 0.5;
        ctx.beginPath();
        a.forEach(([x, z], i) => ctx[i ? 'lineTo' : 'moveTo'](cx + (x - cx) * s, cz + (z - cz) * s));
        ctx.closePath();
        ctx.fillStyle = tone[1];
        ctx.fill();
      }
    }
  };
  const ask = () => {
    if (!wait) wait = requestAnimationFrame(draw);
  };
  const ro = new ResizeObserver(ask);
  ro.observe(canvas);
  const mo = new MutationObserver(ask);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', ask);
  ask();
  return {
    set(v) {
      w = v;
      ask();
    },
  };
}

// ---------------------------------------------------------------- what a slice is
const NS = 'http://www.w3.org/2000/svg',
  el = (tag, a, kids = []) => {
    const e = document.createElementNS(NS, tag);
    for (const k in a) e.setAttribute(k, a[k]);
    e.append(...kids);
    return e;
  };
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0),
  mean = (L) => L[0].map((_, i) => L.reduce((s, p) => s + p[i], 0) / L.length);
/** The corners of the slice through the cube [-1, 1]^n on which the coordinates add up to s: one on every edge that crosses it. */
export function cubeSlice(n, s) {
  const out = [];
  for (let i = 0; i < n; i++)
    for (let m = 0; m < 1 << (n - 1); m++) {
      const p = [];
      let sum = 0;
      for (let j = 0, k = 0; j < n; j++) {
        p[j] = j === i ? 0 : (m >> k++) & 1 ? 1 : -1;
        sum += p[j];
      }
      p[i] = s - sum;
      if (Math.abs(p[i]) <= 1 && !out.some((q) => q.every((v, j) => Math.abs(v - p[j]) < 1e-6))) out.push(p);
    }
  return out;
}
/** Its sides: the corners it has on each side of the cube, in order round the middle. `to` turns a point of the cube into one of the drawing. */
export function sliceFaces(n, s, to) {
  const V = cubeSlice(n, s),
    out = [];
  for (let i = 0; i < n; i++)
    for (const b of [-1, 1]) {
      const on = V.filter((p) => Math.abs(p[i] - b) < 1e-6).map(to);
      if (on.length < 3) continue;
      const c = mean(on),
        e = Array(n).fill(0);
      e[i] = b;
      const o = to(Array(n).fill(0)),
        h = to(e).map((v, j) => v - o[j]),
        L = Math.hypot(...h),
        nrm = h.map((v) => v / L);
      const u = on[0].map((v, j) => v - c[j]),
        v = [nrm[1] * u[2] - nrm[2] * u[1], nrm[2] * u[0] - nrm[0] * u[2], nrm[0] * u[1] - nrm[1] * u[0]],
        a = (p) => {
          const d = p.map((q, j) => q - c[j]);
          return Math.atan2(dot(d, v), dot(d, u));
        };
      out.push({ n: nrm, c, p: on.sort((p, q) => a(p) - a(q)) });
    }
  return out;
}
const R2 = Math.SQRT2,
  R3 = Math.sqrt(3),
  R6 = Math.sqrt(6);
// both stand on a corner: the way through runs along the longest diagonal
const CUBE = [
    [1 / R2, -1 / R2, 0],
    [1 / R3, 1 / R3, 1 / R3],
    [1 / R6, 1 / R6, -2 / R6],
  ],
  TESSERACT = [
    [0.5, 0.5, -0.5, -0.5],
    [0.5, -0.5, 0.5, -0.5],
    [0.5, -0.5, -0.5, 0.5],
  ];
/** A cube cut by a sheet beside a tesseract cut by our space, for any slice w. */
export function slicedFigure(box) {
  const T = 0.42,
    turn =
      (yaw) =>
      ([x, y, z]) => {
        const a = x * Math.cos(yaw) - z * Math.sin(yaw),
          b = x * Math.sin(yaw) + z * Math.cos(yaw);
        return [a, y * Math.cos(T) + b * Math.sin(T), b * Math.cos(T) - y * Math.sin(T)];
      }; // right, up, toward us
  const svgs = box.querySelectorAll('svg'),
    names = box.querySelectorAll('b'),
    K = 57,
    pt = ([x, y]) => `${(x * K).toFixed(1)} ${(-y * K).toFixed(1)}`,
    poly = (L, cls, extra = {}) => el('path', { d: 'M' + L.map(pt).join('L') + 'Z', class: cls, ...extra });
  for (const s of svgs) s.setAttribute('viewBox', '-130 -122 260 244');
  const inset = (L, k) => {
    const c = mean(L);
    return L.map((p) => p.map((v, i) => c[i] + (v - c[i]) * k));
  };
  return {
    set(w) {
      // left: the cube, the sheet, and the outline that the sheet cuts out of it
      {
        const s = 2.5 * w,
          to = turn(0.3),
          P = (p) => to(CUBE.map((b) => dot(b, p))),
          y = s / R3,
          low = [],
          high = [];
        for (let i = 0; i < 3; i++)
          for (let m = 0; m < 4; m++) {
            const a = [],
              b = [];
            for (let j = 0, k = 0; j < 3; j++) {
              a[j] = j === i ? -1 : (m >> k++) & 1 ? 1 : -1;
              b[j] = j === i ? 1 : a[j];
            }
            const sa = a[0] + a[1] + a[2],
              t = (s - sa) / 2,
              q = a.map((v, j) => v + (b[j] - v) * Math.min(1, Math.max(0, t)));
            if (t > 0) low.push([a, q]);
            if (t < 1) high.push([q, b]);
          }
        const line = (L, cls) => el('path', { d: L.map(([a, b]) => `M${pt(P(a))}L${pt(P(b))}`).join(''), class: cls }),
          sheet = Array.from({ length: 8 }, (_, i) =>
            to([Math.cos(((i + 0.5) * Math.PI) / 4) * 2.12, y, Math.sin(((i + 0.5) * Math.PI) / 4) * 2.12]),
          );
        const cut = cubeSlice(3, s)
          .map((p) => CUBE.map((b) => dot(b, p)))
          .sort((a, b) => Math.atan2(a[0], a[2]) - Math.atan2(b[0], b[2]))
          .map(to);
        svgs[0].replaceChildren(line(low, 'low'), poly(sheet, 'sheet'), poly(cut, 'cut'), line(high, 'high'));
        names[0].textContent = Math.abs(s) < 1 ? 'a hexagon' : 'a triangle';
      }
      // right: of the tesseract we only ever see the solid that our space cuts out of it. Its sides are drawn as stones with open joints
      {
        const s = 3.3 * w,
          to = turn(0.5 + w * 0.5),
          P = (p) => to(TESSERACT.map((b) => dot(b, p))),
          F = sliceFaces(4, s, P)
            .filter((f) => f.n[2] > 0)
            .sort((a, b) => a.c[2] - b.c[2]);
        svgs[1].replaceChildren(
          ...F.flatMap((f) => {
            const d = 0.5 + 0.5 * Math.max(0, f.n[0] * -0.45 + f.n[1] * 0.8 + f.n[2] * 0.4);
            return [poly(f.p, 'cut'), poly(inset(f.p, 0.9), 'side', { style: `--d:${(d * 100).toFixed(0)}%` })];
          }),
        );
        names[1].textContent = Math.abs(s) < 0.02 ? 'an octahedron' : Math.abs(s) < 2 ? 'a tetrahedron with its corners cut off' : 'a tetrahedron';
      }
    },
  };
}

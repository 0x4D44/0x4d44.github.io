// The map: the tesseract that the city is laid out on. Sixteen pads, thirty-two streets, nine monuments.
import { TES, SLOTS, FORUM, PRECINCT, toWorld } from '../city/layout.js';
import { PLACES, PADS } from './places.js';

const { PI, sin, cos, round } = Math,
  NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}, kids = []) => {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  for (const k of kids) e.append(k);
  return e;
};
const r1 = (v) => round(v * 10) / 10,
  path = (list, close = true) => 'M' + list.map(([x, z]) => `${r1(x)} ${r1(z)}`).join('L') + (close ? 'Z' : '');
const ngon = (n, r, a0 = 0, cx = 0, cz = 0) =>
  Array.from({ length: n }, (_, i) => {
    const a = a0 + ((i + 0.5) * 2 * PI) / n;
    return [cx + sin(a) * r, cz + cos(a) * r];
  });
const box = (w, d, c = 0, x = 0, z = 0) => {
  const a = w / 2,
    b = d / 2;
  return [
    [-a + c, -b],
    [a - c, -b],
    [a, -b + c],
    [a, b - c],
    [a - c, b],
    [-a + c, b],
    [-a, b - c],
    [-a, -b + c],
  ].map(([p, q]) => [p + x, q + z]);
};
const ring = (rx, rz, n = 48) => Array.from({ length: n }, (_, i) => [cos((i / n) * 2 * PI) * rx, sin((i / n) * 2 * PI) * rz]);
// each monument as it would be drawn on a site plan, in its own frame
const SHAPES = {
  forum: [ngon(24, 57), ngon(24, 31)],
  s: [box(22, 40, 4, -41), box(14, 40, 4, -21), box(14, 40, 4, 21), box(22, 40, 4, 41)],
  n: [box(72, 66, 12, -46, -40), box(72, 66, 12, 46, -40), box(72, 66, 12, -46, 40), box(72, 66, 12, 46, 40)],
  e: [ring(94, 78), ring(42, 26)],
  w: [box(116, 46, 6, 0, -8), box(38, 60, 8, -80, -8), box(38, 60, 8, 80, -8), ngon(16, 21, 0, 0, -52), box(110, 24, 8, 0, 48)],
  ne: [
    box(180, 22, 6, 0, 44),
    box(20, 60, 4, -80, 6),
    box(20, 60, 4, 80, 6),
    box(16, 116, 5, -58, -130),
    box(16, 116, 5, 0, -130),
    box(16, 116, 5, 58, -130),
  ],
  nw: [box(124, 24, 6, 0, -14), box(16, 320, 2, 0, -190)],
  se: [box(180, 62, 10), box(100, 30, 4)],
  sw: [box(180, 62, 10), ngon(16, 26, 0, 0, 8)],
};

/** Fills an svg. on: { pad(id), place(id) }. Returns { set({ pad, place }), look(x, z, yaw) }. */
export function drawMap(svg, on = {}) {
  svg.setAttribute('viewBox', '-478 -478 956 956');
  svg.replaceChildren();
  const lay = (name) => {
    const g = el('g', { class: name });
    svg.append(g);
    return g;
  };
  const ground = lay('ground'),
    streets = lay('streets'),
    stones = lay('stones'),
    pads = lay('pads'),
    me = lay('me');
  ground.append(el('path', { d: path(ngon(8, FORUM.corner)) }));
  for (const k in SLOTS)
    if (k !== 'forum')
      ground.append(
        el('path', {
          d: path(
            box(PRECINCT.w, PRECINCT.d, PRECINCT.c).map(([x, z]) => {
              const p = toWorld(k, [x, 0, z]);
              return [p[0], p[2]];
            }),
          ),
        }),
      );
  const lines = TES.edges.map((e) => {
    const a = TES.vertices[e.a],
      b = TES.vertices[e.b],
      l = el('path', { d: `M${r1(a.x)} ${r1(a.z)}L${r1(b.x)} ${r1(b.z)}`, class: e.kind });
    streets.append(l);
    return { e, l };
  });
  const press = (node, label, go) => {
    if (!go) return;
    node.setAttribute('role', 'button');
    node.setAttribute('tabindex', '0');
    node.append(el('title', {}, [label]));
    node.addEventListener('click', go);
    node.addEventListener('keydown', (v) => {
      if (v.key === 'Enter' || v.key === ' ') {
        v.preventDefault();
        go();
      }
    });
  };
  const marks = {},
    dots = {};
  for (const p of PLACES)
    if (p.slot) {
      const g = el(
          'g',
          { class: 'place' },
          SHAPES[p.slot].map((s, i) =>
            el('path', {
              ...(i && ['forum', 'e', 'se', 'sw'].includes(p.slot) ? { class: 'inner' } : {}),
              d: path(
                s.map(([x, z]) => {
                  const q = toWorld(p.slot, [x, 0, z]);
                  return [q[0], q[2]];
                }),
              ),
            }),
          ),
        ),
        c = SLOTS[p.slot].p;
      g.append(el('circle', { class: 'reach', cx: r1(c[0]), cy: r1(c[2]), r: 74 }));
      press(g, p.name, on.place && (() => on.place(p.id)));
      stones.append(g);
      marks[p.id] = g;
    }
  for (const q of PADS) {
    const g = el('g', { class: 'pad' }, [
      el('circle', { class: 'reach', cx: r1(q.x), cy: r1(q.z), r: 62 }),
      el('path', { d: path(ngon(8, 19, 0, q.x, q.z)) }),
    ]);
    press(g, q.name, on.pad && (() => on.pad(q.id)));
    pads.append(g);
    dots[q.id] = g;
  }
  const cone = el('path', { class: 'cone', d: 'M0 0L-62 -128A142 142 0 0 1 62 -128Z' }),
    dot = el('circle', { class: 'here', r: 15 }),
    eye = el('g', { visibility: 'hidden' }, [cone, dot]);
  me.append(eye);
  return {
    set({ pad = null, place = null }) {
      for (const id in dots) {
        const near = pad !== null && PADS[pad].next.includes(+id);
        dots[id].classList.toggle('near', near);
        dots[id].classList.toggle('on', +id === pad);
      }
      for (const id in marks) marks[id].classList.toggle('on', id === place);
      for (const { e, l } of lines) l.classList.toggle('near', pad !== null && (e.a === pad || e.b === pad));
    },
    look(x, z, yaw) {
      const r = Math.hypot(x, z),
        k = r > 452 ? 452 / r : 1;
      eye.setAttribute('visibility', 'visible');
      eye.setAttribute('transform', `translate(${r1(x * k)} ${r1(z * k)}) rotate(${r1((-yaw * 180) / PI)})`);
    },
  };
}

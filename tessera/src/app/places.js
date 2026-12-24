// Where a visitor can go: the monuments, the ring gate, the lift and the sixteen pads. Camera positions of a monument are in
// the frame of its slot (front faces +z, which is toward the Forum), so they follow the plan. `hour` is the hour that shows a
// place at its best, and `foot` is a second view, from where somebody standing in front of it would see it (`say`: what its button says instead).
import { TES, SLOTS, PRECINCT, toWorld } from '../city/layout.js';
import { poseOf } from './rig.js';

const HOME = { pos: [-330, 215, 860], target: [0, 40, 0], fov: 38 };

export const PLACES = [
  { id: 'city', name: 'The whole city', ...HOME, hour: 17.1, say: '' },
  {
    id: 'lift',
    name: 'Ride the lift',
    hour: 21.5,
    say: 'Up the cable of the space elevator, beside its cars and close past the crystal over the dome. High above, the cable meets a ring that runs right round the planet. Then look down and see the plan: two rings of pads, and the streets of the tesseract between them.',
  },
  {
    id: 'umbilicus',
    slot: 'forum',
    name: 'The Umbilicus',
    top: 146,
    pos: [-262, 62, 0],
    target: [0, 52, 0],
    fov: 40,
    hour: 16.6,
    foot: { pos: [-66, 1.75, 118], target: [-50, 13, 82], fov: 52, hour: 16.6 },
    say: 'The rotunda round the space elevator. Its dome comes apart towards the top so that the cable can pass. Pull the Slice slider to closed and the dome draws together, until only its top two rings still float.',
  },
  {
    id: 'arch',
    slot: 's',
    name: 'The Arch of Return',
    top: 100,
    pos: [-95, 26, -190],
    target: [0, 42, 0],
    fov: 38,
    hour: 9,
    foot: { pos: [-3, 8, 181], target: [0, 34, 0], fov: 60, hour: 19 },
    say: 'The way in on foot, with a portal in the middle passage. Pull the Slice slider to closed and it is almost a Roman arch. Push it to open and light comes through the joints.',
  },
  {
    id: 'tabularium',
    slot: 'n',
    name: 'The Tabularium',
    top: 200,
    pos: [-140, 30, 240],
    target: [0, 84, 0],
    fov: 44,
    hour: 17.1,
    foot: { pos: [-8, 0.4, 112], target: [0, 50, 0], fov: 64, hour: 10 },
    say: 'The archive: a pyramid cut crosswise into four. The stones that the rest of the city leaves out hang in the cleft, row above row, and one amber eye looks out over the Forum.',
  },
  {
    id: 'eighty',
    slot: 'e',
    name: 'The Eighty',
    top: 62,
    pos: [60, 80, 190],
    target: [0, 16, 0],
    fov: 42,
    hour: 19.2,
    foot: { pos: [74, 1.9, 64], target: [30, 12, 40], fov: 60, hour: 16.5 },
    say: 'An amphitheatre with eighty arches. Each one is a portal to a different world, so every visitor walks from home straight to a seat. The hologram over the arena is a map of the stars they come from, and below it a match is on: violet against amber, with a ball that can leave our slice.',
  },
  {
    id: 'thermae',
    slot: 'w',
    name: 'The Thermae',
    top: 72,
    pos: [118, 60, 190],
    target: [0, 24, 0],
    fov: 44,
    hour: 7.3,
    foot: { pos: [-6, 1.9, 84], target: [-26, 17, 40], fov: 62, hour: 8 },
    say: 'The baths. Steam leaves through the open crowns of the three vaults, and over the pool in front, water climbs in threads and hangs in the air as great round drops.',
  },
  {
    id: 'portus',
    slot: 'ne',
    name: 'The Portus',
    top: 98,
    pos: [176, 64, -318],
    target: [-6, 14, -84],
    fov: 42,
    hour: 7.1,
    foot: { pos: [-5.2, 2.2, -98], target: [-1, 16, -300], fov: 56, hour: 20.5, say: 'Stand on a quay' },
    say: 'The harbour. Its starships dock in the air, high above the lake, and leave for other stars through the Ring Gate far out beyond the piers.',
  },
  {
    id: 'gate',
    name: 'The Ring Gate',
    tag: [672.5, 176, -672.5],
    pos: [987, 74, -775],
    target: [634, 44, -648],
    fov: 48,
    hour: 17.8,
    say: 'Ships that travel faster than light leave from here. One goes every twenty seconds and leaves a streak behind it. The ring stands 950 m out and faces away from the city, so a misjudged jump points at nothing.',
  },
  {
    id: 'castellum',
    slot: 'nw',
    name: 'The Castellum',
    top: 58,
    pos: [-72, 20, 82],
    target: [1, 20, -12],
    fov: 45,
    hour: 8.2,
    foot: { pos: [-11, 2.7, 24.5], target: [1, 19, -14], fov: 62, hour: 9 },
    say: 'The end of the aqueduct. The water falls in steps, each 2.414 times shorter than the one before. From the top pool it goes up instead, through the gap in the great arch, and holds the keystone in the air.',
  },
  {
    id: 'basilica',
    slot: 'se',
    name: 'The Basilica',
    top: 84,
    pos: [70, 58, 210],
    target: [0, 30, 0],
    fov: 42,
    hour: 17.2,
    foot: { pos: [-26, 2, 84], target: [0, 28, 20], fov: 60, hour: 17.3 },
    say: 'The law courts. A Paris palace front with crystal roofs that have lifted off, and one giant arch in the middle where the cornice bends up.',
  },
  {
    id: 'odeon',
    slot: 'sw',
    name: 'The Odeon',
    top: 84,
    pos: [-75, 58, 210],
    target: [0, 31, 0],
    fov: 42,
    hour: 6.8,
    foot: { pos: [-30, 2, 80], target: [-6, 27, 20], fov: 64, hour: 6.8 },
    say: 'The concert hall. The cornice bends outward round the stage. Over it the pediment steps forward as six arches, like sound leaving the hall.',
  },
];
export const placeOf = (id) => PLACES.find((p) => p.id === id);

const world = (slot, q) => (slot ? toWorld(slot, q) : q);
/** Camera pose of a place, from the air or on foot. */
export const placePose = (p, foot = false) => {
  const v = foot && p.foot ? { ...p.foot, stand: true } : p;
  return poseOf({ ...v, pos: world(p.slot, v.pos), target: world(p.slot, v.target) });
};
/** The lowest an eye may be at a spot: 2.2 m above the paving of the terrace there, or above the Forum's level where there is none. */
export function floorAt([x, , z]) {
  for (const k in SLOTS) {
    if (k === 'forum') continue;
    const { p, ry } = SLOTS[k],
      c = Math.cos(ry),
      s = Math.sin(ry),
      a = x - p[0],
      b = z - p[2],
      u = Math.abs(c * a - s * b),
      v = Math.abs(s * a + c * b),
      { w, d, c: cut } = PRECINCT;
    if (u < w / 2 && v < d / 2 && u + v < (w + d) / 2 - cut) return p[1] + 2.2;
  }
  return 2.2;
}
// How high a flight has to pass: [x, z, height, out to this distance from the middle, and down to nothing by that one]
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const HIGH = [
  [...at('forum'), 168, 82, 140],
  [...at('n'), 215, 5, 112],
  [...at('ne'), 108, 98, 128],
  [672.5, -672.5, 192, 96, 132],
  ...Object.keys(SLOTS)
    .filter((k) => k !== 'forum')
    .map((k) => [...at(k), 88, 90, 126]),
];
function at(k) {
  return [SLOTS[k].p[0], SLOTS[k].p[2]];
}
export const roofAt = (x, z, w = 0) => {
  const o = Math.max(0, w) ** 2;
  return HIGH.reduce((m, [a, b, h, r0, r1]) => Math.max(m, h * (1 + 0.5 * o) * (1 - smooth(r0 + 14 * o, r1 + 14 * o, Math.hypot(x - a, z - b)))), 0);
}; // the stones reach further when the slice is open
/** Where its name floats. */
export const placeTop = (p) => p.tag || (p.slot ? world(p.slot, [0, p.top, 0]) : null);

// ---------------------------------------------------------------- pads
// the monuments clockwise from north, 45 degrees apart. A pad stands between two of them and is named after both
const ROUND = ['tabularium', 'portus', 'eighty', 'basilica', 'arch', 'odeon', 'thermae', 'castellum'],
  short = (id) => placeOf(id).name.replace(/^The | of Return$/g, '');
export const EYE = 1.95;
export const PADS = TES.vertices.map((v) => {
  const k = Math.floor((Math.atan2(v.x, -v.z) / (Math.PI / 4) + 8) % 8),
    sides = [ROUND[k], ROUND[(k + 1) % 8]].map(short),
    inner = v.ring === 'inner';
  return {
    id: v.id,
    x: v.x,
    z: v.z,
    y: 0.6,
    ring: v.ring,
    sides,
    next: v.neighbours,
    name: `${inner ? 'Forum' : 'Outer'} pad, between the ${sides[0]} and the ${sides[1]}`,
    short: `${inner ? 'Forum: ' : ''}${sides.join('\u00a0/ ')}`,
  };
});
/** The modelled pads know their own floor heights. */
export function setPads(list) {
  for (const p of list) {
    const q = PADS[p.id];
    if (q) q.y = p.y ?? p.pos?.[1] ?? q.y;
  }
}
/** Standing on a pad, facing the middle of the city unless told otherwise. */
export const padPose = (id, look = null) => {
  const p = PADS[id],
    pos = [p.x, p.y + EYE, p.z],
    t = look || [0, p.y + EYE + (p.ring === 'inner' ? 34 : 44), 0];
  return poseOf({ pos, target: t, fov: 58, stand: true });
};
/** The pads passed on the way from a to b: one coordinate changes at each hop. */
export function route(a, b) {
  const list = [];
  let at = a;
  for (let k = 0; k < 4; k++) {
    const bit = 1 << k;
    if ((a ^ b) & bit) {
      at ^= bit;
      list.push(at);
    }
  }
  return list;
}
export { SLOTS };

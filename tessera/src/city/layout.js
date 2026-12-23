// The plan of Tessera as plain numbers: a tesseract seen corner-on. No 3D library needed, so the page can draw its map
// before the city is built. Metres, y up, +x east, +z south.
import { tesseract } from '../kit/tiling.js';

export const EDGE = 320;
export const TES = tesseract(EDGE); // 16 vertices (the pads), 32 edges (the streets)
export const PAD_R = 7.5;
export const LACUS_Y = -150;
export const FORUM = { corner: 165, apothem: 165 * Math.cos(Math.PI / 8), pave0: 63, pave1: 149 };
export const STAR = (EDGE * (Math.SQRT2 - 1)) / 2; // 66.3: the inlaid star clears the Rotunda

const K = Math.SQRT1_2,
  R = 386;
const dir = { s: [0, 1], n: [0, -1], e: [1, 0], w: [-1, 0], ne: [K, -K], nw: [-K, -K], se: [K, K], sw: [-K, K] };
const level = { s: -8, n: 14, e: 0, w: 0, ne: 4, nw: 6, se: -4, sw: -4 };
const reach = { n: 396 };
export const SLOTS = { forum: { p: [0, 0, 0], ry: 0, dir: [0, 0] } };
for (const k in dir) {
  const [x, z] = dir[k],
    r = reach[k] || R;
  SLOTS[k] = { p: [x * r, level[k], z * r], ry: Math.atan2(-x, -z), dir: dir[k], r };
}

/** Precinct terrace outline in the slot's own frame: w along the ring, d along the radius, corners cut. */
export const PRECINCT = { w: 216, d: 176, c: 38, thick: 14 };

/** A point of a slot's own frame (front, +z, faces the Forum) in the city's frame. */
export function toWorld(slot, [x, y, z]) {
  const { p, ry } = SLOTS[slot],
    c = Math.cos(ry),
    s = Math.sin(ry);
  return [p[0] + c * x + s * z, p[1] + y, p[2] - s * x + c * z];
}

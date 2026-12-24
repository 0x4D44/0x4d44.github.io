// The plan of Tessera for the modellers: the plain numbers of layout.js, with outlines and frames made from them.
import { matrix, SILVER } from '../kit/mesh.js';
import { ngon, rect } from '../kit/solids.js';
import { EDGE, TES, PAD_R, LACUS_Y, FORUM, STAR, SLOTS, PRECINCT, toWorld } from './layout.js';
export { EDGE, TES, PAD_R, LACUS_Y, FORUM, STAR, SLOTS, PRECINCT, toWorld };

/** Building frame for a slot: front (+z) faces the Forum. */
export const slotMatrix = (k) => matrix({ p: SLOTS[k].p, ry: SLOTS[k].ry });

export const precinctPoly = (grow = 0) => rect(PRECINCT.w + grow * 2, PRECINCT.d + grow * 2, PRECINCT.c + grow * 0.586);
export const forumPoly = (grow = 0) => ngon(8, FORUM.corner + grow / Math.cos(Math.PI / 8));

/** Buildings by name: the slot each stands in, and a label for those that get an elevation. */
export const BUILDINGS = {
  terraces: { slot: 'forum' },
  umbilicus: { slot: 'forum', label: 'The Umbilicus' },
  arch: { slot: 's', label: 'The Arch of Return' },
  tabularium: { slot: 'n', label: 'The Tabularium' },
  eighty: { slot: 'e', label: 'The Eighty' },
  thermae: { slot: 'w', label: 'The Thermae' },
  portus: { slot: 'ne', label: 'The Portus' },
  castellum: { slot: 'nw', label: 'The Castellum' },
  basilica: { slot: 'se', label: 'The Basilica' },
  odeon: { slot: 'sw', label: 'The Odeon' },
  bridges: { slot: 'forum' },
  pads: { slot: 'forum' },
  insulae: { slot: 'forum' },
  streets: { slot: 'forum' },
  life: { slot: 'forum' },
  indoors: { slot: 'forum' },
  arena: { slot: 'e' },
  crowd: { slot: 'e' },
  ride: { slot: 'forum' },
};
export { SILVER };

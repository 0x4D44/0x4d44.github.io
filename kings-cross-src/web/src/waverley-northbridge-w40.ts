// Wave 40 North Bridge night (F3, F6; both frontage scorers on b3b73706): in wv-north-bridge-west the deck read as one uniform orange
// band of lamp spill, x 100-420 y 338-356, about 76 luma against the deck's noon 79 (MEASURED on BASE). MEASURED by a capture with
// North Bridge's deck pools left out (w40a): the band is those pools (the deck falls to 6 luma), each 8 m to its edge (urbanLampOptions)
// and so, seen along the deck at a grazing angle, run into one strip. Each lamp standing on the deck (within North Bridge's reach,
// northBridgeSpots) keeps its pool, `radius` m to its edge, so it lies under its own lamp with dark deck between. ASSUMED radius.
import type { LampSpot } from '../../core/streetlights.ts';
import { northBridgeSpots } from './waverley-bridge-lamps.ts';
import type { Pt } from '../../core/geo.ts';

export const NB_DECK_POOLS_W40 = { radius: 4.5 } as const;
/** The lamps on North Bridge's deck among `spots` (both the street lamps and the approach rows), for their pools' radius. */
export function northBridgeDeckPools(spots: readonly LampSpot[], frame: { length: number; at: (s: number, t: number) => Pt } | undefined): (s: LampSpot, radius: number) => number {
  const deck = northBridgeSpots(spots, frame);
  return (s, radius) => deck.has(s) ? NB_DECK_POOLS_W40.radius : radius;
}

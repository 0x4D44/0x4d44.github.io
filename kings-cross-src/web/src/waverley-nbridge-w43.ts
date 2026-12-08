// Wave 43 North Bridge (F3, frontage baselines 38ed197f s1 and s2): the spandrel arcade finer and stockier (geometry,
// waverley-nbarcade-w43.ts), the rib web's light-to-shadow fall (day only, a chunk for the
// shared paint's day program, waverley-frontage.ts, after wave 42's), and the deck's lamp pools round and tighter at night
// (waverley-lamps.ts).
import type { Pt } from '../../core/geo.ts';
import type { LampSpot } from '../../core/streetlights.ts';
import { northBridgeSpots } from './waverley-bridge-lamps.ts';
import { NB_RIB_W42, northRibW42 } from './waverley-nbridge-w42.ts';
import { NB_RIB_W41 } from './waverley-nbpiers-w41.ts';

const n = (v: number) => v.toFixed(4);

/** Both scorers, gap 2 (wv-north-bridge-west x 700-860 y 320-370): "the rib shading reads only zoomed in". On 38ed197f the web drew three
 *  flat steps, MEASURED x 800: 73 (3 px) under the flange, 127 (3 px), 172 (5 px), then the lip. Each outer rib's west web (wave 39's
 *  marks, v 0 at the bottom flange to 1 at the top) now falls continuously from `lit` just over the lip (to `from`) down to `shade` under
 *  the top flange (from `to`), a curved plate turning out of the sun, so the fall reads across 8-12 px at native size; wave 42's lit lip
 *  at its foot is kept, and wave 41's foot shade stays out. Taken as a ratio to wave 42's own factor, so wave 39's straps and rivets keep their tone. ASSUMED, photo-scaled. */
/** Pass 2 (own capture p1 on 766be773: the web drew 182 to 121 luma over 8 px, x 800 y 347-355; the visible web is v 0.1-0.6, the band
 *  above it the flange's edge): `lit` 1.15 (was 1.12), `shade` 0.32 (was 0.36), the fall from 0.08 (was 0.12) to 0.8 (was 0.97), so the
 *  visible web falls to about 0.45 of its foot. The web's mean 0.9 of wave 42's. */
export const NB_RIB_W43 = { lit: 1.15, shade: 0.32, from: 0.08, to: 0.8 } as const;
export function northRibW43(K: typeof NB_RIB_W43 = NB_RIB_W43): string {
  const w42 = northRibW42(), body = w42.slice(w42.indexOf(' float r42V'), w42.indexOf(' diffuseColor.rgb *= r42M;')).replace(/r42/g, 'q43');
  return `
// north-rib-w43-begin
if (vPaintStone.y > 99.0 && vPaintStone.y < 302.0 && vPaintStone.x < -0.09 && vPaintStone.x > -0.41) {
${body} float r43M = mix(${n(K.lit)},${n(K.shade)},smoothstep(${n(K.from)},${n(K.to)},q43V));
 if (q43V < q43L) r43M = ${n(NB_RIB_W42.lip[1]!)};
 r43M /= mix(${n(NB_RIB_W41.foot)},1.0,smoothstep(0.0,${n(NB_RIB_W41.rise)},q43V));
 diffuseColor.rgb *= r43M/max(q43M,1e-3);
}
// north-rib-w43-end`;
}

/** s1 night (wv-north-bridge-west x 230-420 y 335-350): "the deck lamp spill is short orange patches, still a little smeared"; from above
 *  (night wv-overview x 600-780 y 300-500) the pools must stay round. Wave 42's 6.6 by 4.6 m pools (world x by z, the bridge 16 degrees
 *  off z) run 6.6 m across the deck toward the west camera, which sees across the bridge at a slant, so each patch draws longer than its
 *  lamp's own reach. Each deck lamp's pool is `size` m square, round from above and a third shorter on screen. ASSUMED size. */
export const NB_DECK_POOLS_W43 = { size: 4.0 } as const;
export function northBridgeDeckPoolSizeW43(spots: readonly LampSpot[], frame: { length: number; at: (s: number, t: number) => Pt } | undefined,
  fallback?: (s: LampSpot, i: number) => readonly [number, number] | undefined): (s: LampSpot, i: number) => readonly [number, number] | undefined {
  const deck = northBridgeSpots(spots, frame), size = [NB_DECK_POOLS_W43.size, NB_DECK_POOLS_W43.size] as const;
  return (s, i) => deck.has(s) ? size : fallback?.(s, i);
}

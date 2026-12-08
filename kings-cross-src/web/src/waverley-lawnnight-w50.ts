// Waverley wave 50 lawnnight (C3 by night; both 9fbd9a3b city baselines). Night has no reference photos: the aim is plausibility.
//  1. wv-scott-monument: "a broad, even diagonal light band across the lawn (x 0-1000, y 470-760) with no lamp to explain it". MEASURED
//     (Node raycast from the frozen eye over the context DTM): the band is wave 43's Scott path pool (waverley-night-w43.ts W43_SCOTT),
//     its first lamp's 13 m reach spread over the near lawn, on top of wave 45's own pool from the drawn standard on the same spot
//     (W45_SCOTT_LAMPS). Its reach is now W50_SCOTT_REACH, so it is a pool round the off-frame standard's foot, not a wash.
//  2. wv-calton-hill-panorama: "the near tree crowns carry a slightly flat grey fill (x 500-1280, y 450-800)". That fill is wave 38's moon
//     and sky light on the hill's crowns (waverley-w38-calton.ts). After dark it now keeps only `floor` of itself away from the street lamps
//     and rises toward them, on the faces turned to a lamp, so the crowns read near-black with lit edges near the lamps.
// Night programs only (both blocks are added after dark); no triangles, no draws. Nothing here is Network Rail data.

const f = (v: number) => v.toFixed(3);

/** W43_SCOTT's reach (m), was 13: its first lamp stands on wave 45's drawn standard's spot, just left of the frame (W45_SCOTT_LAMPS), and
 *  that standard already draws its own pool. MEASURED, Node raycast from the frozen eye over the context DTM: the band's lit lawn lay
 *  5-8 m off the standard (x 240-600, y 600-720); its edge 12 m off. Own capture lawn1: at 7.5 m the band stayed (x 0-600, y 600-760,
 *  luma 40-80), so 5 m: the off-frame light stays a pool at the standard's foot in the frame's near-left corner. */
export const W50_SCOTT_REACH = 5;

/** The panorama's street lamps whose light can reach the near crowns: `lamps` (x, y, z world m), the lamp spots (waverleyLampSpots)
 *  within 160 m of the panorama eye (365, 45.4, -301) and inside its frame (bearings 104-176 degrees), MEASURED (Node, the lamp roads
 *  over the context DTM), their heads `head` m over the spot (ASSUMED). A crown's fill is `floor` of wave 38's, plus `gain` times each
 *  lamp's fall `r^2 / (r^2 + d^2)` (d the distance to the head, `r` m: a broad fall, as the lamp lights the crowns' sides from well below
 *  and beside them), times how squarely the face is turned toward that lamp (`face` of it whatever the turn, the rest by n.l). ASSUMED. */
export const W50_CROWN_LAMPS = {
  lamps: [
    [311.2, 22.5, -248.2], [292.7, 22.7, -262.9], [264.4, 18.2, -268.9], [234.4, 13.1, -271.4],
    [295.1, 20.6, -232.9], [336.6, 22.1, -242.3], [354.0, 22.0, -231.4], [280.8, 21.7, -215.7],
  ] as readonly (readonly [number, number, number])[],
  head: 5, r: 16, gain: 2, face: .1, floor: .25,
} as const;

/** GLSL: declares `float w50Lamp`, the crowns' fill factor, from `world` (vec3 world position) and `n` (vec3 unit world normal). */
export function w50CrownLampGlsl(world: string, n: string): string {
  const C = W50_CROWN_LAMPS;
  return `
  // w50-crown-lamps-begin (W50_CROWN_LAMPS)
  float w50Lamp = ${f(C.floor)};
${C.lamps.map(([x, y, z], i) => `  { vec3 w50D${i} = vec3( ${f(x)}, ${f(y + C.head)}, ${f(z)} ) - ${world}; float w50Q${i} = dot( w50D${i}, w50D${i} );
    w50Lamp += ${f(C.gain)} * ${f(C.r * C.r)} / ( ${f(C.r * C.r)} + w50Q${i} ) * ( ${f(C.face)} + ${f(1 - C.face)} * max( 0.0, dot( ${n}, w50D${i} / sqrt( max( w50Q${i}, 1e-4 ) ) ) ) ); }`).join('\n')}
  // w50-crown-lamps-end`;
}

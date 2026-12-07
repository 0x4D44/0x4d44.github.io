// Waverley wave 40, city (C6) night: the Castle crag's flood graded by its lamps. Both b3b73706 city baselines (s2): by night "the crag
// is lit almost evenly end to end", castle view x 480-1175, y 385-505; MEASURED on that capture, the face's median luma 28-42 in every
// tenth from x 550 to 1040 (the round-24 pools, 9 m and 5 m, read as texture, not as lamps). The rock is floodlit from lamps on the
// ground at its foot (ASSUMED: a lamp every `spacing` m along the face, one standing under the curtain at x -640, z 355, the round-7
// sample), each a cone narrow at the foot (`sharp[0]`, a power of the lamp's cosine) spreading up the rock (`sharp[1]` by `up` m), from
// `low` between two lamps to `high` on one. On the rock's materials only (CASTLE_NIGHT_ROCK.names), inside the night castle wash; the
// walls' wash and the summit copings are untouched. Pass 2 (own capture c1: the view's night mean 14.4 to 14.2): `low` .3 to .4 and
// `high` 1.6 to 1.75, the mean back near BASE's, the pools' peaks under the noon face.
// Pass 3 (own capture c2: the pools' peaks at the noon face's p90, x 970-1110, and the lighter scrub (wave 40, CASTLE_VEG) lit to a
// lime-yellow under the amber flood): `high` 1.6, and on the rock (over `greenY` m) a green albedo takes `green` of the flood, so the
// scrub stays an olive shade on the lit rock by night.
export const CASTLE_ROCK_LAMPS={spacing:46,at:-515.75,sharp:[3,1.1] as [number,number],up:[36,64] as [number,number],low:.4,high:1.6,green:.5,greenY:[33,38] as [number,number]} as const;
/** The GLSL line for the castle wash (waverley-night.ts, CASTLE_NIGHT_ROCK branch): scales `castleFall` by the lamps' pools. */
export function castleRockLamps():string{
 const L=CASTLE_ROCK_LAMPS,f=(v:number)=>v.toFixed(3);
 return `
  // castle-rock-lamps (W40 C6, waverley-castle-w40.ts CASTLE_ROCK_LAMPS): the rock's flood in pools from its lamps, spreading up the face
  { float rlUp = smoothstep( ${f(L.up[0])}, ${f(L.up[1])}, vStationLampWorld.y );
   float rlLamp = pow( 0.5 + 0.5*cos( 6.2832*( vStationLampWorld.x + 0.35*vStationLampWorld.z - ${f(L.at)} )/${f(L.spacing)} ), mix( ${f(L.sharp[0])}, ${f(L.sharp[1])}, rlUp ) );
   castleFall *= mix( ${f(L.low)}, ${f(L.high)}, rlLamp );
   float rlGreen = smoothstep( 0.08, 0.2, ( diffuseColor.g - max( diffuseColor.r, diffuseColor.b ) )/max( diffuseColor.g, 1e-3 ) )*smoothstep( ${f(L.greenY[0])}, ${f(L.greenY[1])}, vStationLampWorld.y );
   castleFall *= mix( 1.0, ${f(L.green)}, rlGreen ); }`;
}

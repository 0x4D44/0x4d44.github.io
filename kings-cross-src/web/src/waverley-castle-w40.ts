// Waverley wave 40, city (C6) night: the Castle crag's flood graded by its lamps. Both b3b73706 city baselines (s2): by night "the crag
// is lit almost evenly end to end", castle view x 480-1175, y 385-505; MEASURED on that capture, the face's median luma 28-42 in every
// tenth from x 550 to 1040 (the round-24 pools, 9 m and 5 m, read as texture, not as lamps). The rock is floodlit from lamps on the
// ground at its foot (ASSUMED: a lamp every `spacing` m along the face, one standing under the curtain at x -640, z 355, the round-7
// sample), each a cone narrow at the foot spreading up the rock (by `up` m), from
// `low` between two lamps to `high` on one. On the rock's materials only (CASTLE_NIGHT_ROCK.names), inside the night castle wash; the
// walls' wash and the summit copings are untouched. Pass 2 (own capture c1: the view's night mean 14.4 to 14.2): `low` .3 to .4 and
// `high` 1.6 to 1.75, the mean back near BASE's, the pools' peaks under the noon face.
// Pass 3 (own capture c2: the pools' peaks at the noon face's p90, x 970-1110, and the lighter scrub (wave 40, CASTLE_VEG) lit to a
// lime-yellow under the amber flood): `high` 1.6, and on the rock (over `greenY` m) a green albedo takes `green` of the flood, so the
// scrub stays an olive shade on the lit rock by night.
// Landing pass 2 (w40 castle p1 scorer: "bright and darker columns", not separate cones; the view's night mean 15.79 BASE to 15.67):
// each lamp a cone with a soft edge (`edge` of the spacing), its half-width `width[0]` of the spacing at the foot to `width[1]` up the
// face, the gaps between falling to `low` (near dark), the cones at `high`, held to `crestHigh` over the wall-foot band (`crest` m,
// already the brightest), and the green albedo at `green` .7 (the scrub is darker by day now), so the mean stays at BASE's.
// Pass 2b (own capture c4: the view's mean 14.23 to 14.19, and a cone's p90 over the noon face's at x 970): the cones wider
// (`width` .2-.34 to .26-.4) and lower (`high` 1.8 to 1.6).
// Landing pass 3 (w40 castle p2 scorer: the gaps hung from the wall foot as dark lobes, x 643-700 and 950-995, y 385-450, and the
// street lamp at x 970 glowed in one): a lamp every 23 m (46; a cone now centred behind that street lamp, 150 px from its neighbours),
// each cone brightest low (`high[0]`) and dimmer up the face (`high[1]`), its half-width `width[0]` of the spacing at the foot to
// `width[1]` by `up[1]` m, so the gaps close under the wall; the crest band's own clamp goes (the cones are dim there already).
// Carry-over (w40 p3 landing scorer: the cones repeat like arches at an even 23 m): each lamp moved off its 23 m mark by up to `jitter`
// of the spacing and its cone's gain varied over `gain`, both by a hash of the lamp's index (ASSUMED), so the pools are irregular; the
// lamps under the round-7 sample (x -640) and behind the x 970 street lamp keep their cones within the jitter.
export const CASTLE_ROCK_LAMPS={jitter:.2,gain:[.8,1.25] as [number,number],spacing:23,at:-515.75,width:[.2,.6] as [number,number],edge:.07,up:[38,60] as [number,number],low:.1,high:[1.9,1.15] as [number,number],green:.7,greenY:[33,38] as [number,number]} as const;
/** The GLSL line for the castle wash (waverley-night.ts, CASTLE_NIGHT_ROCK branch): scales `castleFall` by the lamps' pools. */
export function castleRockLamps():string{
 const L=CASTLE_ROCK_LAMPS,f=(v:number)=>v.toFixed(3);
 return `
  // castle-rock-lamps (W40 C6, waverley-castle-w40.ts CASTLE_ROCK_LAMPS): the rock's flood in pools from its lamps, spreading up the face
  { float rlUp = smoothstep( ${f(L.up[0])}, ${f(L.up[1])}, vStationLampWorld.y );
   float rlS = ( vStationLampWorld.x + 0.35*vStationLampWorld.z - ${f(L.at)} )/${f(L.spacing)};
   float rlI = floor( rlS + 0.5 );
   float rlW = mix( ${f(L.width[0])}, ${f(L.width[1])}, rlUp );
   float rlLamp = 0.0;
   float rlK = 0.0;
   float rlH = 0.0;
   rlK = rlI - 1.0; rlH = fract( sin( rlK*12.9898 + 3.1 )*43758.5453 );
   rlLamp = max( rlLamp, mix( ${f(L.gain[0])}, ${f(L.gain[1])}, fract( rlH*7.13 ) )*( 1.0 - smoothstep( rlW - ${f(L.edge)}, rlW + ${f(L.edge)}, abs( rlS - rlK - ${f(2*L.jitter)}*( rlH - 0.5 ) ) ) ) );
   rlK = rlI + 0.0; rlH = fract( sin( rlK*12.9898 + 3.1 )*43758.5453 );
   rlLamp = max( rlLamp, mix( ${f(L.gain[0])}, ${f(L.gain[1])}, fract( rlH*7.13 ) )*( 1.0 - smoothstep( rlW - ${f(L.edge)}, rlW + ${f(L.edge)}, abs( rlS - rlK - ${f(2*L.jitter)}*( rlH - 0.5 ) ) ) ) );
   rlK = rlI + 1.0; rlH = fract( sin( rlK*12.9898 + 3.1 )*43758.5453 );
   rlLamp = max( rlLamp, mix( ${f(L.gain[0])}, ${f(L.gain[1])}, fract( rlH*7.13 ) )*( 1.0 - smoothstep( rlW - ${f(L.edge)}, rlW + ${f(L.edge)}, abs( rlS - rlK - ${f(2*L.jitter)}*( rlH - 0.5 ) ) ) ) );
   castleFall *= mix( ${f(L.low)}, mix( ${f(L.high[0])}, ${f(L.high[1])}, rlUp ), rlLamp );
   float rlGreen = smoothstep( 0.08, 0.2, ( diffuseColor.g - max( diffuseColor.r, diffuseColor.b ) )/max( diffuseColor.g, 1e-3 ) )*smoothstep( ${f(L.greenY[0])}, ${f(L.greenY[1])}, vStationLampWorld.y );
   castleFall *= mix( 1.0, ${f(L.green)}, rlGreen ); }`;
}

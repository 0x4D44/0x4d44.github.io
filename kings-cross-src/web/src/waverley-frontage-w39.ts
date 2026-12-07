// Wave 39: the Balmoral's sandstone a sooted grey-buff, greyer storey by storey up to the gables, not one clean saturated gold (F6, F1; both
// frontage baselines 0cbce0ad s1/s2; wv-waverley-bridge-mound against R-wv2-b, wv-balmoral-east-end against R-wv2-a2).

/** By day only (compiled into the day facade, paint and tower programs alone, after balmoralStone38). ASSUMED values, tuned from captures.
 *  MEASURED on 0cbce0ad day (the warm stone pixels of each box; saturation (max-min)/max of sRGB, hue of the mean):
 *  - R-wv2-b (the Mound photo): first floor x 70-560 y 400-470 saturation 0.26 hue 29.5; the top storey x 70-560 y 330-370 0.18 hue 29; the
 *    gables x 80-560 y 270-330 0.14 hue 25. The stone greys and cools storey by storey up the building.
 *  - wv-waverley-bridge-mound: front x 30-420 y 190-370 0.34 hue 33, its top storeys 0.34 hue 31, its gables 0.29 hue 32: one even gold.
 *  - wv-balmoral-east-end: the street fronts x 300-940 y 380-660 0.41 hue 34 at every storey, the gables 0.42.
 *  So the stone's chroma about its own luma (linear) times `mound` on the Mound's faces and `street` on the street fronts (as BALMORAL_W38
 *  parts them), and further times `storey` ([0] under `from` m over the street, easing to [1] at `to`, and to [2] at the cornice
 *  `cornice` m and over), its blue down by `yellow` of the chroma taken, so the hue holds (the sky fill turns greyed stone pink).
 *  Aim: the Mound's first floor ~0.26, its top storey ~0.19, its gables ~0.15, the east end's lower floors ~0.25 (pass 2 below).
 *  - `vary`: each storey (between the sill courses, `rows` m from `row0`) and each bay (`bay` m along the wall, eased across it) its own
 *    soot: value +/- `vary[0]`, chroma +/- `vary[1]`; no hard edge inside a storey, so it reads as weathering, not a grid of patches.
 *  - `south` (s1/s2: the Mound's side face x 425-530 y 190-425 yellower, flat, a hard change at the corner): MEASURED its top storeys
 *    luma 108 against the front's 90, its lower 112 against 124: one flat tone. The south face's stone over `south.from` m darkened toward
 *    `south.dark` at `south.to` m, as the front's soot runs.
 *  - `frieze` the stone under the main cornice (from `frieze[0]` m to `frieze[1]` m) times `frieze[2]`: the soot that lodges under it. */
// pass 2 (the b1 capture: overshot, the lit colour lost more chroma than the albedo's share and turned pink under the blue sky fill: the
// Mound's first floor 0.20 hue 27, its top storey 0.09 hue 10, its gables 0.09 hue 16; the east end's lower floors 0.25 hue 29, its
// upper 0.17 hue 25): the Mound's share .92 (was .82), the storeys .82 and .7 (were .72 and .6), and no green cut but the blue taken down
// with the chroma (`yellow` of the chroma taken), so the hue holds near 29. Fitted on b1 and the base, line through both points per box.
export const BALMORAL_W39={chroma:.62,mound:.92,street:.61,storey:[1,.82,.7] as const,from:12,to:20,cornice:25.5,yellow:.12,
 vary:[.035,.1] as const,rows:3.7,row0:9.0,bay:4.2,
 south:{from:13,to:22,dark:.86},
 frieze:[23.2,25.4,.92] as const} as const;

const f=(v:number)=>v.toFixed(4),v3=(c:readonly number[])=>`vec3(${c.map(v=>v.toFixed(5)).join(',')})`;

/** BALMORAL_W39 as GLSL: `gate` (a GLSL float) the hotel's stone; `kind` the program; `P` the street (world y). Needs vNormal, viewMatrix,
 *  cameraPosition, vViewPosition, hemisphereLights and diffuseColor. */
export function balmoralStone39(gate:string,kind:'paint'|'facade'|'tower',o:{P:number}):string{
 const B=BALMORAL_W39,S=B.south,R=B.frieze;
 return `
// balmoral-stone-39-begin
#if NUM_HEMI_LIGHTS > 0
${kind==='paint'?'#ifdef USE_COLOR':'#ifdef USE_MAP'}
 {
  float ySun = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)));
  float yDay = ySun*(${gate});
  vec3 yN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  vec3 yW = cameraPosition - vViewPosition*mat3(viewMatrix);
  float yH = yW.y-${f(o.P)};
  vec3 yC = diffuseColor.rgb;
  float yL = max(dot(yC,vec3(0.2126,0.7152,0.0722)),0.0001);
  float yStone = 1.0-smoothstep(${f(B.chroma)},${f(B.chroma+.08)},yC.b/max(yC.r,0.0001));
  // the street fronts look north and east (as BALMORAL_W38)
  float yStreet = max(smoothstep(0.45,0.8,-yN.z),smoothstep(0.45,0.8,yN.x))*(1.0-smoothstep(0.02,0.1,-yN.y));
  // greyer storey by storey up to the gables
  float yK = mix(${f(B.mound)},${f(B.street)},yStreet)*mix(mix(${f(B.storey[0])},${f(B.storey[1])},smoothstep(${f(B.from)},${f(B.to)},yH)),${f(B.storey[2])},smoothstep(${f(B.to)},${f(B.cornice)},yH));
  // each storey and bay its own soot, eased along the wall so no bay edge shows
  float yWall = 1.0-smoothstep(0.4,0.7,abs(yN.y));
  vec2 yT = normalize(vec2(-yN.z,yN.x)+vec2(0.00001));
  float yU = dot(yW.xz,yT)/${f(B.bay)};
  float yRow = floor((yH-${f(B.row0)})/${f(B.rows)});
  float yA = fract(sin(floor(yU)*12.9898+yRow*78.233)*43758.5453);
  float yB = fract(sin((floor(yU)+1.0)*12.9898+yRow*78.233)*43758.5453);
  float yV = (mix(yA,yB,smoothstep(0.0,1.0,fract(yU)))*2.0-1.0)*yWall;
  yK *= 1.0+${f(B.vary[1])}*yV;
  // the south face's upper storeys sooted as the front's; the stone under the main cornice
  float ySouth = smoothstep(0.45,0.8,yN.z)*(1.0-yStreet)*yWall;
  float yG = (1.0-${f(B.vary[0])}*yV)*mix(1.0,${f(S.dark)},ySouth*smoothstep(${f(S.from)},${f(S.to)},yH))
   *mix(1.0,${f(R[2])},yWall*smoothstep(${f(R[0])},${f(R[0]+.6)},yH)*(1.0-smoothstep(${f(R[1]-.3)},${f(R[1])},yH)));
  vec3 yS = (yL+(yC-yL)*yK)*vec3(1.0,1.0,1.0-${f(B.yellow)}*max(1.0-yK,0.0))*yG;
  diffuseColor.rgb = mix(diffuseColor.rgb,max(yS,vec3(0.0)),yStone*yDay);
 }
#endif
#endif
// balmoral-stone-39-end`;
}

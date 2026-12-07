// Wave 30, station sunlight (station baselines 4a847bfc: S2 gap "light", both scorers, "the light is flat everywhere; b and b3 show hard
// striped shadows from the steel on the platforms and wall"; S3 s2 gap 1 "no roof shadow on the deck", wv-platform-5-west x 300-1100,
// y 450-800; S3 s1 gap 1 "the flag joints still read as a drawn grid near the camera", x 470-1110, y 500-760; S3 s2 gap 3 "the sunlit
// open island reads slightly lilac").
//
// The roof's steel is not a shadow-map caster (lighting.ts SHADOW_CASTERS is London's, and its map is too coarse for 0.12 m rafters), so
// the shadow is worked out in the surfaces' own shaders: from each lit point the sun's ray is followed up to the heights of the roof's
// members, and the point is in a member's shadow when the ray passes through that member's section. The members are the drawn ones, at
// their drawn places and sizes (waverley-station-structure.ts WAVERLEY_STRUCTURE, waverleyStationPlan; waverley-roof.ts
// WAVERLEY_ROOF_PROFILE), so the stripes line up with the girders overhead and move with the sun:
//  - the gutter girders, a lattice under every furrow (x = phase + k * pitch), 1.5 m deep;
//  - the platform girders, solid plate, column to column along each platform (the plan's spans and bridged spans, merged into lines);
//  - the rafters, one up each slope every 3 m in z, just under the glazing (so their shadow follows the roof's zigzag height).
// Only where the ray meets the roof's footprint (a coverage map of the roof less its hole, the bridges and the south ramp slot), so the
// open platforms keep their full sun. Day only: the night program never carries any of it (waverley-night.ts cuts the marked blocks),
// so its bytes are wave 29's. No triangles, no draws.
import * as THREE from 'three';
import type {Pt} from '../../core/geo.ts';
import type {WaverleyArea} from '../../core/waverley-data.ts';
import {underRoof,WAVERLEY_COPER_SLAB,WAVERLEY_STRUCTURE,WAVERLEY_W27_ENDS,WAVERLEY_W8_GUIDE,type WaverleyStationPlan} from './waverley-station-structure.ts';
import {WAVERLEY_ROOF_PROFILE,WAVERLEY_ROOF_PURLINS} from './waverley-roof.ts';

/** The shadow's members and strengths.
 *  `gutter`: the gutter girders' plan half-width (m; the 0.3 m chords, WAVERLEY_STRUCTURE.chordWidth) and their section's bottom and top
 *  (WAVERLEY_STRUCTURE gutterGirderTop less its depth); `dark` the share of the sun a point in their shadow loses (a lattice lets some through).
 *  `plate`: the platform girders' (riveted plate, WAVERLEY_STRUCTURE platformGirderTop, Depth), solid, so darker.
 *  `rafter`: the rafters' plan half-width and depth (WAVERLEY_STRUCTURE rafterWidth, rafterDepth), their tops `drop` under the glazing.
 *  `purlin`: the purlins up each slope a metre apart (waverley-roof.ts WAVERLEY_ROOF_PURLINS, their size and gap there), slight, so their
 *  shadows are soft, fainter lines across the platforms between the girders' (pass 2: the pass-1 capture's stripes were sparse beside b's).
 *  `soft`: the shadow's edge, half-width (m): soft[0] plus soft[1] per metre from the member to the point (the sun's 0.53-degree disc,
 *  about 0.0093 m a metre, and the glass's own blur; ASSUMED). `far`: past this pixel footprint (m) the pattern gives way to its mean
 *  (`mean`), so it does not alias into moire at distance. `cover`: the coverage map's texel (m).
 *  `coper`: the shade's gain on the near-white coper (pass 3: the pass-2 capture's coper dipped 215 -> 201 where the deck beside it fell
 *  about 160 -> 117, MEASURED wv-platform-11-east x 830-1090, y 620-790; it sits on the tone curve's shoulder).
 *  The strengths are ASSUMED, set against R-wv1-b and R-wv1-b3 (shade about 0.75-0.85 of the lit flags in b; MEASURED in memory). */
/* Pass 2 (w30 light p1 cmp score, section 4: "in wv1-b and b3 the sunlit shafts are near-white with crisp edges against mid-grey shade;
 *  HEAD runs about 160 lit against 117 shade, every edge blurred; aim lit flags 190-200, shade 110-120, edges sharp within about 10 m").
 *  MEASURED on R-wv1-b (in memory), the sunlit platform x 1150-1600, y 850-1200: p25 130, p75 235, p10 118, p90 253, shade : lit about
 *  0.5-0.55. `lit`: under the roof the sun's light is taken this many times (the glass lets the sun through; the shaft is as bright as the
 *  open platform's sun, the shade lit only by the sky through the glass), so the lit flags render about 195; the `dark`s raised so the
 *  shade stays about 115 (dark' = 1 - (1 - dark) / lit, roughly); `soft` down to the sun's own disc (0.0047 m a metre, half-width) and a
 *  centimetre, so edges are crisp near the eye; `mean` the pattern's average share far off (about 0.7 of the lit). `coper`: its gain over
 *  the deck's darks, and it takes no `lit` (near white already). ASSUMED, set from those numbers. */
/* Wave 31 (WAVERLEY_W31_SUN): `lit` 1.8 -> 3 (the w30 p2 score: lit 196 against b's 230-253, "keep shade near 0.55 of lit"; capture l1:
 *  2.4 rendered the shafts only 199 -> 210, MEASURED wv-platform-5-west x 800-1280 y 600-800 p99, the tone curve's shoulder), the darks
 *  raised so a member's shade keeps about half the unshaded sun (3 * (1 - .83)), the members' shadows combined as the darkest one (l1's
 *  product took crossings to 59, under b's shade p10 118), the purlins' shadow a solid member's (.55 -> .8), `far`
 *  out to 0.9-1.6 m (the fine members now fade to their own means first) and `mean` the near pattern's average under the noon sun (MEASURED
 *  off this shader, tests/waverley-w31-light.test.ts), so the near and far deck meet without a band. */
export const WAVERLEY_W30_SUN={gutter:{half:.15,bottom:6.45,top:7.95,dark:.83},plate:{half:.15,bottom:6.55,top:7.70,dark:.85},
 rafter:{half:.06,depth:.3,drop:.03,dark:.83},purlin:{dark:.8},soft:[.01,.005] as const,far:[.9,1.6] as const,mean:.64,cover:1,maxLines:64,coper:1.2,lit:3,
 /** Things on the platforms cast a shadow too (pass 2, the same score: "columns, benches, signal posts, kiosks and the footbridge deck
  *  need simple sun shadows"): each a capsule prism, a plan segment `w` m either side, from y0 to y1 (waverleyW30Casters), `dark` of the
  *  sun lost in it. The `near` casters nearest the eye are sent each frame (a uniform array; the rest are past `fade` m, where the
  *  shadows fade out so none pops). Sizes are the drawn ones (WAVERLEY_STRUCTURE, WAVERLEY_FURNITURE, WAVERLEY_FOOTBRIDGE). */
 casters:{near:64,fade:[35,50] as const,column:{shaft:.2,pedestal:.36,dark:.85},bench:{dark:.6},kiosk:{dark:.85},office:{dark:.85},bridge:{dark:.75},span:{dark:.85}}} as const;
/** Wave 31, station sunlight (station baselines 9f1ab05b, S3: s2 gap 2 "the deck shadow is broad soft bands, wv-platform-5-west x 300-1280,
 *  y 500-800; R-wv1-b shows a dense pattern of thin hard bars with bright lit patches between"; s1 gap 2 the same at wv-platform-11-east
 *  x 0-640, y 560-800; the w30 light p2 score: "about 6-10 thin bars per bay", "lit deck 196 against about 253", "beyond about 18 m the
 *  deck goes back to a uniform average").
 *  `frame`: the glazing's cassette frames as casters (the bars of WAVERLEY_W12_CASSETTE_BARS: `transom` m up the slope, `mullion` m across
 *  it, the same spacing as the painted pane grid; `half` the frame's plan half-width and `depth` its section, ASSUMED: a cassette's two
 *  edge rails and the bar between them, about 7 cm, set so the bars read 3-6 px wide on the near deck), just under the glass; `soft` its
 *  edge (soft[1] the sun's disc a metre, as WAVERLEY_W30_SUN.soft); `far` the pixel footprint (m) over which it gives way to its mean
 *  share, so it never aliases; `transomDark`/`mullionDark` the sun it takes (a frame is solid; the glass beside it scatters some back).
 *  `purlinFar`: the purlins now fade to their own mean share by this footprint, so the deck's mean is continuous out to the far fade
 *  (WAVERLEY_W30_SUN.far, moved out to 0.9-1.6 m, about 40-60 m down the platform from eye height). ASSUMED, set against R-wv1-b
 *  (MEASURED in memory: x 1250-1550, y 900-1150, lit p50 245, shade p50 126, shade : lit about 0.52). */
export const WAVERLEY_W31_SUN={frame:{transom:.6,mullion:.4,transomPhase:.3,mullionPhase:.2,half:.035,depth:.06,soft:[.006,.005] as const,
 far:[.05,.14] as const,transomDark:.8,mullionDark:.7},purlinFar:[.15,.35] as const} as const;
/** Wave 33, station sunlight (station baselines fe31e32c, S3 gap 1, both scorers: "the shadow is a very regular rectangular grid,
 *  wv-platform-5-west x 300-1280, y 480-800; R-wv1-b's is irregular bars"). The cassette frames' shadows (WAVERLEY_W31_SUN.frame) were
 *  one bar every 0.6 m and every 0.4 m, unbroken across the whole roof, so the deck drew a ruled grid. Each frame bar is now its own:
 *  the transoms (lines along z) decided afresh in every rafter bay (`bay` m in z, WAVERLEY_STRUCTURE.purlinSpacing), the mullions (lines
 *  along x) afresh from gutter girder to gutter girder, so every break lies in a rafter's or a girder's shadow; in each, the bar moves up to
 *  `jitter`/2 of its spacing off its place, its width is `width` [from, span] times the frame's (cassettes of several sizes, doubled bars,
 *  b's bars of mixed width), its edge `soft` [from, span] times as soft (wider bars softer, their blur from the glass), and a share
 *  1 - `keep` of them casts nothing (a clean pane run). The bars now overlap here
 *  and there, so `keep` x the mean width is a little over 1 and the far mean counts `overlap` of them: the density stays wave 31's. The steel's own shadows stay
 *  where the steel is. `face`: the platform faces (addRoofSun `coarse`) take the fine members (frames,
 *  purlins) at their mean share from the start, as a far deck does: on the upright face the 0.6 m bars drew diagonal streaks repeating
 *  down every face (S3 gap 2, wv-platform-11-east x 680-1280, y 470-650); the girders' and rafters' broad shadows stay. ASSUMED, set
 *  against R-wv1-b (in memory). Day only, like the rest of this page: no triangles, no draws. */
export const WAVERLEY_W33_SUN={bay:3,jitter:.8,width:[.5,1.6] as const,soft:[1,1] as const,keep:.95,face:.36,overlap:.8} as const;
/** Wave 34, platform decks (station baselines dc25aa63, S3, both scorers: "the roof shadow still reads as a grid", wv-platform-11-east
 *  x 0-480, y 520-760, where R-wv1-b has broad, broken patches). The grid was two sets of fine bars crossing. Now `mullion` (the share of
 *  mullions that cast, was .95) all but drops one set and `transom` thins the other, its bars `width` [from, span] and `soft` [from, span]
 *  (as WAVERLEY_W33_SUN's, broader and softer); the light they gave back goes into `pane`: dirty or sheeted panes, broad soft shadows from
 *  world noise `size` m along the furrows' run (x) and across it (z), from[0] to from[1] of the noise, `dark` of the sun lost; `mean` their
 *  average share lost (MEASURED off this shader), for the faces, which take the fine members at their mean. The steel's own shadows,
 *  the sun's `lit` and the far mean stay waves 30-31's. ASSUMED, set against R-wv1-b. */
export const WAVERLEY_W34_SUN={transom:.72,mullion:.15,width:[.3,2.6] as const,soft:[.7,2] as const,pane:{size:[1.7,2.6] as const,from:[.59,.75] as const,dark:.7,mean:.13}} as const;
/** Wave 34, the same baselines (S3 gap 1, both: "near-white lilac paving; b2 shows mid-grey asphalt inboard with a paler edge"): inboard
 *  of the warning strip (from `from` m off the edge, under the strip's inner rim, WAVERLEY_EDGE_BANDS) the deck is asphalt by day, `tone`
 *  its linear albedo (ASSUMED, about 0.55 of the flags'), no flag joints, worn by soft noise `wear` at `size` m and a fine grain `grain`
 *  at `grainSize` m near the eye. MEASURED on R-wv1-b2: asphalt 154,156,159, coper 191,200,206 (0.78), column 197 (0.79), strip 0.93 of
 *  the asphalt; R-wv1-b: shaded asphalt 116, all its asphalt 155 against its edge slabs' 179. The end ramps and far west keep their own
 *  tone (waverleyW29Tone); `guide` the guidance strip's factor with it, under the roof
 *  and in the open. `open`: the tone's gain where the sun does not come through the roof, whose light is taken WAVERLEY_W30_SUN.lit times under
 *  it and not there (capture d1, one tone: the open deck 0.62 of the coper, the roofed 0.82, MEASURED). Day only (the marked blocks). */
/* Wave 39 (both 0cbce0ad station baselines, S3: "deck wear is soft blotches with no grit", wv-platform-signal x 400-1280 y 530-760): the
 * soft cloud `wear` .1 -> .04 and the blurred 5 cm `grain` .1 -> 0; crisp grit takes their place (waverley-w39-platforms.ts WAVERLEY_W39_GRIT). */
export const WAVERLEY_W34_DECK={from:.95,tone:[.14,.152,.182] as const,open:1.5,wear:.04,size:2.4,grain:0,grainSize:.05,guide:[.54,.8] as const} as const;
/** Wave 34 (both: "the coper is a seamless band", wv-platform-signal x 170-380, y 450-800; b and b2 show jointed slabs): the coper in slabs
 *  about `slab` m long (the edge's length in a whole number of them: the geometry's u, waverley-station-structure.ts waverleyCoperSlabs),
 *  each `spread` up or down in tone, with a dark joint `joint` m wide keeping `keep` of the tone. ASSUMED sizes, off R-wv1-b. */
export const WAVERLEY_W34_COPER={spread:.07,joint:.035,keep:.3} as const;
/** The paving's own two (addRoofSun with `paving`): `open`, linear factors on the flags where they are not under the roof (and not on the
 *  ends or the far west, which keep BASE's tone, WAVERLEY_W29_PLATFORMS), so the sunlit open island is neutral to a shade warm, not lilac:
 *  MEASURED on BASE 4a847bfc wv-north-bridge-side x 900-1100, y 650-780, 170,173,183 (blue 13 over red); R-wv1-b's sunlit flags 230,231,226
 *  and 177,180,173 (blue 4-5 under red); aimed at about 174,173,172. Pass 3: (1.05, 1, .875) rendered 173,173,176 (MEASURED, capture l2),
 *  the sky's blue on it more than reckoned; (1.07, 1, .83). `joint`: the joints' share of the sun (WAVERLEY_W29_PLATFORMS.joint.sun,
 *  which is what shows them in sun) kept to `keep` within near[0] m of the eye, back to all of it by near[1] m: faint near, as b2, unchanged
 *  far. ASSUMED, set from those numbers. */
/* Wave 31 (s1 gap 3: "the near-field joint grid is still a little drawn", wv-platform-5-west x 470-1110, y 560-760; b2 shows it faint):
 *  `joint.keep` .3 -> .1 and its reach 6-20 -> 8-28 m. `ends` (s2 gap 3: "sunlit open islands in the Mound view read slightly cool or
 *  lilac"): the open end ramps and far west, which keep BASE's tone (waverleyW29Tone 0), take this linear factor. MEASURED on BASE
 *  9f1ab05b wv-waverley-bridge-mound, grey deck pixels: x 150-210 y 650-665 129,128,132; x 300-360 y 570-600 140,140,145; x 830-900
 *  y 570-590 146,146,151 (hue 237-258, red and blue both over green); R-wv1-b2's deck (x 20-200, y 900-1150) 156,158,160, about neutral.
 *  Aimed at red = green = blue (the sky's blue on it takes about half a diffuse factor back, as wave 30 found). ASSUMED, from those. */
export const WAVERLEY_W30_PAVING={open:[1.07,1,.83] as const,joint:{keep:.1,near:[8,28] as const},ends:[.98,1,.9] as const} as const;

/** The plan's platform girders (spans and bridged spans) chained into straight lines where one starts where the last ended and runs on
 *  within `turn` radians, so the shader loops over a few dozen lines, not a hundred spans. */
export function waverleyW30GirderLines(plan:Pick<WaverleyStationPlan,'spans'|'bridged'>,turn=.035):[Pt,Pt][]{
 const lines:[Pt,Pt][]=[...plan.spans,...plan.bridged].map(([a,b])=>[[a[0],a[1]],[b[0],b[1]]]);
 const same=(p:Pt,q:Pt)=>Math.hypot(p[0]-q[0],p[1]-q[1])<.05,ang=(a:Pt,b:Pt)=>Math.atan2(b[1]-a[1],b[0]-a[0]);
 for(let merged=true;merged;){
  merged=false;
  for(let i=0;i<lines.length&&!merged;i++)for(let j=0;j<lines.length&&!merged;j++){
   if(i===j)continue;let [a,b]=lines[i]!,[c,d]=lines[j]!;
   if(same(b,d))[c,d]=[d,c];if(same(a,c))[a,b]=[b,a];if(same(a,d)){[a,b]=[b,a];[c,d]=[d,c];}
   if(!same(b,c))continue;
   let t=Math.abs(ang(a,b)-ang(c,d));if(t>Math.PI)t=2*Math.PI-t;if(t>turn)continue;
   lines[i]=[a,d];lines.splice(j,1);merged=true;
  }
 }
 return lines;
}

/** One caster: plan segment a-b, half-width w, from y0 to y1, `dark`. */
export interface WaverleyW30Caster{a:Pt;b:Pt;w:number;y0:number;y1:number;dark:number}
export interface WaverleyW30Sun{cover:THREE.DataTexture;rect:THREE.Vector4;lines:THREE.Vector4[];
 /** the `near` casters nearest the eye, two vec4 each (a, b; w, y0, y1, dark), refilled by update */
 casters:THREE.Vector4[];all:WaverleyW30Caster[];update(eye:THREE.Vector3):void}
/** The casters on the platforms (WAVERLEY_W30_SUN.casters): columns (shaft and pedestal), benches, kiosks, offices, the footbridge decks
 *  and the enclosed span. A placement's long axis is (sin, cos) of its rotY (waverley-furniture.ts alongOf). */
export function waverleyW30Casters(o:{deck:number;columns:readonly {x:number;z:number;ghost?:true}[];benches:readonly {x:number;z:number;rotY:number}[];
 kiosks:readonly {x:number;z:number;rotY:number;length:number}[];offices:readonly {x:number;z:number;rotY:number;length:number}[];
 bridges:readonly {width:number;path:readonly Pt[]}[];span?:readonly Pt[];column:{top:number;pedestal:number};bench:{length:number;depth:number;back:number;seat:number};
 kiosk:{depth:number;height:number};office:{depth:number;height:number};bridge:{soffit:number;top:number}}):WaverleyW30Caster[]{
 const C=WAVERLEY_W30_SUN.casters,out:WaverleyW30Caster[]=[],d=o.deck;
 const box=(x:number,z:number,rotY:number,length:number,depth:number,y0:number,y1:number,dark:number)=>{
  const u:Pt=[Math.sin(rotY),Math.cos(rotY)],h=Math.max(0,length/2-depth/2);out.push({a:[x-u[0]*h,z-u[1]*h],b:[x+u[0]*h,z+u[1]*h],w:depth/2,y0,y1,dark});};
 for(const c of o.columns)if(!c.ghost){out.push({a:[c.x,c.z],b:[c.x,c.z],w:C.column.shaft,y0:d,y1:o.column.top,dark:C.column.dark});
  out.push({a:[c.x,c.z],b:[c.x,c.z],w:C.column.pedestal,y0:d,y1:d+o.column.pedestal,dark:C.column.dark});}
 for(const b of o.benches)box(b.x,b.z,b.rotY,o.bench.length,o.bench.depth,d+o.bench.seat-.05,d+o.bench.back,C.bench.dark);
 for(const k of o.kiosks)box(k.x,k.z,k.rotY,k.length,o.kiosk.depth,d,d+o.kiosk.height,C.kiosk.dark);
 for(const k of o.offices)box(k.x,k.z,k.rotY,k.length,o.office.depth,d,d+o.office.height,C.office.dark);
 for(const br of o.bridges)for(let i=1;i<br.path.length;i++)out.push({a:[...br.path[i-1]!] as Pt,b:[...br.path[i]!] as Pt,w:br.width/2,y0:o.bridge.soffit,y1:o.bridge.top,dark:C.bridge.dark});
 if(o.span?.length){const r=o.span,mid=(i:number,j:number):Pt=>[(r[i]![0]+r[j]![0])/2,(r[i]![1]+r[j]![1])/2],a=mid(0,5),b=mid(1,4);
  out.push({a,b,w:Math.hypot(r[0]![0]-r[5]![0],r[0]![1]-r[5]![1])/2,y0:o.bridge.soffit,y1:o.bridge.top+1.5,dark:C.span.dark});}
 return out;
}
/** The roof's coverage map (1 under the glazing, 0 outside it, its hole, the bridges' cutouts and the ramp slot), one texel a
 *  WAVERLEY_W30_SUN.cover metres, linearly filtered, and the girder lines. */
export function waverleyW30Sun(roof:Pick<WaverleyArea,'outer'|'holes'>&{rampSlot?:readonly Pt[]|null},cutouts:readonly (readonly Pt[])[],plan:Pick<WaverleyStationPlan,'spans'|'bridged'>,all:WaverleyW30Caster[]=[]):WaverleyW30Sun{
 const xs=roof.outer.map(p=>p[0]),zs=roof.outer.map(p=>p[1]),c=WAVERLEY_W30_SUN.cover,x0=Math.min(...xs)-2,z0=Math.min(...zs)-2;
 const w=Math.ceil((Math.max(...xs)+2-x0)/c),h=Math.ceil((Math.max(...zs)+2-z0)/c),data=new Uint8Array(w*h),cuts=[...cutouts,...(roof.rampSlot?[roof.rampSlot]:[])];
 for(let j=0;j<h;j++)for(let i=0;i<w;i++)data[j*w+i]=underRoof(roof,[x0+(i+.5)*c,z0+(j+.5)*c],0,cuts)?255:0;
 const cover=new THREE.DataTexture(data,w,h,THREE.RedFormat,THREE.UnsignedByteType);
 cover.minFilter=cover.magFilter=THREE.LinearFilter;cover.wrapS=cover.wrapT=THREE.ClampToEdgeWrapping;cover.generateMipmaps=false;cover.needsUpdate=true;cover.name='waverley-w30-roof-cover';
 const lines=waverleyW30GirderLines(plan).slice(0,WAVERLEY_W30_SUN.maxLines).map(([a,b])=>new THREE.Vector4(a[0],a[1],b[0],b[1]));
 const casters=Array.from({length:2*WAVERLEY_W30_SUN.casters.near},()=>new THREE.Vector4()),last=new THREE.Vector3(NaN,NaN,NaN);
 const segD=(e:THREE.Vector3,k:WaverleyW30Caster)=>{const dx=k.b[0]-k.a[0],dz=k.b[1]-k.a[1],l=dx*dx+dz*dz,t=l?Math.max(0,Math.min(1,((e.x-k.a[0])*dx+(e.z-k.a[1])*dz)/l)):0;return Math.hypot(e.x-k.a[0]-t*dx,e.z-k.a[1]-t*dz);};
 const update=(eye:THREE.Vector3)=>{
  if(eye.equals(last))return;last.copy(eye);
  const near=all.map(k=>({k,d:segD(eye,k)})).sort((p,q)=>p.d-q.d).slice(0,WAVERLEY_W30_SUN.casters.near);
  casters.forEach(v=>v.set(0,0,0,0));
  near.forEach(({k},i)=>{casters[2*i]!.set(k.a[0],k.a[1],k.b[0],k.b[1]);casters[2*i+1]!.set(k.w,k.y0,k.y1,k.dark);});
 };
 return {cover,rect:new THREE.Vector4(x0,z0,1/(w*c),1/(h*c)),lines,casters,all,update};
}

const f=(x:number)=>x.toFixed(4);
/** GLSL: `w30RoofSun(p, l)`, the share of the sun reaching world point `p` with `l` the world direction to the sun (l.y > 0). */
export function waverleyW30SunGlsl(lines:number,casters:number=WAVERLEY_W30_SUN.casters.near,coarse=false):string{
 const S=WAVERLEY_W30_SUN,G=S.gutter,P=S.plate,R=S.rafter,RP=WAVERLEY_ROOF_PROFILE,PU=WAVERLEY_ROOF_PURLINS,half=RP.pitch/2,W31=WAVERLEY_W31_SUN,W33=WAVERLEY_W33_SUN,W34=WAVERLEY_W34_SUN;
 return `// waverley-w30-sun-functions-begin
uniform sampler2D uW30SunCover;
uniform vec4 uW30SunRect;
${lines?`uniform vec4 uW30SunLines[${lines}];`:''}
float w30SunBand(float s0, float s1, float halfWidth, float soft) {
 float d = max(min(s0, s1) - halfWidth, -max(s0, s1) - halfWidth);
 float w = soft + fwidth(d);
 return 1.0 - smoothstep(-w, w, d);
}
vec2 w30SunAt(vec3 p, vec3 l, float h) { return p.xz + l.xz * ((h - p.y) / l.y); }
float w30SunCover(vec2 q) {
 vec2 uv = (q - uW30SunRect.xy) * uW30SunRect.zw;
 float inside = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
 return inside * texture2D(uW30SunCover, uv).r;
}
${casters?`uniform vec4 uW30Casters[${2*casters}];`:''}
float w30PtSeg(vec2 p, vec2 a, vec2 b) {
 vec2 ab = b - a;
 float t = clamp(dot(p - a, ab) / max(dot(ab, ab), 1e-6), 0.0, 1.0);
 return length(p - a - ab * t);
}
float w30Cross(vec2 u, vec2 v) { return u.x * v.y - u.y * v.x; }
// the plan distance between segments p0-p1 and a-b (0 where they cross)
float w30SegSeg(vec2 p0, vec2 p1, vec2 a, vec2 b) {
 float d = min(min(w30PtSeg(p0, a, b), w30PtSeg(p1, a, b)), min(w30PtSeg(a, p0, p1), w30PtSeg(b, p0, p1)));
 float s1 = w30Cross(p1 - p0, a - p0);
 float s2 = w30Cross(p1 - p0, b - p0);
 float s3 = w30Cross(b - a, p0 - a);
 float s4 = w30Cross(b - a, p1 - a);
 // a proper crossing only (signs strictly opposite): a column is a point, and a ray heading at it is collinear, not crossing
 return d * (1.0 - (1.0 - step(0.0, s1 * s2)) * (1.0 - step(0.0, s3 * s4)));
}
// one caster (a: plan segment; k: half-width, y0, y1, dark): the share of the sun it leaves at p, px the pixel's footprint (m)
float w30Caster(vec3 p, vec3 l, vec4 a, vec4 k, float px) {
 float y0 = max(k.y, p.y);
 vec2 q0 = w30SunAt(p, l, y0);
 vec2 q1 = w30SunAt(p, l, max(k.z, y0));
 float soft = ${f(WAVERLEY_W30_SUN.soft[0])} + ${f(WAVERLEY_W30_SUN.soft[1])} * (k.z - p.y) / l.y + px;
 float occ = 1.0 - smoothstep(-soft, soft, w30SegSeg(q0, q1, a.xy, a.zw) - k.x);
 return 1.0 - k.w * occ * step(p.y + 0.02, k.z);
}
float w30Casters(vec3 p, vec3 l) {
 float px = length(fwidth(p));
 float fade = 1.0 - smoothstep(${f(WAVERLEY_W30_SUN.casters.fade[0])}, ${f(WAVERLEY_W30_SUN.casters.fade[1])}, length(cameraPosition - p));
 float lit = 1.0;
${casters?` for (int i = 0; i < ${casters}; i++) {
  vec4 k = uW30Casters[2 * i + 1];
  if (k.w <= 0.0) continue;
  lit *= w30Caster(p, l, uW30Casters[2 * i], k, px);
 }
`:''} return mix(1.0, lit, fade);
}
// wave 33 (WAVERLEY_W33_SUN): a bar's own draw, 0-1, from its index
float w33Hash(float n) {
 return fract(sin(n * 12.9898 + 78.233) * 43758.5453);
}
// as w30SunBand, its edge w given: a bar's place and width jump from bar to bar, so a derivative taken of them would speckle where they do
float w33Band(float s0, float s1, float halfWidth, float w) {
 float d = max(min(s0, s1) - halfWidth, -max(s0, s1) - halfWidth);
 return 1.0 - smoothstep(-w, w, d);
}
// frame bar i of a run (its run's seed): s0, s1 the ray's section across the bars, in m from bar 0
float w33Bar(float s0, float s1, float i, float pitch, float seed, float w, float keep) {
 float h = w33Hash(i * 7.13 + seed * 1.37);
 float k = w33Hash(h * 31.7 + 1.3);
 float at = pitch * (i + ${f(W33.jitter)} * (h - 0.5));
 return step(1.0 - keep, w33Hash(h * 17.3 + 2.9)) * w33Band(s0 - at, s1 - at, ${f(W31.frame.half)} * (${f(W34.width[0])} + ${f(W34.width[1])} * k), w * (${f(W34.soft[0])} + ${f(W34.soft[1])} * k));
}
// the bar nearest and its neighbours (a moved bar may reach into the next one's place)
float w33Bars(float s0, float s1, float pitch, float seed, float w, float keep) {
 float i = floor(0.5 * (s0 + s1) / pitch + 0.5);
 return max(w33Bar(s0, s1, i, pitch, seed, w, keep), max(w33Bar(s0, s1, i - 1.0, pitch, seed, w, keep), w33Bar(s0, s1, i + 1.0, pitch, seed, w, keep)));
}
// wave 34 (WAVERLEY_W34_SUN.pane): the dirty panes' shade over the glazing's plan point q, 0-1
float w34Cell(vec2 i) { return w33Hash(i.x * 3.17 + w33Hash(i.y * 1.93 + 4.7) * 57.0); }
float w34Pane(vec2 q) {
 vec2 c = q / vec2(${f(W34.pane.size[0])}, ${f(W34.pane.size[1])});
 vec2 i = floor(c);
 vec2 u = fract(c);
 u = u * u * (vec2(3.0) - 2.0 * u);
 float a = mix(w34Cell(i), w34Cell(i + vec2(1.0, 0.0)), u.x);
 float b = mix(w34Cell(i + vec2(0.0, 1.0)), w34Cell(i + vec2(1.0, 1.0)), u.x);
 return smoothstep(${f(W34.pane.from[0])}, ${f(W34.pane.from[1])}, mix(a, b, u.y));
}
float w30RoofSun(vec3 p, vec3 l, float litGain) {
 float reach = (${f(G.top)} - p.y) / l.y;
 float soft = ${f(S.soft[0])} + ${f(S.soft[1])} * reach;
 // the gutter girders, under every furrow
 vec2 g0 = w30SunAt(p, l, ${f(G.bottom)});
 vec2 g1 = w30SunAt(p, l, ${f(G.top)});
 float gx = ${f(RP.phase)} + ${f(RP.pitch)} * floor((0.5 * (g0.x + g1.x) - ${f(RP.phase)}) / ${f(RP.pitch)} + 0.5);
 float occG = w30SunBand(g0.x - gx, g1.x - gx, ${f(G.half)}, soft);
 // the platform girders, column to column
 float occP = 0.0;
${lines?` vec2 p0 = w30SunAt(p, l, ${f(P.bottom)});
 vec2 p1 = w30SunAt(p, l, ${f(P.top)});
 for (int i = 0; i < ${lines}; i++) {
  vec4 e = uW30SunLines[i];
  vec2 ab = e.zw - e.xy;
  float len = max(length(ab), 1e-4);
  vec2 dir = ab / len;
  vec2 nrm = vec2(-dir.y, dir.x);
  float t = dot(0.5 * (p0 + p1) - e.xy, dir);
  float along = smoothstep(-0.2, 0.2, t) * (1.0 - smoothstep(len - 0.2, len + 0.2, t));
  occP = max(occP, along * w30SunBand(dot(p0 - e.xy, nrm), dot(p1 - e.xy, nrm), ${f(P.half)}, soft));
 }
`:''} // the rafters, every ${WAVERLEY_STRUCTURE.purlinSpacing} m, under the glazing's zigzag (WAVERLEY_ROOF_PROFILE)
 vec2 r = w30SunAt(p, l, ${f(RP.gutter+RP.rise/2)});
 float rt = mod(r.x - ${f(RP.phase)}, ${f(RP.pitch)});
 float rh = ${f(RP.gutter)} + ${f(RP.rise)} * (1.0 - abs(rt - ${f(half)}) / ${f(half)}) - ${f(R.drop+R.depth/2)};
 vec2 r0 = w30SunAt(p, l, rh - ${f(R.depth/2)});
 vec2 r1 = w30SunAt(p, l, rh + ${f(R.depth/2)});
 float rz = ${f(WAVERLEY_STRUCTURE.purlinSpacing)} * floor(0.5 * (r0.y + r1.y) / ${f(WAVERLEY_STRUCTURE.purlinSpacing)} + 0.5);
 float occR = w30SunBand(r0.y - rz, r1.y - rz, ${f(R.half)}, soft);
 // the purlins, along the slopes every ${f(RP.pitch/2/PU.perSlope)} m
 float ph = rh + ${f(R.drop+R.depth/2-PU.gap-PU.depth/2)};
 vec2 u0 = w30SunAt(p, l, ph - ${f(PU.depth/2)});
 vec2 u1 = w30SunAt(p, l, ph + ${f(PU.depth/2)});
 float ux = ${f(RP.phase)} + ${f(RP.pitch/2/PU.perSlope)} * floor((0.5 * (u0.x + u1.x) - ${f(RP.phase)}) / ${f(RP.pitch/2/PU.perSlope)} + 0.5);
 float occU = w30SunBand(u0.x - ux, u1.x - ux, ${f(PU.width/2)}, soft);
 // wave 31 (WAVERLEY_W31_SUN): the purlins faded to their own mean share, the glazing's cassette frames (transoms along the slope, mullions across)
 float w31Fp = length(fwidth(p));
${coarse?` w31Fp = max(w31Fp, ${f(W33.face)});
`:''} float w31Lx = abs(l.x / l.y);
 float w31Lz = abs(l.z / l.y);
 float uFar = smoothstep(${f(W31.purlinFar[0])}, ${f(W31.purlinFar[1])}, w31Fp);
 float mU = clamp((${f(PU.width)} + ${f(PU.depth)} * w31Lx) / ${f(RP.pitch/2/PU.perSlope)}, 0.0, 1.0);
 float fh = rh + ${f(R.drop+R.depth/2-W31.frame.depth/2)};
 vec2 f0 = w30SunAt(p, l, fh - ${f(W31.frame.depth/2)});
 vec2 f1 = w30SunAt(p, l, fh + ${f(W31.frame.depth/2)});
 float fSoft = ${f(W31.frame.soft[0])} + ${f(W31.frame.soft[1])} * reach;
 // wave 33: each transom decided in its rafter bay, each mullion in its furrow-to-furrow bay, so every break lies in a rafter's or a gutter girder's shadow
 float occT = w33Bars(f0.x - ${f(W31.frame.transomPhase)}, f1.x - ${f(W31.frame.transomPhase)}, ${f(W31.frame.transom)}, floor(0.5 * (f0.y + f1.y) / ${f(W33.bay)}), fSoft + fwidth(f0.x), ${f(W34.transom)});
 float occM = w33Bars(f0.y - ${f(W31.frame.mullionPhase)}, f1.y - ${f(W31.frame.mullionPhase)}, ${f(W31.frame.mullion)}, 0.5 + floor((0.5 * (g0.x + g1.x) - ${f(RP.phase)}) / ${f(RP.pitch)}), fSoft + fwidth(f0.y), ${f(W34.mullion)});
 float fFar = smoothstep(${f(W31.frame.far[0])}, ${f(W31.frame.far[1])}, w31Fp);
 float mT = clamp(${f(W34.transom*W33.overlap)} * (${f(2*W31.frame.half*(W34.width[0]+W34.width[1]/2))} + ${f(W31.frame.depth)} * w31Lx) / ${f(W31.frame.transom)}, 0.0, 1.0);
 float mM = clamp(${f(W34.mullion*W33.overlap)} * (${f(2*W31.frame.half*(W34.width[0]+W34.width[1]/2))} + ${f(W31.frame.depth)} * w31Lz) / ${f(W31.frame.mullion)}, 0.0, 1.0);
 // a ray stopped by one member is stopped: the shade keeps the darkest member's share (wave 30's product darkened crossings twice);
 // a pattern too fine for the pixel gives way to its mean share (the frames first, then the purlins), so the deck's mean never steps
 float dSteel = max(max(${f(G.dark)} * occG, ${f(P.dark)} * occP), ${f(R.dark)} * occR);
 float dU = ${f(S.purlin.dark)} * occU;
${coarse?'':` dSteel = max(dSteel, ${f(W34.pane.dark)} * w34Pane(0.5 * (f0 + f1))); // wave 34: the dirty panes' broad patches
`} float dF = max(${f(W31.frame.transomDark)} * occT, ${f(W31.frame.mullionDark)} * occM);
 float fMean = ${coarse?`${f(1-W34.pane.mean)} * `:''}(1.0 - ${f(W31.frame.transomDark)} * mT) * (1.0 - ${f(W31.frame.mullionDark)} * mM);
 float lit = mix(1.0 - max(max(dSteel, dU), dF), (1.0 - max(dSteel, dU)) * fMean, fFar);
 lit = mix(lit, (1.0 - dSteel) * (1.0 - ${f(S.purlin.dark)} * mU) * fMean, uFar);
 lit = mix(lit, ${f(S.mean)}, smoothstep(${f(S.far[0])}, ${f(S.far[1])}, length(fwidth(p))));
 return mix(1.0, litGain * lit, w30SunCover(w30SunAt(p, l, ${f(RP.gutter)})) * step(p.y, ${f(P.bottom-.3)}));
}
// waverley-w30-sun-functions-end`;
}
/** GLSL after lights_fragment_end: the brightest directional light (the sun by day) taken as the key, its direct light shaded; `gain`
 *  scales the shade (a pale surface high on the tone curve's shoulder shows a given loss of light less: WAVERLEY_W30_SUN.coper). */
export const waverleyW30SunApply=(gain=1,litGain:number=WAVERLEY_W30_SUN.lit)=>`// waverley-w30-sun-apply-begin
#if NUM_DIR_LIGHTS > 0
{
 vec3 w30Key = vec3(0.0);
 float w30KeyLevel = 0.0;
 for (int i = 0; i < NUM_DIR_LIGHTS; i++) {
  float k = dot(directionalLights[i].color, vec3(0.2126, 0.7152, 0.0722));
  if (k > w30KeyLevel) { w30KeyLevel = k; w30Key = directionalLights[i].direction; }
 }
 vec3 w30L = normalize((vec4(w30Key, 0.0) * viewMatrix).xyz);
 vec3 w30P = cameraPosition - vViewPosition * mat3(viewMatrix);
 vec3 w30Ls = vec3(w30L.x, max(w30L.y, 0.08), w30L.z);
 float w30Sun = ${gain===1?'':`max(0.0, 1.0 - ${f(gain)} * (1.0 - `}w30RoofSun(w30P, w30Ls, ${f(litGain)})${gain===1?'':'))'} * w30Casters(w30P, w30Ls);
 reflectedLight.directDiffuse *= mix(1.0, w30Sun, step(0.08, w30L.y));
}
#endif
// waverley-w30-sun-apply-end`;

/** Mark of the day-only blocks: waverley-night.ts cuts every one of them from the night program. */
export const WAVERLEY_W30_DAY_BLOCK=/\/\/ waverley-w30-([a-z-]+)-begin[\s\S]*?\/\/ waverley-w30-\1-end\n?/g;
/** The night program's text: `text` less every day-only block. The marks are this page's own text, which the build's squeeze of three's
 *  strings never touches, so the cut sits here, outside the hook (tools/tests/three-squeeze.test.ts holds a hook's own matches to three's text). */
export function waverleyW30CutDay(text:string):string{ return text.replace(WAVERLEY_W30_DAY_BLOCK,''); }
/** `text` with the paving's day tone after wave 29's flag wear block (its end mark is this page's own text, so, as above, the match sits outside the hook). */
function waverleyW30AddPaving(text:string):string{
 return text.replace('// waverley-flag-wear-functions-end',()=>`// waverley-flag-wear-functions-end\n// waverley-w30-deck-wear-begin\n${WAVERLEY_W35_DECK_GLSL}// waverley-w30-deck-wear-end`).replace('// waverley-flag-wear-begin\n','// waverley-w30-coper-distance-begin\nfloat w34Inboard = 1e9; // wave 34: metres in from the nearest track edge\n// waverley-w30-coper-distance-end\n// waverley-flag-wear-begin\n')
  .replace('  float grime = ','// waverley-w30-coper-read-begin\n  w34Inboard = coperD;\n// waverley-w30-coper-read-end\n  float grime = ')
  .replace('// waverley-flag-wear-end',`${WAVERLEY_W34_DECK_GLSL}${WAVERLEY_W30_PAVING_GLSL}// waverley-flag-wear-end`);
}
/** Wave 35 (station baselines 27fa62cf, S3, both scorers: "the deck is smooth and uniform, no wear, patches or stains", wv-platform-signal
 *  x 400-1280, y 500-800; night: "still paving slabs where the day shows asphalt"): the asphalt's wear, by day and night alike, in a frame
 *  turned to the platforms' run (`along`, MEASURED: most track edges lie 163-167 degrees). `patch`: squared repairs, at most one to a
 *  `cell` (m along, across), in `share` of them, each `tone` [most, least] of the deck's own, its edge `soft` m either
 *  side (the w35 p1 score: dark seals read as loose cables and outlines, the patches too many); the guidance strip takes the same wear by
 *  day, so it keeps its contrast with the deck. `stain`: spills, one to a `cell` m in `share`, up to `r` m, `dark` darker;
 *  `gum`: trodden spots, the same terms. `streak`: scuffs drawn out along the platform, [along, across] m, `dark`. Everything darkens or
 *  stays, so the deck is never paler. Each fades out by pixel footprint. ASSUMED sizes. No loops, textures or triangles. */
export const WAVERLEY_W35_DECK={along:[.9681,-.2504] as const,patch:{cell:[4.6,2] as const,share:.36,tone:[.82,.92] as const,soft:.02}, // wave 39 pass 4 (w39 platforms p1-cmp score: a soft dark patch left, wv-platform-signal x 670-900 y 640-700): repairs lighter, crisper (were [.78,.88], soft .05)

 stain:{cell:1.15,share:.4,r:.16,dark:.22},gum:{cell:.34,share:.45,r:.026,dark:.3},streak:{size:[3.2,.16] as const,dark:.09},
 /** after dark: the linear tone in place of the flags', about their mean there so the floor's night level holds (ASSUMED from the map's factors) */
 night:[.29,.315,.383] as const} as const;
/** `w35Deck(p, px)`: the share of the asphalt's tone kept at world plan point `p`, `px` the pixel's footprint (m). Uses flagWearHash, flagWearNoise. */
export const WAVERLEY_W35_DECK_GLSL=(()=>{const D=WAVERLEY_W35_DECK,P=D.patch,[ax,az]=D.along;return `// waverley-w35-deck-begin
float w35Spot(vec2 q, float cell, float share, float r, float px) {
 vec2 i = floor(q / cell);
 float h = flagWearHash(i + 11.3);
 float k = fract(h * 57.31);
 float size = r * (0.35 + 0.65 * k);
 vec2 at = (vec2(fract(h * 91.7), fract(h * 23.9)) - 0.5) * (cell - 2.4 * r);
 float d = length(q - (i + 0.5) * cell - at) - size * (0.65 + 0.7 * flagWearNoise(q / r * 1.7));
 return step(1.0 - share, h) * (0.4 + 0.6 * k) * (1.0 - smoothstep(-0.3 * r - px, 0.1 * r + px, d));
}
float w35Deck(vec2 p, float px) {
 vec2 q = vec2(dot(p, vec2(${f(ax)}, ${f(az)})), dot(p, vec2(${f(-az)}, ${f(ax)})));
 vec2 cell = vec2(${f(P.cell[0])}, ${f(P.cell[1])});
 float row = floor(q.y / cell.y);
 vec2 c = vec2(q.x / cell.x + flagWearHash(vec2(row, 5.3)), q.y / cell.y);
 vec2 i = vec2(floor(c.x), row);
 float h = flagWearHash(i + 3.7);
 float a = flagWearHash(i + 17.9);
 float b = flagWearHash(i + 41.3);
 vec2 size = vec2(0.45 + 1.1 * a, 0.32 + 0.5 * fract(a * 13.7));
 vec2 slip = (vec2(fract(h * 37.1), fract(h * 71.9)) - 0.5) * (cell - 2.0 * size - 0.15);
 vec2 l = abs((c - i - 0.5) * cell - slip);
 float d = max(l.x - size.x, l.y - size.y);
 float near = step(${f(1-P.share)}, h) * (1.0 - smoothstep(0.2, 0.6, px));
 float w = max(min(px, fwidth(d)), ${f(P.soft)}); // px where d jumps from cell to cell
 float keep = mix(1.0, mix(${f(P.tone[0])}, ${f(P.tone[1])}, fract(b * 29.3)), near * (1.0 - smoothstep(-w, w, d)));
 float streak = smoothstep(0.5, 0.85, flagWearNoise(q / vec2(${f(D.streak.size[0])}, ${f(D.streak.size[1])}) + 2.9)) * (1.0 - smoothstep(0.06, 0.2, px));
 float stain = w35Spot(q, ${f(D.stain.cell)}, ${f(D.stain.share)}, ${f(D.stain.r)}, px) * (1.0 - smoothstep(0.08, 0.25, px));
 float gum = w35Spot(q + 7.7, ${f(D.gum.cell)}, ${f(D.gum.share)}, ${f(D.gum.r)}, px) * (1.0 - smoothstep(0.015, 0.05, px));
 return keep * (1.0 - ${f(D.streak.dark)} * streak) * (1.0 - ${f(D.stain.dark)} * stain) * (1.0 - ${f(D.gum.dark)} * gum);
}
// waverley-w35-deck-end
`;})();
/** Wave 35: the night program's text (after waverleyW30CutDay) with the asphalt in place of the flags, at their level, so day and night
 *  show one deck; `text` unchanged where it is not the paving's. The marks are this page's own (see waverleyW30CutDay). */
export function waverleyW35NightDeck(text:string):string{
 if(!text.includes('// waverley-flag-wear-begin\n'))return text;
 const D=WAVERLEY_W35_DECK,A=WAVERLEY_W34_DECK;
 // the wear's functions, which the day cut took out with its own blocks, put back
 return text.replace('// waverley-flag-wear-functions-end',()=>`// waverley-flag-wear-functions-end\n${WAVERLEY_W35_DECK_GLSL}`).replace('// waverley-flag-wear-begin\n','float w35Inboard = 1e9; // metres in from the nearest track edge\n// waverley-flag-wear-begin\n')
  .replace('  float grime = ','  w35Inboard = coperD;\n  float grime = ')
  .replace('// waverley-flag-wear-end',()=>`// waverley-w35-night-deck-begin
{
 vec2 w35P = (cameraPosition - vViewPosition * mat3(viewMatrix)).xz;
 float w35Px = length(fwidth(w35P));
 float w35In = smoothstep(${f(A.from-.03)}, ${f(A.from+.03)}, w35Inboard) * waverleyW29Tone;
 float w35Grain = (flagWearNoise(w35P / ${f(A.grainSize)}) - 0.5) * (1.0 - smoothstep(0.02, 0.06, w35Px));
 diffuseColor.rgb = mix(diffuseColor.rgb, vec3(${D.night.map(f).join(', ')}) * (1.0 + ${f(2*A.grain)} * w35Grain) * w35Deck(w35P, w35Px), w35In);
 waverleyW29JointSun *= 1.0 - w35In;
}
// waverley-w35-night-deck-end
// waverley-flag-wear-end`);
}
/** GLSL at the end of the paving's flag wear, before wave 30's open tone: the asphalt (WAVERLEY_W34_DECK). Reads w34Inboard (the block above). */
export const WAVERLEY_W34_DECK_GLSL=`// waverley-w30-asphalt-begin
{
 vec3 w34P = cameraPosition - vViewPosition * mat3(viewMatrix);
 float w34In = smoothstep(${f(WAVERLEY_W34_DECK.from-.03)}, ${f(WAVERLEY_W34_DECK.from+.03)}, w34Inboard) * waverleyW29Tone;
 float w34Wear = 0.6 * flagWearNoise(w34P.xz / ${f(WAVERLEY_W34_DECK.size)} + 19.1) + 0.4 * flagWearNoise(w34P.xz / ${f(WAVERLEY_W34_DECK.size*.31)} + 5.7) - 0.5;
 float w34Near = 1.0 - smoothstep(0.02, 0.06, length(fwidth(w34P.xz)));
 float w34Grain = flagWearNoise(w34P.xz / ${f(WAVERLEY_W34_DECK.grainSize)}) - 0.5;
 vec3 w34Asphalt = vec3(${WAVERLEY_W34_DECK.tone.map(f).join(', ')}) * (1.0 + ${f(2*WAVERLEY_W34_DECK.wear)} * w34Wear + ${f(2*WAVERLEY_W34_DECK.grain)} * w34Near * w34Grain);
 w34Asphalt *= w35Deck(w34P.xz, length(fwidth(w34P.xz))); // wave 35 (WAVERLEY_W35_DECK)
 // the cover where the sun's ray meets the roof (as waverleyW30SunApply), so the open gain ends on the line the lit shafts do
 vec3 w34Key = vec3(0.0, 1.0, 0.0);
#if NUM_DIR_LIGHTS > 0
 float w34KeyLevel = 0.0;
 for (int i = 0; i < NUM_DIR_LIGHTS; i++) {
  float k = dot(directionalLights[i].color, vec3(0.2126, 0.7152, 0.0722));
  if (k > w34KeyLevel) { w34KeyLevel = k; w34Key = normalize((vec4(directionalLights[i].direction, 0.0) * viewMatrix).xyz); }
 }
#endif
 w34Key.y = max(w34Key.y, 0.08);
 w34Asphalt *= mix(${f(WAVERLEY_W34_DECK.open)}, 1.0, w30SunCover(w30SunAt(w34P, w34Key, ${f(WAVERLEY_ROOF_PROFILE.gutter)})));
 diffuseColor.rgb = mix(diffuseColor.rgb, w34Asphalt, w34In);
 waverleyW29JointSun *= 1.0 - w34In; // asphalt has no flag joints
}
// waverley-w30-asphalt-end
`;
/** The coper's slabs (WAVERLEY_W34_COPER) on the edges' material: u counts slabs along, v is 1 on the coper, 2 on its nosing's top, 0 elsewhere. */
export function addCoperSlabs(material:THREE.MeshLambertMaterial):void{
 const before=material.onBeforeCompile,key=material.customProgramCacheKey(),C=WAVERLEY_W34_COPER;
 material.onBeforeCompile=(shader,renderer)=>{
  before.call(material,shader,renderer);
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vCoperSlab;').replace('#include <begin_vertex>','#include <begin_vertex>\nvCoperSlab = uv;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vCoperSlab;').replace('#include <color_fragment>',`#include <color_fragment>
// waverley-coper-slabs-begin (wave 34, WAVERLEY_W34_COPER)
float coperPx = max(fwidth(vCoperSlab.x), 1e-5);
if (vCoperSlab.y > 0.5) {
 float coperTone = (fract(sin(floor(vCoperSlab.x) * 12.9898 + 4.1) * 43758.5453) - 0.5) * step(vCoperSlab.y, 1.5) * (1.0 - smoothstep(0.2, 0.5, coperPx));
 float coperD = abs(fract(vCoperSlab.x + 0.5) - 0.5);
 // the share of this pixel's width the joint covers
 float coperJoint = clamp((min(coperD + 0.5 * coperPx, ${f(C.joint/2/WAVERLEY_COPER_SLAB)}) - max(coperD - 0.5 * coperPx, ${f(-C.joint/2/WAVERLEY_COPER_SLAB)})) / coperPx, 0.0, 1.0);
 diffuseColor.rgb *= (1.0 + ${f(2*C.spread)} * coperTone) * mix(1.0, ${f(C.keep)}, coperJoint * (1.0 - smoothstep(0.35, 0.6, coperPx)));
}
// waverley-coper-slabs-end`);
 };
 material.customProgramCacheKey=()=>key+'+waverley-coper-slabs';
}

/** GLSL at the end of the paving's flag wear (addFlagWear): WAVERLEY_W30_PAVING. */
export const WAVERLEY_W30_PAVING_GLSL=`// waverley-w30-paving-begin
{
 vec3 w30Pv = cameraPosition - vViewPosition * mat3(viewMatrix);
 float w30Open = 1.0 - w30SunCover(w30Pv.xz);
 diffuseColor.rgb *= mix(vec3(1.0), vec3(${WAVERLEY_W30_PAVING.open.map(f).join(', ')}), w30Open * waverleyW29Tone);
 diffuseColor.rgb *= mix(vec3(1.0), vec3(${WAVERLEY_W30_PAVING.ends.map(f).join(', ')}), w30Open * (1.0 - waverleyW29Tone));
 waverleyW29JointSun *= mix(${f(WAVERLEY_W30_PAVING.joint.keep)}, 1.0, smoothstep(${f(WAVERLEY_W30_PAVING.joint.near[0])}, ${f(WAVERLEY_W30_PAVING.joint.near[1])}, length(vViewPosition)));
}
// waverley-w30-paving-end
`;
/** GLSL after the guidance strip's map (addRoofSun with `guide`): its band (u past the soffits' white texel) takes the open paving's
 *  tone too (pass 4: capture l3's warmed island left the strip a blue-grey line on it, wv-north-bridge-side), east of the far west the
 *  paving keeps BASE's tone on (WAVERLEY_W27_ENDS.far.west). */
export const WAVERLEY_W30_GUIDE_GLSL=`// waverley-w30-guide-begin
#ifdef USE_MAP
if (vMapUv.x > ${(1.5/(WAVERLEY_W8_GUIDE.stripes+2)).toFixed(4)}) {
 vec3 w30Pg = cameraPosition - vViewPosition * mat3(viewMatrix);
 float w30OpenG = (1.0 - w30SunCover(w30Pg.xz)) * (1.0 - smoothstep(${f(WAVERLEY_W27_ENDS.far.west[0])}, ${f(WAVERLEY_W27_ENDS.far.west[1])}, w30Pg.x));
 diffuseColor.rgb *= mix(vec3(1.0), vec3(${WAVERLEY_W30_PAVING.open.map(f).join(', ')}), w30OpenG);
 diffuseColor.rgb *= mix(1.0, mix(${f(WAVERLEY_W34_DECK.guide[0])}, ${f(WAVERLEY_W34_DECK.guide[1])}, w30OpenG), 1.0 - smoothstep(${f(WAVERLEY_W27_ENDS.far.west[0])}, ${f(WAVERLEY_W27_ENDS.far.west[1])}, w30Pg.x)); // wave 34: on the asphalt
 diffuseColor.rgb *= w35Deck(w30Pg.xz, length(fwidth(w30Pg.xz))); // wave 35: the deck's own wear, so the strip keeps its contrast
}
#endif
// waverley-w30-guide-end
`;
/** The wear's functions for the guidance strip's day program, which lacks the paving's noise (marked, so the night program has none). */
const WAVERLEY_W35_GUIDE_FUNCTIONS=`// waverley-w30-guide-wear-begin
float flagWearHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float flagWearNoise(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.0-2.0*q);
 return mix(mix(flagWearHash(i),flagWearHash(i+vec2(1.0,0.0)),q.x),mix(flagWearHash(i+vec2(0.0,1.0)),flagWearHash(i+vec2(1.0,1.0)),q.x),q.y);}
${WAVERLEY_W35_DECK_GLSL}// waverley-w30-guide-wear-end`;
/** Shade `material`'s direct light under the roof's steel (WAVERLEY_W30_SUN); with `paving` (after addFlagWear) also WAVERLEY_W30_PAVING.
 *  Day program only (see the header). */
export function addRoofSun(material:THREE.MeshLambertMaterial,sun:WaverleyW30Sun,paving=false,gain=1,guide=false,coarse=false):void{
 const before=material.onBeforeCompile,key=material.customProgramCacheKey();
 material.onBeforeCompile=(shader,renderer)=>{
  before.call(material,shader,renderer);
  shader.uniforms.uW30SunCover={value:sun.cover};shader.uniforms.uW30SunRect={value:sun.rect};
  if(sun.lines.length)shader.uniforms.uW30SunLines={value:sun.lines};
  shader.uniforms.uW30Casters={value:sun.casters};
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>\n${waverleyW30SunGlsl(sun.lines.length,WAVERLEY_W30_SUN.casters.near,coarse)}`)
   .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>\n${waverleyW30SunApply(gain,gain===1?WAVERLEY_W30_SUN.lit:1)}`);
  if(guide)shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>\n${WAVERLEY_W35_GUIDE_FUNCTIONS}`).replace('#include <map_fragment>',`#include <map_fragment>\n${WAVERLEY_W30_GUIDE_GLSL}`);
  if(paving)shader.fragmentShader=waverleyW30AddPaving(shader.fragmentShader);
 };
 material.customProgramCacheKey=()=>key+'+waverley-w30-sun'+(paving?'-paving':'')+(gain===1?'':`-${gain}`)+(guide?'-guide':'')+(coarse?'-coarse':'');
 material.userData.w30RoofSun=true;
}
/** Refill `sun`'s near casters from the eye before each draw of a mesh under `root` that takes the sun shadow. */
export function waverleyW30Watch(root:THREE.Object3D,sun:WaverleyW30Sun):void{
 const eye=new THREE.Vector3();
 root.traverse(o=>{const m=o as THREE.Mesh;if(m.isMesh&&!Array.isArray(m.material)&&(m.material as THREE.Material).userData.w30RoofSun)m.onBeforeRender=(_r,_s,camera)=>sun.update(eye.setFromMatrixPosition(camera.matrixWorld));});
}

// Wave 41 hotel: the Balmoral's west face to the Mound graded storey by storey as R-wv2-b's (dark sooted lower floors under bright honey
// upper storeys), and its south side elevation parted into bays in shading (F1, F6; both frontage baselines 9aad319c s1/s2;
// wv-waverley-bridge-mound against R-wv2-b).

import type {Pt} from '../../core/geo.ts';
import {ccw} from './waverley-frontage-mesh.ts';
import type {Batch,Rgb} from './materials.ts';

/** By day only (compiled into the day facade and paint programs alone, after balmoralStone39). ASSUMED values, tuned from captures.
 *  MEASURED on 9aad319c day, sRGB of each box (all pixels / the lit half), hue of the median:
 *  - R-wv2-b's front, its two top storeys x 300-540 y 428-482: 161 / 178, hue 31.4, saturation 0.25; its first and second floors
 *    x 300-540 y 512-600: 122 / 162, hue 37.5 / 32.3. The upper storeys 1.10 times the lower's lit stone: the photo's storeys part by value.
 *    The Waverley Bridge parapet x 320-1000 y 645-670: 173 / 185.
 *  - wv-waverley-bridge-mound's front, its top storeys x 220-420 y 232-276: 106 / 127, hue 26-28, saturation 0.20 (x 40-220: 95 / 117);
 *    its first and second floors y 280-336: 120 / 139, hue 29-31. The parapet y 430-445: 169. So the top storeys run 0.91 of the lower,
 *    darker, pinker and greyer (the wave-39 storey grey on top of the cornice soot), where the photo's are 1.10, and the lower floors' lit
 *    stone is 0.82 of the parapet against the photo's 0.88.
 *  So on the Mound's west face, the lit stone (as BALMORAL_W39 picks it: blue under `chroma` of red):
 *  - `low`: from the balcony (`band[0]`) to the third-floor sill course (`band[1]`) times `low.gain` (linear), `low.tint` its hue a touch
 *    yellower (aim lit 148, hue ~31);
 *  - `up`: from that course to the frieze (`band[2]`) times `up.gain`, its chroma about its luma `up.k`, `up.tint` toward yellow (aim lit
 *    ~153, hue ~31, saturation ~0.24), each eased over `ease` m. The glass and sashes (not warm) keep theirs, so the windows stand dark in
 *    pale walls as the photo's.
 *  - `south`: the south side face (the Mound's x 425-530 y 190-425: flat stripes, no bays; R-wv2-b parts it into bays): along the body's
 *    longest south-facing edge (`edge`, the facade's bay units, so the joints fall between windows), from `u0`, every `period` bays the
 *    first `pav` stand as a projecting bay at `bay` times, the rest a set-back recess at `recess` times, the bay's west cheek (toward the
 *    Mound) a lit `cheek` share of a window bay at `lit` times; the courses (paint) take the same, so the stripes break at the bays. Over
 *    `from` m to the cornice. ASSUMED rhythm, read off R-wv2-b. */
export const BALMORAL_W41={chroma:.62,ease:.5,band:[8.6,16.45,23.5] as const,
 low:{gain:1.18,tint:[1.0,1.0,.97] as const},
 up:{gain:1.65,k:1.12,tint:[1.0,1.0,.97] as const},
 south:{u0:16,period:3,pav:2,bay:1.06,recess:.97,reveal:{share:.15,k:.8},cheek:.14,lit:1.15,from:8.2,to:25.5,reach:[-1.5,3.0] as const},
 fin:{proud:.6,wide:.35,foot:8.5,head:23.3,lit:3.1,tint:[1.0,.95,.82] as const},// pass 2b: p7 MEASURED the cheeks at 2.6 a cool grey beside the warm face (~118 against ~110)
 gable:{from:[25.8,26.4] as const,to:[38.5,39.5] as const,grey:[.8,.86] as const,gain:1.2,tint:[1.0,1.0,.9] as const}} as const;
/** Pass 4 (the p4 capture: the lit upper storeys under gables MEASURED lit 128 hue 24.5 against the storeys' 159, where R-wv2-b's attic
 *  and gables x 300-560 y 300-400 read lit 157 hue 33, 0.88 of its top storeys): on the Mound's west face over the cornice (`gable.from`
 *  to `gable.to` m) the stone (blue under `gable.grey` of red, so slate, lead and glass are left) times `gable.gain` and `gable.tint`
 *  (linear) toward the photo's ratio and hue, so the roofline does not stand grey-pink over the lifted walls. */
/** Pass 3 (the p2/p3 captures: the bays' shading alone barely read, the face at ~79 degrees to the Mound's eye, a bay ~8 px): at each
 *  projecting bay's west end (BALMORAL_W41.south) its cheek in the hotel's stone, `fin.proud` m out of the wall and `fin.wide` along it,
 *  from the balcony slab (`fin.foot` m over the street) to the frieze band's foot (`fin.head`; 23.9 broke waverley-balmoral-w12's
 *  no-walling-strip-under-the-cornice check at cornice - 1.6), so from the Mound each bay reads by its lit cheek seen
 *  near face-on (~4 px) across the courses, as R-wv2-b's do. Three faces each (west, front, top; the east and foot unseen), 6 triangles. ASSUMED sizes. */
export function southCheeksW41(b:Batch,south:ReturnType<typeof southEdgeW41>,o:{P:number;bay:number;stone:Rgb}):number{
 const S=BALMORAL_W41.south,F=BALMORAL_W41.fin,{a,d}=south,n:[number,number]=[d[1],-d[0]];let k=0;
 const q=(s:number,off:number,y:number):[number,number,number]=>[a[0]+d[0]*s+n[0]*off,o.P+y,a[1]+d[1]*s+n[1]*off];
 for(let u=S.u0+S.pav;(u-south.u)*o.bay<south.len-.5;u+=S.period){const s=(u-south.u)*o.bay,s0=s-F.wide;if(s0<.5)continue;
  b.poly([q(s,0,F.foot),q(s,F.proud,F.foot),q(s,F.proud,F.head),q(s,0,F.head)],undefined,{normal:[d[0],0,d[1]],color:o.stone});
  b.poly([q(s0,F.proud,F.foot),q(s,F.proud,F.foot),q(s,F.proud,F.head),q(s0,F.proud,F.head)],undefined,{normal:[n[0],0,n[1]],color:o.stone});
  b.poly([q(s0,0,F.head),q(s,0,F.head),q(s,F.proud,F.head),q(s0,F.proud,F.head)],undefined,{normal:[0,1,0],color:o.stone});k++;}
 return k;
}

/** The south face's run for BALMORAL_W41.south: the body's longest edge facing south (normal z over 0.8), its start `a` (plan x, z), unit
 *  direction `d`, length and the facade's u (bay units round the outline, as balmoralBody's `runs`) at `a`. */
export function southEdgeW41(bodyRing:readonly Pt[],bay:number){
 const ring=ccw(bodyRing.map(p=>[p[0],p[1]] as Pt));let run=0,best={a:[0,0] as Pt,d:[1,0] as Pt,len:0,u:0};
 for(let i=0;i<ring.length;i++){const a=ring[i]!,c=ring[(i+1)%ring.length]!,len=Math.hypot(c[0]-a[0],c[1]-a[1]);
  if(len>1e-6&&-(c[0]-a[0])/len>.8&&len>best.len)best={a,d:[(c[0]-a[0])/len,(c[1]-a[1])/len],len,u:run/bay};run+=len;}
 return best;
}

const f=(v:number)=>v.toFixed(4),v3=(c:readonly number[])=>`vec3(${c.map(v=>v.toFixed(5)).join(',')})`;

/** BALMORAL_W41 as GLSL: `gate` (a GLSL float) the hotel's stone; `P` the street (world y); `south` from southEdgeW41. Needs vNormal,
 *  viewMatrix, cameraPosition, vViewPosition, hemisphereLights and diffuseColor. */
export function balmoralHotel41(gate:string,kind:'paint'|'facade',o:{P:number;bay:number;south:ReturnType<typeof southEdgeW41>}):string{
 const B=BALMORAL_W41,S=B.south,E=o.south;
 return `
// balmoral-hotel-41-begin
#if NUM_HEMI_LIGHTS > 0
${kind==='paint'?'#ifdef USE_COLOR':'#ifdef USE_MAP'}
 {
  float hDay = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)))*(${gate});
  vec3 hN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  vec3 hW = cameraPosition - vViewPosition*mat3(viewMatrix);
  float hH = hW.y-${f(o.P)};
  vec3 hC = diffuseColor.rgb;
  float hL = max(dot(hC,vec3(0.2126,0.7152,0.0722)),0.0001);
  float hStone = 1.0-smoothstep(${f(B.chroma)},${f(B.chroma+.08)},hC.b/max(hC.r,0.0001));
  float hWall = 1.0-smoothstep(0.4,0.7,abs(hN.y));
  // the Mound's west face: the lower floors a little lighter, the upper storeys lit honey over them (BALMORAL_W41.low, .up)
  // the bay cheeks (southCheeksW41): their west faces sun-lit stone, not a dark groove (BALMORAL_W41.fin.lit), and kept off the storey lift
  vec2 hR = hW.xz-vec2(${f(E.a[0])},${f(E.a[1])});
  float hAl = dot(hR,vec2(${f(E.d[0])},${f(E.d[1])}));
  float hOff = dot(hR,vec2(${f(E.d[1])},${f(-E.d[0])}));
  float hP = (${f(E.u)}+hAl/${f(o.bay)}-${f(S.u0)})/${f(S.period)};
  float hQ = fract(hP)*${f(S.period)};
  // pass 3 (the p2 score: the side face's window jambs and pilaster sides, also facing west, took the cheeks' light and washed the windows
  // out, its darkest tenth 52 -> 79-108): the cheeks only where they stand, at each projection's west end
  float hCheek = smoothstep(0.93,0.98,dot(hN.xz,vec2(${f(E.d[0])},${f(E.d[1])})))*step(${f(S.pav-B.fin.wide/o.bay-.03)},hQ)*step(hQ,${f(S.pav+.03)})*step(0.0,hP)*step(-0.05,hOff)*step(hOff,${f(B.fin.proud+.05)})*step(0.0,hAl)*step(hAl,${f(E.len)})
   *step(${f(B.fin.foot-.05)},hH)*step(hH,${f(B.fin.head+.05)});
  float hWest = smoothstep(0.45,0.8,-hN.x)*(1.0-hCheek);
  float hLow = smoothstep(${f(B.band[0]-B.ease)},${f(B.band[0])},hH)*(1.0-smoothstep(${f(B.band[1]-B.ease)},${f(B.band[1])},hH));
  float hUp = smoothstep(${f(B.band[1]-B.ease)},${f(B.band[1])},hH)*(1.0-smoothstep(${f(B.band[2]-B.ease)},${f(B.band[2])},hH));
  vec3 hLo = hC*${v3(B.low.tint)}*${f(B.low.gain)};
  vec3 hHi = (hL+(hC-hL)*${f(B.up.k)})*${v3(B.up.tint)}*${f(B.up.gain)};
  vec3 hS = mix(hC,hC+(hLo-hC)*hLow+(hHi-hC)*hUp,hWest*hWall);
  // the south side face parted into bays (BALMORAL_W41.south), along its edge in the facade's bay units
  float hSouth = smoothstep(0.45,0.8,hN.z)*hWall*step(${f(S.reach[0])},hOff)*step(hOff,${f(S.reach[1])})*step(0.0,hAl)*step(hAl,${f(E.len)})
   *smoothstep(${f(S.from-.3)},${f(S.from)},hH)*(1.0-step(${f(S.to)},hH));
  float hBayK = hQ < ${f(S.pav)} ? (hQ > ${f(S.pav-S.cheek)} ? ${f(S.lit)} : ${f(S.bay)}) : (hQ > ${f(S.period-S.reveal.share)} ? ${f(S.reveal.k)} : ${f(S.recess)});
  // pass 3: the glass (blue near red) only ever shaded by the bays, never lifted, so the windows keep their dark
  float hGlass = smoothstep(0.85,0.95,hC.b/max(hC.r,0.0001));
  hS *= mix(1.0,min(hBayK,mix(hBayK,1.0,hGlass)),hSouth*step(0.0,hP));
  hS = mix(hS,hC*${v3(B.fin.tint)}*${f(B.fin.lit)},hCheek);
  // the west face's gables and attic over the cornice (BALMORAL_W41.gable)
  float hGab = hWest*hWall*smoothstep(${f(B.gable.from[0])},${f(B.gable.from[1])},hH)*(1.0-smoothstep(${f(B.gable.to[0])},${f(B.gable.to[1])},hH));
  float hGabStone = 1.0-smoothstep(${f(B.gable.grey[0])},${f(B.gable.grey[1])},hC.b/max(hC.r,0.0001));
  hS = mix(hS,hC*${v3(B.gable.tint)}*${f(B.gable.gain)},hGab);
  // a bay's light and shade falls on all of it, stone, glass and sashes alike (p1: gated on the stone it barely showed)
  diffuseColor.rgb = mix(diffuseColor.rgb,max(hS,vec3(0.0)),hDay*max(max(max(hStone*hWest*hWall,hSouth),hGabStone*hGab),hCheek));
 }
#endif
#endif
// balmoral-hotel-41-end`;
}

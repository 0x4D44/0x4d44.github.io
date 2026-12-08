// Wave 44 Balmoral relief and stone (F1, F6; both frontage baselines d9e12bbb s1/s2): the street fronts read carved, not as thin inset
// frames (R-wv2-a2: deep window reveals, storey cornices standing out over a hard shadow), the south side elevation's canted bays read from
// the Mound (R-wv2-b), and the street fronts move further toward R-wv2-a2's red-brown, measured against the road.
import type {Batch,Rgb,V3} from './materials.ts';
import {ccw,unit} from './waverley-frontage-mesh.ts';
import {BALMORAL_W43_TONE} from './waverley-balmoral-w43.ts';

type Pt=[number,number];
const f=(v:number)=>v.toFixed(4),v3=(c:readonly number[])=>`vec3(${c.map(v=>v.toFixed(5)).join(',')})`;

/** The street fronts' storey cornices (both baselines, wv-balmoral-east-end x 300-940 y 420-650: "the window surrounds and cornices read
 *  as thin inset frames"; R-wv2-a2: storey cornices that stand well out over a hard shadow). On each street edge (outward normal north or
 *  east, as balmoralBody's street test) of the body's wall line, over wave 9's sill courses (0.3 m proud, `y` m over the street to y +
 *  0.22): a corona from `from` to `to` m proud, its top flush with the course's top and `h` m deep, its soffit in the head shade, so the course stands 0.6 m out and the eye in the street below sees its dark underside as a band. Where a bay stands in front the
 *  corona is inside the bay and hidden. ASSUMED depths, read off R-wv2-a2.
 *  Pass 4 (the p1 LAND score: "the cornices need visible depth: a projecting cyma and modillion row of about 0.3-0.4 m, not only a shadow
 *  line"): the corona `to` 0.7 m proud (was 0.6); under every course a cyma, a bed moulding sloping from the wall `cyma` m under the
 *  course's foot out to its front, so each cornice reads as a stepped profile (moulding, course, corona) over its soffit; and under the
 *  first-floor cornice (`modillions.level`, the street's nearest and largest on screen) a modillion row: blocks `w` m wide at a quarter bay
 *  `pitch`, from the course's front to `inset` m behind the corona's front, `h` m deep under its soffit, in the dressing over the shaded
 *  soffit between. One row only: three would take about 2,700 triangles. ASSUMED sizes, read off R-wv2-a2. */
export const BALMORAL_W44_COURSE={from:.28,to:.7,h:.16,levels:[12.78,16.48,20.08] as readonly number[],cyma:.28,
 modillions:{level:12.78,w:.3,pitch:1.05,inset:.03,h:.2}} as const;

/** Draws BALMORAL_W44_COURSE into `paint` round the body ring (`bodyRing`, plan points, as balmoralBody's input): returns the edges it ran along. */
export function streetCoursesW44(paint:Batch,bodyRing:readonly Pt[],o:{P:number;cornice:Rgb;shade:Rgb}):number{
 const C=BALMORAL_W44_COURSE,M=C.modillions,ring=ccw(bodyRing.map(p=>[p[0],p[1]] as Pt));let k=0,mods=0;
 for(let i=0;i<ring.length;i++){const a=ring[i]!,c=ring[(i+1)%ring.length]!,len=Math.hypot(c[0]-a[0],c[1]-a[1]);if(len<.5)continue;
  const n:V3=[(c[1]-a[1])/len,0,-(c[0]-a[0])/len];if(!(n[2]<-.8||n[0]>.8))continue;
  const at=(off:number):[Pt,Pt]=>[[a[0]+n[0]*off,a[1]+n[2]*off],[c[0]+n[0]*off,c[1]+n[2]*off]];
  for(const y of C.levels){const y1=o.P+y+.22,y0=y1-C.h;
   // its front and top in the dressing (the back and ends stand against the course and the next edge's corona, unseen), its soffit in shade
   const [p0,p1]=at(C.to),[w0,w1]=at(C.from);
   paint.poly([[p0[0],y0,p0[1]],[p1[0],y0,p1[1]],[p1[0],y1,p1[1]],[p0[0],y1,p0[1]]],undefined,{normal:n,color:o.cornice});
   paint.poly([[p0[0],y1,p0[1]],[p1[0],y1,p1[1]],[w1[0],y1,w1[1]],[w0[0],y1,w0[1]]],undefined,{facing:[0,1,0],color:o.cornice});
   paint.poly([[w0[0],y0,w0[1]],[w1[0],y0,w1[1]],[p1[0],y0,p1[1]],[p0[0],y0,p0[1]]],undefined,{facing:[0,-1,0],color:o.shade});
   // pass 4: the cyma under the course, from the wall up and out to the course's front foot (wave 9's course: 0.3 m proud from y)
   const [q0,q1]=at(.3),[f0,f1]=at(0),yc=o.P+y;
   paint.poly([[f0[0],yc-C.cyma,f0[1]],[f1[0],yc-C.cyma,f1[1]],[q1[0],yc,q1[1]],[q0[0],yc,q0[1]]],undefined,{facing:unit([n[0],-1.07,n[2]]),color:o.cornice});
   // pass 4: the modillion row under the first-floor cornice's soffit
   if(y===M.level)for(let s=(len%M.pitch)/2+M.pitch/2;s<=len-M.w/2;s+=M.pitch){const along:Pt=[(c[0]-a[0])/len,(c[1]-a[1])/len];
    const pt=(x:number,off:number,yy:number):V3=>[a[0]+along[0]*(s+x)+n[0]*off,yy,a[1]+along[1]*(s+x)+n[2]*off];
    const h=M.w/2,o0=.3,o1=C.to-M.inset,yb=y0-M.h,dirA:V3=[along[0],0,along[1]];
    paint.poly([pt(-h,o1,yb),pt(h,o1,yb),pt(h,o1,y0),pt(-h,o1,y0)],undefined,{normal:n,color:o.cornice});
    paint.poly([pt(-h,o0,yb),pt(h,o0,yb),pt(h,o1,yb),pt(-h,o1,yb)],undefined,{facing:[0,-1,0],color:o.cornice});
    for(const sd of [-1,1])paint.poly([pt(sd*h,o0,yb),pt(sd*h,o1,yb),pt(sd*h,o1,y0),pt(sd*h,o0,y0)],undefined,{normal:[dirA[0]*sd,0,dirA[2]*sd],color:o.cornice});
    mods++;}}
  k++;}
 streetCoursesW44.modillions=mods;
 return k;
}
/** The modillions the last streetCoursesW44 call drew. */
streetCoursesW44.modillions=0;

/** By day, on the hotel's stone (BALMORAL_W44_TONE):
 *  - `reveal` (item 1; both baselines: "thin inset frames", R-wv2-a2's openings read as deep voids): inside each upper window of the
 *    street fronts' facade tile (`rows`: [sill, half width, head] m over the street, the tile's win() sizes), the reveal's shade a hard
 *    band `head` m under the opening's head and `jamb` m in from its right jamb (the tile's own reveal side, 0.22 m and 0.14 m before),
 *    the glass and sashes there taken to `k` of their tone and the rest of the opening to `open` (pass 2, the p1 capture: at
 *    0.38 over 0.42 m it read only at 4x), so the opening reads set deep behind its surround.
 *  - `bands` (item 1: "cornices with real projection and a hard shadow band under them"): under each storey cornice (the sill courses, now
 *    0.6 m proud, and the balcony band at 8.2 m) the shadow it throws on the street fronts' wall, a hard-edged band `bands.h` m deep at
 *    `bands.k` (anti-aliased to a pixel, no gradient).
 *  - `south` (item 4; s1: "the wave-43 south canted bays do not show"): from the Mound the south side elevation's canted bays' fronts
 *    (south-facing, `south.reach` m out from the edge's line: BALMORAL_W43_SOUTH.d 1.4 m; from the bays' foot `south.y[0]` m over the
 *    street to `south.y[1]` m under the cornice) turned from the light at `south.k`, so each front parts from its lit west splay, the face
 *    seen near face-on from the Mound (pass 2, the p1 capture: the recess between the bays, shaded first, is hidden behind the splays
 *    from that eye, MEASURED: no pixel changed there). Pass 3 (the p2 capture: at 0.8 the box x 425-530 y 190-425 fell only 109.2 to
 *    107.2 luma and the bays still barely parted): 0.7. Pass 4 (the p1 LAND score: the box fell only 3 luma; a step of about 10 wanted
 *    between the fronts and their splays): 0.55. Pass 5 (the p2 LAND score: dark smudges on the fronts in wv-overview, x 600-665
 *    y 306-323): eased to `farK` from `far[0]` m to `far[1]` m off the eye (MEASURED: the Mound eye 389-433 m from the south face, the
 *    overview's 633 m, Calton Hill's 356-398, Waverley Bridge east's 173-209).
 *  - `bed` (pass 5; the p2 LAND score: the cornices' bed mouldings read olive-grey, east end x 640-760 y 504-510, r/g 1.22-1.24 against
 *    the wall's 1.28-1.33): the paint's downward-sloped street faces (the cyma's normal.y -0.73; `ny` the window of -normal.y, `h` of its
 *    north or east component) were outside the street rule (wave 43's and this one's, both kept off downward faces), so they take the
 *    walls' street tint (BALMORAL_W43_TONE.street times `red`) at their own luma.
 *  - `red` (item 5; both baselines, east end x 300-940 y 400-700 MEASURED 87/71/61, r/g 1.223 and r/b 1.425 against the road's 1.036 and
 *    1.073, i.e. 1.18 and 1.33; R-wv2-a2 MEASURED, North Bridge face x 430-1000 y 330-560 51/54/58 against its road 30/39/47: 1.23 and
 *    1.36): the street fronts' stone (not the glass, the slate or the lead) taken by `red` (linear) at its own luma, so its displayed r/g x1.044 and
 *    r/b x1.022, to the photo's ratios to the road, still a sandstone. Pass 4 (the p1 LAND score: the box MEASURED r/g 1.29 against
 *    BASE's 1.23, past R-wv2-a2's red-dominant pixels, 1.07-1.21, though that photo is a cool dusk cast and weak evidence; the lead: ease it
 *    back toward 1.23, no more red): displayed r/g and r/b x1.01 only (the reveals' darker glass adds a little more in that box). */
export const BALMORAL_W44_TONE={
 reveal:{rows:[[5.3,.75,7.2],[9.2,.85,11.8],[13.0,.75,15.45],[16.7,.7,18.8],[20.3,.66,22.2]] as readonly (readonly [number,number,number])[],head:.5,jamb:.34,k:.28,open:.86},
 bands:{h:.42,k:.66,at:[8.2,12.78,16.48,20.08] as readonly number[]},
 south:{reach:[1.2,1.6] as const,y:[8.5,1.7] as const,k:.55,far:[460,600] as const,farK:.85},
 bed:{ny:[.55,.65,.82,.9] as const,h:[.3,.5] as const},
 red:[1.015,.993,.993] as const} as const;

/** BALMORAL_W44_TONE as GLSL, after balmoralToneW43 in each day program: `gate` (a GLSL float) the hotel's stone; `kind` the program.
 *  Needs vNormal, viewMatrix, hemisphereLights and diffuseColor; the facade also vMapUv, totalEmissiveRadiance and balmoral42Own
 *  (balmoralGroundW42), and with `south` (southEdgeW41) cameraPosition and vViewPosition. */
export function balmoralToneW44(gate:string,kind:'paint'|'facade'|'tower',o:{below:number;cornice:number;bay:number;south?:{a:readonly number[];d:readonly number[]}}):string{
 const T=BALMORAL_W44_TONE,R=T.reveal,B=T.bands,red=T.red,lum=.2126*red[0]+.7152*red[1]+.0722*red[2],rd=red.map(v=>v/lum);
 const bw=BALMORAL_W43_TONE.street.map((v,i)=>v*red[i]!),bl=.2126*bw[0]!+.7152*bw[1]!+.0722*bw[2]!,bd=bw.map(v=>v/bl),D=T.bed;
 return `
// balmoral-tone-44-begin
#if NUM_HEMI_LIGHTS > 0
${kind==='paint'?'#ifdef USE_COLOR':'#ifdef USE_MAP'}
 {
  float yDay = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)))*(${gate});
  vec3 yN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  vec3 yC = diffuseColor.rgb;
  float yStone = 1.0-smoothstep(0.62,0.70,yC.b/max(yC.r,0.0001));
  float yStreet = max(smoothstep(0.45,0.8,-yN.z),smoothstep(0.45,0.8,yN.x))*(1.0-smoothstep(0.02,0.1,-yN.y));
  vec3 yS = yC*mix(vec3(1.0),${v3(rd)},yStreet*yStone);${kind==='paint'?`
  // pass 5: the cornices' bed mouldings (downward-sloped street faces) take the walls' street tint, wave 43's and this one, at their luma
  float yBed = smoothstep(${f(D.ny[0])},${f(D.ny[1])},-yN.y)*(1.0-smoothstep(${f(D.ny[2])},${f(D.ny[3])},-yN.y))*max(smoothstep(${f(D.h[0])},${f(D.h[1])},-yN.z),smoothstep(${f(D.h[0])},${f(D.h[1])},yN.x));
  yS *= mix(vec3(1.0),${v3(bd)},yBed*yStone);`:''}${kind==='facade'?`
  // the reveals' shade inside each upper window, and the storey cornices' shadow on the wall (street fronts)
  float yY = vMapUv.y*${f(o.below+o.cornice)}-${f(o.below)};
  float yX = (fract(vMapUv.x)-0.5)*${f(o.bay)};
  float yPy = max(fwidth(vMapUv.y)*${f(o.below+o.cornice)},0.001);
  float yPu = max(fwidth(vMapUv.x)*${f(o.bay)},0.001);
  float yR = 0.0;${R.rows.map(([sill,hw,head])=>`
  yR = max(yR,clamp((yY-${f(sill)})/yPy+0.5,0.0,1.0)*clamp((${f(head)}-yY)/yPy+0.5,0.0,1.0)*clamp((${f(hw)}-abs(yX))/yPu+0.5,0.0,1.0)*max(clamp((yY-${f(head-R.head)})/yPy+0.5,0.0,1.0),clamp((yX-${f(hw-R.jamb)})/yPu+0.5,0.0,1.0)));`).join('')}
  float yB = 0.0;${B.at.map(y=>`
  yB = max(yB,clamp((yY-${f(y-B.h)})/yPy+0.5,0.0,1.0)*clamp((${f(y)}-yY)/yPy+0.5,0.0,1.0));`).join('')}
  float yO = 0.0;${R.rows.map(([sill,hw,head])=>`
  yO = max(yO,clamp((yY-${f(sill)})/yPy+0.5,0.0,1.0)*clamp((${f(head)}-yY)/yPy+0.5,0.0,1.0)*clamp((${f(hw)}-abs(yX))/yPu+0.5,0.0,1.0));`).join('')}
  float yShade = (1.0-yR*${f(1-R.k)})*(1.0-(yO-yR)*${f(1-R.open)})*(1.0-yB*${f(1-B.k)}*(1.0-yO));
  yShade = mix(1.0,yShade,yStreet*(1.0-balmoral42Own));
  yS *= yShade;
  totalEmissiveRadiance *= mix(1.0,yShade,yDay);${o.south?`
  // the south side elevation's canted bay fronts turned from the light
  vec3 yW = cameraPosition - vViewPosition*mat3(viewMatrix);
  float yOff = dot(yW.xz-vec2(${f(o.south.a[0]!)},${f(o.south.a[1]!)}),vec2(${f(o.south.d[1]!)},${f(-o.south.d[0]!)}));
  yS *= mix(1.0,mix(${f(T.south.k)},${f(T.south.farK)},smoothstep(${f(T.south.far[0])},${f(T.south.far[1])},length(vViewPosition))),smoothstep(0.8,0.95,yN.z)*step(${f(T.south.reach[0])},yOff)*step(yOff,${f(T.south.reach[1])})*step(${f(T.south.y[0])},yY)*step(yY,${f(o.cornice-T.south.y[1])}));`:''}`:''}
  diffuseColor.rgb = mix(diffuseColor.rgb,max(yS,vec3(0.0)),yDay);
 }
#endif
#endif
// balmoral-tone-44-end`;
}

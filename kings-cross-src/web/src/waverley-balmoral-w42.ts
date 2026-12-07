// Wave 42 Balmoral body (F1, F6; both frontage baselines e20b453b s1/s2): from the Mound a dominant centre gable over broader end
// pavilions (R-wv2-b), the east end's ground floor varied (R-wv2-a2), the street fronts a red-brown stone (R-wv2-a, R-wv2-a2) and the
// Mound's honey face mottled with soot at bay and storey scale (R-wv2-b).
import * as THREE from 'three';

/** The Mound face's three canted-bay gables (waverley-frontage-balmoral.ts, by BALMORAL_W26_ROOF.canted's order from the south-west
 *  corner; both baselines, Mound x 30-385 y 115-215: "three near-equal gables. R-wv2-b has a dominant centre gable and broader end
 *  pavilions"). Heights are over the main cornice (m), half widths in m; each a three-tier Dutch gable [half width, top] to `apex`, the
 *  dutchGable outline, still drawn under the Mound's sight line to the tower (roofCap).
 *  - `centre` (index 1): taller by 2.2 m and with a third tier (was two tiers, its apex 9.6 m over the cornice), so it stands over the
 *    ends as R-wv2-b's centre gable does (R-wv2-b MEASURED: the centre gable's apex about 1.3 times the end gables' over the cornice;
 *    here 11.8 / 8.8 = 1.34). Its upper tiers narrow to 1.8 and 1.2 m so the tiers left of its axis stay out of the Mound's column to
 *    the tower's shaft (waverley-balmoral-w7: the roofline under 0.55 of the clock stage below the corbel table); its oculus rides up.
 *  - `ends` (indices 0 and 2): the first tier as broad as the bay itself (`wide`, the bay's half width at the wall, was its front's
 *    plus 0.6 = 3.4 m), the second `second` m in, the head `head` m (was 1.4), the heights kept. ASSUMED proportions, read off R-wv2-b. */
export const BALMORAL_W42_GABLES={
 centre:{wg:3.6,tiers:[[3.6,5.6],[1.8,8.4],[1.2,10.4]] as readonly (readonly [number,number])[],apex:11.8,oculus:8.4,window:[2.6,5.6] as const},
 ends:{wide:4.2,second:1.2,head:2.0}} as const;

/** The canted gable for BALMORAL_W26_ROOF.canted index `ci`: its first-tier half width and its tiers [half width, height over P] and apex
 *  (over P), from wave 26's [tiers, t1, t2] (`old`), wave 24's head lift `dl`, the bay front's half width `wf` and the cornice `c`. */
export function cantedGableW42(ci:number,old:readonly [number,number,number],dl:number,wf:number,c:number){
 const G=BALMORAL_W42_GABLES,[nt,t1,t2]=old;
 if(ci===1){const k=G.centre;return {wg:k.wg,tiers:k.tiers.map(([x,y])=>[x,c+y] as [number,number]),apex:c+k.apex,oculus:k.oculus,window:k.window};}
 const wg=ci===0||ci===2?Math.max(wf+.6,G.ends.wide):wf+.6;
 const tiers:[number,number][]=nt===2?[[wg,c+t1+.3*dl],[1.9,c+7.5+.85*dl]]:[[wg,c+t1+.3*dl],[wg-(ci===0||ci===2?G.ends.second:1.0),c+t2+.6*dl],[ci===0||ci===2?G.ends.head:1.4,c+7.7+.85*dl]];
 return {wg,tiers,apex:c+8.8+dl,oculus:5.9,window:[2.6] as readonly number[]};
}


/** The east end's ground floor (both baselines, wv-balmoral-east-end x 680-950 y 665-715: "one continuous arched arcade"; R-wv2-a2: a
 *  varied ground floor, arched windows by square-headed ones under oculi, paired lights and a pilastered door). The facade texture's
 *  ground storey (its tall arch, `foot` to `head` m over the street and `half` m either side of the bay's centre with its dressings) is
 *  redrawn in the north-facing bays outside the shopfronts (BALMORAL_W37.shop) by the bay's place in `pattern` (bay index mod its length):
 *  0 the arch kept, 1 a square-headed window under an oculus, 2 a doorway between pilasters under a segmental pediment, 3 paired
 *  square-headed lights under one hood. Their wall is the tile's own walling, taken from its pier `pier` (u in the bay) at the same height,
 *  so the rusticated courses run on. By day and after dark alike (the night's ground-floor rooms light the new glass, as they light the
 *  arch's). ASSUMED forms and sizes, read off R-wv2-a2. */
export const BALMORAL_W42_GROUND={foot:-.1,head:4.85,half:1.74,pier:.04,pattern:[0,1,0,2,0,3,1] as readonly number[],
 px:[192,256] as const,span:5.0} as const;

// pass 5: relief over the wall's own stone (no fill): a lit edge, a shade, a deeper shade, the archivolt's reveal
const STONE_LIT='#e0d2b6',SOFFIT_DAY='rgba(30,24,20,.5)';
const LIT='rgba(226,212,186,.55)',SHADE='rgba(30,24,20,.42)',SHADE_DEEP='rgba(30,24,20,.62)',REVEAL='rgba(34,27,22,.82)';
const STONE_LIGHT='#c4b294',HEAD_SHADE='#2a231d',GLASS='#262b32',FRAME='#c0ad8f',SASH='rgba(214,206,190,.92)',DOOR='#3a2c22',DOOR_LINE='#241a14';

/** BALMORAL_W42_GROUND's variants (1 to 3), side by side one bay each, `span` m tall from the street; transparent where the tile's walling
 *  shows. Null outside a browser. day (pass 6, the p5 score, east end by day; only the day programs sample it, so the night keeps the
 *  first): the hood soffits a shallow stone shadow (0.08 m at half the wall, were 0.3 m of near-black slate), the hoods' and the door
 *  pediment's faces lit, the oculus one dark glazed disc in its stone ring (no cross bars, no shadow ring: it read as a face), and the
 *  lights plain glass under broader sashes, no sky gradient (its thin bars over the blue aliased to a grey-blue speckle). */
export function balmoralGroundTextureW42(bay:number,day=false):THREE.CanvasTexture|null{
 if(typeof document==='undefined')return null;
 const G=BALMORAL_W42_GROUND,[W,H]=G.px,c=document.createElement('canvas');c.width=3*W;c.height=H;const g=c.getContext('2d');if(!g)return null;
 const kx=W/bay,ky=H/G.span,Y=(m:number)=>H-m*ky;
 for(let v=0;v<3;v++){const cx=(v+.5)*W,X=(m:number)=>cx+m*kx;
  const rect=(x0:number,x1:number,y0:number,y1:number,col:string)=>{g.fillStyle=col;g.fillRect(X(x0),Y(y1),(x1-x0)*kx,(y1-y0)*ky);};
  // a glazed light: glass, the sky in its head, sashes and a meeting rail (as the tile's, BALMORAL_SASH)
  const light=(x0:number,x1:number,y0:number,y1:number,rail=.55)=>{rect(x0,x1,y0,y1,GLASS);
   if(day){const f=.11,mr=y0+(y1-y0)*(1-rail);rect(x0,x0+f,y0,y1,SASH);rect(x1-f,x1,y0,y1,SASH);rect(x0,x1,y0,y0+f,SASH);rect(x0,x1,y1-f,y1,SASH);rect(x0,x1,mr-f/2,mr+f/2,SASH);return;}
   const sk=g.createLinearGradient(0,Y(y1),0,Y(y0));sk.addColorStop(0,'rgba(128,146,170,.55)');sk.addColorStop(.6,'rgba(128,146,170,0)');g.fillStyle=sk;g.fillRect(X(x0),Y(y1),(x1-x0)*kx,(y1-y0)*ky);
   const f=.07,b=.1,mr=y0+(y1-y0)*(1-rail);rect(x0,x0+f,y0,y1,SASH);rect(x1-f,x1,y0,y1,SASH);rect(x0,x1,y0,y0+f,SASH);rect(x0,x1,y1-f,y1,SASH);
   rect((x0+x1)/2-b/2,(x0+x1)/2+b/2,y0,y1,SASH);rect(x0,x1,mr-b/2,mr+b/2,SASH);
   rect(x1-.14,x1,y0,y1,'rgba(28,22,18,.6)');rect(x0,x1,y1-.2,y1,'rgba(28,22,18,.6)');};
  // a lugged architrave with its shadow line, a sill under and a hood over with the shade beneath
  const frame=(x0:number,x1:number,y0:number,y1:number)=>{rect(x1+.3,x1+.38,y0-.35,y1+.15,'rgba(30,24,20,.5)');rect(x0-.3,x1+.3,y0-.3,y1+.3,FRAME);rect(x0-.45,x1+.45,y1+.05,y1+.3,FRAME);};
  const hood=(x0:number,x1:number,y:number)=>{if(day){rect(x0,x1,y-.08,y,SOFFIT_DAY);rect(x0,x1,y,y+.32,STONE_LIT);rect(x0,x1,y+.32,y+.36,SOFFIT_DAY);return;}
   rect(x0,x1,y-.3,y,HEAD_SHADE);rect(x0,x1,y,y+.32,STONE_LIGHT);};
  if(v===0){// 1: a square-headed window under an oculus in a moulded ring, a keystone over it
   frame(-.85,.85,.75,3.0);light(-.85,.85,.75,3.0);rect(-1.15,1.15,.5,.72,STONE_LIGHT);hood(-1.3,1.3,3.58);
   const oy=Y(4.32),r=.38*kx;if(!day){g.fillStyle='rgba(30,24,20,.5)';g.beginPath();g.arc(cx+.07*kx,oy+.07*ky,r+.2*kx,0,Math.PI*2);g.fill();}
   g.fillStyle=day?STONE_LIT:FRAME;g.beginPath();g.arc(cx,oy,r+.17*kx,0,Math.PI*2);g.fill();g.fillStyle=GLASS;g.beginPath();g.arc(cx,oy,r,0,Math.PI*2);g.fill();
   if(!day){g.strokeStyle=SASH;g.lineWidth=.08*kx;g.beginPath();g.moveTo(cx-r,oy);g.lineTo(cx+r,oy);g.moveTo(cx,oy-r);g.lineTo(cx,oy+r);g.stroke();}
   rect(-.14,.14,4.62,4.86,STONE_LIGHT);}
  else if(v===1){// 2: a panelled door and fanlight between pilasters, an entablature and a segmental pediment
   rect(1.12,1.2,0,3.4,'rgba(30,24,20,.5)');rect(-1.12,-.8,0,3.3,FRAME);rect(.8,1.12,0,3.3,FRAME);
   // pass 2 (the p1 night capture: a solid door under the ground-floor room light read as a flat white panel): a glazed double door,
   // its leaves' glass in heavy painted stiles and rails over a panelled foot, so after dark it reads as a lit glazed door
   rect(-.8,.8,0,2.45,DOOR);for(const x of [-.4,.4]){rect(x-.28,x+.28,.95,2.3,GLASS);rect(x-.03,x+.03,.95,2.3,DOOR);rect(x-.28,x+.28,1.6,1.66,DOOR);rect(x-.24,x+.24,.2,.75,DOOR_LINE);rect(x-.18,x+.18,.26,.69,DOOR);}
   rect(-.04,.04,0,2.45,DOOR_LINE);light(-.8,.8,2.5,3.1,1.0);rect(-.8,.8,2.45,2.53,FRAME);
   rect(-1.35,1.35,3.3,3.36,day?SOFFIT_DAY:HEAD_SHADE);rect(-1.35,1.35,3.36,3.72,STONE_LIGHT);rect(-1.4,1.4,3.72,3.8,day?SOFFIT_DAY:HEAD_SHADE);
   if(day){// the pediment's raking edge a shadow line over a lit face
    g.fillStyle=SOFFIT_DAY;g.beginPath();g.moveTo(X(-1.48),Y(3.8));g.quadraticCurveTo(cx,Y(4.87),X(1.48),Y(3.8));g.fill();}
   g.fillStyle=day?STONE_LIT:STONE_LIGHT;g.beginPath();g.moveTo(X(-1.4),Y(3.8));g.quadraticCurveTo(cx,Y(4.75),X(1.4),Y(3.8));g.fill();}
  else {// 3: paired square-headed lights, a stone mullion between, under one hood
   frame(-1.0,1.0,.75,3.15);light(-1.0,-.13,.75,3.15);light(.13,1.0,.75,3.15);rect(-.13,.13,.75,3.15,FRAME);rect(-1.3,1.3,.5,.72,STONE_LIGHT);hood(-1.4,1.4,3.75);}
 }
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.premultiplyAlpha=true;t.anisotropy=8;return t;
}

const f=(v:number)=>v.toFixed(4),v3=(c:readonly number[])=>`vec3(${c.map(v=>v.toFixed(5)).join(',')})`;

/** BALMORAL_W42_GROUND as GLSL, right after the facade's map_fragment (so every later grade, by day or night, works on it): needs map,
 *  vMapUv, vNormal, viewMatrix and the sampler `uBalGround42`; `tile` the facade texture's bay and reach (m); `shops` the shopfront bays. */
export function balmoralGroundW42(tile:{bay:number;below:number;cornice:number},shops:readonly number[],sampler='uBalGround42'):string{
 const G=BALMORAL_W42_GROUND,n=G.pattern.length;
 return `
// balmoral-ground-42-begin
float balmoral42Own = 0.0;
float balmoral42Paint = 0.0;
#ifdef USE_MAP
 {
  vec3 gN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  float gY = vMapUv.y*${f(tile.below+tile.cornice)}-${f(tile.below)};
  float gX = (fract(vMapUv.x)-0.5)*${f(tile.bay)};
  float gBay = floor(vMapUv.x);
  float gK = gBay-${n}.0*floor(gBay/${n}.0);
  float gV = ${G.pattern.map((p,i)=>p?`step(abs(gK-${i}.0),0.25)*${p}.0`:'').filter(Boolean).join('+')};
  float gShop = min(1.0,0.0${shops.map(k=>`+step(abs(gBay-${k.toFixed(1)}),0.25)`).join('')});
  if (gV > 0.5 && gShop < 0.5 && gN.z < -0.6 && abs(gN.y) < 0.5 && gY > ${f(G.foot)} && gY < ${f(G.head)} && abs(gX) < ${f(G.half)}) {
   vec4 gWall = texture2D(map,vec2(gBay+${f(G.pier)},vMapUv.y));
   vec4 gPaint = texture2D(${sampler},vec2((fract(vMapUv.x)+gV-1.0)/3.0,clamp(gY/${f(G.span)},0.0,1.0)));
   sampledDiffuseColor = vec4(gWall.rgb*(1.0-gPaint.a)+gPaint.rgb,1.0);
   diffuseColor.rgb = diffuse*sampledDiffuseColor.rgb;
   balmoral42Own = 1.0;
   balmoral42Paint = gPaint.a;
  }
 }
#endif
// balmoral-ground-42-end`;
}

/** By day only (compiled into the day facade, paint and tower programs alone, last). ASSUMED values, tuned from captures.
 *  - `street` (s2, wv-balmoral-east-end x 280-960 y 200-720: "cool taupe-grey, where R-wv2-a and R-wv2-a2 show a red-brown stone"):
 *    MEASURED on e20b453b the north face x 300-950 y 380-650 median sRGB 97/87/75, hue 32.7, saturation 0.23. Both photos are cast (a2
 *    blue dusk, a violet snow), so against each photo's road as neutral: the stone's R/G 1.31 (a2) and 1.10 (a), R/B 1.50 and 1.24, where
 *    the capture's stone against its road is 1.07 and 1.16. Aim the mean of the photos, R/G ~1.20 and R/B ~1.40 relative, so about
 *    103/85/72 at the same luma (hue ~25, saturation ~0.30): the street fronts' stone (north or east facing; as BALMORAL_W38 parts them)
 *    times `street` (linear; its luma 0.99).
 *  - `mottle` (the wave-41 p3 scorer: the Mound face "an even honey where the photo shows patchy soot at storey-band and bay scale,
 *    especially under the cornices", patches 60-80 luma in R-wv2-b against its ~130 face): on the Mound's west face, each bay (`bay` m
 *    along the wall) and storey (`rows` m from `row0`, up to the cornice `top`) a soot patch where its hash passes `share` (`under`
 *    under the main cornice's storey) over the whole storey, strongest under its head course and `foot` of that at its sill (pass 2: p1's
 *    top quarter alone read as thin bars under the courses, its darkest 0.68 of BASE), eased across the bay by `edge` so no square corner shows, down to `dark` (linear) at its core; the rest of the face lifted by `lift`, so the face's
 *    mean holds.
 *  - `sky` (pass 3, the p2 capture: the redrawn windows read as dark holes beside wave 34's, whose glass carries the sky as emission): in
 *    the glass of the windows wave 42 redraws (`balmoral42Own`, the map's texel under linear luma 0.05, so the night's room mask still
 *    reads it as glass) the sky as wave 34 lays it, about its mean (BALMORAL_W34.glass.sky times its mean brightness 0.7, then its ground
 *    share 0.55 on the street fronts and its Mound tint on the west face). Pass 5 (the p4 score: the redrawn doors and paired lights dark and
 *    muddy by day, east end x 735-800 y 650-705): only blue-cast dark texels are glass (the door leaves and the head shades, warm and dark,
 *    took the sky and read slate-blue).
 *  - \`frame\` (pass 5, the same note): on the street fronts the pale stone the ground-floor redraw paints (frames, hoods, pediments: the
 *    painted share balmoral42Paint, its linear luma from \`from\` to \`to\`) lifted by \`lift\` (linear), so the pediments read by day.
 *  - \`mound\` (pass 5, the p4 score F6: the Mound face MEASURED 128/116/99 mean over Mound x 40-420 y 230-400, aim about 140/125/104): the
 *    west faces' stone, facade and paint, not the tower, warmed by \`mound\` (linear; its luma 0.997), about 130/116/96 at the same luma. */
export const BALMORAL_W42_TONE={street:[1.13,.955,.92] as const,mound:[1.03,.993,.94] as const,frame:{lift:1.3,from:.2,to:.35},sky:{street:[.035,.043,.053] as const,mound:[.05,.057,.062] as const},
 mottle:{bay:4.2,rows:3.7,row0:9.0,top:25.5,share:.34,under:.55,foot:.3,edge:.3,dark:.4,lift:1.1}} as const;

/** BALMORAL_W42_TONE as GLSL: `gate` (a GLSL float) the hotel's stone; `kind` the program; `P` the street (world y). Needs vNormal,
 *  viewMatrix, cameraPosition, vViewPosition, hemisphereLights and diffuseColor. */
export function balmoralToneW42(gate:string,kind:'paint'|'facade'|'tower',o:{P:number}):string{
 const T=BALMORAL_W42_TONE,M=T.mottle;
 return `
// balmoral-tone-42-begin
#if NUM_HEMI_LIGHTS > 0
${kind==='paint'?'#ifdef USE_COLOR':'#ifdef USE_MAP'}
 {
  float tDay = smoothstep(0.3,0.45,dot(hemisphereLights[0].skyColor,vec3(0.2126,0.7152,0.0722)))*(${gate});
  vec3 tN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  vec3 tC = diffuseColor.rgb;
  float tStone = 1.0-smoothstep(0.62,0.70,tC.b/max(tC.r,0.0001));
  float tStreet = max(smoothstep(0.45,0.8,-tN.z),smoothstep(0.45,0.8,tN.x))*(1.0-smoothstep(0.02,0.1,-tN.y));
  vec3 tS = tC*mix(vec3(1.0),${v3(T.street)},tStreet*tStone);${kind==='tower'?'':`
  tS *= mix(vec3(1.0),${v3(T.mound)},smoothstep(0.45,0.8,-tN.x)*(1.0-smoothstep(0.4,0.7,abs(tN.y)))*tStone);`}${kind==='facade'?`
  // the ground floor's redrawn frames and pediments lifted on the street fronts
  tS *= 1.0+${f(T.frame.lift-1)}*balmoral42Paint*smoothstep(${f(T.frame.from)},${f(T.frame.to)},dot(sampledDiffuseColor.rgb,vec3(0.2126,0.7152,0.0722)))*step(0.6,-tN.z);
  // the Mound's west face mottled with soot by bay and storey
  vec3 tW = cameraPosition - vViewPosition*mat3(viewMatrix);
  float tH = tW.y-${f(o.P)};
  float tWall = (1.0-smoothstep(0.4,0.7,abs(tN.y)))*smoothstep(0.45,0.8,-tN.x)*step(${f(M.row0-M.rows)},tH)*(1.0-step(${f(M.top)},tH));
  vec2 tT = normalize(vec2(-tN.z,tN.x)+vec2(0.00001));
  float tU = dot(tW.xz,tT)/${f(M.bay)};
  float tR = floor((tH-${f(M.row0)})/${f(M.rows)});
  float tF = fract((tH-${f(M.row0)})/${f(M.rows)});
  float tTop = step(${f(M.top-1.5*M.rows)},${f(M.row0)}+tR*${f(M.rows)});// whole rows: the top storey and the frieze's
  float tHash = fract(sin(floor(tU)*12.9898+tR*78.233+4.1)*43758.5453);
  float tOn = step(tHash,mix(${f(M.share)},${f(M.under)},tTop));
  float tX = fract(tU);
  float tEdge = smoothstep(0.0,${f(M.edge)},tX)*smoothstep(0.0,${f(M.edge)},1.0-tX);
  float tFall = mix(${f(M.foot)},1.0,smoothstep(0.0,0.9,tF));
  float tSoot = tOn*tEdge*tFall*(0.6+0.4*fract(tHash*7.31));
  tS *= mix(1.0,mix(${f(M.lift)},${f(M.dark)},tSoot),tWall);`:''}
  diffuseColor.rgb = mix(diffuseColor.rgb,max(tS,vec3(0.0)),tDay);${kind==='facade'?`
  // the sky in the glass of the windows wave 42 redraws, as wave 34 lays it in the rest
  float tGlass = balmoral42Own*(1.0-smoothstep(0.03,0.05,dot(sampledDiffuseColor.rgb,vec3(0.2126,0.7152,0.0722))))*step(sampledDiffuseColor.r,sampledDiffuseColor.b);
  totalEmissiveRadiance += mix(${v3(T.sky.street)},${v3(T.sky.mound)},smoothstep(0.45,0.8,-tN.x))*tGlass*tDay;`:''}
 }
#endif
#endif
// balmoral-tone-42-end`;
}

/** The Mound face's upper rows (both baselines, Mound x 20-425 y 230-400: "the upper window rows are near-identical, with little relief
 *  or carving"; R-wv2-b: the storeys dressed differently). On the west face the facade tile's second-floor window (sill 13.0 m, under its
 *  segmental pediment) and third-floor window (sill 16.7 m, under its hood), each within `half` m of the bay's centre from `rows[i][0]`
 *  to `rows[i][1]` m over the street, are redrawn: the second floor as paired round-arched lights under one pale archivolt with a keystone,
 *  the third as a square window on a pale balustraded apron under a cornice hood on consoles. The first floor's triangular pediments and
 *  the fourth floor's arches stay, so the four rows read four ways. Each light stays inside the night's lit aperture for its row
 *  (waverley-night.ts balmoral-amber-rooms: half widths 0.71 and 0.68 m), so after dark the rooms light the new glass. The wall is the
 *  tile's own walling from its pier, as BALMORAL_W42_GROUND's. ASSUMED forms and sizes, read off R-wv2-b. */
export const BALMORAL_W42_UPPER={near:4.0,half:1.3,rows:[[12.5,16.42],[16.42,19.92]] as readonly (readonly [number,number])[],span:4.0,px:[192,192] as const} as const;

/** BALMORAL_W42_UPPER's two rows, side by side one bay each, `span` m tall from each row's foot; transparent where the walling shows. */
/** day (pass 6, the p5 score: from the Mound the paired lights read as pale panes with dark bars): plain dark glass by day, no sashes,
 *  sky gradient or inner shade (the sky comes as emission, as in the plain lights beside them), the mullion between the lights narrowed;
 *  only the day programs sample it, so after dark the rooms light the first texture as before. */
export function balmoralUpperTextureW42(bay:number,day=false):THREE.CanvasTexture|null{
 if(typeof document==='undefined')return null;
 const U=BALMORAL_W42_UPPER,[W,H]=U.px,c=document.createElement('canvas');c.width=2*W;c.height=H;const g=c.getContext('2d');if(!g)return null;
 const kx=W/bay,ky=H/U.span;
 for(let v=0;v<2;v++){const cx=(v+.5)*W,y0=U.rows[v]![0],X=(m:number)=>cx+m*kx,Y=(m:number)=>H-(m-y0)*ky;
  const rect=(x0:number,x1:number,a:number,b:number,col:string)=>{g.fillStyle=col;g.fillRect(X(x0),Y(b),(x1-x0)*kx,(b-a)*ky);};
  const sky=(x0:number,x1:number,a:number,b:number)=>{const s=g.createLinearGradient(0,Y(b),0,Y(a));s.addColorStop(0,'rgba(128,146,170,.55)');s.addColorStop(.6,'rgba(128,146,170,0)');g.fillStyle=s;g.fillRect(X(x0),Y(b),(x1-x0)*kx,(b-a)*ky);};
  if(v===0){// paired round-arched lights, sill 13.0, springing 14.75, under one archivolt
   const sp=14.75,r=.31;rect(-1.0,1.0,12.78,13.0,STONE_LIGHT);
   // the archivolt: a pale arch round both lights, its shadow line to the right and under its foot
   // pass 5 (the p4 score: the archivolt lost at native size, MEASURED about 5 px a metre from the Mound): the archivolt wider (r 1.04, was
   // 0.92) round a dark reveal (REVEAL, r 0.9) that stands 0.6 m over the lights' heads at the crown, 3 px; after dark a lit room shows in
   // it under the row's aperture head (15.28 m) as in a fanlight
   g.fillStyle='rgba(30,24,20,.5)';g.beginPath();g.arc(X(.07),Y(sp+.05),1.07*kx,Math.PI,0);g.fill();
   rect(-1.04,1.04,13.0,sp,FRAME);g.fillStyle=FRAME;g.beginPath();g.ellipse(X(0),Y(sp),1.04*kx,1.04*ky,0,Math.PI,0);g.fill();
   g.fillStyle=REVEAL;g.beginPath();g.ellipse(X(0),Y(sp),.9*kx,.9*ky,0,Math.PI,0);g.lineTo(X(.9),Y(13.05));g.lineTo(X(-.9),Y(13.05));g.fill();
   for(const s of [-1,1]){const x0=s*.45-r,x1=s*.45+r;g.fillStyle=GLASS;g.beginPath();g.moveTo(X(x0),Y(13.05));g.lineTo(X(x0),Y(sp));g.ellipse(X(s*.45),Y(sp),r*kx,r*ky,0,Math.PI,0);g.lineTo(X(x1),Y(13.05));g.fill();
    if(day)continue;
    sky(x0,x1,13.05,sp+r);rect(x0,x0+.06,13.05,sp,SASH);rect(x1-.06,x1,13.05,sp,SASH);rect(x0,x1,13.05,13.11,SASH);rect(x0,x1,13.95,14.04,SASH);rect(x1-.12,x1,13.05,sp,'rgba(28,22,18,.6)');}
   rect(-.12,.12,15.6,16.0,STONE_LIGHT);rect(day?-.08:-.14,day?.08:.14,13.05,sp,FRAME);rect(-.9,-.76,13.05,sp,FRAME);rect(.76,.9,13.05,sp,FRAME);}
  else {// a square window on a balustraded apron, under a cornice hood on two consoles
   // pass 5 (the p4 score: the hoods and balustrade panels read as pale fill): the apron the wall's own stone, its balusters relief, a lit
   // edge and a shade beside each, under a shadowed coping
   rect(-1.0,1.0,16.48,16.7,STONE_LIGHT);rect(-.98,.98,16.7,16.78,SHADE);
   for(let x=-.84;x<=.85;x+=.24){rect(x-.12,x-.05,16.78,17.17,SHADE);rect(x-.05,x,16.78,17.17,LIT);}
   rect(-1.02,1.02,17.25,17.33,SHADE);rect(-1.0,1.0,17.33,17.4,LIT);
   rect(.98,1.06,16.6,19.0,'rgba(30,24,20,.5)');rect(-.98,.98,17.4,18.85,FRAME);rect(-.7,.7,17.45,18.8,GLASS);if(!day){sky(-.7,.7,17.45,18.8);
   rect(-.7,-.64,17.45,18.8,SASH);rect(.64,.7,17.45,18.8,SASH);rect(-.05,.05,17.45,18.8,SASH);rect(-.7,.7,18.08,18.17,SASH);rect(.56,.7,17.45,18.8,'rgba(28,22,18,.6)');}
   for(const s of [-1,1]){rect(s*.98-.1,s*.98+.1,18.4,19.0,LIT);rect(s*.98+.1,s*.98+.16,18.4,19.0,SHADE);}
   // the hood: its soffit's shadow, a lit nosing, the wall's stone over it, a lit top edge
   rect(-1.2,1.2,18.85,19.12,SHADE_DEEP);rect(-1.22,1.22,19.12,19.2,LIT);rect(1.22,1.3,18.9,19.5,SHADE);rect(-1.12,1.12,19.5,19.58,LIT);}
 }
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.premultiplyAlpha=true;t.anisotropy=8;return t;
}

/** BALMORAL_W42_UPPER as GLSL, after balmoralGroundW42 (the same needs, and the sampler `uBalUpper42`). */
export function balmoralUpperW42(tile:{bay:number;below:number;cornice:number},face:{a:readonly number[];n:readonly number[]},sampler='uBalUpper42'):string{
 const U=BALMORAL_W42_UPPER;
 return `
// balmoral-upper-42-begin
#ifdef USE_MAP
 {
  vec3 uN = normalize((vec4(vNormal,0.0)*viewMatrix).xyz);
  float uY = vMapUv.y*${f(tile.below+tile.cornice)}-${f(tile.below)};
  float uX = (fract(vMapUv.x)-0.5)*${f(tile.bay)};
  float uRow = ${U.rows.map(([a,b],i)=>`step(${f(a)},uY)*step(uY,${f(b)})*${i+1}.0`).join('+')};
  // pass 5 (the p4 score: a pale ladder on the east end's corner-bay flank, x 518-530 y 440-515, a west-facing flank far from the Mound
  // face): only within near m of the Mound face's plane (BALMORAL_W42_UPPER.near)
  vec3 uW = cameraPosition - vViewPosition*mat3(viewMatrix);
  float uD = dot(uW.xz-vec2(${f(face.a[0]!)},${f(face.a[1]!)}),vec2(${f(face.n[0]!)},${f(face.n[1]!)}));
  if (uRow > 0.5 && uN.x < -0.6 && abs(uN.y) < 0.5 && abs(uX) < ${f(U.half)} && abs(uD) < ${f(U.near)}) {
   float uFoot = uRow < 1.5 ? ${f(U.rows[0]![0])} : ${f(U.rows[1]![0])};
   vec4 uWall = texture2D(map,vec2(floor(vMapUv.x)+${f(BALMORAL_W42_GROUND.pier)},vMapUv.y));
   vec4 uPaint = texture2D(${sampler},vec2((fract(vMapUv.x)+uRow-1.0)/2.0,clamp((uY-uFoot)/${f(U.span)},0.0,1.0)));
   sampledDiffuseColor = vec4(uWall.rgb*(1.0-uPaint.a)+uPaint.rgb,1.0);
   diffuseColor.rgb = diffuse*sampledDiffuseColor.rgb;
   balmoral42Own = 1.0;
   balmoral42Paint = uPaint.a;
  }
 }
#endif
// balmoral-upper-42-end`;
}

/** Wave 34's day program (waverley-frontage-tone.ts balmoralStone34, facade) redraws every window of the tile procedurally, sky in the
 *  glass behind pale sashes, over whatever the map holds (pass 2: p1's redrawn ground floor never showed by day). Its openings and jambs
 *  are held off where BALMORAL_W42_GROUND or BALMORAL_W42_UPPER has redrawn the window (`balmoral42Own`, set by those blocks), so there the
 *  new forms show. `src` is balmoralStone34's facade text; throws if its marks have moved. */
export function ownedByW42(src:string):string{
 const marks=['float kOpen = clamp(','float kJ = clamp('];
 for(const m of marks)if(src.split(m).length!==2)throw Error(`ownedByW42: "${m}" not found once in balmoralStone34`);
 return src.replace(marks[0]!,'float kOpen = (1.0-balmoral42Own)*clamp(').replace(marks[1]!,'float kJ = (1.0-balmoral42Own)*clamp(');
}

/** After dark (waverley-night.ts balmoral-roofline): everything of the hotel's paint over the stacks' cope line (P+34.86) is darkened as a
 *  chimney top, so the centre gable's head, 2.4 m over that line since this wave, read as a grey-blue cap over its floodlit stone (pass 3,
 *  the p2 night capture, Mound x 200-235 y 110-135). The gable stone (the paint's untextured `stone`, not a UV-mapped stack shaft, a cope
 *  or a can) within `reach` m in plan of a Mound canted gable's axis is not a chimney top: it keeps the floodlit stone's light as the rest
 *  of the gable does. `roofline` the rule's GLSL text, `p` the world position's GLSL name, `gables` the axes (x, z), `stone` the colour. */
export const BALMORAL_W42_GABLE_NIGHT={reach:4.6} as const;
export function roofGablesW42(roofline:string,p:string,gables:readonly (readonly [number,number])[],stone:readonly number[]):string{
 const re=/bool chimneyTop = trimHeight > ([0-9.]+);/;
 if(!re.test(roofline))throw Error('roofGablesW42: the roofline\'s chimneyTop line has moved');
 if(!gables.length)return roofline;
 const near=gables.map(([x,z])=>`length(${p}.xz-vec2(${x.toFixed(2)},${z.toFixed(2)})) < ${BALMORAL_W42_GABLE_NIGHT.reach.toFixed(2)}`).join(' || ');
 return roofline.replace(re,(_m,h)=>`bool chimneyTop = trimHeight > ${h} && !(length(vBalmoralTrimUv) <= 0.00001 && length(vColor.rgb-vec3(${stone.map(v=>v.toFixed(4)).join(',')})) < 0.003 && (${near}));// wave 42 (roofGablesW42)`);
}

/** The facade's contact shadows (waverley-frontage-tone.ts balmoralFacade22's `yRelief`, balmoralFacade24's street shade) are read off the
 *  map's own texels, the old window's, not the redrawn one's: over a redrawn window they shaded its pale dressings near black (pass 3, the
 *  p3 capture: the new frames and hoods read as soot). Held off where wave 42 redraws (`balmoral42Own`). `src` one of those blocks' text;
 *  throws unless exactly one of their marks is there. */
export function reliefOffW42(src:string):string{
 const marks:[string,string][]=[['float yRelief = ','float yRelief = (1.0-balmoral42Own)*'],['diffuseColor.rgb *= 1.0-','diffuseColor.rgb *= 1.0-(1.0-balmoral42Own)*']];
 const hit=marks.filter(([m])=>src.split(m).length===2);
 if(hit.length!==1||marks.some(([m])=>src.split(m).length>2))throw Error('reliefOffW42: expected one relief mark');
 return src.replace(hit[0]![0],hit[0]![1]);
}

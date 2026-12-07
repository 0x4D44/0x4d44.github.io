// Wave 42, station roof seen from above (S1; both e20b453b station baselines). Two shader blocks and one piece of geometry:
//  - w42EastGlassChunk: by day, on the mapped roofs' displayed colour after the haze, where the eye looks east over the glass, the
//    saturated navy panes lifted and greyed toward R-wv1-a's silvery glass (the west views keep waves 40-41).
//  - w42VentChunk: on the roof strips, the near ridge vent's louvre ribs seen from near the ridges' own height held near their mean,
//    so the vent reads as a dark grated strip, not a black-and-white zebra band.
//  - w42RidgeWalkways: a railed access walkway along the near ridges of wv-roof-from-north-bridge.
import type {Pt} from '../../core/geo.ts';
import {Batch} from './materials.ts';
import type {Rgb} from './materials.ts';
import {footprintRuns,roofHeight,WAVERLEY_ROOF_BANDS,WAVERLEY_ROOF_PROFILE,WAVERLEY_ROOF_PURLINS,WAVERLEY_W22_ROOF_KIT,WAVERLEY_W25_RIDGE_LOUVRE,WAVERLEY_W35_RIDGE,WAVERLEY_W39_GLASS} from './waverley-roof.ts';

const f=(v:number)=>v.toFixed(4);
const grey=(v:number):Rgb=>[v,v,v];

/** Wave 42, S1 day (e20b453b station baseline s1: "in wv-waverley-bridge-east the near slope is a saturated navy sheet that reads as
 *  solar panels, x 150-1280 y 415-700; wv1-a's glass is silvery grey"). MEASURED on BASE e20b453b's capture of that view: the panes
 *  x 800-1200 y 520-650 rgb 77,82,93, luma p10/p50/p90 54/64/213, under a sky of 168 (x 0-1280 y 0-200): the panes' median ~.38 of the
 *  sky, blue by ~16 over red. R-wv1-a (in memory, not saved): the glazed slopes x 300-1100 y 650-1000 rgb 112,114,115, p50 112 under a
 *  sky p50 ~200 (x 0-1600 y 0-200), so ~.56-.65 of the sky and neutral; R-wv3-d2 (looking east, as wv-calton-hill-d2) ~.8 of its sky,
 *  a pale blue-silver. The east views share the fault (wv-calton-hill-d2 x 0-1280 y 480-800 p50 72 under 177, ~.41).
 *  So, after the haze, where the eye looks east over the glass (the mirror of wave 39's west gate, WAVERLEY_W39_GLASS.west, which waves
 *  39-41 work under; the eye at least level with the glass), by day (WAVERLEY_SHEEN_DAY): the displayed luma x `lift` in the dark
 *  panes, easing to x 1 by `knee[1]` (monotonic: the bright bars and the sun's glare keep BASE's level), and the colour's chroma kept to
 *  `chroma` of BASE's, so the panes sit at ~.6 of the sky, a blue-grey silver, and the bars ~2 x them (were ~3.3 x, the zebra).
 *  Pass 4 (w42 roof p1 score: the east-view glass still slightly blue, B 109 against R 93; lead: B - R <= 8): `chroma` .5 -> .2.
 *  ASSUMED factors, set against those MEASURED ratios. */
/** Pass 5 (w42 roof p2 score, LAND, then for S1: "the east-view near glass, wv-waverley-bridge-east x 800-1280 y 520-700, one flat grey
 *  sheet; glazing bars ~2-3x denser and a graded silvery sheen along each slope"): where a `bars.period` m pane column (the cassettes'
 *  own 0.3 m mullion, whose wave 22 bars fade out close up) spans `bars.px[1]` px or more (in from `bars.px[0]`), a fine bar on it,
 *  `bars.width` px wide on screen whatever the distance (box-filtered; no stripe as the eye nears), lifting the glass by `bars.lift`,
 *  so the bars stay brighter than the panes (waverley-w26-roof.test.ts:67); and the panes graded up each slope, `ramp[0]` at the
 *  gutter to `ramp[1]` at the ridge (the facing turning the reflection toward the brighter sky), before the knee, so the bars and the
 *  glare keep their level. ASSUMED, read off R-wv1-a.
 *  Pass 5c (own r7 capture, wv-waverley-bridge-east row y 600: the new bars landed on the white bars already there, ~114 px apart, which
 *  are the 0.3 m mullions themselves): `bars.period` .3 -> .15, a fine bar between each pair, twice as dense. */
export const WAVERLEY_W42_EAST_GLASS={lift:1.55,knee:[.3,.85] as const,chroma:.2,level:[-1,0] as const,
 bars:{period:.15,px:[5,9] as const,width:1.3,lift:.35},ramp:[.88,1.14] as const} as const;
export function w42EastGlassChunk():string{
 const G=WAVERLEY_W42_EAST_GLASS,W=WAVERLEY_W39_GLASS.west,P=WAVERLEY_ROOF_PROFILE;
 return `// waverley-roof-w42-east-begin
#ifdef USE_MAP
{
  float w42Gate = smoothstep(${f(W[0])},${f(W[1])},normalize((vec4(-vViewPosition,0.0)*viewMatrix).xyz).x)
    *smoothstep(${f(G.level[0])},${f(G.level[1])},(vec4(vViewPosition,0.0)*viewMatrix).y)*WAVERLEY_SHEEN_DAY;
  float w42L = dot(gl_FragColor.rgb,vec3(0.2126,0.7152,0.0722));
  // pass 5b (own r6 capture: no bar showed in wv-waverley-bridge-east by the map's plan coordinates): the world position, from the eye
  vec2 w42Plan = (cameraPosition+(vec4(-vViewPosition,0.0)*viewMatrix).xyz).xz;
  float w42Up = 1.0-abs(2.0*fract((w42Plan.x-${f(P.phase)})/${f(P.pitch)})-1.0); // 0 at the gutter, 1 at the ridge, on either slope
  float w42K = mix(${f(G.lift)}*mix(${f(G.ramp[0])},${f(G.ramp[1])},w42Up),1.0,smoothstep(${f(G.knee[0])},${f(G.knee[1])},w42L));
  float w42U = w42Plan.y/${f(G.bars.period)};
  float w42Fw = max(fwidth(w42U),1e-5);
  float w42In = 1.0-smoothstep(${f(1/G.bars.px[1])},${f(1/G.bars.px[0])},w42Fw);
  float w42Wf = min(${f(G.bars.width)}*w42Fw,0.3);
  float w42A = w42U-0.5*w42Fw;
  float w42B = w42U+0.5*w42Fw;
  float w42Bar = clamp(((floor(w42B)*w42Wf+min(fract(w42B),w42Wf))-(floor(w42A)*w42Wf+min(fract(w42A),w42Wf)))/w42Fw,0.0,1.0);
  vec3 w42C = (vec3(w42L)+${f(G.chroma)}*(gl_FragColor.rgb-vec3(w42L)))*w42K*(1.0+${f(G.bars.lift)}*w42Bar*w42In);
  w42C = min(w42C,max(gl_FragColor.rgb,vec3(${f(G.knee[1])}))); // nothing lifted over the knee: the bright bars and glare keep their level
  gl_FragColor.rgb = mix(gl_FragColor.rgb,w42C,w42Gate);
}
#endif
// waverley-roof-w42-east-end`;
}

/** Wave 42, S1 day (e20b453b station baseline s1: "in wv-waverley-bridge-east the upper part of the near slope has a black-and-white
 *  zebra band, x 700-1280 y 415-490"). By ray from the frozen camera (eye 10.47 m, the ridges' crest 10.4 m) that band is the near ridge's
 *  vent 3-17 m off, whose wave 25 louvre blades (WAVERLEY_W25_RIDGE_LOUVRE.rib, every 0.15 m, dark .2 with a lit edge .5) span 10-35 px
 *  there: MEASURED p10/p90 66/207 in that box. Where the eye stands within `eye` m of the crest's height (only that view: the official
 *  view's 16.7 m takes wave 35's slim cap, the platforms' 3 m are under it), the blades are drawn at `keep` of their contrast about
 *  their own mean, so the near vent reads as a dark grated strip with fine ribs, as R-wv1-a's near ridge strip. A paint (day and night).
 *  Pass 2 (own r1 capture: at .3 the ribs over the slats' bands read as a plaid): .12, the slats' fine longitudinal bands left. ASSUMED. */
export const WAVERLEY_W42_VENT={keep:.12,eye:[[-1.6,-.8],[.4,.9]] as const} as const;
/** Inside addStripGrating's louvre block, after wave 35's ridge (reads `w35Slat`, `ribW`). */
export function w42VentChunk():string{
 const V=WAVERLEY_W42_VENT,L=WAVERLEY_W25_RIDGE_LOUVRE.rib,P=WAVERLEY_ROOF_PROFILE,crest=P.gutter+P.rise,mean=L.dark*(1-L.lit)+L.edge*L.lit;
 return `  // waverley-roof-w42-vent-begin
  if (w35Sd < ${f(WAVERLEY_ROOF_BANDS.ridge)}) {
    float w42Eye = cameraPosition.y-${f(crest)};
    float w42On = smoothstep(${f(V.eye[0][0])},${f(V.eye[0][1])},w42Eye)*(1.0-smoothstep(${f(V.eye[1][0])},${f(V.eye[1][1])},w42Eye));
    float w42Mean = mix(${f(mean)},${f(L.far)},smoothstep(${f(L.fade[0])},${f(L.fade[1])},ribW));
    vec3 w42Rib = diffuseColor.rgb/max(w35Slat,vec3(1e-4));
    diffuseColor.rgb = mix(diffuseColor.rgb,w35Slat*(w42Mean+${f(V.keep)}*(w42Rib-w42Mean)),w42On);
  }
  // waverley-roof-w42-vent-end`;
}

/** Wave 42, S1 (both e20b453b station baselines: "the ridge caps and the railed ridge walkway are weak or missing, x 560-1250 y 450-620;
 *  wv1-a shows both strongly"; "there is no ridge walkway or access cradle along the ridges"). R-wv1-a (form only) shows a grated
 *  walkway along the near ridges with a pale handrail on posts. On the near ridges (plan x `at`, the rows wv-roof-from-north-bridge sees
 *  at 20-60 m; the far rows stop) on their east side, the side that view looks at: a grated deck from `from` to `to` m east of the
 *  crest, `lift` m over the glazing and following its fall, a fascia from the glazing up to it, and on its outer edge a handrail and a knee
 *  rail (tops `rail` and `knee` over the deck, `bar` m deep) on posts about `post` m apart, the rails pale aluminium. It stops `edge`
 *  (WAVERLEY_ROOF_PURLINS.edge) short of the roof's edges, holes and cut-outs, and `clear` m each side of the wave 22 gantry's line.
 *  The caps (wave 35, pinned) are left as they are: the deck lies on the glass below them. ASSUMED sizes and tones (no published
 *  section; real scale for a roof access walkway). */
// Pass 2 (own r1 capture, wv-roof-from-north-bridge x 640-1100 y 760-785 at 2x: the deck and fascia at .2/.3 read as a flat mid-grey
// board over the near ridge's glass): the deck narrower (.65 -> .55 m) and dark (.09, under WAVERLEY_ROOF_GRATE.below, so the strips'
// program draws it as grating with cross-bars and seams; clear of every other strip tone, the gutter's .1 and .08, so the night block
// below picks it alone), the fascia a shade over it.
// Pass 5 (w42 roof p2 score, for S1: "the strips between the rows, wv-roof-from-north-bridge y 480-560, read as thin grey lines;
// R-wv1-a has wider, darker metal strips, so the glazed-vs-solid rhythm shows"; by ray from the frozen camera those lines are the
// ridges' strips, the furrows hidden behind each ridge, and the ridge strips' tones are pinned (waverley-w35-roof.test.ts:25)): the dark
// grated deck beside each near ridge widened to `from`-`to` (1 m), so each near row carries a dark metal band under its pale cap.
// "the walkways too uniform": every ~`hatch.every` m along a run a roof hatch breaks it, a `hatch.len` m gap in the deck and rails
// with a raised hatch box (`hatch.height`, `hatch.tone`) on the glass in it; and the runs stop `clear` m short of the wave 42 gantry too.
export const WAVERLEY_W42_WALKWAY={at:[66,78,90,102] as const,from:.65,to:1.65,lift:.12,rail:1.05,knee:.5,bar:.06,post:1.8,clear:.9,
 deck:grey(.09),fascia:grey(.14),handrail:grey(.66),hatch:{every:13,len:1.4,height:.35,tone:grey(.26)}} as const;
// Wave 43 roof (w42 roof scorer: "the roof hatches read as plain pale cubes, wv-waverley-bridge-east; darken toward the deck metal"):
// the hatch boxes' tone .4 -> .26, between the deck's .09 and the fascia's .14 and the pale rails (clear of every strip tone a block picks). ASSUMED.
/** Pass 5 (w42 roof p2 score: "add one or two lattice access gantries crossing between ridges"): an access gantry along plan z `z`, from
 *  x `x[0]` to `x[1]`, climbing over the near ridges: a grated deck `width` wide `lift` m over the glazing (over wave 35's 0.5 m ridge
 *  rails at the crests), following its profile, and each side a lattice truss: a bottom chord at the deck, a top chord (the handrail)
 *  `rail` m over it, posts about `post` m apart down to the glazing, and one diagonal in each panel, alternating (`bar` m members, pale
 *  aluminium). Placed in the near rows wv-roof-from-north-bridge sees, clear of wave 22's gantry (z 10). ASSUMED (R-wv1-a: form only).
 *  Pass 5b (own r6 capture: at z 24 it crossed the middle of the official view 25 m off and dominated it, black wedges showing under its
 *  deck): at z 3, beside wave 22's gantry and farther off; the deck `lift[0]` over the furrows to `lift[1]` over the crests, with a dark
 *  skirt from the glazing up to it each side (as wave 22's pass 2), so nothing shows under it. Pass 5c (own r7 capture: east of x 84 it
 *  ran beside wave 22's gantry and the hut's rails, a tangle of rails right of the hut): from x 56.5 to 83.5, west of wave 22's. */
export const WAVERLEY_W42_GANTRY={z:3,x:[56.5,83.5] as const,width:.8,lift:[.15,.62] as const,rail:1.05,post:1.5,bar:.06,deck:grey(.2),truss:grey(.62)} as const;

/** Wave 42 pass 3, S1 night (own r2 capture, night wv-roof-from-north-bridge: the dark deck covered the glow under each near ridge, the
 *  view's mean 26.5 -> 25.7, rows y 480-500 and 540-560 down 8-12 luma; the deck there (4,9,24) against the glass beside it (~80,72,60)).
 *  A grating over lit glass passes its glow: after dark the deck (its vertex tone, WAVERLEY_W42_WALKWAY.deck, alone) emits `glow`
 *  (linear, warm as the glass under the ridges), under that glass's displayed level, so the ridge rhythm and the view's mean hold.
 *  Inside the strips' night program (waverley-night.ts, wave 22's valley block, x uW22ValleyLevel). ASSUMED, set against those MEASURED numbers. */
// Pass 3b (own r3 capture: at .04/.031/.02 the view's mean 26.3 against BASE's 26.5): x 1.6. Withdrawn in pass 4 (w42 roof p1 score,
// HOLD: night x 740-1140 y 535-563 the near deck a flat even band ~113-117/100-106/82-97, brighter than the lit glass under it, 52-95; a
// dark grating lit only from below cannot outshine the glass; lead: drop the x1.6, cap at or under the glass's glow, ~60-80 luma, broken up,
// fading away from the interior light): `glow` back to pass 3's, through the gaps between dark cross slats (`slat` m apart, `cover` of
// each period dark, box-filtered, so far off the deck averages to (1 - cover) of the glow), and x `fade[0]`-1 by the lamps' light map at
// the deck (wave 22's uW22ValleyLight, 1 under a lamp), so the walkway dims away from the lit concourse below.
export const WAVERLEY_W42_WALKWAY_NIGHT={glow:[.04,.031,.02] as const,slat:.2,cover:.45,fade:[.45,1] as const} as const;
export function w42WalkwayNight():string{
 const N=WAVERLEY_W42_WALKWAY_NIGHT,d=WAVERLEY_W42_WALKWAY.deck[0],g=N.glow;
 return `// waverley-roof-w42-walkway-night-begin
#ifdef USE_COLOR
{
  float w42Deck = step(abs(vColor.r-${f(d)}),0.003)*step(abs(vColor.b-${f(d)}),0.003);
  float w42U = vW22ValleyWorld.z/${f(N.slat)};
  float w42Fw = max(fwidth(w42U),1e-4);
  float w42A = w42U-0.5*w42Fw;
  float w42B = w42U+0.5*w42Fw;
  float w42Slat = clamp(((floor(w42B)*${f(N.cover)}+min(fract(w42B),${f(N.cover)}))-(floor(w42A)*${f(N.cover)}+min(fract(w42A),${f(N.cover)})))/w42Fw,0.0,1.0);
  float w42In = texture2D(uW22ValleyLight,(vW22ValleyWorld.xz-uW22ValleyRect.xy)*uW22ValleyRect.zw).r;
  totalEmissiveRadiance += uW22ValleyLevel*w42Deck*(1.0-w42Slat)*mix(${f(N.fade[0])},${f(N.fade[1])},w42In)*vec3(${g.map(f).join(',')});
}
#endif
// waverley-roof-w42-walkway-night-end`;
}
export function w42RidgeWalkways(outer:readonly Pt[],holes:readonly (readonly Pt[])[],cutouts:readonly (readonly Pt[])[]=[]):Batch{
 const b=new Batch({colored:true}),K=WAVERLEY_W42_WALKWAY,H=K.hatch,P=WAVERLEY_ROOF_PROFILE,E=WAVERLEY_ROOF_PURLINS.edge,blocked=[...holes,...cutouts],G=WAVERLEY_W22_ROOF_KIT.gantry,Q=WAVERLEY_W42_GANTRY;
 const within=(x0:number,x1:number):[number,number][]=>{
  // the z runs where the roof is under every x from x0 to x1, with E to spare
  let runs=footprintRuns(outer,blocked,x0-E).map(([a,c])=>[a+E,c-E] as [number,number]);
  for(const u of [x0,(x0+x1)/2,x1,x1+E])runs=runs.flatMap(([a,c])=>footprintRuns(outer,blocked,u).flatMap(([p,q])=>{const lo=Math.max(a,p+E),hi=Math.min(c,q-E);return hi>lo?[[lo,hi] as [number,number]]:[];}));
  return runs;
 };
 const gaps=[[G.z-G.width/2-K.clear,G.z+G.width/2+K.clear],[Q.z-Q.width/2-K.clear,Q.z+Q.width/2+K.clear]] as const;
 const runsAt=(x:number):[number,number][]=>{
  let runs=within(x,x+K.to);
  for(const [g0,g1]of gaps)runs=runs.flatMap(([a,c]):[number,number][]=>c<=g0||a>=g1?[[a,c]]:[[a,g0],[g1,c]]);
  return runs.filter(([a,c])=>c-a>=2);
 };
 const box=(x0:number,x1:number,z0:number,z1:number,h:number,color:Rgb)=>{
  const g=(x:number)=>roofHeight(x,P),top=Math.max(g(x0),g(x1))+h;
  b.poly([[x0,top,z0],[x0,top,z1],[x1,top,z1],[x1,top,z0]],undefined,{facing:[0,1,0],color});
  b.poly([[x1,g(x1),z0],[x1,g(x1),z1],[x1,top,z1],[x1,top,z0]],undefined,{facing:[1,0,0],color});
  b.poly([[x0,g(x0),z0],[x0,g(x0),z1],[x0,top,z1],[x0,top,z0]],undefined,{facing:[-1,0,0],color});
  for(const [z,n]of [[z0,-1],[z1,1]] as const)b.poly([[x0,g(x0),z],[x1,g(x1),z],[x1,top,z],[x0,top,z]],undefined,{facing:[0,0,n],color});
 };
 for(const ridge of K.at){
  const x0=ridge+K.from,x1=ridge+K.to,y0=roofHeight(x0,P)+K.lift,y1=roofHeight(x1,P)+K.lift,g1=roofHeight(x1,P);
  for(const [ra,rb]of runsAt(ridge)){
   // the run split at hatches: n pieces of about `every` m, a `len` m hatch between each
   const n=Math.max(1,Math.round((rb-ra+H.len)/(H.every+H.len))),piece=(rb-ra-(n-1)*H.len)/n;
   for(let k=0;k<n;k++){
    const za=ra+k*(piece+H.len),zb=za+piece;
    if(k>0)box(x0,x1,za-H.len+.15,za-.15,H.height,H.tone);
    b.poly([[x0,y0,za],[x0,y0,zb],[x1,y1,zb],[x1,y1,za]],undefined,{facing:[P.rise/(P.pitch/2),1,0],color:K.deck});
    b.poly([[x1,g1,za],[x1,g1,zb],[x1,y1,zb],[x1,y1,za]],undefined,{facing:[1,0,0],color:K.fascia});
    for(const top of [K.rail,K.knee])b.poly([[x1,y1+top-K.bar,za],[x1,y1+top-K.bar,zb],[x1,y1+top,zb],[x1,y1+top,za]],undefined,{facing:[1,0,0],color:K.handrail});
    const m=Math.max(1,Math.round((zb-za)/K.post));
    for(let i=0;i<=m;i++){const z=Math.min(zb-K.bar/2,Math.max(za+K.bar/2,za+(zb-za)*i/m));
     b.poly([[x1,y1,z-K.bar/2],[x1,y1,z+K.bar/2],[x1,y1+K.rail,z+K.bar/2],[x1,y1+K.rail,z-K.bar/2]],undefined,{facing:[1,0,0],color:K.handrail});}
   }
  }
 }
 // the lattice gantry, one piece per slope
 const zs=[Q.z-Q.width/2,Q.z+Q.width/2] as const,half=P.pitch/2,w=Q.bar;
 for(let k=Math.floor((Q.x[0]-P.phase)/half);P.phase+k*half<Q.x[1];k++){
  const xa=Math.max(Q.x[0],P.phase+k*half),xb=Math.min(Q.x[1],P.phase+(k+1)*half);
  if(xb-xa<.5||!within(xa,xb).some(([a,c])=>a<=zs[0]&&c>=zs[1]))continue;
  const lift=(x:number)=>Q.lift[0]+(Q.lift[1]-Q.lift[0])*(roofHeight(x,P)-P.gutter)/P.rise;
  const ya=roofHeight(xa,P)+lift(xa),yb=roofHeight(xb,P)+lift(xb),y=(x:number)=>ya+(yb-ya)*(x-xa)/(xb-xa);
  b.poly([[xa,ya,zs[0]],[xb,yb,zs[0]],[xb,yb,zs[1]],[xa,ya,zs[1]]],undefined,{facing:[0,1,0],color:Q.deck});
  for(const [i,zz]of zs.entries()){
   const out:[number,number,number]=[0,0,i?1:-1],c=Q.truss;
   b.poly([[xa,roofHeight(xa,P),zz],[xb,roofHeight(xb,P),zz],[xb,yb-w,zz],[xa,ya-w,zz]],undefined,{facing:out,color:Q.deck}); // the skirt
   // the chords: the bottom one under the deck's edge, the top one the handrail
   for(const [lo,hi]of [[-w,0],[Q.rail-w,Q.rail]] as const)b.poly([[xa,ya+lo,zz],[xb,yb+lo,zz],[xb,yb+hi,zz],[xa,ya+hi,zz]],undefined,{facing:out,color:c});
   const n=Math.max(1,Math.round((xb-xa)/Q.post));
   for(let j=0;j<=n;j++){const x=Math.min(xb-w/2,Math.max(xa+w/2,xa+(xb-xa)*j/n)),yy=y(x);
    b.poly([[x-w/2,roofHeight(x,P)+.02,zz],[x+w/2,roofHeight(x,P)+.02,zz],[x+w/2,yy+Q.rail,zz],[x-w/2,yy+Q.rail,zz]],undefined,{facing:out,color:c});
    if(j<n){const xn=xa+(xb-xa)*(j+1)/n,[p,q]=j%2?[x,xn]:[xn,x];
     b.poly([[p-w/2,y(p),zz],[p+w/2,y(p),zz],[q+w/2,y(q)+Q.rail,zz],[q-w/2,y(q)+Q.rail,zz]],undefined,{facing:out,color:c});}
   }
  }
 }
 return b;
}

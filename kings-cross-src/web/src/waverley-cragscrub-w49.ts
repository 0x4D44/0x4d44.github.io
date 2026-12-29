// Waverley wave 49, Castle crag scrub (C6, C1; both d5a4b8d6 city baselines: "Castle crag (480-1170, 395-510): bare faceted plates.
// wv3-a shows trees and scrub climbing the rock"; owner's ruling 2026-12-02: the crag may be rebuilt toward R-wv3-a). No geometry: both
// rock programs (the drawn crag, waverley-castle-crag, and the ground's steep faces in the Castle's box, waverley-ground-cover) take
//  - soft occlusion in the mesh's own creases: each vertex's concavity (how far its neighbours stand out in front of it along its normal),
//    carried as a vertex weight, so a crease darkens softly across the facets either side of it and the flat plates lose their even tone;
//  - scrub in clumps climbing the rock from the tree belt: dense on the lower crag, on its ledges and in those creases, thinning to bare
//    rock under the walls; each clump lit at its crown and shaded at its foot, throwing a soft shadow on the rock under it.
// After dark the scrub's dark albedo keeps it near-black under the flood (the flood lights the albedo), so there is no flat wash.
// Gated by the relief's near weight (cragReliefK, CASTLE_BASALT.far), so the far views (panorama, North Bridge) draw as before.
import * as THREE from 'three';
import {CASTLE_CRAG} from './waverley-city-monuments.ts';
import {CRAG_UPPER_W50,cragUpperGlsl} from './waverley-cragupper-w50.ts';
import {cragBreakLine} from './waverley-cragbreak-w51.ts';
import {cragTuftGlsl,CRAG_TUFT_CALL} from './waverley-cragscrub-w53.ts'; // W53 C6: scrub masses on the W52 outcrops and blocks
import {cragLiftGlsl,CRAG_LIFT_CALL,CRAG_BARE_CALL} from './waverley-cragscrub-w54.ts'; // W54 C6: the lit rock

/** ASSUMED forms, after R-wv3-a (MEASURED in memory there: the rock under the walls mostly bare grey-brown, green olive scrub and grass
 *  on the slopes and ledges, more of it low down where the trees climb in). `top` the world y band (m) over which the scrub thins from
 *  `low` cover to none, its line wandering `jitter` m over a `jitterCell` m noise; `ledge` the cover a ledge adds (normal y over
 *  `ledgeUp`), `cleft` the cover a crease adds; `cells` the clump field's two sizes (m; the face about 0.29 m a pixel from the castle
 *  view, so a clump 12-25 px); `edge` the clump edge's softness; `lift` m the step up the face over which a clump's crown and foot are
 *  told apart, `grad` how strongly; `shadow` the rock's darkening just under a clump; `dark`, `light` the bush (linear) in shade and at its
 *  lit crown, and `night` of that after dark (the first light's mean colour under `sunGate`, as the basalt's fill, CASTLE_BASALT.sunGate), so
 *  under the flood it stays near-black (own capture cs1: at the day albedo it read as an olive mottle on the floodlit rock); `leaf` the leaf mottle's cell (m) and depth; `crease` the occlusion's depth at a full crease, `creaseAt` the concavity
 *  (a share of the mean edge length) over which a vertex goes from open to full crease. */
export const CRAG_SCRUB_W49={top:[51,61] as [number,number],jitter:5,jitterCell:9,low:.42,ledge:.18,ledgeUp:[.3,.7] as [number,number],cleft:.22,
 // W50 (cragupper, w49 p1/p2 scorers: the clumps soft 12-25 px blurs with no lit crown): clumps a few px (cells 5, 1.9 to 1.6, .7; lift 1.1 to .45)
 // W50 pass 3 (landing scorer on 6e5605b2f: "small dark camouflage flecks"): fewer, larger soft clumps of 6-12 px (cells 2.8, 1.2; edge .07; lift .9)
 cells:[2.8,1.2] as [number,number],edge:.07,lift:.9,grad:4,shadow:.4,
 dark:[.02,.03,.011] as const,light:[.075,.095,.034] as const,leaf:[1.3,.35] as [number,number],
 crease:.35,night:.3,sunGate:[.5,1.5] as [number,number],creaseAt:[.02,.16] as [number,number]} as const;

const f=(v:number)=>v.toFixed(3),v3=(a:readonly number[])=>`vec3( ${a.map(f).join(', ')} )`;

/** The scrub cover (0 bare, 1 full) wanted at world height `y` (no jitter), on a face rising `ny`, in a crease `crease`. */
export function cragScrubCover(y:number,ny:number,crease:number):number{
 const S=CRAG_SCRUB_W49,t=Math.min(1,Math.max(0,(y-S.top[0])/(S.top[1]-S.top[0]))),fall=1-t*t*(3-2*t);
 const up=Math.min(1,Math.max(0,(ny-S.ledgeUp[0])/(S.ledgeUp[1]-S.ledgeUp[0])));
 return fall*Math.min(.95,S.low+S.ledge*up+S.cleft*crease);
}

/** Sets `cragCrease` on a rock mesh's geometry: 0 open or convex, 1 a full crease, from each position's neighbours (every face that
 *  shares it) against its mean vertex normal; 0 outside the Castle's box. */
export function cragCreaseWeights(g:THREE.BufferGeometry):void{
 const P=g.getAttribute('position'),N=g.getAttribute('normal'),idx=g.getIndex(),n=P.count,[x0,x1,z0,z1]=CASTLE_CRAG.box,S=CRAG_SCRUB_W49;
 const key=(i:number)=>`${Math.round(P.getX(i)*20)},${Math.round(P.getY(i)*20)},${Math.round(P.getZ(i)*20)}`;
 const inBox=(i:number)=>{const x=P.getX(i),z=P.getZ(i);return x>=x0&&x<=x1&&z>=z0&&z<=z1;};
 type Acc={n:[number,number,number];s:[number,number,number];e:number;c:number};
 const acc=new Map<string,Acc>(),tri=idx?idx.count:n,at=(k:number)=>idx?idx.getX(k):k;
 for(let t=0;t<tri;t+=3){const v=[at(t),at(t+1),at(t+2)];if(!v.some(inBox))continue;
  for(let a=0;a<3;a++){const i=v[a]!,k=key(i);let A=acc.get(k);if(!A){A={n:[0,0,0],s:[0,0,0],e:0,c:0};acc.set(k,A);}
   if(N){A.n[0]+=N.getX(i);A.n[1]+=N.getY(i);A.n[2]+=N.getZ(i);}
   for(let b=0;b<3;b++){if(b===a)continue;const j=v[b]!,dx=P.getX(j)-P.getX(i),dy=P.getY(j)-P.getY(i),dz=P.getZ(j)-P.getZ(i);
    A.s[0]+=dx;A.s[1]+=dy;A.s[2]+=dz;A.e+=Math.hypot(dx,dy,dz);A.c++;}}}
 const w=new Float32Array(n);
 for(let i=0;i<n;i++){if(!inBox(i))continue;const A=acc.get(key(i));if(!A||!A.c)continue;
  const l=Math.hypot(...A.n);if(!l)continue;
  const conc=(A.n[0]*A.s[0]+A.n[1]*A.s[1]+A.n[2]*A.s[2])/l/A.c/(A.e/A.c||1);
  const t=Math.min(1,Math.max(0,(conc-S.creaseAt[0])/(S.creaseAt[1]-S.creaseAt[0])));w[i]=t*t*(3-2*t);}
 g.setAttribute('cragCrease',new THREE.Float32BufferAttribute(w,1));
}

/** The fragment helpers: a value noise of their own, the clump field, and the rock at a world point turned to scrub. `k` the weight
 *  (0 leaves the rock as it was: far off, or not rock); `cragScrubM` the scrub's share, left for the caller's fill. */
export function cragScrubGlsl():string{
 const S=CRAG_SCRUB_W49;
 return `varying float vCragCrease;
varying float vCragTopMark; // W52 (waverley-cragtop-w52.ts): 0 elsewhere (no such attribute: the default 0)
float cragScrubM = 0.0;
float cragScrubHash( vec3 p ) { p = fract( p * 0.3183099 + 0.13 ); p *= 17.0; return fract( p.x * p.y * p.z * ( p.x + p.y + p.z ) ); }
float cragScrubNoise( vec3 x ) { vec3 i = floor( x ), q = fract( x ); q = q * q * ( 3.0 - 2.0 * q );
 return mix( mix( mix( cragScrubHash( i ), cragScrubHash( i + vec3( 1, 0, 0 ) ), q.x ), mix( cragScrubHash( i + vec3( 0, 1, 0 ) ), cragScrubHash( i + vec3( 1, 1, 0 ) ), q.x ), q.y ),
  mix( mix( cragScrubHash( i + vec3( 0, 0, 1 ) ), cragScrubHash( i + vec3( 1, 0, 1 ) ), q.x ), mix( cragScrubHash( i + vec3( 0, 1, 1 ) ), cragScrubHash( i + vec3( 1, 1, 1 ) ), q.x ), q.y ), q.z ); }
${cragUpperGlsl(S.night)}
${cragTuftGlsl()}
${cragLiftGlsl()}
float cragScrubField( vec3 p ) { return 0.66 * cragScrubNoise( p / ${f(S.cells[0])} + 11.3 ) + 0.34 * cragScrubNoise( p / ${f(S.cells[1])} + 5.9 ); }
vec3 cragScrubW49( vec3 rock, vec3 w, vec3 n, float crease, float k, float day ) {
 cragScrubM = 0.0;
 if ( k <= 0.0 ) return rock;
 ${CRAG_LIFT_CALL}
 float cr = clamp( crease, 0.0, 1.0 );
 // the creases' soft occlusion
 rock *= 1.0 - ${f(S.crease)} * cr * k;
 // the cover wanted here: thinning up the face (its line wandering), more on ledges and in creases
 float hy = w.y + ${f(S.jitter)} * ( cragScrubNoise( vec3( w.x, 0.0, w.z ) / ${f(S.jitterCell)} + 2.7 ) - 0.5 );
 float fall = 1.0 - smoothstep( ${f(S.top[0])}, ${f(S.top[1])}, hy );
 float cover = fall * min( 0.95, ${f(S.low)} + ${f(S.ledge)} * smoothstep( ${f(S.ledgeUp[0])}, ${f(S.ledgeUp[1])}, n.y ) + ${f(S.cleft)} * cr );
 // W50 (cragupper): only on slopes under about 60 degrees and in creases that are not sheer, rock showing between (CRAG_UPPER_W50)
 cover = min( ${f(CRAG_UPPER_W50.cap)}, cover * cragUpperSlope( w, n, cr ) );
 // W51 (cragbreak): broad cushions of scrub on the stepped ledges, lit on top (waverley-cragbreak-w51.ts); none on the W52 outcrops and
 // blocks, which carry a mark (waverley-cragtop-w52.ts CRAG_TOP_MARK)
 vec4 cush = cragBreakCushionW51( w, k * step( vCragTopMark, 0.5 ) * ( 1.0 - smoothstep( ${f(CRAG_UPPER_W50.steep[0])}, ${f(CRAG_UPPER_W50.steep[1])}, n.y ) ) * ( 1.0 - smoothstep( ${f(CRAG_UPPER_W50.fade[0])}, ${f(CRAG_UPPER_W50.fade[1])}, clamp( fwidth( w.x / ${f(CRAG_UPPER_W50.period)} ), 1e-4, 0.5 ) ) ), ${v3(S.dark)}, mix( ${v3(S.light)}, ${v3(CRAG_UPPER_W50.crown)}, day ), mix( cragUpperNight( w.y ), 1.0, day ) );
 rock = mix( rock, cush.rgb, cush.a ); cragScrubM = cush.a;
 ${CRAG_BARE_CALL}
 ${CRAG_TUFT_CALL}
 if ( cover <= 0.0 ) return rock;
 float thr = 1.0 - cover;
 vec3 up = vec3( 0.0, ${f(S.lift)}, 0.0 );
 float fc = cragScrubField( w ), fu = cragScrubField( w + up ), fd = cragScrubField( w - up );
 float e = max( ${f(S.edge)}, fwidth( fc ) );
 float m = smoothstep( thr - e, thr + e, fc ), mUp = smoothstep( thr - e, thr + e, fu );
 // the clump's shadow on the rock just under it
 rock *= 1.0 - ${f(S.shadow)} * k * mUp * ( 1.0 - m );
 // lit at its crown (the clump ends just above), shaded at its foot, a leaf mottle through it
 float lit = clamp( 0.5 + ${f(S.grad)} * ( fd - fu ), 0.0, 1.0 );
 vec3 bush = mix( ${v3(S.dark)}, mix( ${v3(S.light)}, ${v3(CRAG_UPPER_W50.crown)}, day * ( 1.0 - cragMossOlive ) ), lit ) /* W53: olive on the right-hand W52 faces (waverley-cragscrub-w53.ts) */ * ( 1.0 - ${f(S.leaf[1])} * ( cragScrubNoise( w / ${f(S.leaf[0])} + 7.1 ) - 0.5 ) );
 bush *= mix( cragUpperNight( hy ), 1.0, day ); // W50 (cragupper): under the wall the flood's spill
 cragScrubM = max( m * k, cragScrubM );
 return mix( rock, bush, cragScrubM );
}`;
}

/** The marker both rock programs end their W39 vegetation line with (waverley-city.ts castleCragBasalt, castleRockFace). */
const VEG_MARK='// W39 C6: grass and scrub on the rock (waverley-w39-castle.ts)';
/** Puts the scrub after the W39 vegetation in a rock program's fragment text: the drawn crag (vCastleBasaltW) at the relief's weight,
 *  the ground's rock (vCastleRockW) at that times its rock share; the scrub takes a dim share of the basalt fill. Throws if the mark is
 *  missing (a rock program changed under it). */
export function insertCragScrub(frag:string):string{
 const at=frag.indexOf(VEG_MARK);if(at<0)throw new Error('crag scrub w49: no W39 vegetation mark');
 const ground=frag.includes('vCastleRockW');
 const call=ground?'diffuseColor.rgb = cragScrubW49( diffuseColor.rgb, vCastleRockW, n, vCragCrease, cragReliefK * steep, cragScrubDay );'
  :'diffuseColor.rgb = cragScrubW49( diffuseColor.rgb, vCastleBasaltW, normalize( vCastleBasaltN ), vCragCrease, cragReliefK, cragScrubDay );';
 const end=at+VEG_MARK.length;
 const S=CRAG_SCRUB_W49,day=`float cragScrubDay = 1.0;\n#if NUM_DIR_LIGHTS > 0\ncragScrubDay = smoothstep( ${f(S.sunGate[0])}, ${f(S.sunGate[1])}, dot( directionalLights[ 0 ].color, vec3( 0.3333 ) ) );\n#endif\n`;
 const relief=ground?cragBreakLine('vCastleRockW','cragReliefK * steep','n','vCastleVeg'):cragBreakLine('vCastleBasaltW','cragReliefK','normalize( vCastleBasaltN )','vCastleVeg');
 const joint=ground?'diffuseColor.rgb = cragUpperJointW50( diffuseColor.rgb, vCastleRockW, n, cragReliefK * steep, vCastleVeg );'
  :'diffuseColor.rgb = cragUpperJointW50( diffuseColor.rgb, vCastleBasaltW, normalize( vCastleBasaltN ), cragReliefK, vCastleVeg );';
 return `${frag.slice(0,end)}\n${day}${relief}\n${joint} // crag-upper-w50 (waverley-cragupper-w50.ts)\n${call} castleBasaltLit = mix( castleBasaltLit, 0.25, cragScrubM ); // crag-scrub-w49 (waverley-cragscrub-w49.ts)${frag.slice(end)}`;
}
/** Wraps a rock program (after castleCragBasalt or castleRockFace) with the crease occlusion and the scrub (CRAG_SCRUB_W49). */
export function cragScrubW49<M extends THREE.Material>(m:M):M{
 const before=m.onBeforeCompile,key=m.customProgramCacheKey();
 m.onBeforeCompile=(sh,r)=>{before.call(m,sh,r);
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float cragCrease;\nvarying float vCragCrease;\nattribute float cragTopMark;\nvarying float vCragTopMark;')
   .replace('#include <project_vertex>','#include <project_vertex>\nvCragCrease = cragCrease;\nvCragTopMark = cragTopMark;');
  sh.fragmentShader=insertCragScrub(sh.fragmentShader.replace('#include <common>',`#include <common>\n${cragScrubGlsl()}`));};
 m.customProgramCacheKey=()=>`${key}+crag-scrub-w49`;
 return m;
}

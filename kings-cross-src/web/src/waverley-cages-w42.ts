// Wave 42, signal cages (station baselines e20b453b s1 and s2, S4, both scorers: the hanging signals read as cartoon faces, two red eyes
// over a pale plate on a small dark box, wv-platform-11-east x 280-310 y 340-362, x 725-765 y 330-350, x 855-895 y 322-345; s2: the cages
// shallow small grids, wv-platform-signal x 175-860 y 290-340. R-wv1-b2: each head hangs on a short bracket BELOW a large, deep, stepped
// galvanised mesh cage, often two boxes side by side, the second's floor higher).
//  - the cage body (cageBody) is drawn `gap` m short of the head, which is seated under it on a dark rail the cage's width (`strap`); the
//    cage taller than wide or deep (WAVERLEY_FURNITURE.cageAcross/cageAlong); the cage's faces across the track two framed panels, so it reads as two boxes side by
//    side, and, where it fits (cageSteps), a third box `step` beside it on the side away from its track, its floor `rise` higher, its own
//    inner side left out (the main box's taller side is the shared wall: no coplanar faces);
//  - pass 2 (w42 p1 score, HOLD: pale see-through cages lost against the roof steel, a neck under a robot head, hot cores as pupils, cages
//    wide and low): the paint and frame back to e20b453b's dark mid-grey and no lift, the hot core dropped, the cage 1.0 x 1.15 x 1.19 m
//    (taller than wide and deep), the head tight under it on a full-width rail, its backboard wider (WAVERLEY_FURNITURE.headWidth 0.8).
//  - pass 3 (w42 p2 score, HOLD: the two-panel quads halved the mesh texture's pitch, so the mesh dropped to its flat far tint and the
//    night frames and grid faded; the 0.8 m board under a cage-wide rail read as a robot head): each face one quad again over e20b453b's
//    mesh map (same pitch on the 1.0 m face, finer per metre than nowhere coarser), the two panels drawn as a frame bar down each face's
//    middle in the shader (waverleyW42CageGlsl: the frame texel's tone, at least `panelBar.minPx` px), the board back to the 0.6 m pin
//    floor (waverley-w26-platforms.test.ts:38 holds it at 0.6 or more; the lens pair spans 0.54 m, waverley-signals-w41.test.ts), hung
//    from the cage's floor on a short `fitting`, with a `hood` bar over the lens pair on each face.
// The white plate is pinned (waverley-w26-platforms.test.ts:47-48) and untouched. All sizes ASSUMED, read off R-wv1-b2 against its 0.6 m
// head; placement is a rule, not a signalling plan (no Network Rail data).
import type {Pt} from '../../core/geo.ts';
import type {Batch,Rgb,V3} from './materials.ts';

export const WAVERLEY_W42_CAGE={
 /** The head hangs this far under the cage's floor on a short dark `fitting` [width, depth] m at its middle (pass 3; pass 2's cage-wide rail
  *  and pass 1's 0.2 m neck both held). */
 gap:.08,fitting:[.22,.16] as const,
 /** A dark bar `[height, reach]` m over each face's lens pair, its foot `over` m above the lenses' centre and its width the pair's (pass 3,
  *  w42 p2 score: "add a hood bar over the lens pair"; R-wv1-b2's hooded heads). */
 hood:{height:.05,reach:.09,over:.13},
 /** The two framed panels of every cage face (R-wv1-b2: boxes side by side), a frame bar down the face's middle `half` of the face either
  *  side (the map's 10 px edge frame of 128 is .078 of the face) and never under `minPx` px wide. */
 panelBar:{half:.039,minPx:1.2},
 /** The outer mesh wires (the map's full-tone texels) glow `wireGlow` x their paint (linear), a galvanised sheen that holds the grid against
  *  the night roof (pass 3b, own p3 capture: night edge energy 4-5% under e20b453b's in wv-platform-11-east and wv-platform-signal; 3c, own p3b capture: at .025 still 2% under in two boxes); about
  *  +0.013 linear, under the girders' night tone and lost by day. */
 wireGlow:.045,
 /** The stepped box beside the cage, away from the track: `across` x `along` m, its floor `rise` above the main box's. It goes only where its
  *  footprint stays `clearTrack` m off every track's centre line (the messenger), `clearTube` m off every drop tube, `clearCage` m off every
  *  other cage, `clearFitting` m off every column, lamp, screen and sign, under the roof and clear of the footbridges. */
 step:{across:.7,along:1,rise:.3,clearTrack:1.4,clearTube:.6,clearCage:1.7,clearFitting:1.3},
} as const;

export interface WaverleyW42Cage {x:number;z:number;rotY:number;ref:string;step?:boolean}
interface StepCtx {trackDist:(p:Pt)=>number;underRoof:(p:Pt)=>boolean;bridgeGap:(p:Pt)=>number;bridgeClear:number;across:number;tubes:readonly Pt[];fittings:readonly Pt[]}
const alongOf=(rotY:number):Pt=>[Math.sin(rotY),Math.cos(rotY)];

/** Marks each cage that takes a stepped box, turning it (rotY + pi; the cage and head are symmetric) so its local +across points away from
 *  its track, where the box goes. Pure; mutates the placements in place. */
export function waverleyW42CageSteps(cages:WaverleyW42Cage[],ctx:StepCtx):void{
 const S=WAVERLEY_W42_CAGE.step,off=ctx.across/2+S.across/2,steps:Pt[]=[];
 for(const c of cages){
  const d=alongOf(c.rotY),n:Pt=[d[1],-d[0]],at=(sg:number,u:number,v:number):Pt=>[c.x+n[0]*u*sg+d[0]*v,c.z+n[1]*u*sg+d[1]*v];
  const sg=ctx.trackDist(at(1,off,0))>=ctx.trackDist(at(-1,off,0))?1:-1,mid=at(sg,off,0);
  const foot=[-1,1].flatMap(a=>[-1,1].map(b=>at(sg,off+a*S.across/2,b*S.along/2)));
  const r=Math.hypot(S.across,S.along)/2;
  if(!foot.every(p=>ctx.underRoof(p)&&ctx.trackDist(p)>=S.clearTrack&&ctx.bridgeGap(p)>=ctx.bridgeClear))continue;
  if(ctx.tubes.some(t=>Math.hypot(t[0]-mid[0],t[1]-mid[1])<r+S.clearTube))continue;
  if(ctx.fittings.some(t=>Math.hypot(t[0]-mid[0],t[1]-mid[1])<r+S.clearFitting))continue;
  if(cages.some(o=>o!==c&&Math.hypot(o.x-mid[0],o.z-mid[1])<S.clearCage)||steps.some(q=>Math.hypot(q[0]-mid[0],q[1]-mid[1])<S.across+.3))continue;
  if(sg<0)c.rotY+=Math.PI;
  c.step=true;steps.push(mid);
 }
}

/** The cage's mesh body (one quad a face over the mesh map, wound outward for waverley-signals-w41.ts's inner-face shade), the stepped box
 *  where marked, the head's fitting and, on each of the head's faces, the hood bar (`head` colour, `solid` UVs). `P(u, v, y)` maps local
 *  across/along/height to world; `top` is the girder's underside, `drop` the cage's full drop to the head's top (WAVERLEY_FURNITURE.cageHeight). */
export function waverleyW42CageBody(b:Batch,P:(u:number,v:number,y:number)=>V3,o:{top:number;drop:number;across:number;along:number;step:boolean;head:Rgb;cage:Rgb;solid:[number,number];headDepth:number;lensY:number;lensSpan:number}):void{
 const G=WAVERLEY_W42_CAGE,bot=o.top-o.drop+G.gap,uv:[number,number][]=[[0,0],[1,0],[1,1],[0,1]],dir=(u:number,v:number,y:number):V3=>{const c=P(u,v,y),z=P(0,0,0);return [c[0]-z[0],c[1]-z[1],c[2]-z[2]];};
 const side=(u0:number,v0:number,u1:number,v1:number,y0:number,y1:number,out:Pt)=>b.poly([P(u0,v0,y0),P(u1,v1,y0),P(u1,v1,y1),P(u0,v0,y1)],uv,{color:o.cage,facing:dir(out[0],out[1],0)});
 const hu=o.across/2,hv=o.along/2;
 for(const sv of [-1,1])side(-hu,sv*hv,hu,sv*hv,bot,o.top,[0,sv]);
 for(const su of [-1,1])side(su*hu,-hv,su*hu,hv,bot,o.top,[su,0]);
 if(o.step){const S=G.step,u0=hu,u1=hu+S.across,sv=S.along/2,y0=bot+S.rise;
  for(const s of [-1,1])side(u0,s*sv,u1,s*sv,y0,o.top,[0,s]);
  side(u1,-sv,u1,sv,y0,o.top,[1,0]);} // no inner side: the main box's +across face is the shared wall
 const k0=b.count,[fw,fd]=G.fitting,y0=o.top-o.drop-.01,H=G.hood,hw=o.lensSpan/2,hy=o.lensY+H.over,fv=o.headDepth/2;
 for(const sv of [-1,1])b.poly([P(-fw/2,sv*fd/2,y0),P(fw/2,sv*fd/2,y0),P(fw/2,sv*fd/2,bot),P(-fw/2,sv*fd/2,bot)],uv,{color:o.head,facing:dir(0,sv,0)}); // the fitting's two faces along the track
 for(const sv of [-1,1]){
  b.poly([P(-hw,sv*fv,hy),P(hw,sv*fv,hy),P(hw,sv*(fv+H.reach),hy),P(-hw,sv*(fv+H.reach),hy)],uv,{color:o.head,facing:[0,-1,0]}); // its underside
  b.poly([P(-hw,sv*(fv+H.reach),hy),P(hw,sv*(fv+H.reach),hy),P(hw,sv*(fv+H.reach),hy+H.height),P(-hw,sv*(fv+H.reach),hy+H.height)],uv,{color:o.head,facing:dir(0,sv,0)});} // its lip
 for(let j=k0;j<b.count;j++){b.uvs[2*j]=o.solid[0];b.uvs[2*j+1]=o.solid[1];}
}

const f=(v:number)=>v.toFixed(3);
/** The cage program's fragment shader with the panel frame bar down the middle of every mesh face, in the map's frame tone (`frame`, its
 *  0-255 texel). Called on the text waverleyW41SignalGlsl has patched (its marks are this page's own: three-squeeze.test.ts). The
 *  derivative is taken outside the branch. */
export function waverleyW42CageGlsl(fs:string,frame:number):string{
 const B=WAVERLEY_W42_CAGE.panelBar,mark='totalEmissiveRadiance *= waverleyW41Inner;';
 if(!fs.includes(mark))return fs;
 return fs.replace(mark,`${mark}
// waverley-w42-cage-begin
float w42Px = fwidth(vMapUv.x), w42Half = max(${f(B.half)}, ${f(B.minPx/2)} * w42Px);
if (vColor.g > 0.2 && vColor.b < 0.6 && !(vColor.r > 0.5 && vColor.g < 0.3)) {
  float w42Bar = 1.0 - smoothstep(w42Half, w42Half + w42Px, abs(vMapUv.x - 0.5));
  diffuseColor.rgb = mix(diffuseColor.rgb, vColor.rgb * ${f(frame/255)} * waverleyW41Inner, w42Bar);
  diffuseColor.a = max(diffuseColor.a, w42Bar);
  if (gl_FrontFacing && diffuseColor.a > 0.9 && diffuseColor.r > 0.8 * vColor.r) totalEmissiveRadiance += vColor.rgb * ${f(WAVERLEY_W42_CAGE.wireGlow)}; // the wires' sheen
}
// waverley-w42-cage-end`);
}

// Wave 54, S2: the gable wall's soot varied by bay and pilaster, its mid-wall's cool tail warmed to buff (waverley-arcade-w54.ts),
// R-wv1-b2, the W53 arcade2 p2 score.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {addArcadeAshlar,addArcadeFarHeads,addArcadeInnerFill} from '../src/waverley-roof.ts';
import {addWallW42,WAVERLEY_W42_WALL} from '../src/waverley-wall-w42.ts';
import {addWallW44} from '../src/waverley-ole-w44.ts';
import {addWallW45} from '../src/waverley-tray-w45.ts';
import {addArcadeW52} from '../src/waverley-arcade-w52.ts';
import {addArcadeW53} from '../src/waverley-arcade-w53.ts';
import {addArcadeW54,WAVERLEY_ARCADE_W54} from '../src/waverley-arcade-w54.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {DERIVATIVES,Glsl} from './glsl.ts';

const compile=(m:THREE.Material)=>{const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,undefined as never);return t;};
const material=(w54:boolean)=>{const m=new THREE.MeshLambertMaterial({map:new THREE.Texture()});addArcadeInnerFill(m);addArcadeFarHeads(m);addArcadeAshlar(m);addWallW42(m);addWallW44(m);addWallW45(m);addArcadeW52(m);addArcadeW53(m);if(w54)addArcadeW54(m);return m;};
/** The station face's day colour at world x and height y, a pixel `px` m across, from the colour `rgb` (linear), with or without wave 54. */
function wall(w54:boolean,outer=false):(x:number,y:number,px?:number,rgb?:number[])=>number[]{
 const fs=compile(material(w54)).fragmentShader,blk=fs.slice(fs.indexOf('// waverley-wall-w42-begin'),fs.indexOf(w54?'// waverley-arcade-w54-end':'// waverley-arcade-w53-end'));
 assert.ok(!w54||fs.indexOf('// waverley-arcade-w54-begin')>fs.indexOf('// waverley-arcade-w53-end'),'the block is in the program, after wave 53\'s');
 const fns=fs.slice(fs.indexOf('float w35Hash'),fs.indexOf('}',fs.indexOf('return mix( mix( w35Hash'))+1);
 const code=new Glsl(fns).snippet(blk.split('\n').filter(l=>!l.trim().startsWith('#')&&!l.trim().startsWith('//')).join('\n')
  .replace(/vec3 w(4[245]|5[234])N = [^\n]*/g,'').replace(/vec3 w(4[245]|5[234])World = [^\n]*/g,'').replace(/float w44Soot = 1\.0;/,''));
 return (x,y,px=.02,rgb=[.25,.21,.155])=>{const was=DERIVATIVES.width;DERIVATIVES.width=px;
  const n=outer?[.2641,0,.9645]:[-.2641,0,-.9645],p=[x,y,0],vars:Record<string,unknown>={w42N:n,w44N:n,w45N:n,w52N:n,w53N:n,w54N:n,w42World:p,w44World:p,w45World:p,w52World:p,w53World:p,w54World:p,
   vMapUv:[x/3,y/8.4],diffuseColor:[...rgb,1],w44Soot:1,vViewPosition:[0,0,10]};
  try{code({vars:vars as never});return (vars.diffuseColor as number[]).slice(0,3);}finally{DERIVATIVES.width=was;}};
}
const L=(c:number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const mean=(v:number[])=>v.reduce((p,q)=>p+q,0)/v.length;
const cv=(v:number[])=>{const m=mean(v);return Math.sqrt(mean(v.map(q=>(q-m)**2)))/m;};
const A=WAVERLEY_W42_WALL,W=WAVERLEY_ARCADE_W54,before=wall(false),after=wall(true),o=A.half+A.chamfer,k=A.across/A.pitch;
/** a band's mean luma over bay `b` (a bay's centre at (b+.5) pitch), x over the whole bay */
const bay=(fn:typeof before,b:number,y0:number,y1:number)=>{const v:number[]=[];for(let x=b*A.pitch+.02;x<(b+1)*A.pitch;x+=.07)for(let y=y0;y<y1;y+=.05)v.push(L(fn(x,y)));return mean(v);};

test('W54 S2 wall: the head band sootier on some bays and cleaner on others (W53 p2: "too uniform"), its mean held',()=>{
 const r:number[]=[],b0:number[]=[],b1:number[]=[];
 // over the string course (A.string[0]..A.top), where the mid-wall's paling has faded out
 for(let b=0;b<24;b++){const x0=bay(before,b,A.string[0],A.top),x1=bay(after,b,A.string[0],A.top);b0.push(x0);b1.push(x1);r.push(x1/x0);}
 assert.ok(Math.max(...r)-Math.min(...r)>.12,`the bays' head band ${Math.min(...r).toFixed(3)}..${Math.max(...r).toFixed(3)} of BASE's`);
 assert.ok(r.filter(v=>v<.96).length>=3&&r.filter(v=>v>1.0).length>=3,`some bays sootier, some cleaner: ${r.map(v=>v.toFixed(3)).join(' ')}`);
 assert.ok(Math.abs(mean(b1)/mean(b0)-1)<.05,`the head band's mean ${(mean(b1)/mean(b0)).toFixed(3)} of BASE's`);
 // graded, not stepped: across a bay boundary (the pairs' gap) the soot moves by under a few percent
 for(let b=1;b<24;b+=3){const x=b*A.pitch,y=A.top-.5,d=L(after(x-.005,y))/L(before(x-.005,y))-L(after(x+.005,y))/L(before(x+.005,y));
  assert.ok(Math.abs(d)<.02,`no step at the bay edge x ${x}: ${d.toFixed(3)}`);}
});

test('W54 S2 wall: each arch\'s head sooted by its own amount; the pilasters\' feet darker, each pilaster its own share',()=>{
 // against the same recess lower down (the mid-wall's paling fades over the heads, so a ratio of ratios)
 const yh=A.spring+.1,heads:number[]=[];for(let b=0;b<16;b++){const x=(b+.5)*A.pitch;heads.push(L(after(x,yh))/L(before(x,yh))/(L(after(x,4))/L(before(x,4))));}
 // the cleanest bay's head is by design almost unsooted (arch[0] .04, faded at the springing: MEASURED .997), so no head lighter, not each darker by 1%
 assert.ok(Math.max(...heads)<1.0&&Math.max(...heads)-Math.min(...heads)>.06,`arch heads ${Math.min(...heads).toFixed(3)}..${Math.max(...heads).toFixed(3)} of BASE's`);
 const shaft=(b:number)=>(b+.5)*A.pitch-(o+A.shaft/2)/k,feet:number[]=[];
 for(let b=0;b<16;b++){const x=shaft(b),foot=L(after(x,A.plinth[1]+.15))/L(before(x,A.plinth[1]+.15)),up=L(after(x,A.plinth[1]+2.2))/L(before(x,A.plinth[1]+2.2));feet.push(foot/up);}
 assert.ok(Math.max(...feet)<.97,`every foot darker than its shaft above: ${Math.max(...feet).toFixed(3)}`);
 assert.ok(Math.min(...feet)<.88&&Math.max(...feet)-Math.min(...feet)>.05,`the feet ${Math.min(...feet).toFixed(3)}..${Math.max(...feet).toFixed(3)}`);
 // the recess's own foot (plain ashlar between the pilasters) is not the pilasters' grime
 const x=1.5*A.pitch;assert.ok(Math.abs(L(after(x,A.plinth[1]+.15))/L(before(x,A.plinth[1]+.15))-W.buff.lift)<.02,'the recess foot only paled');
});

test('W54 S2 wall: the mid-wall\'s cool tail warmed to buff along the stone\'s hue, the warm stone left, the head untouched in hue',()=>{
 const rb=(c:number[])=>(c[0]!-c[2]!)/L(c),hue=(c:number[])=>(c[1]!-c[2]!)/(c[0]!-c[2]!);
 // across the blocks of six recesses at mid-wall: those under the floor (waves 42/53's grey tints) warmed, the rest held in hue
 let cool=0,held=0;const r0:number[]=[],r1:number[]=[],lifts:number[]=[];
 for(let x=.5;x<6*A.pitch;x+=.037){if(Math.abs(((x/A.pitch)%1-.5)*A.across)>A.half-.05)continue;const c0=before(x,4),c1=after(x,4);r0.push(rb(c0));r1.push(rb(c1));lifts.push(L(c1)/L(c0));
  if(rb(c0)<W.buff.floor-.03){cool++;assert.ok(rb(c1)>rb(c0)+.5*(W.buff.floor-rb(c0)),`a grey block warmed: ${rb(c0).toFixed(3)} -> ${rb(c1).toFixed(3)}`);
   assert.ok(Math.abs((hue(c1)*(rb(c1))-hue(c0)*rb(c0))/(rb(c1)-rb(c0))-W.buff.hue)<.03,'warmed along a buff hue (G-B a share of R-B)');}
  else if(rb(c0)>W.buff.floor){held++;assert.ok(Math.abs(rb(c1)-rb(c0))<.003,`a warm block held: ${rb(c0).toFixed(3)} -> ${rb(c1).toFixed(3)}`);}}
 assert.ok(cool>8&&held>20,`${cool} grey and ${held} warm samples`);
 assert.ok(Math.min(...r1)>Math.min(...r0)+.04,`the cool tail lifted: min ${Math.min(...r0).toFixed(3)} -> ${Math.min(...r1).toFixed(3)}`);
 const lift=mean(lifts);assert.ok(lift>1.03&&lift<1.08,`the mid-wall paled ${lift.toFixed(3)}`);
 // over the string course, the soot's hue left to wave 53 and the bay soot
 for(const x of [.75,2.1,3.3]){const yt=A.string[0]+.15;assert.ok(Math.abs(rb(after(x,yt))-rb(before(x,yt)))<.003,'no warming at the head');}
});

test('W54 S2 wall: the outer face (S1) untouched, and the block on the gable wall\'s material in the scene',()=>{
 const ob=wall(false,true),oa=wall(true,true);
 for(const [x,y] of [[.2,1],[.75,4],[2,6]] as const)assert.deepEqual(oa(x,y,.1),ob(x,y,.1),`outer face at ${x},${y}`);
 const scene=buildWaverleyScene({lighting:false});
 try{const m=(scene.group.getObjectByName('waverley-gable-wall') as THREE.Mesh).material as THREE.Material;
  assert.ok(compile(m).fragmentShader.includes('// waverley-arcade-w54-begin'),'the scene\'s wall carries the block');
  assert.ok(m.customProgramCacheKey().endsWith('-waverley-arcade-w54'),'its own program key');}finally{scene.dispose();}
});

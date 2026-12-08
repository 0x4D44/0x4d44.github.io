// Wave 52, S2 roof from below: the gable wall's coursing and voussoirs read at native size (waverley-arcade-w52.ts), R-wv1-b2.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {addArcadeAshlar,addArcadeFarHeads,addArcadeInnerFill} from '../src/waverley-roof.ts';
import {addWallW42,w42RingOuter,WAVERLEY_W42_WALL} from '../src/waverley-wall-w42.ts';
import {addWallW44} from '../src/waverley-ole-w44.ts';
import {addWallW45} from '../src/waverley-tray-w45.ts';
import {addArcadeW52,WAVERLEY_ARCADE_W52} from '../src/waverley-arcade-w52.ts';
import {DERIVATIVES,Glsl} from './glsl.ts';

const compile=(m:THREE.Material)=>{const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,undefined as never);return t;};
/** The wall's day colour at world x and height y with a pixel `px` m across, with or without the wave-52 block. */
function wall(w52:boolean):(x:number,y:number,px:number)=>number[]{
 const m=new THREE.MeshLambertMaterial({map:new THREE.Texture()});addArcadeInnerFill(m);addArcadeFarHeads(m);addArcadeAshlar(m);addWallW42(m);addWallW44(m);addWallW45(m);if(w52)addArcadeW52(m);
 const fs=compile(m).fragmentShader,blk=fs.slice(fs.indexOf('// waverley-wall-w42-begin'),fs.indexOf(w52?'// waverley-arcade-w52-end':'// waverley-tray-w45-wall-end'));
 assert.ok(!w52||fs.includes('// waverley-arcade-w52-begin'),'the block is in the program');
 const fns=fs.slice(fs.indexOf('float w35Hash'),fs.indexOf('}',fs.indexOf('return mix( mix( w35Hash'))+1);
 const code=new Glsl(fns).snippet(blk.split('\n').filter(l=>!l.trim().startsWith('#')&&!l.trim().startsWith('//')).join('\n')
  .replace(/vec3 w(4[245]|52)N = [^\n]*/g,'').replace(/vec3 w(4[245]|52)World = [^\n]*/g,'').replace(/float w44Soot = 1\.0;/,''));
 return (x,y,px)=>{const was=DERIVATIVES.width;DERIVATIVES.width=px;
  const n=[-.2641,0,-.9645],vars:Record<string,unknown>={w42N:n,w44N:n,w45N:n,w52N:n,w42World:[x,y,0],w44World:[x,y,0],w45World:[x,y,0],w52World:[x,y,0],vMapUv:[x/3,y/8.4],diffuseColor:[9,9,9,1],w44Soot:1};
  try{code({vars:vars as never});return (vars.diffuseColor as number[]).slice(0,3);}finally{DERIVATIVES.width=was;}};
}
const L=(c:number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const A=WAVERLEY_W42_WALL,W=WAVERLEY_ARCADE_W52,before=wall(false),after=wall(true);
// down the middle of a blind recess (an arch's centre sits at .75 m along world x), between the plinth band and the springing
const xs=[.75,.75+2*A.pitch,.75+5*A.pitch],ys:number[]=[];for(let y=A.plinth[1]+.4;y<A.spring-.4;y+=.005)ys.push(y);
/** The mean shade on the bed joints over the mean mid-course, down the recess. */
function bedContrast(fn:(x:number,y:number,px:number)=>number[],px:number):number{
 let j=0,nj=0,m=0,nm=0;
 for(const x of xs)for(const y of ys){const d=Math.min(y%A.course,A.course-y%A.course);const l=L(fn(x,y,px));if(d<.003){j+=l;nj++;}else if(d>.05){m+=l;nm++;}}
 assert.ok(nj>20&&nm>20,`${nj} joint and ${nm} course samples`);return 1-(j/nj)/(m/nm);
}

test('W52 S2 wall: the bed joints read at native size (a course ~7 px), where wave 42\'s faded under a pixel; the mean held',()=>{
 const px=.02,b=bedContrast(before,px),a=bedContrast(after,px);
 assert.ok(b<.06,`BASE's beds shade the stone only ${(100*b).toFixed(1)}%`);
 assert.ok(a>=.15,`the beds now ${(100*a).toFixed(1)}% darker than the courses`);
 let s0=0,s1=0;for(const x of xs)for(const y of ys){s0+=L(before(x,y,px));s1+=L(after(x,y,px));}
 assert.ok(Math.abs(s1/s0-1)<.02,`the recess mean ${(s1/s0).toFixed(3)} of BASE's`);
 // each block its own shade: the means of neighbouring blocks in one course differ more than BASE's
 const y=A.plinth[1]+1.5*A.course+.07;const spread=(fn:typeof before)=>{const v:number[]=[];for(let x=.5;x<1;x+=.01)v.push(L(fn(x,y,px)));const m=v.reduce((p,q)=>p+q)/v.length;return Math.sqrt(v.reduce((p,q)=>p+(q-m)**2,0)/v.length)/m;};
 assert.ok(spread(after)>spread(before),`block tones ${spread(after).toFixed(3)} against ${spread(before).toFixed(3)}`);
});

test('W52 S2 wall: at distance (a course under 3 px) the joints are gone, so they cannot alias into stripes',()=>{
 const px=A.course/W.fade[0]+.001;
 for(const x of xs)for(const y of ys.filter((_,i)=>i%7===0))assert.deepEqual(after(x,y,px).map(v=>+v.toFixed(5)),before(x,y,px).map(v=>+v.toFixed(5)),`x ${x} y ${y.toFixed(3)}`);
});

test('W52 S2 wall: the arch ring is cut into wedge voussoirs, one joint between each two and a keystone on the crown',()=>{
 const o=A.half+A.chamfer,r=o+A.ring.band/2,px=.01;let dips=0,prev=false;const crown=L(after(.75,A.spring+r,px));
 for(let t=-Math.PI/2+.02;t<=Math.PI/2-.02;t+=.004){const x=.75+r*Math.sin(t)/(A.across/A.pitch),y=A.spring+r*Math.cos(t);
  const dark=L(after(x,y,px))<.88*L(before(x,y,px));if(dark&&!prev)dips++;prev=dark;}
 assert.ok(dips>=7&&dips===W.voussoirs-1,`${dips} radial joints (R-wv1-b2: a ring of wedge stones, at least eight)`);
 assert.ok(crown>.95*L(before(.75,A.spring+r,px)),'no joint on the crown: a keystone');
 assert.ok(w42RingOuter()<A.across/2);
});

test('W52 S2 wall: the shafts, the pairs\' gap, the string course and the cornice as they were',()=>{
 const o=A.half+A.chamfer,k=A.across/A.pitch,shaft=.75-(o+A.shaft/2)/k;
 for(const px of [.003,.02])for(const [x,y]of [[shaft,3],[shaft,4.4],[0,3.5],[.75,A.string[0]+.15],[.4,A.top+.1]] as const)
  assert.deepEqual(after(x,y,px),before(x,y,px),`x ${x.toFixed(3)} y ${y}`);
});

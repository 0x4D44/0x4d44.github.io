// Wave 42, S2: the arcaded gable wall's station face (waverley-wall-w42.ts): narrow moulded arches between paired shafts over fine ashlar
// by day, the platform lamps' spill on it after dark.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {addArcadeAshlar,addArcadeFarHeads,addArcadeInnerFill,WAVERLEY_ROOF_PROFILE,WAVERLEY_W35_WALL} from '../src/waverley-roof.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {addWallW42,w42ArcadeAt,w42RingOuter,w42WallRise,WAVERLEY_W42_WALL,WAVERLEY_W42_WALL_NIGHT} from '../src/waverley-wall-w42.ts';
import {DERIVATIVES,Glsl} from './glsl.ts';

const compile=(m:THREE.Material)=>{const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,undefined as never);return t;};
const between=(s:string,tag:string)=>s.split(`// ${tag}-begin`)[1]!.split(`// ${tag}-end`)[0]!;
const plain=(b:string)=>b.split('\n').slice(1).filter(l=>!l.trim().startsWith('#')).join('\n');

test('W42 wall layout (R-wv1-b2): two narrow arches a 3 m girder bay, each between two shafts, the shafts in pairs, a pair under every girder',()=>{
 const A=WAVERLEY_W42_WALL,o=A.half+A.chamfer;
 assert.equal(WAVERLEY_ROOF_PROFILE.pitch%(2*A.pitch),0,'girders on the pairs');assert.equal(WAVERLEY_W35_WALL.bay,2*A.pitch,'two arches to wave 35\'s bay');
 assert.ok(2*A.half<=.9,`narrow: ${2*A.half} m clear (wave 35: ${2*WAVERLEY_W35_WALL.half})`);
 assert.ok((A.spring+A.half-A.plinth[1])/(2*A.half)>=4.5,'tall and narrow');
 const gap=A.across-2*(o+A.shaft);assert.ok(gap>0&&gap<A.shaft,`a pair: ${gap.toFixed(3)} m between two ${A.shaft} m shafts`);
 assert.ok(w42RingOuter()-o>=.2&&w42RingOuter()<A.across/2,'a moulded ring at least 0.2 m deep, clear of its neighbour');
 assert.ok(A.string[0]>A.spring+w42RingOuter()&&A.string[0]+A.string[1]<A.top,'the string course between the heads and the cornice');
 assert.ok(A.course<WAVERLEY_W35_WALL.course&&A.block+A.vary<WAVERLEY_W35_WALL.block+WAVERLEY_W35_WALL.vary,'finer ashlar than wave 35\'s');
 // re-pinned (Waverley wave 53 arcade2, deliberately: taller courses per the W52 scorer vs wv1-b2; was course<=.16, block+vary<=.3)
 assert.ok(A.block+A.vary<=.6&&A.course<=.225,'wave 53 (R-wv1-b2): ashlar courses ~.225 m, blocks about 2.5:1, about three to an arch\'s width');
 // pass 3 (the p2 score): blocks told apart by tone (+-0.08, warm buff to pale grey), the joints faint, the beds thinner than the perpends
 assert.ok(A.tone<=.08&&A.jointShade>=.05&&A.jointShade<=.08&&A.bed<A.joint,'faint joints, the beds the thinner');
 assert.ok(A.cool[2]>A.warm[2]&&A.warm[0]>A.cool[0],'a warm and a cool stone');
 assert.ok(A.plinth[0]>=1.9&&A.plinthBlock>1.5&&A.plinthCourse>2*A.course,'a taller plinth of larger blocks');assert.ok(A.string[1]>=.25,'the string course a band');
 // along the wall at 4 m up: under a girder (x 0) the pair's gap, then shaft, chamfer, opening, chamfer, shaft, gap
 const seq:string[]=[];for(let x=-.05;x<1.5;x+=.01){const k=w42ArcadeAt(x,4);if(seq.at(-1)!==k)seq.push(k);}
 assert.deepEqual(seq,['gap','shaft','chamfer','opening','chamfer','shaft','gap']);
 assert.equal(w42ArcadeAt(.75,A.spring+o+.06),'ring');assert.equal(w42ArcadeAt(.75,A.spring+.2),'opening');
});

test('W42 wall shader: shafts stand out of the recess, the pairs\' gap and the groove dark, the ring pale; the outer face and the cornice untouched',()=>{
 const m=new THREE.MeshLambertMaterial({map:new THREE.Texture()});addArcadeInnerFill(m);addArcadeFarHeads(m);addArcadeAshlar(m);addWallW42(m);
 const fs=compile(m).fragmentShader,A=WAVERLEY_W42_WALL;
 assert.ok(fs.indexOf('// waverley-wall-w42-begin')>fs.indexOf('// waverley-arcade-w35-end')&&fs.indexOf('// waverley-wall-w42-end')<fs.indexOf('// waverley-arcade-w38-begin'),'after wave 35, before wave 38');
 const fns=fs.slice(fs.indexOf('float w35Hash'),fs.indexOf('}',fs.indexOf('return mix( mix( w35Hash'))+1);
 const code=new Glsl(fns).snippet(plain(between(fs,'waverley-wall-w42')).replace(/vec3 w42N = [^\n]*/,'').replace(/vec3 w42World = [^\n]*/,''));
 const at=(x:number,y:number,inner=true,w=.0005)=>{const was=DERIVATIVES.width;DERIVATIVES.width=w;
  const vars:Record<string,unknown>={w42N:inner?[-.2641,0,-.9645]:[.2641,0,.9645],w42World:[x,y,0],vMapUv:[x/3,y/8.4],diffuseColor:[9,9,9,1]};
  try{code({vars:vars as never});return (vars.diffuseColor as number[])[0]!;}finally{DERIVATIVES.width=was;}};
 const mean=(x:number,y0:number,y1:number)=>{let s=0,n=0;for(let b=0;b<30;b++)for(let y=y0;y<y1;y+=.05){s+=at(b*A.pitch+x,y);n++;}return s/n;};
 const o=A.half+A.chamfer,k=A.across/A.pitch,shaft=(.75-(o+A.shaft/2)/k),open=.75,gap=0;// x along world x: the arch's centre at .75
 assert.ok(mean(shaft,2.4,4.5)>1.2*mean(open,2.4,4.5),'the shaft stands out of the recess');
 assert.ok(mean(gap,2.4,4.5)<.85*mean(shaft,2.4,4.5),'the pair\'s gap darker than its shafts, so they read as two');
 const ringY=(r:number)=>A.spring+r;// over the crown
 assert.ok(at(open,ringY(o+A.ring.band/2))>1.1*at(open,ringY(o+A.ring.band+A.ring.groove/2)),'the ring\'s pale band over its dark groove');
 // pass 3: stained under the string course (darker than the wall over it), no grid of dark joints
 {const top=A.string[0]+A.string[1];assert.ok(mean(gap+.01,A.string[0]-.25,A.string[0]-.05)<.93*mean(gap+.01,top+.1,top+.3),'stained under the string course, against the clean wall over it');}
 {const blk=at(open,3.075,true,.0005),jt=at(open,3.001,true,.0005);assert.ok(jt>.88*blk,`a bed joint ${jt.toFixed(3)} only a little under its stone ${blk.toFixed(3)}`);}
 assert.equal(at(open,3,false),9,'the outer face');assert.equal(at(open,A.top+.1),9,'the cornice');
 const tones=Array.from({length:60},(_,i)=>at(gap+.7+3*i,7.2));const spread=Math.max(...tones)-Math.min(...tones);assert.ok(spread>.04&&spread<.16,`the blocks vary, evenly (pass 2, R-wv1-b2's low contrast): ${spread.toFixed(3)}`);
});

test('W42 wall night: the spill rises from the foot and fades above the lamps, never to nothing',()=>{
 const N=WAVERLEY_W42_WALL_NIGHT;
 assert.equal(N.taps.length,N.weight.length);assert.ok(N.weight.every((w,i)=>i===0||w<=N.weight[i-1]!)&&N.weight.at(-1)!<N.weight[0]!,'the nearer floor weighs no less (pass 3b: two taps under the lamp row), the far row least');
 assert.ok(w42WallRise(WAVERLEY_W42_WALL.top)<=.2,'pass 3: the pools\' light at the cornice a fifth of the foot\'s or less');
 assert.equal(w42WallRise(0),1);assert.ok(w42WallRise(6)<1&&w42WallRise(6)>N.rise[2]);assert.ok(Math.abs(w42WallRise(20)-N.rise[2])<1e-9);
});

const scene=buildWaverleyScene({lighting:false}),glow=createWaverleyGlow(scene.group);
after(()=>{glow.dispose();scene.dispose();});
test('W42 wall night program: after dark only, reading the platform pools, on the station face only',()=>{
 const m=(scene.group.getObjectByName('waverley-gable-wall') as THREE.Mesh).material as THREE.Material;
 glow.setLevel(0);const day=compile(m);glow.setLevel(1);const night=compile(m);glow.setLevel(0);
 assert.ok(day.fragmentShader.includes('// waverley-wall-w42-begin'),'the day arcade');assert.ok(!day.fragmentShader.includes('w42-wall-night'),'no night block by day');
 const s=night.fragmentShader;
 assert.ok(s.indexOf('// waverley-w42-wall-night-begin')>s.indexOf('#include <lights_fragment_end>'),'its block after the lights');
 assert.equal((s.match(/w42Tap\(w42W\.xz/g)??[]).length,9,'nine taps on the floor in front of the face');
 assert.match(s,/1\.0-smoothstep\(0\.3, 0\.6, abs\(w42N\.y\)\)\)\*step\(w42N\.x\*0\.2641\+w42N\.z\*0\.9645, 0\.0\)/,'vertical station faces only');
 const u=night.uniforms as Record<string,THREE.IUniform>;
 assert.ok(u.uW42PoolMap?.value instanceof THREE.Texture,'the paving\'s pool map');assert.ok(u.uW42PoolRect?.value instanceof THREE.Vector4);
});

// Wave 41 fabric (C5; both 9aad319c city baselines, wv-calton-hill-panorama and wv-overview): the far blocks' own window pitch and storey
// height, the far stone's hue band moved to the photo's, each roof its own draw and a per-roof slate tint (web/src/waverley-fabric-w41.ts),
// each run through the GLSL evaluator, and each in its program.
import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {OLD_TOWN_Z} from '../src/waverley-city.ts';
import {CITY_TEXTURES} from '../src/materials.ts';
import {CASTLE_CRAG} from '../src/waverley-city-monuments.ts';
import {WAVERLEY_W40_STONE,waverleyW40StoneCore} from '../src/waverley-fabric-w40.ts';
import {WAVERLEY_W41_PITCH,waverleyW41PitchCore,w41RoofKey,WAVERLEY_W41_ROOFS,waverleyW41RoofsCore} from '../src/waverley-fabric-w41.ts';
import {Glsl} from './glsl.ts';

const tile=CITY_TEXTURES.stone.tile[1];
/** The pitch on a map UV `uv` of a face whose top is `top` storeys, block id `id` (fabricAge.z), `dist` m off, `soot` 0 off the fabric. */
const pitch=(o:{uv:[number,number];top:number;id:number;dist:number;soot?:number}):number[]=>{
 const vars:Record<string,unknown>={vMapUv:[...o.uv],vFabricAge:[o.top*tile,o.soot??.5,o.id],vViewPosition:[0,0,o.dist]};
 return new Glsl('').run(waverleyW41PitchCore(tile),{vars:vars as never}).w41P as number[];};

test('W41 C5: far off, each block has its own bay pitch and storey height (the spread both ways), the head stays at the face\'s top',()=>{
 const ids=Array.from({length:40},(_,i)=>(i+.5)/40/5.13); // the block's dressing draw is fract(id * 5.13)
 const sx=ids.map(id=>pitch({uv:[10,2],top:6,id,dist:600})[0]!/10).sort((a,b)=>a-b);
 const sy=ids.map(id=>{const p=pitch({uv:[0,2],top:6,id,dist:600});return (6-p[1]!)/(6-2);}).sort((a,b)=>a-b);
 const p=(a:number[],q:number)=>a[Math.floor(q*(a.length-1))]!;
 assert.ok(p(sx,.1)<.85&&p(sx,.9)>1.2,`bays per metre p10/90 ${p(sx,.1).toFixed(2)}/${p(sx,.9).toFixed(2)} of BASE's`);
 assert.ok(p(sy,.1)<.92&&p(sy,.9)>1.12,`storeys per metre p10/90 ${p(sy,.1).toFixed(2)}/${p(sy,.9).toFixed(2)} of BASE's`);
 for(const id of ids)assert.ok(Math.abs(pitch({uv:[3.3,6],top:6,id,dist:600})[1]!-6)<1e-9,'the top row stays at the top');
 // the faces of one block agree: the face id is one of five steps of 1 / 5.13 about the block's draw
 const id=.123/5.13,a=pitch({uv:[10,2],top:6,id,dist:600}),b=pitch({uv:[10,2],top:6,id:id+3/5.13,dist:600});
 assert.ok(Math.abs(a[0]!-b[0]!)<1e-6&&Math.abs(a[1]!-b[1]!)<1e-6,'one block, one pitch');
});

test('W41 C5: near walls, and faces off the fabric (modern, Castle), keep BASE\'s grid',()=>{
 for(const id of [.05,.11,.17]){
  assert.deepEqual(pitch({uv:[10,2],top:6,id,dist:WAVERLEY_W41_PITCH.near[0]-1}),[10,2],'near');
  assert.deepEqual(pitch({uv:[10,2],top:6,id,dist:600,soot:0}),[10,2],'off the fabric');}
});

const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const hue=(c:readonly number[])=>(Math.atan2(Math.sqrt(3)*(c[1]!-c[2]!),2*c[0]!-c[1]!-c[2]!)*180/Math.PI+360)%360;
const sat=(c:readonly number[])=>(Math.max(...c)-Math.min(...c))/Math.max(...c);
test('W41 C5 pass 4: the far stone varies on a yellow-to-grey axis: the most saturated blocks honey, the rest BASE\'s band and never under greyMin (no pink-grey)',()=>{
 const lit=[.33,.3,.25];
 const out=Array.from({length:40},(_,i)=>{const vars:Record<string,unknown>={w40D:[...lit],w40I:lit.map(v=>v*.3),diffuseColor:[.4,.36,.3,1],w40Day:1,w40R:(i+.5)/40,w40On:1,vBounceW:[0,10,OLD_TOWN_Z-100],vViewPosition:[0,0,600]};
  new Glsl('').run(waverleyW40StoneCore(OLD_TOWN_Z,CASTLE_CRAG.box),{vars:vars as never});return vars.w40D as number[];});
 const hs=out.map(hue).sort((a,b)=>a-b),ss=out.map(sat).sort((a,b)=>a-b),p=(a:number[],q:number)=>a[Math.floor(q*(a.length-1))]!;
 assert.ok(p(hs,.5)>=27&&p(hs,.5)<=33.01,`New Town hue p50 ${p(hs,.5).toFixed(1)} in BASE's band`);
 assert.ok(p(ss,.9)>1.4*p(ss,.1),`saturation p10/90 ${p(ss,.1).toFixed(3)}/${p(ss,.9).toFixed(3)}`);
 const med=p(ss,.5);for(const c of out)if(sat(c)<med)assert.ok(hue(c)>=WAVERLEY_W40_STONE.greyMin-.01,`a greyer block ${hue(c).toFixed(1)}/${sat(c).toFixed(3)} not pink`);
 const top=out.filter(c=>sat(c)>=p(ss,.85));assert.ok(top.length>=4&&top.every(c=>hue(c)>=WAVERLEY_W40_STONE.honeyHue-2),`the honey blocks ${top.map(c=>hue(c).toFixed(0)).join(' ')}`);
 for(const c of out)assert.ok(Math.abs(luma(c)-luma(lit))<.002,'its light kept');
});

test('W41 C5: every roof its own draw; on BASE 32,460 of the tops\' 166,624 vertices were plain white and shared one wave-40 draw',()=>{
 const keys=Array.from({length:200},(_,i)=>w41RoofKey(`way/${1000+i}`));
 assert.equal(new Set(keys).size,200);for(const k of keys)assert.ok(k>=0&&k<1);
 const built=buildWaverleyScene({lighting:false});
 try{const g=(built.group.getObjectByName('waverley-building-tops') as THREE.Mesh).geometry,a=g.getAttribute('w41RoofKey'),c=g.getAttribute('color');
  assert.ok(a,'the tops carry w41RoofKey');assert.equal(a.count,g.getAttribute('position').count);
  const s=new Set<number>(),white=new Set<number>();for(let i=0;i<a.count;i++){s.add(a.getX(i));if(c.getX(i)===1&&c.getY(i)===1&&c.getZ(i)===1)white.add(a.getX(i));}
  assert.ok(s.size>1500,`${s.size} roof draws`);assert.ok(white.size>50,`the white roofs ${white.size} draws, not one`);}
 finally{built.dispose();}
});

/** The roof tint on a light `rgb` that wave 40 multiplied by `k` (its colour draw), `kr` wave 40's value on the roof's own draw `r`, `dist` m off. */
const roof=(o:{rgb:readonly number[];k:number;kr?:number;r:number;dist:number;day?:number;x?:number;z?:number}):number[]=>{
 const vars:Record<string,unknown>={w41L:[...o.rgb],w40K:o.k,w40Kr:o.kr??o.k,w41Day:o.day??1,w41R:o.r,vSlateW:[o.x??0,10,o.z??0],vViewPosition:[0,0,o.dist]};
 new Glsl('').run(waverleyW41RoofsCore(CASTLE_CRAG.box),{vars:vars as never});return vars.w41L as number[];};
test('W41 C5: far roofs by day part in slate colour (blue-grey, purple-grey, plain; pass 4: no warm, olive or green) and widen wave 40\'s value; near, night and the Castle as they were',()=>{
 const g=[.2,.2,.2],out=Array.from({length:60},(_,i)=>roof({rgb:g,k:1,r:(i+.5)/60,dist:600}));
 const blue=out.filter(c=>c[2]!>c[0]!*1.1).length,purple=out.filter(c=>c[0]!>c[1]!*1.04&&c[2]!>c[1]!*1.04).length;
 assert.ok(blue>=.15*out.length&&purple>=.15*out.length,`${blue} blue, ${purple} purple of ${out.length}`);
 for(const c of out)assert.ok(c[2]!>=c[1]!-1e-9,'never olive, warm or green: blue at least green');
 for(const c of out)assert.ok(Math.abs(luma(c)-luma(g))<1e-6,'k 1: the tint keeps the light');
 const hi=roof({rgb:g,k:1.1,kr:1.4,r:.9,dist:600});assert.ok(Math.abs(luma(hi)-luma(g)*(1+.4*WAVERLEY_W41_ROOFS.k)/1.1)<1e-6,'wave 40\'s colour value swapped for the roof\'s own, widened');
 for(const o of [{dist:WAVERLEY_W41_ROOFS.near[0]-1},{dist:600,day:0},{dist:600,x:(CASTLE_CRAG.box[0]+CASTLE_CRAG.box[1])/2,z:(CASTLE_CRAG.box[2]+CASTLE_CRAG.box[3])/2}])
  for(const r of [.1,.4,.7])assert.deepEqual(roof({rgb:g,k:1.3,kr:.9,r,...o}).map(v=>+v.toFixed(9)),g,JSON.stringify(o));
});

test('W41 C5: the pitch in the walls\' program before the remap (its macro undefined there), the tint in the slates\'',()=>{
 const built=buildWaverleyScene({lighting:false});
 const shaderOf=(m:THREE.Material)=>{const lib=THREE.ShaderLib.lambert,s={vertexShader:lib.vertexShader,fragmentShader:lib.fragmentShader,uniforms:{}};m.onBeforeCompile(s as never,undefined as never);return s.fragmentShader;};
 try{const of=(name:string)=>shaderOf((built.group.getObjectByName(name) as THREE.Mesh).material as THREE.Material);
  const w=of('waverley-building-walls'),a=w.indexOf('#define vMapUv w41P'),u=w.indexOf('#undef vMapUv'),d=w.indexOf('#define vMapUv fabUv');
  assert.ok(a>0&&a<u&&u<d&&w.indexOf('vec2 fabCell = floor( vMapUv )')>a,'walls');
  const t=of('waverley-building-tops');assert.ok(t.includes('varying float vW41Key')&&t.indexOf('waverley-w41-roofs-begin')>t.indexOf('waverley-w40-roofs-begin')&&t.indexOf('waverley-w40-roofs-begin')>0,'tops');}
 finally{built.dispose();}
});

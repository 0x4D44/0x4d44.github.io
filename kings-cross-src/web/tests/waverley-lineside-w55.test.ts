// Wave 55, lineside (station baselines b6eca342 s1 and s2, S3 and S4): hooded heads with character plates, dressed heads on posts dark until
// an aspect is known, and the open west ramps worn, uneven and off black (waverley-lineside-w55.ts).
import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import {waverleyStationPlan} from '../src/waverley-station-structure.ts';
import {cageMaterial} from '../src/waverley-furniture.ts';
import {Batch} from '../src/materials.ts';
import type {V3} from '../src/materials.ts';
import {createSignals} from '../src/signals.ts';
import type {OverlaySignal} from '../src/signals.ts';
import {waverleyW39DeckGlsl} from '../src/waverley-w39-platforms.ts';
import {waverleyW55Flank,waverleyW55Foot,waverleyW55Heads,waverleyW55RampGlsl,WAVERLEY_W55_EDGE,WAVERLEY_W55_HEAD,WAVERLEY_W55_RAMP_TONE} from '../src/waverley-lineside-w55.ts';

type P2=[number,number];
const data=unpackWaverleyScene(dataFile as never),roof=waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID)!)!;
const ramps=waverleyStationPlan(data,roof,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS).ramps??[];
const d=(p:readonly number[],q:readonly number[])=>Math.hypot(q[0]!-p[0]!,q[1]!-p[1]!);

test('W55 S4: a caged lens has a round-topped hood, its quad\'s corners cut away',()=>{
 const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 cageMaterial().onBeforeCompile(t,undefined as never);const fs=t.fragmentShader,at=fs.indexOf('if (lensR > 1.04 || !gl_FrontFacing) discard;');
 assert.ok(at>fs.indexOf('waverley-w41-signal-begin')&&fs.indexOf('waverley-w41-signal-begin')>0&&at<fs.indexOf('waverley-w41-signal-end'),'in the lens branch');
});

test('W55 S4: the dressed heads: four draws as before; with no known aspect every lens is dark glass by day and night, no red and no glare',()=>{
 const scene=new THREE.Scene(),signal=(id:number,aspects?:4):OverlaySignal=>({id,kinds:['main'],edge:{wayId:1,from:1,to:2,t:.5,point:[id*10,0]},travel:[0,1],side:'left',sideSource:'osm',review:'unreviewed',...(aspects?{aspects}:{})});
 const heads=waverleyW55Heads(),layer=createSignals({attribution:'synthetic',signals:[signal(1),signal(2,4)]},scene,{instanced:true,infer:true,dressed:heads});
 const part=(n:string)=>scene.getObjectByName(n) as THREE.InstancedMesh,c=new THREE.Color();
 const drawn:string[]=[];scene.traverse(o=>{if(o instanceof THREE.Mesh)drawn.push(o.name);});assert.deepEqual(drawn.sort(),['signal-boxes','signal-lamps','signal-posts','signal-upper-lamps']);
 for(const level of [0,1]){layer.setNightLevel(level);
  for(const [n,count]of [['signal-lamps',2],['signal-upper-lamps',1]] as const){assert.equal(part(n).count,count);
   for(let i=0;i<count;i++){part(n).getColorAt(i,c);assert.equal(c.getHex(),WAVERLEY_W55_HEAD.unlit,`${n} ${i} at night level ${level}`);}
   assert.ok(!(part(n).material as THREE.Material).customProgramCacheKey().includes('glare'),`${n}: no glare`);}}
 const dark=new THREE.Color(WAVERLEY_W55_HEAD.unlit);assert.ok(Math.max(dark.r,dark.g,dark.b)<.01,'dark glass, not a grey disc');
 // the domes' shading is neutral: a tinted one showed the dark lens as a faint green aspect after dark (own capture)
 for(const g of [heads.lens,heads.upper]){const a=g.getAttribute('color');assert.ok(a.count>0);for(let i=0;i<a.count;i++)assert.ok(a.getX(i)===a.getY(i)&&a.getY(i)===a.getZ(i)&&a.getX(i)<=1,'neutral');}
 assert.ok(layer.signals().every(s=>s.state==='unknown'),'no aspect is claimed');assert.equal(layer.counts().decoded,0);
 const tris=(g:THREE.BufferGeometry)=>g.getAttribute('position').count/3;
 assert.ok(tris(heads.lens)<=40&&tris(heads.upper)<=40&&tris(heads.box)<=140&&tris(heads.post)<=24,`box ${tris(heads.box)}, lens ${tris(heads.lens)}, post ${tris(heads.post)}`);
 // w55 p1 score: nothing pale on a head's back (a label there passed for a lit lamp); the post well above it
 {const n=heads.box.getAttribute('normal'),c=heads.box.getAttribute('color');let back=0;for(let i=0;i<c.count;i++)if(n.getZ(i)<-.9){back++;assert.ok(c.getY(i)<=.02,`back tone ${c.getY(i)}`);}assert.ok(back>=12);
  const p=heads.post.getAttribute('color');for(let i=0;i<p.count;i++)assert.ok(p.getY(i)>.07,'the post reads');}
 // each lens sits inside a hood that stands out past it
 heads.box.computeBoundingBox();heads.lens.computeBoundingBox();assert.ok(heads.box.boundingBox!.max.z>=heads.lens.boundingBox!.max.z+.1&&WAVERLEY_W55_HEAD.hoodR>WAVERLEY_W55_HEAD.lens);
 layer.dispose();
});

test('W55 S3: each open west ramp ends uneven inside its planned footprint; the others as planned',()=>{
 const west=ramps.filter(r=>r[0][0]<WAVERLEY_W55_EDGE.west);assert.ok(west.length>=5);
 for(const r of ramps){const [a,b,b2,a2]=r,q=waverleyW55Foot(r);if(!west.includes(r)){assert.deepEqual(q,[a,b,b2,a2]);continue;}
  const cut=[d(q[3],a2)/d(a,a2),d(q[2],b2)/d(b,b2)].sort((x,y)=>x-y),F=WAVERLEY_W55_EDGE.foot;
  assert.ok(cut[0]!<1e-9&&cut[1]!>=F[0]-1e-9&&cut[1]!<=F[1]+1e-9,`one corner set back ${cut}`);
  for(const [p,e,o]of [[a,q[3],a2],[b,q[2],b2]] as [P2,P2,P2][])assert.ok(Math.abs(d(p,e)+d(e,o)-d(p,o))<1e-6,'on its own flank');}
});

test('W55 S3: a west flank\'s stones vary in width and tone, some gone, a warm buff; whole slabs',()=>{
 const run=(x:number)=>{const b=new Batch({colored:true,uv:true});waverleyW55Flank(b,[x,0],[x-26,0],(o,y,s):V3=>[o[0],y,o[1]+s],{deck:1,ground:0,slab:.9,width:.3,color:[1,1,1]});return b;};
 const w=run(-100),n=Math.round(26/.9),quads=w.count/4;assert.ok(quads<Math.ceil(n/2)&&quads>n/2*.6,`${quads} pieces of ${Math.ceil(n/2)}`);
 const tones=Array.from({length:quads},(_,i)=>w.colors[12*i]!),widths=Array.from({length:quads},(_,i)=>Math.max(...[0,1,2,3].map(j=>w.positions[12*i+3*j+2]!)));
 assert.ok(Math.max(...tones)/Math.min(...tones)>1.2&&Math.max(...widths)-Math.min(...widths)>.1,'uneven');
 for(let i=0;i<w.colors.length;i+=3)assert.ok(w.colors[i]!>w.colors[i+1]!&&w.colors[i+1]!>w.colors[i+2]!&&w.colors[i]!<.8,'warm and dull, not white');
 assert.equal(run(100).count,4,'one piece elsewhere');
});

test('W55 S3: the ramps\' stacked grime ends on a floor, so a foot is no near-black',()=>{
 const g=waverleyW39DeckGlsl(5),line=waverleyW55RampGlsl();assert.ok(g.indexOf(line)>g.indexOf('waverley-w44-ramps-end')&&g.indexOf(line)<g.indexOf('diffuseColor.rgb *= mix(vec3(1.0), w39K, w39Ramp);'),'after the grime, before the albedo');
 // on the model of WAVERLEY_W40_RAMPS (gamma 2.2; 3.6 is the deck): BASE's foot about .3, its concrete 2.2-3.2
 const T=WAVERLEY_W55_RAMP_TONE,l=(k:number)=>Math.pow((T.floor+T.keep*k)/3.6,1/2.2);
 assert.ok(l(.3)>=.5&&l(.3)<=.75,`foot ${l(.3).toFixed(2)} of the deck`);assert.ok(l(2.7)>=.8&&l(2.7)<=.95,`concrete ${l(2.7).toFixed(2)}`);
});

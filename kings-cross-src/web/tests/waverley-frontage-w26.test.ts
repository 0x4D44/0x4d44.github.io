// Wave 26 frontage (F1, F3, F6; both frontage baselines f3184577, R-wv2-a2, R-wv2-b, R-wv1-a): string courses and dormer shelves with
// their shadows on the street gables, the street fronts warmer by day, the Mound attic sooted with height, the roofscape's heights off
// the street fronts on uneven runs, the lead one material at night and a dim fill on the stack shafts, the pier caps' shadow line, and the two
// east-end defects (the sunlit rod, the half-sunk ball).
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {rgb} from '../src/materials.ts';
import {BALMORAL_COLOURS,BALMORAL_NIGHT_26,BALMORAL_W26_ROOF,BAY_TURRET,BAY_TURRET_BALL,GABLE_BAND_W26} from '../src/waverley-frontage-balmoral.ts';
import {NORTH_PIER,WAVERLEY_REAR_COLUMN_NIGHT} from '../src/waverley-frontage-bridges.ts';
import {BALMORAL_W26,balmoralWarm26,frontagePaint26} from '../src/waverley-frontage-tone.ts';
import {lightWaverleyNight} from '../src/station-weather.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {Glsl,Mat,type Value} from './glsl.ts';

const glsl=new Glsl('');
const block=(s:string,n:string)=>{const b=s.split(`// ${n}-begin`)[1]?.split(`// ${n}-end`)[0];assert.ok(b,n);return b.replace(/^\s*#.*$/gm,'');};
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const stone=rgb(BALMORAL_COLOURS.stone),lead=rgb(BALMORAL_COLOURS.lead);
const I4=()=>new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
let built:ReturnType<typeof buildWaverleyScene>|undefined;
after(()=>built?.dispose());
const scene=()=>built??=buildWaverleyScene({lighting:false});
const shaderOf=(name:string,level=0)=>{WAVERLEY_REAR_COLUMN_NIGHT.level.value=level;const m=scene().group.getObjectByName(name) as THREE.Mesh;
 const s={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 (m.material as THREE.Material).onBeforeCompile(s as never,undefined as never);WAVERLEY_REAR_COLUMN_NIGHT.level.value=0;return s.fragmentShader;};
const paint=()=>{const g=(scene().group.getObjectByName('waverley-frontage-structure') as THREE.Mesh).geometry;
 return {p:g.getAttribute('position'),c:g.getAttribute('color'),n:g.getAttribute('normal')};};
const isC=(c:THREE.BufferAttribute|THREE.InterleavedBufferAttribute,i:number,hex:number)=>{const k=rgb(hex);return Math.abs(c.getX(i)-k[0]!)<1e-3&&Math.abs(c.getY(i)-k[1]!)<1e-3&&Math.abs(c.getZ(i)-k[2]!)<1e-3;};

test('wave 26 F6: by day the street fronts warmer, the Mound faces untouched; the night untouched',()=>{
 const run=(n:number[],sky:number)=>{const vars:Record<string,Value>={diffuseColor:[...stone,1],vNormal:n,viewMatrix:I4(),sky:[sky,sky,sky]};
  glsl.run(block(balmoralWarm26('1.0'),'balmoral-warm-26').replaceAll('hemisphereLights[0].skyColor','sky'),{vars});return (vars.diffuseColor as number[]).slice(0,3);};
 const north=run([0,0,-1],.7),west=run([-1,0,0],.7);
 // main f3184577: east end wall median MEASURED (98,84,74), b/r 0.76; R-wv2-a2's shaded face a warmer red-brown
 assert.ok(north[2]!/north[0]!<.85*stone[2]!/stone[0]!,`the street front redder (b/r ${(north[2]!/north[0]!).toFixed(3)})`);
 assert.ok(Math.abs(luma(north)/luma(stone)-1)<.06,'about the same lightness');
 assert.deepEqual(west,stone,'the Mound face kept');assert.deepEqual(run([0,0,-1],.05),stone,'the night kept');
});

test('wave 26 F6: by day the Mound faces\' attic paint darker with height; under the cornice, the street fronts and the tower untouched',()=>{
 const P=10,A=BALMORAL_W26.attic,run=(ps:[number,number],n:number[],h:number,sky=.7)=>{const vars:Record<string,Value>={diffuseColor:[...stone,1],vPaintStone:ps,vNormal:n,viewMatrix:I4(),
  cameraPosition:[0,P+h,0],vViewPosition:[0,0,0],sky:[sky,sky,sky]};glsl.run(block(frontagePaint26(P),'frontage-26').replaceAll('hemisphereLights[0].skyColor','sky'),{vars});return (vars.diffuseColor as number[]).slice(0,3);};
 assert.ok(Math.abs(luma(run([-1,0],[-1,0,0],A.to+1))/luma(stone)-A.dark)<1e-3,'the stack tops at the dark share');
 const mid=luma(run([-1,0],[0,0,1],(A.from+A.to)/2))/luma(stone);assert.ok(mid<1&&mid>A.dark,'graded, not a band');
 assert.deepEqual(run([-1,0],[-1,0,0],20),stone,'under the cornice kept');
 assert.deepEqual(run([-1,0],[0,0,-1],A.to+1),stone,'the street fronts kept');
 assert.deepEqual(run([-1,2],[-1,0,0],A.to+1),stone,'the tower kept');
 assert.deepEqual(run([-1,0],[-1,0,0],A.to+1,.05),stone,'the night kept');
});

test('wave 26: the day rules in the day programs only, the night rule in the night program only',()=>{
 const day=shaderOf('waverley-frontage-structure'),night=shaderOf('waverley-frontage-structure',.5);
 for(const tag of ['balmoral-warm-26','frontage-26']){assert.ok(day.includes(`// ${tag}-begin`),tag);assert.ok(!night.includes(`// ${tag}-begin`),`${tag} not at night`);}
 const fd=shaderOf('waverley-balmoral-facade'),fn=shaderOf('waverley-balmoral-facade',.5);
 assert.ok(fd.includes('// balmoral-warm-26-begin')&&!fn.includes('balmoral-warm-26'),'the facade by day only');
 assert.ok(!day.includes('balmoral-night-26'),'no night rule by day');
});

test('wave 26 night: the lead outside the crown at least the crown\'s cool grey; the stack shafts a dim fill, the gables their flood alone',()=>{
 const b=scene();const undo=lightWaverleyNight(b.group,.60),glow=createWaverleyGlow(b.group);glow.setLevel(1);
 try{
  const code=block(shaderOf('waverley-frontage-structure'),'balmoral-night-26');
  const run=(col:readonly number[],ps:[number,number],h:number,e:number[]=[0,0,0],uv:[number,number]=[.3,.4])=>{const vars:Record<string,Value>={trimZone:1,trimHeight:h,crown:0,vColor:[...col],diffuseColor:[...col,1],
   vPaintStone:ps,vBalmoralTrimUv:uv,uStationLampLevel:1,totalEmissiveRadiance:e};glsl.run(code,{vars});return vars.totalEmissiveRadiance as number[];};
  // main f3184577: the North Bridge onion MEASURED (19,18,21), unlit, against the crown's (70,77,98)
  const ld=run(lead,[0,0],30);
  assert.ok(ld[2]!>ld[0]!&&luma(ld)>=luma(BALMORAL_NIGHT_26.lead)-1e-6,'a cool lead grey');
  // main f3184577: the stacks flat grey-blue cut-outs, MEASURED (34,32,38) at Mound x 230-500 y 120-180
  const near=(a:number[],b:readonly number[])=>a.every((v,i)=>Math.abs(v-b[i]!)<1e-6);
  const st=run(stone,[-1,0],34);assert.ok(near(st,BALMORAL_NIGHT_26.spill)&&luma(st)>0,'a dim fill on the stack');
  // pass 2 (the w26 frontage p1 HOLD): p1's warm spill on all the stone over the cornice lifted the stacks to the floodlit gables' tone,
  // Mound x 440-500 y 120-180 MEASURED (73,61,55) against (73,61,52); the fill is not warm, and dim beside a flood
  const sp=BALMORAL_NIGHT_26.spill;assert.ok(sp[0]<=sp[2]*1.2&&Math.max(...sp)<.012,'the fill neither warm nor bright');
  assert.deepEqual(run(stone,[-1,0],34,[0,0,0],[0,0]),[0,0,0],'a gable (no roofline UV) gets no fill: its flood alone');
  assert.deepEqual(run(stone,[-1,1],34),[0,0,0],'the stacks the tower-foot flood lights keep that light');
  assert.deepEqual(run(stone,[-1,2],34),[0,0,0],'the tower keeps its own light');
  assert.deepEqual(run(stone,[-1,0],30),[0,0,0],'under the mansard\'s foot the floods\' own');
 }finally{glow.setLevel(0);glow.dispose();undo();}
});

test('wave 26 F1: courses with their shadows across the street gables and under the street dormers\' pediments',()=>{
 const {p,c,n}=paint(),G=GABLE_BAND_W26,fr=scene().group.getObjectByName('waverley-frontage')!.userData.frontage,P=fr.P as number;
 // a band's shadow: an upright quad in the frieze's shade, G.shadow tall, facing a street (north or east), over the cornice
 const tops=new Set<string>();
 for(let i=0;i<p.count;i+=4){if(!isC(c,i,BALMORAL_COLOURS.frieze)||p.getY(i)<P+26)continue;const nx=n.getX(i),nz=n.getZ(i);if(!(nz<-.8||nx>.8))continue;
  const ys=[0,1,2,3].map(k=>p.getY(i+k));if(Math.abs(Math.max(...ys)-Math.min(...ys)-G.shadow)<1e-3)tops.add(`${p.getX(i).toFixed(1)},${p.getZ(i).toFixed(1)},${Math.max(...ys).toFixed(2)}`);}
 assert.ok(tops.size>=8,`${tops.size} course shadows on the street gables and dormers`);
});

test('wave 26 F1: off the street fronts the stacks stand at several heights, every can under the night roofline rule; three canted heads',()=>{
 const fr=scene().group.getObjectByName('waverley-frontage')!.userData.frontage,P=fr.P as number,{p,c}=paint();
 const cans:number[]=[];for(let i=0;i<p.count;i++)if(isC(c,i,0x7a6a5c))cans.push(p.getY(i));
 assert.ok(Math.max(...cans)<=P+39.4+1e-6,`the highest can at P+${(Math.max(...cans)-P).toFixed(2)}`);
 assert.ok(BALMORAL_W26_ROOF.ceiling+1.05<=39.4,'the ceiling holds the cans under the roofline rule');
 for(const r of [BALMORAL_W26_ROOF.pair,BALMORAL_W26_ROOF.behind,BALMORAL_W26_ROOF.south])assert.ok(new Set(r).size===r.length&&r.length>=5,'a run of five distinct steps');
 assert.equal(new Set(BALMORAL_W26_ROOF.canted.map(h=>h.join())).size,3,'three different heads');
});

test('wave 26 defects: the bay turrets\' balls on a slim necking; a plain-shouldered bay gable shades its edges as its face',()=>{
 const B=BAY_TURRET_BALL,widest=Math.max(...B.ball.map(q=>q[0]));
 // main f3184577: the ball 0.32 m round over a 0.2 m necking, its lower half a short cone (east end x 782-787 y 360-365)
 assert.ok(B.neck<=.4*widest,'the necking under 0.4 of the ball');
 assert.ok(B.ball.every(q=>q[1]<BAY_TURRET.tip-BAY_TURRET.ring),'under the tip');
 // main f3184577: the shoulder's sloped edges lit by the sun (normal y 0.33-0.72) across its stack, east end x 796-806 y 344-357
 const {p,c,n}=paint(),fr=scene().group.getObjectByName('waverley-frontage')!.userData.frontage;
 const bay=(fr.hotel.bayGables as {x:number;z:number;apex:number}[]).find(q=>Math.abs(q.x-38.35)<.5&&Math.abs(q.z+127.3)<.5);
 assert.ok(bay,'the Princes Street bay gable at x 38.4');
 let up=0;for(let i=0;i<p.count;i++)if(isC(c,i,BALMORAL_COLOURS.stone)&&Math.abs(p.getY(i)-(bay!.apex-1.0))<1.2&&Math.hypot(p.getX(i)-bay!.x,p.getZ(i)-bay!.z)<2.6
  &&n.getY(i)>.25&&n.getY(i)<.8&&Math.abs(n.getX(i))>.5)up++;
 assert.equal(up,0,'no sunlit sloped edge on its head');
});

test('wave 26 F3: under each pier cap a dark shadow line on the shaft, the cap a little lighter',()=>{
 const fr=scene().group.getObjectByName('waverley-frontage')!.userData.frontage,{p,c}=paint();
 for(const pier of fr.northBridge.piers as {vertices:readonly [number,number]}[]){let k=0;
  for(let i=pier.vertices[0];i<pier.vertices[1];i++)if(isC(c,i,NORTH_PIER.capShadowColour))k++;
  assert.ok(k>=8,`${k} shadow vertices on the pier`);}
 assert.ok(luma(rgb(NORTH_PIER.capShadowColour))<luma(rgb(NORTH_PIER.capStone)),'darker than the cap');
 assert.ok(NORTH_PIER.capShadow>=.1&&NORTH_PIER.capShadow<=.2,'1-2 px at the near pier');
 // main f3184577: capLean 0.3, the cap's face luminance 55 against the shaft's 56
 assert.ok(NORTH_PIER.capLean>.3&&NORTH_PIER.capLean<NORTH_PIER.lean,'a little lighter, under the shaft\'s 0.5');
 void p;
});

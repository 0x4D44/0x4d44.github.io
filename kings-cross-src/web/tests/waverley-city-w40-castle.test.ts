// Waverley wave 40, city (C6): the far hill without pale streaks (waverley-backdrop.ts BACKDROP_BREAKUP) and the Castle crag's night
// flood in pools from its lamps (waverley-castle-w40.ts).
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {CASTLE_ROCK_LAMPS} from '../src/waverley-castle-w40.ts';
import {BACKDROP_BREAKUP} from '../src/waverley-backdrop.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {lightWaverleyNight} from '../src/station-weather.ts';
import {Glsl} from './glsl.ts';

const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const compile=(root:THREE.Object3D,name:string)=>{const m=root.getObjectByName(name) as THREE.Mesh;assert.ok(m,name);
 const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 (m.material as THREE.Material).onBeforeCompile(sh as never,undefined as never);return sh.fragmentShader;};
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;

test('W40 C6: no far field veiled past the haze\'s own amount, the fine field noise quiet',()=>{
 const B=BACKDROP_BREAKUP;
 // b3b73706: veil .8-1.2 (the light fields hazed toward the sky in long pale streaks), the fine noise at .33
 assert.ok(B.veil[1]<=1&&B.veil[1]-B.veil[0]<=.16,`veil ${B.veil}`);
 assert.ok(B.fineK<=.2,`fine ${B.fineK}`);
 assert.ok(compile(scene.group,'waverley-backdrop-ground').includes(`${(1-B.fineK).toFixed(3)} * cragNoise( vec3( vCragW.x, 0.0, vCragW.z ) / ${B.farPatch.toFixed(3)} )`),'the field weights in the program');
});

// (the day scrub pass went back to b3b73706's CASTLE_VEG at the end of wave 40: the p3 landing scorer read it as thin dark staining;
// it carries to wave 41)

test('W40 C6 night: the crag\'s flood in pools from its lamps; the curtain and the summit untouched; night only',()=>{
 assert.ok(!compile(scene.group,'waverley-castle-crag').includes('castle-rock-lamps'),'not in the day program');
 const local=buildWaverleyScene({lighting:false}),undo=lightWaverleyNight(local.group,.6),glow=createWaverleyGlow(local.group);glow.setLevel(1);
 try{
  const body=(name:string)=>{const src=compile(local.group,name),a=src.indexOf('// castle-wash-begin');return src.slice(src.indexOf('\n',a),src.indexOf('// castle-wash-end',a)).replace(/^\s*#.*$/gm,'');};
  for(const name of ['waverley-city-monuments','waverley-building-walls'])assert.ok(!body(name).includes('castle-rock-lamps'),`${name} keeps its wash`);
  const crag=body('waverley-castle-crag'),g=new Glsl('');assert.ok(crag.includes('castle-rock-lamps'));
  const run=(x:number,y:number,src=crag,z=355)=>{const vars={vStationLampWorld:[x,y,z],vStationLampNormal:[.64,0,-.75],diffuseColor:[.3,.3,.3,1],totalEmissiveRadiance:[0,0,0],uStationLampLevel:1,uStationLampFog:0,fogNear:-17,fogFar:2200,vFogDepth:600};g.run(src,{vars});return luma(vars.totalEmissiveRadiance as number[]);};
  // b3b73706's wash: the block without the lamps (its 56 m and 31 m sine pools across the face read as even at the castle view)
  const a=crag.indexOf('// castle-rock-lamps'),bare=crag.slice(0,a)+crag.slice(crag.indexOf('}',a)+1);
  const L=CASTLE_ROCK_LAMPS,S=L.spacing,x0=L.at-.35*355;
  // the flood over b3b73706's at 24 points a lamp spacing, across four lamps
  const ratio=(y:number)=>Array.from({length:96},(_,k)=>{const x=x0-S/2+k*S/24;return run(x,y)/run(x,y,bare);});
  for(const y of [40,44]){const r=ratio(y);assert.ok(Math.max(...r)>=1.4&&Math.min(...r)<=.15,`at ${y} m: x${Math.min(...r).toFixed(2)}-x${Math.max(...r).toFixed(2)}`);}
  // the cone narrow at the foot, wider up the face, the gaps closed under the wall (landing pass 3)
  const lit=(y:number)=>ratio(y).filter(v=>v>.5).length;assert.ok(lit(62)>=1.5*lit(38),`lit points: ${lit(38)} at 38 m, ${lit(62)} at 62 m`);
  const top=ratio(62);assert.ok(Math.min(...top)>=.5*Math.max(...top),'no gap under the wall');
  // carry-over: not an even row (the p3 scorer's arches): the four lamps' peaks differ, and so do the gaps between them
  const foot=ratio(40),peaks=[0,1,2,3].map(i=>Math.max(...foot.slice(24*i,24*i+24)));
  assert.ok(Math.max(...peaks)>=1.15*Math.min(...peaks),`peaks ${peaks.map(v=>v.toFixed(2))}`);
  assert.ok(run(-640,52)>.1,'the rock under the walls lit (the round-7 sample at x -640)');
  // pass 3: a green albedo on the rock takes less of the flood (the lit scrub read lime-yellow under the amber), the foot's lawn not
  const tint=(y:number,c:number[])=>{const vars={vStationLampWorld:[x0,y,355],vStationLampNormal:[.64,0,-.75],diffuseColor:[...c,1],totalEmissiveRadiance:[0,0,0],uStationLampLevel:1,uStationLampFog:0,fogNear:-17,fogFar:2200,vFogDepth:600};g.run(crag,{vars});return luma(vars.totalEmissiveRadiance as number[])/luma(c);};
  const grey=[.3,.3,.3],green=[.15,.2,.08];
  const rel=(y:number)=>tint(y,green)/tint(y,grey);
  assert.ok(rel(50)<=.6*rel(30),`scrub against rock: ${rel(50).toFixed(3)} on the rock at 50 m, ${rel(30).toFixed(3)} below its foot at 30 m (as before)`);
 }finally{glow.dispose();undo();local.dispose();}
});

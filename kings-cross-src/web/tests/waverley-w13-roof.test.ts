// Wave 13, station roof (station baseline 30f13284, S1 "what blocks 9"): quieter, denser cassette bars, round heads on the far arcade
// bays seen from North Bridge, and each bay's night glow held to the roof's end.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {DERIVATIVES,Glsl,Mat} from './glsl.ts';
import {addArcadeFarHeads,WAVERLEY_ROOF_TRANSOM_GLINT,WAVERLEY_W12_CASSETTE_BARS,WAVERLEY_W13_ARCADE_FAR} from '../src/waverley-roof.ts';
import {WAVERLEY_GABLE_FACE} from '../src/waverley-station-textures.ts';
import {readFileSync} from 'node:fs';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import {WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import {waverleyStationPlan,waverleyStructureBatches} from '../src/waverley-station-structure.ts';
import * as night from '../src/waverley-night.ts';

const compile=(m:THREE.Material)=>{const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,{} as THREE.WebGLRenderer);return t;};

test('W13 S1: the cassette bars and the transoms\' glint about half as bright over the pane, the cross bars denser',()=>{
 const B=WAVERLEY_W12_CASSETTE_BARS,T=WAVERLEY_ROOF_TRANSOM_GLINT;
 assert.ok(B.lift<=.25&&B.mullion<.6&&B.mullion>=.3,`bars ${B.lift} every ${B.transom}, mullions every ${B.mullion}`);
 assert.ok(T.cap<=.05&&T.gain<=.3,`glint ${T.gain} capped at ${T.cap}`);
});

test('W13 S1: the far arcade bays keep their dark only in the round heads, under paler courses; near bays and the inner face keep the map',()=>{
 const A=WAVERLEY_W13_ARCADE_FAR,F=WAVERLEY_GABLE_FACE,m=new THREE.MeshLambertMaterial();addArcadeFarHeads(m);
 const block=compile(m).fragmentShader.split('// waverley-arcade-far-begin')[1]!.split('// waverley-arcade-far-end')[0]!.replace(/^\s*#.*$/gm,'');
 const code=new Glsl('').snippet(block),V=new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
 const run=(texel:number,y:number,{inward=false,width=.4}={})=>{const n=inward?[-F.out[0],0,-F.out[1]]:[F.out[0],0,F.out[1]];DERIVATIVES.width=width;
  const vars:Record<string,unknown>={normal:n,viewMatrix:V,vMapUv:[2.5,y/A.height],diffuseColor:[texel,texel,texel,1]};
  try{code({vars:vars as never});}finally{DERIVATIVES.width=.002;}
  return (vars.diffuseColor as number[])[0]!;};
 // Far (a pixel spans 0.4 of a bay): an opening's dark texel below `deep` lifted to the recess tone; in the head it stays dark; a pale
 // pier texel is left as it is; the cornice and springing course bands paler.
 assert.ok(Math.abs(run(.1,4.8)-A.stone[0]*A.recess)<1e-9,`recess ${run(.1,4.8)}`);
 // Re-pinned wave 13 roof B (deliberately; w13 roof p1 score, S1: at native size the heads were 1-2 px slots, not round voids;
 // WAVERLEY_W13_ARCADE_FAR `head`): a void texel in the head is darkened to `head` of the map now (was kept as the map), same exactness.
 assert.ok(Math.abs(run(.1,A.deep+.3,{width:.25})-.1*A.head)<1e-9,'the head keeps its dark, darker (a bay over 4 px: WAVERLEY_W13_ARCADE_FAR headFade)');
 assert.equal(run(.6,4.8),.6,'the pier keeps its stone');
 assert.ok(Math.abs(run(.5,7.8)-.5*A.course)<1e-9&&Math.abs(run(.5,6.35)-.5*A.course)<1e-9,'courses lifted');
 assert.ok(A.course>1&&A.recess*A.stone[0]>.3&&A.deep<6.3,'paler courses, a mid recess, the head from below the springing');
 // Near (a pixel a fiftieth of a bay) and inside the station: the painted arcade, untouched.
 assert.equal(run(.1,4.8,{width:.02}),.1,'near bays keep the map');
 assert.equal(run(.1,4.8,{inward:true}),.1,'the face toward the station keeps the map');
});

test('W13 S1 night: past the last pendant row each bay keeps its light along the ridge to the roof\'s end, under the roof only',()=>{
 const build=(footprint?:unknown)=>{const scene=new THREE.Scene(),group=new THREE.Group();group.name='waverley-roof';group.userData.platformLampHeads=[60,7,20,60,7,31];
  if(footprint)group.userData.roofFootprint=footprint;scene.add(group);
  const top=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshLambertMaterial());top.name='waverley-mapped-roofs';group.add(top);
  const glow=night.createWaverleyGlow(scene);glow.setLevel(1);
  const t=compile(top.material),u=t.uniforms as Record<string,THREE.IUniform>,map=u.uWaverleyRoofLight!.value as THREE.DataTexture,rect=u.uWaverleyRoofRect!.value as THREE.Vector4;
  const {data:cells,width,height}=map.image as {data:Uint8Array;width:number;height:number};
  const raw=(x:number,z:number)=>cells[Math.max(0,Math.min(height-1,Math.floor(z-rect.y)))*width+Math.floor(x-rect.x)]!/255;
  return {raw,dispose:()=>glow.dispose()};};
 // The roof from z -2 to z 46 over the column (a hole over z 6-9 west of x 58, which the column at x 60 misses).
 const roof=build({outer:[[40,-2],[80,-2],[80,46],[40,46]],holes:[[[40,6],[58,6],[58,9],[40,9]]]}),bare=build();
 try{
  const H=night.WAVERLEY_ROOF_BAY_HOLD,core=roof.raw(60,31);
  // 14 m past the end row each way, at least the cut of the core: an even band to the roof's ends.
  for(const z of [31+14,20-14])assert.ok(roof.raw(60,z)>=H.cut*core-1/255,`z ${z}: ${roof.raw(60,z)} against core ${core}`);
  // monotone outward under the roof, so the bay closing finds nothing past the rows to fill
  for(let z=34;z<45;z++)assert.ok(roof.raw(60,z+1)<=roof.raw(60,z)+1e-9,`rises at z ${z}`);
  // off the roof (past its end at z 46) and without a footprint: the map's own fall-off, as before
  for(const z of [48,52,6,45])assert.equal(bare.raw(60,z)<.6*core,true,`bare z ${z}`);
  assert.equal(roof.raw(60,52),bare.raw(60,52),'off the roof');
  // between the rows the map is as it was (W11 test: the gap well under the pools)
  assert.equal(roof.raw(60,25.5),bare.raw(60,25.5));
 }finally{roof.dispose();bare.dispose();}
});

test('W13 S1: the west slot\'s ridge ends facing North Bridge carry the pale gables, with no new triangles',()=>{
 const data=unpackWaverleyScene(JSON.parse(readFileSync(new URL('../src/data/waverley-scene.json',import.meta.url),'utf8')));
 const plan=waverleyStationPlan(data,waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID)),WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
 const {gableCladding,cladding}=waverleyStructureBatches(plan,{detail:true});
 // the slot's south side and the notch's last edge (OSM relation/240040 corners), named here, not read off the constant
 for(const [a,b]of [[[8.9,-33.6],[-77.3,-9.5]],[[-48.2,31.5],[-64.972,36.236]]] as const){const m=[(a[0]+b[0])/2,(a[1]+b[1])/2],P=gableCladding.positions,Q=cladding.positions;
  const near=(X:ArrayLike<number>)=>{let n=0;for(let i=0;i<X.length;i+=3)if(Math.hypot(X[i]!-m[0]!,X[i+2]!-m[1]!)<4)n++;return n;};
  assert.ok(near(P)>=6,`${near(P)} pale gable corners by the edge's middle (${m})`);assert.equal(near(Q),0,'none left in the grey cladding there');}
});

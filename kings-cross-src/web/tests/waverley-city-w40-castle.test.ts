// Waverley wave 40, city (C6): the far hill without pale streaks (waverley-backdrop.ts BACKDROP_BREAKUP), the Castle crag's scrub wider
// with sunlit tops (waverley-w39-castle.ts CASTLE_VEG), and the crag's night flood in pools from its lamps (waverley-castle-w40.ts).
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {CASTLE_VEG} from '../src/waverley-w39-castle.ts';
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
const hue=([r,g,b]:readonly number[])=>{const mx=Math.max(r!,g!,b!),mn=Math.min(r!,g!,b!),d=mx-mn;return mx===g?60*((b!-r!)/d)+120:mx===r?60*(((g!-b!)/d+6)%6):60*((r!-g!)/d)+240;};
const sat=(c:readonly number[])=>(Math.max(...c)-Math.min(...c))/Math.max(...c);

test('W40 C6: no far field veiled past the haze\'s own amount, the fine field noise quiet',()=>{
 const B=BACKDROP_BREAKUP;
 // b3b73706: veil .8-1.2 (the light fields hazed toward the sky in long pale streaks), the fine noise at .33
 assert.ok(B.veil[1]<=1&&B.veil[1]-B.veil[0]<=.16,`veil ${B.veil}`);
 assert.ok(B.fineK<=.2,`fine ${B.fineK}`);
 assert.ok(compile(scene.group,'waverley-backdrop-ground').includes(`${(1-B.fineK).toFixed(3)} * cragNoise( vec3( vCragW.x, 0.0, vCragW.z ) / ${B.farPatch.toFixed(3)} )`),'the field weights in the program');
});

test('W40 C6: the crag\'s cleft scrub wider, a grey olive under the rock\'s own luma',()=>{
 const V=CASTLE_VEG;
 // b3b73706: cleft .28, cleftK .6, clumps over .72; the scrub (64,76,46) under the turf's light, half the rock's luma on screen
 assert.ok(V.cleft[0]>=.34&&V.cleftK>=.8,'wider in the clefts');
 // landing pass 2 (the p1 scorer: hard-edged splotches spread over the faces): placed by cleft, the shaded-face clumps as wave 39's, the edge soft
 assert.ok(V.clumpAt[0]>=.72&&V.scrubEdge>=3*V.edge,'by cleft, soft-edged');
 // MEASURED in memory, R-wv3-a: the crag's green hue 77, saturation .43, 1.13-1.4x the rock's luma
 // (pass 2, MEASURED on the own capture c1: an albedo at saturation .44 rendered at .58, so the albedo sits under the photo's .43)
 // landing pass 3 (the p2 scorer: lime-khaki rims, (161,172,112), brighter than the rock): a grey olive, never over the rock's own luma
 assert.ok(Math.abs(hue(V.scrubLit)-74)<=6&&sat(V.scrubLit)<=.26,`lit scrub ${V.scrubLit}`);
 assert.ok(V.rockK<1,'the scrub under the rock\'s luma');
 for(const name of ['waverley-castle-crag','waverley-ground-cover'])assert.match(compile(scene.group,name),/vegScrub \? min\( [\d.]+, [\d.]+ \* dot\( rock, /,name);
 // landing pass 2: the shade a darker browner olive (hue under the lit top's), the patch darker toward its cleft
 assert.ok(hue(V.scrub)<hue(V.scrubLit)&&luma(V.scrub)<luma(V.scrubLit)&&V.under<1,`shade ${V.scrub}`);
 assert.ok(luma(V.scrubLit)>luma(V.scrub),'lit tops over the shade');
 assert.ok(V.scrubLight[0]>V.lit[0],'the scrub not darkened with the cleft as the turf is');
 for(const name of ['waverley-castle-crag','waverley-ground-cover'])assert.match(compile(scene.group,name),/vec3 scrub = mix\( vec3\([^)]*\), vec3\([^)]*\), scrubTop \)/,name);
});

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
  const L=CASTLE_ROCK_LAMPS,lampX=L.at-.35*355,S=L.spacing;
  for(const y of [40,44]){const on=run(lampX,y)/run(lampX,y,bare),off=run(lampX+S/2,y)/run(lampX+S/2,y,bare);
   assert.ok(on>=1.5&&off<=.15&&on>=10*off,`at ${y} m: x${on.toFixed(2)} on a lamp, x${off.toFixed(2)} between two`);}
  // the cone narrow at the foot, wider up the face, the gaps closed under the wall (landing pass 3)
  assert.ok(run(lampX+S/2,62)/run(lampX+S/2,62,bare)>=.8*run(lampX,62)/run(lampX,62,bare),'no gap under the wall');
  const share=(y:number)=>run(lampX+3*S/8,y)/run(lampX+3*S/8,y,bare);assert.ok(share(62)>=1.5*share(38),`3/8 of a spacing out: ${share(38).toFixed(2)} at 38 m, ${share(62).toFixed(2)} at 62 m`);
  assert.ok(run(-640,52)>.1,'the rock under the walls lit (the round-7 sample at x -640)');
  // pass 3: a green albedo on the rock takes less of the flood (the lit scrub read lime-yellow under the amber), the foot's lawn not
  const tint=(y:number,c:number[])=>{const vars={vStationLampWorld:[lampX,y,355],vStationLampNormal:[.64,0,-.75],diffuseColor:[...c,1],totalEmissiveRadiance:[0,0,0],uStationLampLevel:1,uStationLampFog:0,fogNear:-17,fogFar:2200,vFogDepth:600};g.run(crag,{vars});return luma(vars.totalEmissiveRadiance as number[])/luma(c);};
  const grey=[.3,.3,.3],green=[.15,.2,.08];
  const rel=(y:number)=>tint(y,green)/tint(y,grey);
  assert.ok(rel(50)<=.6*rel(30),`scrub against rock: ${rel(50).toFixed(3)} on the rock at 50 m, ${rel(30).toFixed(3)} below its foot at 30 m (as before)`);
 }finally{glow.dispose();undo();local.dispose();}
});

// Waverley wave 26, city (C3, C6; both city baselines on f3184577): the Castle crag held at R-wv3-a's ratio to its walls, the wall-foot
// scrub only on the east, fewer and larger crowns before the crag, the Scott lawn in the photo's
// hue against a darker path, and the Calton lane's paint stain levelled (web/src/waverley-city.ts CASTLE_BASALT;
// waverley-city-ground.ts ROCK_FOOT_THIN, LAWN_MOWN.east, GARDEN_PATHS, LANE_NEAR).
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import * as C from '../src/waverley-city.ts';
import * as G from '../src/waverley-city-ground.ts';

const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const compile=(m:THREE.Material)=>{const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 m.onBeforeCompile(sh as never,undefined as never);return sh.fragmentShader;};
const fsOf=(name:string)=>{const m=scene.group.getObjectByName(name) as THREE.Mesh|undefined;assert.ok(m,name);return compile(m.material as THREE.Material);};
type Basalt={tone:readonly number[];fill:number;west:number;topFill?:number;crestTone?:number;crestBand?:readonly number[];crestWest?:readonly number[];scrub:{edge?:number;wander?:number;ledgeAt:readonly number[]}};
const B=C.CASTLE_BASALT as unknown as Basalt;

test('W26 C6: the crag at the photo\'s ratio to the walls (albedo and fill kept), west faces less in shade, the bared western crest jointed like the face, the wall-foot scrub east of a clean edge',()=>{
 const l=(t:readonly number[])=>.2126*t[0]+.7152*t[1]+.0722*t[2];
 // re-pinned W27 (deliberately; the wave-27 brief and both city baselines on 1abe832f: the lit crag about half R-wv3-a's, "measure the
 // photo's rock/walls yourself"; MEASURED there .95-1.1 on the lit rock, not .68): the albedo up to the wave-23 bound (luma 110) and the
 // fill held at .9, so the lit rock reads about .9 of the walls; the ratio rule (match the photo's ratios, not its numbers) stands
 assert.ok(l(B.tone)<=110&&B.fill<=.9,`albedo luma ${l(B.tone).toFixed(0)}, fill ${B.fill}: rock/walls near R-wv3-a's lit .95-1.1 (the lead's ratio rule)`);
 assert.ok(B.west>=.5,'the west faces less in shade');
 // pass 2 (landing scorer, w26 p1): no tone or fill keyed to the facet normal on the crest (it drew a band of stretched facets)
 assert.ok(B.topFill===undefined&&B.crestTone!==undefined&&B.crestTone<1&&B.crestTone>=.5&&B.crestBand&&B.crestBand[0]>=48&&B.crestWest,'the crest by height and place');
 assert.ok(B.scrub.edge!==undefined&&B.scrub.edge<=-620&&B.scrub.wander!==undefined&&B.scrub.ledgeAt[1]-B.scrub.ledgeAt[0]<=.05,'a clean scrub edge, crisp clumps (no translucent rim)');
 for(const name of ['waverley-castle-crag','waverley-ground-cover']){const fs=fsOf(name);
  assert.ok(!/smoothstep\( 0\.5, 0\.88, /.test(fs),`${name}: nothing keyed to the facet normal on the crest`);
  assert.match(fs,/ scL \*= smoothstep\( -0\.3, 0\.3, w\.x - -[\d.]+ \+ [\d.]+\*\( castleBasaltNoise\(/,`${name}: the scrub's clean edge`);
  assert.match(fs,/ steepK = max\( steepK, crestJ \);/,`${name}: the crest jointed`);
  assert.match(fs,/rock \*= mix\( 1\.0, [\d.]+, smoothstep\( [\d.]+, [\d.]+, w\.y \) \);/,`${name}: the crest tone, by height`);
  assert.ok(fs.indexOf('float crestJ =')<fs.indexOf('castleBasaltCols( q.z'),`${name}: before the columns are drawn`);}
});


test('W26 C3: before the crag the belt\'s crowns fewer and larger',()=>{
 const H=G.ROCK_FOOT_THIN as unknown as {cragShare?:number;crag:readonly number[]};
 assert.ok(H.cragShare!==undefined&&H.cragShare>=.1&&H.crag[0]>=1&&H.crag[1]>=1.4,'ROCK_FOOT_THIN crag thinning and growth');
});

test('W26 C3: the Scott lawn takes the photo\'s hue at about its value, and the path darker (R-wv3-b\'s lawn/path)',()=>{
 const E=G.LAWN_MOWN.east as unknown as {sat:number;gain?:readonly number[]};
 assert.ok(E.sat>=1&&E.gain&&E.gain[0]>E.gain[1]&&E.gain[2]<1&&E.gain.every(v=>v>.7&&v<1.4),'LAWN_MOWN.east.gain');
 // re-pinned W28 (deliberate; both city baselines on b415d3d0 name the dark Scott path "a flat dark polygon", R-wv3-b's sunlit paths
 // read about the lawn's luma, the shaded one W26 matched at 51): the path a step paler, under the painted paths (W22) and the old .278
 const t=G.GARDEN_PATHS.tone;assert.ok(.2126*t[0]+.7152*t[1]+.0722*t[2]<=.33,'the path paler than W26 but under the painted path');
 assert.ok(fsOf('waverley-ground-cover').includes('mownEast * mownIn ); // W26 C3'),'on the East lawn only');
 // pass 2 (landing scorer, w26 p1: no visible stripes): narrower, crisper bands within W20/W21's pins
 assert.ok(G.LAWN_MOWN.width<=3.5&&G.LAWN_MOWN.soft<=.2,'LAWN_MOWN.width, .soft');
});

test('W26 C6: the Calton lane\'s bare ground levelled toward one tone',()=>{
 const L=G.LANE_NEAR as unknown as {level?:number;even?:number};assert.ok(L.level&&L.even&&L.even>.5&&L.even<=1,'LANE_NEAR.level, .even');
 assert.match(fsOf('waverley-ground-cover'),/crisp \*= mix\( 1\.0, pow\( [\d.]+ \/ max\( L0, 1e-4 \), [\d.]+ \), stLane \*/);
});


test('W26 pass 2: by night the gardens\' paths a touch lighter (night only)',async()=>{
 const N=await import('../src/waverley-night.ts'),{lightWaverleyNight}=await import('../src/station-weather.ts');
 const P=(G.LAWN_NIGHT as unknown as {path?:number}).path;assert.ok(P&&P>0&&P<=1,'LAWN_NIGHT.path');
 assert.ok(!fsOf('waverley-ground-cover').includes('LAWN_NIGHT.path'),'the day program untouched');
 const local=buildWaverleyScene({lighting:false}),undo=lightWaverleyNight(local.group,.6),glow=N.createWaverleyGlow(local.group);glow.setLevel(1);
 try{const m=local.group.getObjectByName('waverley-ground-cover') as THREE.Mesh;assert.match(compile(m.material as THREE.Material),/diffuseColor\.rgb \*= 1\.0 \+ [\d.]+\*gpOn\*uStationLampLevel;/);}
 finally{glow.dispose?.();undo?.();local.dispose();}
});

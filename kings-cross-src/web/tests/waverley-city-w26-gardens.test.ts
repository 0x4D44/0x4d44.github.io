// Waverley wave 26, city (C3, C6; both city baselines on f3184577): the Castle crag held at R-wv3-a's ratio to its walls, the wall-foot
// scrub only on the east, a stepped spur at the crag's west end, fewer and larger crowns before the crag, the Scott lawn in the photo's
// hue against a darker path, and the Calton lane's paint stain levelled (web/src/waverley-city.ts CASTLE_BASALT, CRAG_WEST_STEPS;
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
type Basalt={tone:readonly number[];fill:number;west:number;topFill?:number;crestTone?:number;crestBand?:readonly number[];scrub:{east?:readonly number[]}};
const B=C.CASTLE_BASALT as unknown as Basalt;

test('W26 C6: the crag at the photo\'s ratio to the walls (albedo and fill kept), west faces less in shade, the bared crest held under the walls, the wall-foot scrub east only',()=>{
 const l=(t:readonly number[])=>.2126*t[0]+.7152*t[1]+.0722*t[2];
 assert.ok(l(B.tone)<95&&B.fill<=.9,`albedo luma ${l(B.tone).toFixed(0)}, fill ${B.fill}: rock/walls held near R-wv3-a's .68 (the lead's ratio rule)`);
 assert.ok(B.west>=.5,'the west faces less in shade');
 assert.ok(B.topFill!==undefined&&B.topFill<=.5&&B.crestTone!==undefined&&B.crestTone<1&&B.crestBand&&B.crestBand[0]>=48,'the up-facing crest kept under the walls');
 assert.ok(B.scrub.east&&B.scrub.east[0]<B.scrub.east[1]&&B.scrub.east[1]<=-610,'the ledge scrub gate east of the western walls');
 for(const name of ['waverley-castle-crag','waverley-ground-cover']){const fs=fsOf(name);
  assert.match(fs,/fillK \*= mix\( 1\.0, [\d.]+, smoothstep\( 0\.5, 0\.88, \( vec4\( normal, 0\.0 \) \* viewMatrix \)\.y \) \);/,`${name}: the up-facing fill cut`);
  assert.match(fs,/ scL \*= smoothstep\( -[\d.]+, -[\d.]+, w\.x \);/,`${name}: the scrub gate`);
  assert.match(fs,/rock \*= mix\( 1\.0, [\d.]+, smoothstep\( 0\.5, 0\.88, n\.y \)\*smoothstep\( [\d.]+, [\d.]+, w\.y \) \);/,`${name}: the crest tone`);}
});

test('W26 C1/C6: a stepped spur off the crag\'s west end, its treads falling westward',()=>{
 const S=(C as unknown as {CRAG_WEST_STEPS?:typeof C.CRAG_WEST_STEPS}).CRAG_WEST_STEPS;assert.ok(S,'CRAG_WEST_STEPS');
 for(let k=1;k<S.steps.length;k++)assert.ok(S.steps[k][0]<S.steps[k-1][0]&&S.steps[k][1]<S.steps[k-1][1]-5,'each tread west of and lower than the last');
 const m=scene.group.getObjectByName('waverley-castle-crag') as THREE.Mesh,p=m.geometry.getAttribute('position');
 // the spur's north end (the face the frozen view sees, MEASURED on f3184577: the crag's corner there drops as one slab): the highest
 // point in each 3 m west of its top falls westward
 const top=new Map<number,number>();for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);if(Math.abs(z-S.z[0])>.01||x>S.top[0]+.5)continue;const b=Math.floor((S.top[0]+.5-x)/3);top.set(b,Math.max(top.get(b)??-1e9,p.getY(i)));}
 assert.ok(top.size>=3,`a stepped north end (${top.size} bands)`);
 const ys=[...top].sort((a,b)=>a[0]-b[0]).map(([,y])=>y);assert.ok(ys[0]>ys.at(-1)!+10,`falling westward ${ys.map(y=>y.toFixed(0))}`);
});

test('W26 C3: before the crag the belt\'s crowns fewer and larger',()=>{
 const H=G.ROCK_FOOT_THIN as unknown as {cragShare?:number;crag:readonly number[]};
 assert.ok(H.cragShare!==undefined&&H.cragShare>=.1&&H.crag[0]>=1&&H.crag[1]>=1.4,'ROCK_FOOT_THIN crag thinning and growth');
});

test('W26 C3: the Scott lawn takes the photo\'s hue at about its value, and the path darker (R-wv3-b\'s lawn/path)',()=>{
 const E=G.LAWN_MOWN.east as unknown as {sat:number;gain?:readonly number[]};
 assert.ok(E.sat>=1&&E.gain&&E.gain[0]>E.gain[1]&&E.gain[2]<1&&E.gain.every(v=>v>.7&&v<1.4),'LAWN_MOWN.east.gain');
 const t=G.GARDEN_PATHS.tone;assert.ok(.2126*t[0]+.7152*t[1]+.0722*t[2]<=.23,'the path darker (was .278)');
 assert.ok(fsOf('waverley-ground-cover').includes('mownEast * mownIn ); // W26 C3'),'on the East lawn only');
});

test('W26 C6: the Calton lane\'s bare ground levelled toward one tone',()=>{
 const L=G.LANE_NEAR as unknown as {level?:number;even?:number};assert.ok(L.level&&L.even&&L.even>.5&&L.even<=1,'LANE_NEAR.level, .even');
 assert.match(fsOf('waverley-ground-cover'),/crisp \*= mix\( 1\.0, pow\( [\d.]+ \/ max\( L0, 1e-4 \), [\d.]+ \), stLane \*/);
});

test('W26 C1/C6: the spur\'s north end stands as a face showing the steps',()=>{
 const S=C.CRAG_WEST_STEPS,m=scene.group.getObjectByName('waverley-castle-crag') as THREE.Mesh,p=m.geometry.getAttribute('position');
 let face=0;for(let i=0;i<p.count;i++)if(Math.abs(p.getZ(i)-S.z[0])<.01&&p.getX(i)<=S.steps[0][0]+1&&p.getY(i)>S.steps.at(-1)![1]-2)face++;
 assert.ok(face>=3,`the north end's step profile stands (${face} points)`);
});

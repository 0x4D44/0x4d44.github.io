// Wave 28, platforms and furniture (station baselines b415d3d0 s1 and s2: S3 items 1-2, S4 items 3-4, the Mound trackbed defect, night).
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import {addFlagWear,addGuideWear,addTrackbedWarm,waverleyStructureBatches,waverleyFitClear,waverleyRailPieces,waverleyStationPlan,WAVERLEY_STRUCTURE,WAVERLEY_W27_PAVING,WAVERLEY_W28_PLATFORMS,WAVERLEY_W28_TRACKBED} from '../src/waverley-station-structure.ts';
import {cageTexture,globeMaterial,waverleyFurnitureBatches,waverleyFurniturePlan,waverleyWestCanopies,westCanopyBatch,westCanopyLamps,WAVERLEY_FURNITURE,WAVERLEY_GLOBE,WAVERLEY_W28_CAGE,WAVERLEY_W28_CANOPY_LAMPS,WAVERLEY_W28_PENDANT,WAVERLEY_W8_CANOPY} from '../src/waverley-furniture.ts';
import {WV_PENDANT_HALO_LIFT} from '../src/station-lamps.ts';
import {Batch,rgb} from '../src/materials.ts';
import {WAVERLEY_LEVELS} from '../src/waverley-mesh.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow,WAVERLEY_W28_NIGHT} from '../src/waverley-night.ts';

const D=unpackWaverleyScene(dataFile as never);
const compile=(m:THREE.Material)=>{const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,undefined as never);return t;};
const roof=waverleyStationRoof(D.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID)),plan=waverleyStationPlan(D,roof,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);

test('W28 S3 1: the guidance strip a narrow dark core, its edges lifted to the worn flags and bitten by noise, on its band only',()=>{
 const m=new THREE.MeshLambertMaterial({map:new THREE.Texture()});addGuideWear(m);const fs=compile(m).fragmentShader,E=WAVERLEY_W28_PLATFORMS.edge;
 const a=fs.indexOf('waverley-guide-edge-begin'),b=fs.indexOf('waverley-guide-edge-end');assert.ok(a>fs.indexOf('waverley-guide-wear-end')&&b>a);
 const body=fs.slice(a,b);
 assert.match(body,/if \(vMapUv\.x > 0\.2143\) \{/,'the soffits (u 0) untouched');
 assert.match(body,/float geA = clamp\(\(vMapUv\.x - 0\.2857\) \/ \(1\.0 - 0\.2857\), 0\.0, 1\.0\);/,'across the band (texel 2 to 1)');
 assert.ok(body.includes('discard;')&&body.includes('geNear'),'the edge bitten, faded with distance');
 // the core: at most 1 - core of the band dark at the noise's low, at least core - coreAmp... a narrow line, never the whole band
 assert.ok(E.core>=.2&&E.core+E.coreAmp<=.7&&E.bite<=.3,'a narrow core, the outer part lifted');
 // the lift takes the strip (MEASURED 106,109,105) to about the worn flags beside it (128-131): sRGB x 1.15-1.25 on each channel
 for(const k of E.lift){const s=Math.pow(k,1/2.2);assert.ok(s>1.08&&s<1.25,`lift ${k} -> sRGB x ${s.toFixed(3)}`);}
 assert.ok(E.lift[1]<E.lift[0]&&E.lift[1]<E.lift[2],'the green lifted least (the strip reads a touch green)');
 assert.ok(fs.includes(`reflectedLight.directDiffuse *= 1.0 + ${E.sun.toFixed(4)} * geOuter;`)&&fs.indexOf('geOuter = 1.0 - geLift;')<fs.indexOf('reflectedLight.directDiffuse *= 1.0 +'),'pass 4: the lifted edges take the sun as the paving does');
 assert.ok(E.sun>0&&E.sun<=.5);
 assert.ok(body.includes(`if (1.0 - geEdge > geCore + ${E.cut.toFixed(4)} * ${E.soft.toFixed(4)}) discard;`)&&E.cut<1,'pass 6: past the soft rim the paving shows');
 assert.ok(fs.includes('geOuter *= step(vColor.b, 0.9980);'),'pass 5: the sun share on the open-sky pieces only');
 {const {guide}=waverleyStructureBatches(plan,{detail:true});let open=0,roofed=0;for(let i=0;i<guide.colors.length/3;i++){const b=guide.colors[i*3+2]!;if(Math.abs(b-E.openMark)<1e-6)open++;else if(b===1&&guide.uvs[i*2]!>.2)roofed++;}
  assert.ok(open>0&&roofed>0,`${open} open, ${roofed} roofed strip vertices`);}
 assert.notEqual(m.customProgramCacheKey(),new THREE.MeshLambertMaterial().customProgramCacheKey());
});

test('W28 S3 1-2: a wide, wandering, low-contrast halo beside the strip; the joints lifted back to 1-6% under the flags',()=>{
 const m=new THREE.MeshLambertMaterial({map:new THREE.Texture()});addFlagWear(m,[[[0,0],[10,0]]]);const fs=compile(m).fragmentShader,H=WAVERLEY_W28_PLATFORMS.halo,J=WAVERLEY_W28_PLATFORMS.joint;
 assert.match(fs,/float haloReach = 0\.5500 \+ 0\.8000 \* flagWearNoise\(wp \/ 2\.6000 \+ 83\.1\);/);
 assert.match(fs,/abs\(coperD - 2\.2700\)/,'centred on the strip (2.17-2.37 m)');
 assert.ok(H.dark<=.12&&H.reach[1]>=1&&H.low<=.5,'low contrast, wide, broken');
 // wave 27's pinned .14 stays; the lift on its own line after it
 const k=fs.indexOf('diffuseColor.rgb *= 1.0 - 0.1400 * jointLine * jointNear;'),l=fs.indexOf('diffuseColor.rgb *= 1.0 + mix(0.0900, 0.1500,');assert.ok(k>0&&l>k);
 const dark=WAVERLEY_W27_PAVING.joint.dark;for(const x of J.lift){const net=1-(1-dark)*(1+x);assert.ok(net>=.01&&net<=.065,`net joint ${net.toFixed(3)}`);}
 const n=new THREE.MeshLambertMaterial();addFlagWear(n);assert.ok(!compile(n).fragmentShader.includes('haloReach'),'no edges, no halo');
});

test('W28 S4 3: the signal cages tall, rising up the girder lattice over the pinned foot and head; the mesh repeats up the face',()=>{
 const fp=waverleyFitClear(waverleyFurniturePlan(waverleyStationPlan(D,roof,WAVERLEY_ROOF_CUTOUTS),waverleyRailPieces(D)),plan,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
 const b=waverleyFurnitureBatches({...fp,clusters:[],trays:[],columnScreens:[],kiosks:[],gates:[],railings:[],hungScreens:[],signs:[],ole:[]}).cages,S=WAVERLEY_STRUCTURE,F=WAVERLEY_FURNITURE;
 const under=S.gutterGirderTop-S.gutterGirderDepth,ys:number[]=[];for(let i=1;i<b.positions.length;i+=3)ys.push(b.positions[i]!);
 assert.ok(Math.abs(Math.max(...ys)-(under+WAVERLEY_W28_CAGE.rise))<1e-6,'the top up the lattice');
 assert.ok(under+WAVERLEY_W28_CAGE.rise<=S.gutterGirderTop-S.chordDepth,'under the top chord');
 assert.ok(F.cageHeight+WAVERLEY_W28_CAGE.rise>=2*F.cageAcross,'taller than twice its width: not a cube');
 assert.ok(Math.min(...ys)>=4.85,'the head over the envelope still');assert.ok(b.triangles<=fp.cages.length*26,'no triangles added');
 let v=0;for(let i=1;i<b.uvs.length;i+=2)v=Math.max(v,b.uvs[i]!);assert.equal(v,WAVERLEY_W28_CAGE.panels);
 assert.equal(cageTexture().wrapT,THREE.RepeatWrapping);
});

test('W28 S4 4: the pendants on longer drops, their night heads and halos following',()=>{
 assert.ok(WAVERLEY_W28_PENDANT.drop>=.4&&WAVERLEY_W28_PENDANT.drop<=.8);
 assert.ok(Math.abs(WAVERLEY_FURNITURE.globeBottom-(4-WAVERLEY_W28_PENDANT.drop))<1e-9);
 // the drop from the tray (rail-relative trayBottom; the deck .915 over the rail) to the shade's top: over a metre now
 const shadeTop=WAVERLEY_LEVELS.platform+WAVERLEY_FURNITURE.globeBottom+WAVERLEY_GLOBE.equator+WAVERLEY_GLOBE.ball;
 assert.ok(WAVERLEY_FURNITURE.trayBottom-shadeTop>=.75,`${(WAVERLEY_FURNITURE.trayBottom-shadeTop).toFixed(2)} m of rod`);
 // the head (lampRim - .02 - drop) stays WV_PENDANT_HALO_LIFT under the globe's centre
 assert.ok(Math.abs(WV_PENDANT_HALO_LIFT-(WAVERLEY_FURNITURE.globeBottom+WAVERLEY_GLOBE.equator-(WAVERLEY_STRUCTURE.lampRim-.02-WAVERLEY_W28_PENDANT.drop)))<1e-9);
});

test('W28 S4 4 pass 2: the clusters by a footbridge keep the old height (in front of its truss in wv-footbridge-p11 otherwise), the rest drop',()=>{
 const fp=waverleyFitClear(waverleyFurniturePlan(waverleyStationPlan(D,roof,WAVERLEY_ROOF_CUTOUTS),waverleyRailPieces(D)),plan,WAVERLEY_FOOTBRIDGE_FOOTPRINTS),P=WAVERLEY_W28_PENDANT;
 const high=fp.clusters.filter(c=>c.high),low=fp.clusters.filter(c=>!c.high);assert.ok(high.length>=4&&low.length>high.length*3,`${high.length} by bridges, ${low.length} dropped`);
 const g=waverleyFurnitureBatches({...fp,trays:[],columnScreens:[],kiosks:[],gates:[],railings:[],hungScreens:[],signs:[],cages:[],ole:[]}).globes;
 let flagged=0;for(let i=0;i<g.uvs.length;i+=2)if(g.uvs[i]!>P.flag/2)flagged++;
 assert.equal(flagged,high.reduce((n,c)=>n+c.heads.length,0)*24,'every face corner of a high globe flagged');
 const m=globeMaterial(),t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;m.onBeforeCompile(t,undefined as never);
 assert.ok(t.vertexShader.includes(`float globeHigh = step( 5000.0, uv.x );`)&&t.vertexShader.includes(`uv.x - 10000.0 * globeHigh`)&&t.vertexShader.includes(`+ ${P.drop.toFixed(4)} * globeHigh`));
 assert.ok(t.vertexShader.indexOf('float globeHigh')>t.vertexShader.indexOf('vGlobeC = ( modelViewMatrix * vec4( uv.x,'),'after the pinned line, which it overrides');
 assert.ok(P.flag>2000,'clear of every station x');
});

test('W28 Mound: west of the throat the track-level ground laid as red-brown ballast, the ballast warmed, the far sleepers faded into it',()=>{
 const T=WAVERLEY_W28_TRACKBED;
 for(const part of ['ground','ballast','sleepers'] as const){
  const m=new THREE.MeshLambertMaterial();const key=m.customProgramCacheKey();addTrackbedWarm(m,part);const fs=compile(m).fragmentShader;
  assert.ok(fs.includes(`waverley-trackbed-begin (wave 28, WAVERLEY_W28_TRACKBED.${part})`));assert.notEqual(m.customProgramCacheKey(),key);
  assert.ok(fs.includes('float tbWest = smoothstep(-70.0000, -40.0000, tbWorld.x);'),'west of the Waverley Bridge throat only');
 }
 assert.ok(T.west[0]<=-40,'the platform views (x > -30) untouched');
 const red=(c:readonly number[])=>c[0]!>c[1]!&&c[0]!>c[2]!;assert.ok(red(T.ground.tint)&&red(T.ballast.tint)&&red(T.sleepers.far),'warm, red-brown');
 // darker and redder than the khaki (BASE 144,141,124 between the fans; R-wv2-b's ballast about 105-135, 80-105, 70-95 at the capture's
 // rendering): every channel down, red least (MEASURED on the p2 capture, see the commit)
 const G=T.ground.tint;assert.ok(G.every(k=>k<.8)&&G[0]/G[1]>=1.25&&G[0]/G[2]>=1.15,`ground tint ${G}`);
 const gm=new THREE.MeshLambertMaterial();addTrackbedWarm(gm,'ground');assert.ok(compile(gm).fragmentShader.includes(`smoothstep(${(WAVERLEY_LEVELS.ground+T.ground.level[0]).toFixed(4)}`),'only at track level');
});

test('W28 night: lanterns under the west canopies, in the soffits\' draw, the two sides the Mound sees, under the triangle allocation',()=>{
 const canopies=waverleyWestCanopies(plan),K=WAVERLEY_W28_CANOPY_LAMPS,b=new Batch({colored:true}),soffit=new Batch({colored:true});
 assert.ok(canopies.length>=4);westCanopyBatch(b,canopies,undefined,soffit);
 const k=rgb(K.color),lantern:number[]=[];for(let i=0;i<soffit.colors.length/3;i++)if(Math.abs(soffit.colors[i*3]!-k[0])<1e-6&&Math.abs(soffit.colors[i*3+1]!-k[1])<1e-6&&Math.abs(soffit.colors[i*3+2]!-k[2])<1e-6)lantern.push(i);
 const heads=westCanopyLamps(canopies).reduce((s,c)=>s+c.heads.filter((_,i)=>i%K.every===K.at).length,0);
 assert.ok(heads>=8&&lantern.length>0&&lantern.length%heads===0,`${lantern.length} lantern vertices for ${heads} lanterns`);
 let up=0;for(const i of lantern)if(Math.abs(soffit.normals[i*3+1]!)>.5)up++;assert.equal(up,0,'sides only, no top or bottom');
 const cam=new THREE.Vector3(-296.39,8.62,122.87);for(const i of lantern){const p=new THREE.Vector3(soffit.positions[i*3]!,soffit.positions[i*3+1]!,soffit.positions[i*3+2]!),nn=new THREE.Vector3(soffit.normals[i*3]!,0,soffit.normals[i*3+2]!);assert.ok(cam.clone().sub(p).dot(nn)>0,'each side faces the Mound (wv-waverley-bridge-mound\'s eye)');}
 assert.equal(lantern.length,heads*8,'two quads a lantern');
 assert.ok(heads*4<=200,`${heads*4} triangles`);
 for(const i of lantern)assert.ok(soffit.uvs[2*i]===0&&soffit.uvs[2*i+1]===0,'on the soffits\' white texel, clear of the strip\'s map and its wear shader');
 // hung below the valance's foot, so the Mound's eye (about 2.6 degrees above) sees them under it
 const C=WAVERLEY_W8_CANOPY,hi=Math.max(...lantern.map(i=>soffit.positions[i*3+1]!));
 assert.ok(hi<=WAVERLEY_LEVELS.platform+C.eaves-C.valance-K.drop+1e-6&&K.size>=.25,'below the valance, about 8 px at the Mound');
});

const scene=buildWaverleyScene({lighting:false}),glow=createWaverleyGlow(scene.group);
after(()=>{glow.dispose();scene.dispose();});
test('W28 night: an even paving fill on top of wave 27\'s, in the night program only',()=>{
 const mesh=scene.group.getObjectByName('waverley-platform-surfaces') as THREE.Mesh,m=mesh.material as THREE.Material;
 glow.setLevel(0);const day=compile(m).fragmentShader;
 glow.setLevel(1);const night=compile(m).fragmentShader;glow.setLevel(0);
 assert.ok(!day.includes('waverley-w28-paving-fill'),'no fill in the day program');
 assert.ok(night.includes('totalEmissiveRadiance += uStationLampLevel*diffuseColor.rgb*vec3((0.034),(0.031),(0.026));'));
 assert.ok(night.indexOf('waverley-w28-paving-fill-begin')>night.indexOf('waverley-w27-paving-fill-end'));
 assert.ok(WAVERLEY_W28_NIGHT.fill.every(v=>v>0&&v<=.05)&&WAVERLEY_W28_NIGHT.fill[0]>WAVERLEY_W28_NIGHT.fill[2],'warm, still not a wash');
});

test('W28 Mound: the scene draws the trackbed on Waverley\'s own clones, the shared materials untouched',()=>{
 for(const name of ['waverley-ballast','waverley-sleepers','waverley-ground']){
  const o=scene.group.getObjectByName(name) as THREE.Mesh;assert.ok(o,name);
  assert.ok((o.material as THREE.Material).customProgramCacheKey().includes('waverley-trackbed'),name);
 }
});

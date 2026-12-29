// Wave 26, platforms and furniture (station baselines f3184577 s1 and s2, S3 item 1 and S4 items 2-3).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {buildWaverleyStation,WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyRoofOutline,waverleyStationRoof} from '../src/waverley-station.ts';
import {addFlagWear,waverleyCabRoad,waverleyFitClear,waverleyPedestalTexture,waverleyRailPieces,waverleyStationPlan,waverleyStructureBatches,WAVERLEY_STRUCTURE,WAVERLEY_W14_PEDESTAL,WAVERLEY_W26_CAB_ROAD,WAVERLEY_W26_PAVING,WAVERLEY_W26_PEDESTAL,WAVERLEY_W26_PEDESTAL_MESH} from '../src/waverley-station-structure.ts';
import {cageMaterial,waverleyFurnitureBatches,waverleyFurniturePlan,WAVERLEY_FURNITURE,WAVERLEY_FURNITURE_PAINT} from '../src/waverley-furniture.ts';
import {WAVERLEY_W55_STEEL} from '../src/waverley-roof-w55.ts';
import {WAVERLEY_LEVELS} from '../src/waverley-mesh.ts';
import {Batch} from '../src/materials.ts';
import {SOUTH_WALL_PAVING} from '../src/waverley-south-wall.ts';

const data=unpackWaverleyScene(dataFile as never),roof=waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID));
const plan=waverleyStationPlan(data,roof,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
const compile=(m:THREE.Material)=>{const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,undefined as never);return t;};

test('W26 S3: the flags near even (no whole-flag blocks), and one soft worn line 1-2 m in from the tactile strip',()=>{
 const m=new THREE.MeshLambertMaterial();addFlagWear(m,[[[0,0],[10,0]]]);const fs=compile(m).fragmentShader;
 const T=WAVERLEY_W26_PAVING.flagTone,K=WAVERLEY_W26_PAVING.walk;
 assert.ok(T.dark<=.015&&T.light<=.01&&T.warm<=.01,'per-flag tone near even');
 assert.match(fs,/slabK = 1\.0 - 0\.0120 \* slabWorn \+ 0\.0080 \* slabFresh/);
 assert.doesNotMatch(fs,/\* slabWorn\)[^\n]*waverleyWalk/,'no worn whole flags along the walking line');
 // the tactile strip ends 1.0 m from the edge (0.6 + 0.4 m): the line's full darkness lies 1-2 m in from it, soft both sides
 assert.ok(K.band[1]>=2&&K.band[2]<=3&&K.band[0]<K.band[1]&&K.band[2]<K.band[3]&&K.dark>=.14&&K.dark<=.22,'pass 3: a clear band, not a stripe (soft both sides)');
 // pass 3 (w26 p1 cmp score: blue-grey clouds that do not follow the flags): the broad stains and soft patches at a quarter strength
 assert.ok(WAVERLEY_W26_PAVING.clouds<=.3);assert.match(fs,/float wear = 0\.0600 \* stain/);assert.match(fs,/\(1\.0 - 0\.0375 \* patchWorn\)/);
 assert.match(fs,/diffuseColor\.rgb \*= vec3\(0\.9650, 0\.9200, 0\.8800\);/,'pass 2: wave 25\'s mean tone kept');
 // Re-pinned wave 27 (deliberately; station baselines 1abe832f, S3 item 1: "a hard-edged painted stripe with pale streaks beside it"):
 // the line moved onto the guidance strip and broken along it (WAVERLEY_W27_PAVING.walk, waverley-w27-platforms.test.ts); still soft both sides.
 assert.match(fs,/float walkBand = smoothstep\(1\.7000, 2\.1000, walkD\) \* \(1\.0 - smoothstep\(2\.5000, 3\.0000, walkD\)\);/);
});

test('W26 S4: a black signal head hung under every cage, two red lamps over a black character plate on each face, above the train envelope',()=>{
 const fp=waverleyFitClear(waverleyFurniturePlan(waverleyStationPlan(data,roof,WAVERLEY_ROOF_CUTOUTS),waverleyRailPieces(data)),plan,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
 const F=WAVERLEY_FURNITURE,H=F.signalHead,b=waverleyFurnitureBatches({...fp,clusters:[],trays:[],columnScreens:[],kiosks:[],gates:[],railings:[],hungScreens:[],signs:[],ole:[]}).cages;
 // re-pinned wave 55 (the owner's ruling of 2026-12-29: where a photo and an older look test disagree, the photo wins: signal heads): the board .6 -> .44 m, narrower than its two round hoods (R-wv1-b2)
 assert.ok(F.headWidth>=.42&&F.headWidth<2*H.lampAt+H.lamp&&F.headHeight>=.34&&H.lamp>=.15&&H.plate[0]>=.35,'a head at R-wv1-b2 scale');
 // re-pinned wave 42 (deliberately; station baselines e20b453b S4, both scorers: faces on small grids, R-wv1-b2 large stepped cages): +12 a cage (pass 3: a short fitting, two faces, and a hood bar, underside and lip, on each face) and +6 a stepped cage (waverley-cages-w42.ts), the old cap otherwise unchanged
 // re-pinned wave 55 (the owner's ruling of 2026-12-29: where a photo and an older look test disagree, the photo wins: signal heads): +14 a cage, a round hood of six flats over each lens for wave 42's flat bar
 assert.ok(b.triangles<=fp.cages.length*(28+12+14)+6*fp.cages.filter(c=>c.step).length,`${b.triangles} triangles for ${fp.cages.length} cages`);
 const top=WAVERLEY_STRUCTURE.gutterGirderTop-WAVERLEY_STRUCTURE.gutterGirderDepth,ys=b.positions.filter((_,i)=>i%3===1);
 assert.ok(Math.min(...ys)>=4.85&&Math.abs(Math.min(...ys)-(top-F.cageHeight-F.headHeight))<1e-6);
 const col=(hex:number)=>{const c=new THREE.Color(hex);let n=0;for(let i=0;i<b.colors.length;i+=3)if(Math.abs(b.colors[i]!-c.r)<1e-6&&Math.abs(b.colors[i+1]!-c.g)<1e-6&&Math.abs(b.colors[i+2]!-c.b)<1e-6)n++;return n;};
 assert.equal(col(WAVERLEY_FURNITURE_PAINT.plate),fp.cages.length*8,'a plate on each face');
 assert.equal(col(WAVERLEY_FURNITURE_PAINT.aspect),fp.cages.length*16,'two lamps on each face');
 // pass 2: the plate takes its own white, not the frame texel's dark; the lamps' glow deep red (no green or blue to go salmon)
 // pass 3 (w26 p1 cmp score: "near white with a legible dark ID band"): opaque white off its own UVs, a dark band across the middle, a faint glow
 // re-pinned wave 55 (the owner's ruling of 2026-12-29: where a photo and an older look test disagree, the photo wins: signal heads): R-wv1-b2's plate is black with small white characters, not a white bar (which made the head a face)
 const fs=compile(cageMaterial()).fragmentShader;assert.match(fs,/if \(vColor\.b > 0\.6\) \{\n  float cell[\s\S]*diffuseColor = vec4\(vec3\(mix\(0\.0200, 0\.6000, waverleyPlateInk\)\), 1\.0\);/);
 assert.match(fs,/if \(vColor\.b > 0\.6\) totalEmissiveRadiance \+= vec3\(0\.06\) \* waverleyPlateInk;/);
 {const pl=new THREE.Color(WAVERLEY_FURNITURE_PAINT.plate);const us:number[][]=[];for(let i=0;i<b.count;i++)if(Math.abs(b.colors[3*i]!-pl.r)<1e-6&&Math.abs(b.colors[3*i+2]!-pl.b)<1e-6)us.push([b.uvs[2*i]!,b.uvs[2*i+1]!]);
  assert.ok(us.some(([u,v])=>u===0&&v===0)&&us.some(([u,v])=>u===1&&v===1),'the plate spans its own 0-1 UVs');}
 assert.match(fs,/totalEmissiveRadiance \+= vec3\(0\.6, 0\.006, 0\.004\)/);
 const blue=[WAVERLEY_FURNITURE_PAINT.cage,WAVERLEY_FURNITURE_PAINT.head,WAVERLEY_FURNITURE_PAINT.aspect].map(h=>new THREE.Color(h).b);assert.ok(blue.every(b=>b<.6)&&new THREE.Color(WAVERLEY_FURNITURE_PAINT.plate).b>.6,'only the plate keyed');
});

test('W26 S4: the pedestals in their own draw under a relief map: a sunk die panel with shadowed and lit reveals, round gilt mouldings',()=>{
 const one={...plan,signs:[],screens:[],benches:[],railings:[],offices:[],columns:[plan.columns.find(c=>!c.ghost)!]};
 const s=waverleyStructureBatches(one,{detail:true});
 // re-pinned 2026-12-29 (wave 55, owner ruling: a second gable row over an open slot): the slot's five columns (WAVERLEY_W55_STEEL.columns)
 // stand on the same pedestal, so one plan column draws 1 + 5 of them; still exactly wave 14's triangles each
 assert.equal(s.pedestals.triangles,((WAVERLEY_W14_PEDESTAL.profile.length-1)*8*2+6+4*4)*(1+WAVERLEY_W55_STEEL.columns.length),'wave 14\'s pedestal, no more triangles');
 assert.ok(s.pedestals.uvs.length===s.pedestals.count*2&&Math.max(...s.pedestals.uvs)<=1,'UVs up the faces');
 const t=waverleyPedestalTexture(),[w,h]=WAVERLEY_W26_PEDESTAL.size,d=t.image.data as Uint8Array,H=1.2,at=(u:number,y:number)=>d[4*(Math.floor(y/H*h)*w+Math.floor(u*w))]!/255;
 const R=WAVERLEY_W26_PEDESTAL,[u0,u1,p0,p1]=R.panel,mu=(u0+u1)/2,my=(p0+p1)/2;
 assert.ok(at(mu,my)<at(.12,my)-.08,'the panel sunk darker than the stiles');
 assert.ok(at(mu,p1-.004)<at(mu,my)-.15&&at(mu,p0+.004)>at(mu,my)+.1,'top reveal in shadow, bottom lit');
 assert.ok(at(.5,.215)>at(.5,.17)+.15,'the gilt torus lit in its middle, darker at its edges');
 assert.ok(at(.5,.925)<.7,'the neck in the cornice\'s shadow');
 assert.ok(t.generateMipmaps&&t.minFilter===THREE.LinearMipmapLinearFilter);
 const st=buildWaverleyStation(data,{rangeUnder:()=>({min:WAVERLEY_LEVELS.ground,max:WAVERLEY_LEVELS.ground,mean:WAVERLEY_LEVELS.ground})});
 try{const m=st.platforms.getObjectByName(WAVERLEY_W26_PEDESTAL_MESH) as THREE.Mesh;assert.ok(m instanceof THREE.Mesh);
  const mt=m.material as THREE.MeshLambertMaterial;assert.equal(mt.map,t);assert.ok(mt.vertexColors);assert.equal(mt.emissive.getHex(),0x2a2c2e,'the fittings\' paint glow');}
 finally{st.dispose();}
});

test('W26 S3 item 4: the floor under the roof is the cab roads\' asphalt over the ground, under the ballast and the ramps\' feet (wv-platform-11-east\'s khaki strip)',()=>{
 // 2026-12-29 (wave 55): the station paves the road under the roof's open slot too, so its floor is cut from the mapped roof outline with
 // the slot closed, not from `plan.outline` (waverley-station.ts)
 const paved={...plan,outline:waverleyRoofOutline(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID)!.outer)};
 const b=new Batch({colored:true,uv:false});waverleyCabRoad(b,paved);
 assert.ok(b.triangles>=40&&b.triangles<=120,`${b.triangles} triangles`);
 // pass 3 (w26 p1 cmp score, HOLD: the polygon-offset draw carried the floor over the ballast at grazing angles): the floor sits in
 // the fittings' draw (no offset) at least 0.02 m clear of both the ground under it and the ballast (-0.14 m) over it
 const fy=WAVERLEY_LEVELS.ground+WAVERLEY_W26_CAB_ROAD.lift,ys=b.positions.filter((_,i)=>i%3===1);assert.ok(ys.every(y=>Math.abs(y-fy)<1e-9)&&fy-WAVERLEY_LEVELS.ground>=.02&&-.14-fy>=.02,'between the ground and the ballast');
 // pass 2 (plat3 capture: the apron's paint rendered paler than the platforms): a dark cool grey, darker than the apron's, blue the most
 const C=WAVERLEY_W26_CAB_ROAD.color;assert.ok(b.colors.every((c,i)=>Math.abs(c-C[i%3]!)<1e-9)&&C[2]>C[0]&&C.every((c,i)=>c<SOUTH_WALL_PAVING[i]!*.5),'dark asphalt');
 // the strip beside platform 11 (MEASURED from wv-platform-11-east at (31.5, 20.4)) is covered; the central block's hole is not
 const inTri=(p:[number,number],k:number)=>{const q=[0,1,2].map(j=>[b.positions[9*k+3*j]!,b.positions[9*k+3*j+2]!]);let s=0;for(let i=0;i<3;i++){const a=q[i]!,c=q[(i+1)%3]!,x=(c[0]!-a[0]!)*(p[1]-a[1]!)-(c[1]!-a[1]!)*(p[0]-a[0]!);if(s===0)s=Math.sign(x);else if(Math.sign(x)!==s)return false;}return true;};
 const covered=(p:[number,number])=>Array.from({length:b.triangles},(_,k)=>k).some(k=>inTri(p,k));
 assert.ok(covered([31.5,20.4])&&covered([29.8,21.5]),'the khaki strip');
 // and, as it lies under the open slot, in the built station's own floor (wave 55; MEASURED there by raycast, y -0.175)
 {const built=buildWaverleyStation(data,{rangeUnder:()=>({min:WAVERLEY_LEVELS.ground,max:WAVERLEY_LEVELS.ground,mean:WAVERLEY_LEVELS.ground})});
  try{const m=built.platforms.getObjectByName('waverley-columns-and-furniture') as THREE.Mesh;m.updateMatrixWorld(true);
   for(const [x,z]of [[31.5,20.4],[29.8,21.5]] as const){const hit=new THREE.Raycaster(new THREE.Vector3(x,fy+.5,z),new THREE.Vector3(0,-1,0)).intersectObject(m)[0];assert.ok(hit&&Math.abs(hit.point.y-fy)<1e-5,`the khaki strip at ${x}, ${z}`);}}
  finally{built.dispose();}}
 const h=plan.holes[0]!,mid:[number,number]=[h.reduce((s,p)=>s+p[0],0)/h.length,h.reduce((s,p)=>s+p[1],0)/h.length];assert.ok(!covered(mid),'not inside the central block');
 const st=buildWaverleyStation(data,{rangeUnder:()=>({min:WAVERLEY_LEVELS.ground,max:WAVERLEY_LEVELS.ground,mean:WAVERLEY_LEVELS.ground})});
 try{const m=st.platforms.getObjectByName('waverley-columns-and-furniture') as THREE.Mesh,p=m.geometry.getAttribute('position');let n=0;for(let i=0;i<p.count;i++)if(Math.abs(p.getY(i)-fy)<1e-6)n++;
  assert.ok(n>=b.count,'the floor is in the fittings\' draw');assert.ok(!(m.material as THREE.Material).polygonOffset,'which has no polygon offset');}
 finally{st.dispose();}
});

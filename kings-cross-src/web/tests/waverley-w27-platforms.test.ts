// Wave 27, platforms and furniture (station baselines 1abe832f s1 and s2, S3 items 1-3, S4 items 5-6, night item 7).
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import {addCabRoadGrain,addFlagWear,addGuideWear,guideTexture,waverleyBenchesClearOfGuide,waverleyBinsAndHelpPoints,waverleyStructureBatches,WAVERLEY_W27_FURNITURE,waverleyFitClear,waverleyRailPieces,waverleyStationPlan,WAVERLEY_W25_PAVING,WAVERLEY_W26_CAB_ROAD,WAVERLEY_W27_CAB_ROAD,WAVERLEY_W27_ENDS,WAVERLEY_W27_PAVING,WAVERLEY_W8_GUIDE} from '../src/waverley-station-structure.ts';
import {cageTexture,waverleyFurnitureBatches,waverleyFurniturePlan,WAVERLEY_GLOBE,WAVERLEY_W27_CAGE} from '../src/waverley-furniture.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow,WAVERLEY_W27_NIGHT,WAVERLEY_W28_NIGHT} from '../src/waverley-night.ts';

const D=unpackWaverleyScene(dataFile as never);
const compile=(m:THREE.Material)=>{const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,undefined as never);return t;};

test('W27 S3 1: the worn line centred on the guidance strip, its edges wandering and broken along it; the inboard flags keep a share (no pale streak)',()=>{
 const m=new THREE.MeshLambertMaterial();addFlagWear(m,[[[0,0],[10,0]]]);const fs=compile(m).fragmentShader,K=WAVERLEY_W27_PAVING.walk,G=WAVERLEY_W8_GUIDE.band;
 // the strip (2.17-2.37 m) lies inside the line's full darkness, soft both sides
 assert.ok(K.band[1]<=G[0]&&K.band[2]>=G[1]&&K.band[0]<K.band[1]&&K.band[2]<K.band[3],'centred on the strip');
 assert.ok(K.band[1]-K.band[0]>=.3&&K.band[3]-K.band[2]>=.3,'soft edges, not a painted stripe');
 assert.ok(K.dark>=.08&&K.dark<=.2&&K.breakLow<=.6&&K.wobble>=.1,'a soft, broken scuff');
 assert.match(fs,/float walkD = coperD \+ 0\.2800 \* \(flagWearNoise\(wp \/ 1\.7000 \+ 17\.3\) - 0\.5\);/);
 assert.match(fs,/float walkWear = walkBand \* mix\(0\.5500, 1\.0, flagWearNoise\(wp \/ 2\.3000 \+ 41\.9\)\);/);
 assert.match(fs,/walkWear = max\(walkWear, 0\.4000 \* smoothstep\(2\.5000, 4\.0000, coperD\)\);/);
 assert.ok(WAVERLEY_W27_PAVING.inner>0&&WAVERLEY_W27_PAVING.inner<=.6);
});

test('W27 S3 1: the guidance strip lifted into the worn line, not a hard dark stripe; its ribs kept',()=>{
 const t=guideTexture(),d=t.image.data as Uint8Array;
 try{
  const K=WAVERLEY_W25_PAVING.guide.map((k,i)=>k*WAVERLEY_W27_PAVING.guide[i]!),luma=(i:number)=>.2126*d[i]!+.7152*d[i+1]!+.0722*d[i+2]!;
  assert.ok(WAVERLEY_W27_PAVING.guide.every(k=>k>1.05&&k<1.25)&&K.every(k=>k<1),'lighter than wave 25, still under the map');
  assert.ok(luma(4)>=95&&luma(4)<=115,`the rib ${luma(4).toFixed(0)}`);assert.notDeepEqual([...d.slice(8,11)],[...d.slice(12,15)],'ribs and band still differ');
 }finally{t.dispose();}
});

test('W27 S3 3: the end ramps (sloping paving) and the far open west platforms dulled; level paving near the eye untouched',()=>{
 const m=new THREE.MeshLambertMaterial();addFlagWear(m,[[[0,0],[10,0]]]);const fs=compile(m).fragmentShader,E=WAVERLEY_W27_ENDS;
 // Re-pinned wave 43 ramps (deliberate, same exact match): the gate .0008-.002 missed wave 41's 1:24 ramps (1 - n.y = .00087, .009 of
 // it), so they drew as the level deck; every ramp term now shares WAVERLEY_W43_TILT .0002-.0005 (waverley-ramps-w43.ts). Was 0.0008, 0.0020.
 assert.match(fs,/float endsRamp = smoothstep\(0\.0002, 0\.0005, 1\.0 - dot\(normalize\(vNormal\), endsUp\)\);/);
 assert.match(fs,/float endsFar = \(1\.0 - waverleyFar\) \* smoothstep\(-40\.0000, -55\.0000, wp\.x\);/);
 // a 1:12 ramp tilts its normal 1 - cos(atan(1/12)) = .0035 off the vertical, past the gate; a level top 0
 assert.ok(1-Math.cos(Math.atan(1/12))>E.ramp.tilt[1]&&E.ramp.tilt[0]>0);
 assert.ok(E.ramp.dark>=.12&&E.ramp.dark<=.25&&E.far.dark<=.15&&E.far.west[0]>E.far.west[1]);
 const n=new THREE.MeshLambertMaterial();addFlagWear(n);assert.ok(compile(n).fragmentShader.includes('endsRamp'),'with or without edges');
});

test('W27 S3 2: the cab road takes a fine grain and broad wear, only on its own paint, about +/-3 levels',()=>{
 const m=new THREE.MeshLambertMaterial({vertexColors:true});const key=m.customProgramCacheKey();addCabRoadGrain(m);
 const fs=compile(m).fragmentShader,R=WAVERLEY_W27_CAB_ROAD,c=WAVERLEY_W26_CAB_ROAD.color;
 assert.notEqual(m.customProgramCacheKey(),key);
 assert.ok(fs.includes(`abs(vColor.rgb - vec3(${c.map(x=>x.toFixed(4)).join(', ')}))`),'gated on the cab road paint');
 assert.match(fs,/diffuseColor\.rgb \*= 1\.0 \+ 0\.2500 \* cabGrain \+ 0\.4500 \* cabWear;/);
 assert.ok(R.grainAmp+R.wearAmp<=.75&&R.grainAmp>=.1,'pass 4: visible at native size, about +/-5 sRGB levels at the road\'s 86 (value noise keeps near its middle)');
 assert.ok(fs.indexOf('waverley-cab-road-grain-begin')>fs.indexOf('#include <color_fragment>'),'after the vertex colour');
});

test('W27 S4 5: the signal cages see-through: a coarser mesh, a lighter veil and tint, no floor',()=>{
 const roof=waverleyStationRoof(D.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID)),plan=waverleyStationPlan(D,roof,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
 const fp=waverleyFitClear(waverleyFurniturePlan(waverleyStationPlan(D,roof,WAVERLEY_ROOF_CUTOUTS),waverleyRailPieces(D)),plan,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
 const b=waverleyFurnitureBatches({...fp,clusters:[],trays:[],columnScreens:[],kiosks:[],gates:[],railings:[],hungScreens:[],signs:[],ole:[]}).cages;
 // re-pinned wave 42 (deliberately; station baselines e20b453b S4, both scorers: faces on small grids, R-wv1-b2 large stepped cages): +12 a cage (pass 3: a short fitting, two faces, and a hood bar, underside and lip, on each face) and +6 a stepped cage (waverley-cages-w42.ts), the old cap otherwise unchanged
 // re-pinned wave 55 (the owner's photo-wins ruling of 2026-12-29 on signal heads): +16 a cage, a round hood of six flats over each lens (24) for wave 42's flat bar (8)
 assert.ok(fp.cages.length>0);assert.ok(b.triangles<=fp.cages.length*(26+12+16)+6*fp.cages.filter(c=>c.step).length,`${b.triangles} triangles for ${fp.cages.length} cages (28 with the floor)`);
 let down=0;for(let i=1;i<b.normals.length;i+=3)if(b.normals[i]!<-.99)down++;
 // re-pinned wave 42 pass 3 (deliberately; w42 p2 score: "add a hood bar over the lens pair"): +8 down-facing corners a cage, the hood bar's underside on each face (waverley-cages-w42.ts); still no cage floor
 // re-pinned wave 55 (the owner's photo-wins ruling of 2026-12-29 on signal heads): wave 42's flat bar gone, its +8 taken back; the round hoods face up and out
 assert.ok(down<=fp.cages.length*8,'no down-facing floor quad beyond the head\'s underside');
 // at the near cages' 40-50 px a face samples mips 1-2: a third or less wire there (over half with the 12 px pitch)
 const mips=cageTexture().mipmaps as unknown as {data:Uint8Array;width:number}[];
 for(const k of [1,2]){const {data:d,width:w}=mips[k]!;let a=0,n=0;for(let j=w/4;j<w*3/4;j++)for(let i=w/4;i<w*3/4;i++){a+=d[4*(j*w+i)+3]!/255;n++;}
  assert.ok(a/n<.45,`mip ${k}: ${(a/n).toFixed(2)} opaque inside the frame`);}
 assert.ok(WAVERLEY_W27_CAGE.pitch>=16&&WAVERLEY_W27_CAGE.veil>=.15&&WAVERLEY_W27_CAGE.tint>.4&&!WAVERLEY_W27_CAGE.floor);
});

test('W27 S4 6: the pendant\'s opal bowl its main form, filling the mouth under a hemispherical shade, inside the one traced box',()=>{
 const G=WAVERLEY_GLOBE;
 assert.ok(G.bowl>=.12&&G.bowl>=.7*G.ball,'a bowl near the shade\'s width');assert.ok(G.bowlDrop+G.bowl<G.ball);assert.equal(G.shadeCut,0);
});

const scene=buildWaverleyScene({lighting:false}),glow=createWaverleyGlow(scene.group);
after(()=>{glow.dispose();scene.dispose();});
test('W27 night 7: the distant rails a dim steel line after dark, their day colour kept by day and on dispose',()=>{
 const rails=scene.group.getObjectByName('waverley-distant-rails') as THREE.LineSegments;assert.ok(rails);
 const m=rails.material as THREE.LineBasicMaterial,day=m.color.getHex();
 glow.setLevel(0);assert.equal(m.color.getHex(),day);
 // Re-pinned wave 28 platforms (deliberate, same exact match; the lead's ruling on the w28 p7 score: "rails read as glowing wires" over
 // the warmed night trackbed): the night colour is now WAVERLEY_W28_NIGHT.rails, a step under this wave's. Was WAVERLEY_W27_NIGHT.rails.
 glow.setLevel(1);assert.equal(m.color.getHexString(),new THREE.Color(WAVERLEY_W28_NIGHT.rails).getHexString());
 const l=(c:THREE.Color)=>{const s=c.clone().convertLinearToSRGB();return .2126*s.r+.7152*s.g+.0722*s.b;};
 assert.ok(l(m.color)<.4*l(new THREE.Color(day)),'well under the day white');
 glow.setLevel(0);assert.equal(m.color.getHex(),day);
});

test('W27 night 7: a little fill on the paving between the pools, in the night program only (the day text main\'s)',()=>{
 const mesh=scene.group.getObjectByName('waverley-platform-surfaces') as THREE.Mesh,m=mesh.material as THREE.Material;
 glow.setLevel(0);const day=compile(m).fragmentShader;
 glow.setLevel(1);const night=compile(m).fragmentShader;glow.setLevel(0);
 assert.ok(!day.includes('waverley-w27-paving-fill'),'no fill in the day program');
 assert.ok(night.includes('totalEmissiveRadiance += uStationLampLevel*diffuseColor.rgb*vec3((0.026),(0.024),(0.022))'));
 // pass 4: it falls off across the platform (soft world noise), not one even lift
 assert.match(night,/\*mix\(\(0\.300\),1\.0,smoothstep\(0\.2,0\.8,flagWearNoise\(vStationLampWorld\.xz\/\(9\.000\)\+5\.3\)\)\);/);
 assert.ok(WAVERLEY_W27_NIGHT.fall[0]<=.5,'it thins to under half');
 assert.ok(WAVERLEY_W27_NIGHT.fill.every(v=>v>0&&v<=.04),'a little, not a wash');
});

test('W27 pass 4 S3: soft per-flag stain and wear (about +/-10 luma), darker joints, both faded with distance',()=>{
 const m=new THREE.MeshLambertMaterial({map:new THREE.Texture()});addFlagWear(m,[[[0,0],[10,0]]]);const fs=compile(m).fragmentShader,M=WAVERLEY_W27_PAVING.mottle,J=WAVERLEY_W27_PAVING.joint;
 assert.ok(M.amp>=.06&&M.amp<=.14&&M.slab<=.06,'low-frequency stain, gentle per flag (no patchwork)');assert.ok(M.size>=1.5&&J.dark>=.08&&J.dark<=.2);
 assert.match(fs,/diffuseColor\.rgb \*= 1\.0 \+ mottleNear \* \(0\.1000 \* mottleN \+ 0\.0500 \* \(fract\(slabH \* 91\.0\) - 0\.5\) \* 2\.0\);/);
 assert.match(fs,/diffuseColor\.rgb \*= 1\.0 - 0\.1400 \* jointLine \* jointNear;/);
 assert.ok(fs.indexOf('mottleNear')>fs.indexOf('#ifdef USE_MAP'),'inside the map block (it keys on the flag index)');
 assert.ok(fs.includes('#include <lights_fragment_end>\nreflectedLight.directDiffuse *= 0.9500;')&&WAVERLEY_W27_PAVING.sun>=.85,'the sunlit paving a shade down, gently');
});

test('W27 pass 4 S3: the guidance strip broken into a worn scuff on its band only, the soffits untouched',()=>{
 const m=new THREE.MeshLambertMaterial({map:new THREE.Texture()});addGuideWear(m);const fs=compile(m).fragmentShader,W=WAVERLEY_W27_PAVING.strip;
 assert.match(fs,/if \(vMapUv\.x > 0\.2143\) \{/);assert.ok(fs.includes('float gWorn = mix(0.7200, 1.0400,'));
 assert.ok(W.low<=.8&&W.high<=1.05&&(W.low+W.high)/2<1,'on average darker: a scuff');
 const K=WAVERLEY_W25_PAVING.guide.map((k,i)=>k*WAVERLEY_W27_PAVING.guide[i]!);assert.ok(K[2]!-K[0]!>=.06&&K[1]!-K[0]!<.06,'cool, not green-grey');
});

test('W27 pass 4 S4: a bin by every second bench, a help point by every second (was fourth), a customer-information totem by every fourth; drawn',()=>{
 const roof=waverleyStationRoof(D.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID)),plan=waverleyStationPlan(D,roof,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
 const items=waverleyBinsAndHelpPoints(plan,waverleyBenchesClearOfGuide(plan)),n=(k:string)=>items.filter(i=>i.kind===k).length,F=WAVERLEY_W27_FURNITURE;
 assert.ok(F.binEvery<=2&&F.helpEvery===2&&F.totem.every===4);
 assert.ok(n('bin')>=8&&n('help')>=8&&n('totem')>=4,`${n('bin')} bins, ${n('help')} help points, ${n('totem')} totems`);
 for(const a of items)for(const b of items)if(a!==b)assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>.5,'no two on one spot');
 const {fittings}=waverleyStructureBatches(plan,{detail:true}),k=new THREE.Color(F.totem.headerColor);let h=0;
 for(let i=0;i<fittings.colors.length/3;i++)if(Math.abs(fittings.colors[i*3]!-k.r)<1e-6&&Math.abs(fittings.colors[i*3+1]!-k.g)<1e-6&&Math.abs(fittings.colors[i*3+2]!-k.b)<1e-6)h++;
 assert.ok(h>=n('totem')*8,'each totem\'s header band on both faces');
});

// Wave 15, station steel and canopies (station baseline 55ec11cb, S2 and S4; frontage F4): the trays stop clear of the capitals; the west
// canopies run on under Waverley Bridge; the capitals carry a carving map; the ironwork takes soot patches and darker nodes.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import {addIronProfile,capitalTexture,waverleyCapital,waverleyFitClear,waverleyRailPieces,waverleyStationPlan,WAVERLEY_STRUCTURE,WAVERLEY_W15_CAPITAL_MAP,WAVERLEY_W15_GRIME} from '../src/waverley-station-structure.ts';
import * as F from '../src/waverley-furniture.ts';
import {Batch,rgb} from '../src/materials.ts';

const data=unpackWaverleyScene(dataFile as never),roof=waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID));
const plan=waverleyStationPlan(data,roof,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
const inRing=(p:readonly number[],r:readonly (readonly number[])[]):boolean=>{let y=false;for(let i=0,j=r.length-1;i<r.length;j=i++)if((r[i]![1]!>p[1]!)!==(r[j]![1]!>p[1]!)&&p[0]!<(r[j]![0]!-r[i]![0]!)*(p[1]!-r[i]![1]!)/(r[j]![1]!-r[i]![1]!)+r[i]![0]!)y=!y;return y;};

test('W15 S4: seen from under the column in wv-roof-underside, the tray ends above the capital and starts again behind it (R-wv1-b3)',()=>{
 const fp=waverleyFitClear(F.waverleyFurniturePlan(waverleyStationPlan(data,roof,WAVERLEY_ROOF_CUTOUTS),waverleyRailPieces(data)),plan,WAVERLEY_FOOTBRIDGE_FOOTPRINTS),S=WAVERLEY_STRUCTURE,T=F.WAVERLEY_FURNITURE;
 const cols=plan.columns.filter(c=>!c.ghost);
 // every tray end stands at least 1.8 m from the nearest column's axis (0.92 m before)
 for(const [a,b]of fp.trays)for(const p of [a,b])assert.ok(Math.min(...cols.map(c=>Math.hypot(c.x-p[0],c.z-p[1])))>=1.8,`a tray end ${Math.min(...cols.map(c=>Math.hypot(c.x-p[0],c.z-p[1]))).toFixed(2)} m from a column`);
 // the frozen camera (wv-roof-underside) and the column it looks up at (MEASURED: the capital at x 578, y 179-226 of 1280x800)
 const cam=new THREE.PerspectiveCamera(70,1280/800,.1,1000);cam.position.set(-30,2.515,59.52);cam.lookAt(10,10.4,53.52);cam.updateMatrixWorld();
 const y=(x:number,h:number,z:number)=>(1-new THREE.Vector3(x,h,z).project(cam).y)*400;
 const col=cols.reduce((m,c)=>Math.hypot(c.x+24,c.z-57.9)<Math.hypot(m.x+24,m.z-57.9)?c:m),underGirder=S.platformGirderTop-S.platformGirderDepth;
 const abacusTop=y(col.x,underGirder,col.z),neck=y(col.x,underGirder-S.abacus-S.capitalHeight,col.z);
 const ends=fp.trays.flatMap(([a,b])=>[a,b]).filter(p=>Math.hypot(p[0]-col.x,p[1]-col.z)<3);
 assert.ok(ends.length>=2,`${ends.length} tray ends by the column`);
 for(const p of ends){const top=y(p[0],T.trayBottom+T.trayLip,p[1]),bottom=y(p[0],T.trayBottom,p[1]);
  assert.ok(Math.max(top,bottom)<abacusTop-5||Math.min(top,bottom)>neck+5,`a tray end at y ${top.toFixed(0)}-${bottom.toFixed(0)} over the capital's ${abacusTop.toFixed(0)}-${neck.toFixed(0)}`);}
});

test('W15 S4/F4: the west canopies run on under Waverley Bridge toward its east face, their west ends held, shaded under the deck (R-wv2-b)',()=>{
 const C=F.WAVERLEY_W8_CANOPY,list=F.waverleyWestCanopies(plan),bridge=WAVERLEY_ROOF_CUTOUTS.find(r=>r.some(p=>p[0]<-90))!;
 assert.ok(list.length>=5);
 for(const c of list){const L=Math.hypot(c.b[0]-c.a[0],c.b[1]-c.a[1]),u=[(c.b[0]-c.a[0])/L,(c.b[1]-c.a[1])/L];
  assert.ok((c.under??0)>=C.under+4,`${c.under} m under the deck (wave 11: ${C.under})`);
  assert.ok(inRing(c.b,bridge),'the east end still under the deck');
  // the deck's west face is `under` m back from the east end: just in front of it is out from under the deck, just behind it under
  assert.ok(!inRing([c.b[0]-u[0]!*(c.under!+1),c.b[1]-u[1]!*(c.under!+1)],bridge)&&inRing([c.b[0]-u[0]!*(c.under!-1),c.b[1]-u[1]!*(c.under!-1)],bridge),'under measured from the west face');
  // no up-facing roof vertex past the west face keeps more than `shade` of the paint
  const b=new Batch({colored:true,uv:false});F.westCanopyBatch(b,[c]);const r=rgb(C.roof)[1]!;
  for(let i=0;i<b.positions.length;i+=3){if(b.normals[i+1]!<.5)continue;const s=(b.positions[i]!-c.a[0])*u[0]!+(b.positions[i+2]!-c.a[1])*u[1]!;
   if(s>L-c.under!+1e-3&&Math.abs(b.colors[i+1]!-r)<1e-6)assert.fail('full roof paint under the deck');}}
 // re-pinned wave 55 (deliberate; owner ruling 2026-12-29: the Waverley Bridge front may be reworked, pitched canopies back under the deck, R-wv2-b): each stands its own `lengths` less `under` out from the deck, 1.5 m tolerance; was the longest past x -145
 for(const c of list){const out=Math.hypot(c.b[0]-c.a[0],c.b[1]-c.a[1])-c.under!;assert.ok(C.lengths.some(([,l])=>Math.abs(out-(l-C.under))<=1.5),`${out.toFixed(1)} m out`);}
});

test('W15 S2: the capital carries a carving map (acanthus blades and two tiers on the bell), no new triangles (R-wv1-b)',()=>{
 const M=WAVERLEY_W15_CAPITAL_MAP,cap=waverleyCapital(),t=capitalTexture(),d=t.image.data as Uint8Array,n=M.size;
 assert.equal(cap.triangles,168,'the wave-14 triangle count');
 assert.equal(cap.uvs.length/2,cap.positions.length/3,'a UV a vertex');
 const at=(u:number,v:number)=>d[(Math.min(n-1,Math.floor(v*n))*n+Math.min(n-1,Math.floor(u*n)))*4]!;
 assert.equal(at(0,0),255,'the plain corner is white (faces without UVs keep their colour)');
 // the leaf panel: a bright midrib, darker veins and notches across the blade
 const leafRow=(v:number)=>Array.from({length:32},(_,i)=>at(M.leaf[0]+(M.leaf[1]-M.leaf[0])*(i+.5)/32,v));
 for(const v of [.2,.4,.6]){const row=leafRow(v);assert.ok(Math.max(...row)-Math.min(...row)>=120,`leaf row at v ${v}: ${Math.min(...row)}-${Math.max(...row)}`);}
 // the bell panel: two tiers, each with leaves on a dark ground
 const bell=(u:number,v:number)=>at(M.bell[0]+(M.bell[1]-M.bell[0])*u,v);
 for(const v of [.15,.65])assert.ok(bell(.25,v)>bell(0,v)+100,`a tier's leaf at v ${v}`);
 // the leaves and the bell sample their panels
 let leaf=0,onBell=0;for(let i=0;i<cap.uvs.length;i+=2){const u=cap.uvs[i]!;if(u>=M.leaf[0]-1e-9&&u<=M.leaf[1]+1e-9)leaf++;else if(u>=M.bell[0]-1e-9&&u<=M.bell[1]+1e-9)onBell++;}
 assert.ok(leaf>=16*13&&onBell>=8*4,`${leaf} leaf, ${onBell} bell vertices mapped`);
});

test('W15 S2: the ironwork takes soot patches, darker nodes and a darker web foot, day and night, after the profile block (R-wv1-b3)',()=>{
 const W=WAVERLEY_W15_GRIME,m=new THREE.MeshLambertMaterial({vertexColors:true});addIronProfile(m);
 const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,{} as THREE.WebGLRenderer);
 assert.match(t.vertexShader,/vIronWorld = \(modelMatrix\*vec4\(transformed,1\.0\)\)\.xyz;/);
 const fs=t.fragmentShader,grime=fs.split('// waverley-iron-grime-begin')[1]?.split('// waverley-iron-grime-end')[0];
 assert.ok(grime,'a grime block');assert.ok(fs.indexOf('waverley-iron-profile-end')<fs.indexOf('waverley-iron-grime-begin'),'after the profile');
 assert.match(grime!,/waverleyIronNoise\(vIronWorld\.xz/);assert.match(grime!,/diffuseColor\.rgb \*= grimeK;/);
 assert.doesNotMatch(grime!,/night|uNight/i,'not gated on the night: soot by day and night');
 assert.match(fs,/#include <emissivemap_fragment>\ntotalEmissiveRadiance \*= waverleyGrimeK;/,'the paint\'s glow dimmed by the same soot');
 assert.ok(W.patchDepth>=.15&&W.patchDepth<=.3&&W.nodeDepth>=.2&&W.nodeDepth<=.35,'visible, not black');
});

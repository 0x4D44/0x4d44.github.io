// Wave 6 fit-out and footbridges (S4, S6; station baseline f3cf4cb2 sections 2 and 4): white opal globe pendants, cable trays drawn as
// ladder trays of cable, cage faces that read as mesh at distance, a framed deck underside with its lamps under the top chord, warm pendant
// halos, and signal posts that go dark after dark.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import type {Pt} from '../../core/geo.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import {buildWaverleyStation,WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import {waverleyFitClear,waverleyRailPieces,waverleyStationPlan,WAVERLEY_STRUCTURE} from '../src/waverley-station-structure.ts';
import {cageTexture,globeMaterial,trayTexture,waverleyFurnitureBatches,waverleyFurniturePlan,WAVERLEY_BOWL_GRADE,WAVERLEY_CAGE_FAR,WAVERLEY_FURNITURE,WAVERLEY_GLOBE,WAVERLEY_TRAY_MAP} from '../src/waverley-furniture.ts';
import {waverleyFootbridges,WAVERLEY_FOOTBRIDGE,WAVERLEY_FOOTBRIDGE_DECKS} from '../src/waverley-footbridges.ts';
import {createPlatformLamps,WV_PENDANT_HALO,WV_PENDANT_HALO_EYE,WV_PENDANT_HALO_HOLE,WV_PENDANT_HALO_LIFT} from '../src/station-lamps.ts';
import {createSignals,SIGNAL_PAINT_NIGHT} from '../src/signals.ts';
import type {OverlaySignal} from '../src/signals.ts';
import {WAVERLEY_LEVELS} from '../src/waverley-mesh.ts';

const json=(name:string)=>JSON.parse(readFileSync(new URL(`../src/data/${name}`,import.meta.url),'utf8'));
const data=unpackWaverleyScene(json('waverley-scene.json'));
const stationRoof=waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID)),plan=waverleyStationPlan(data,stationRoof,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS),tracks=waverleyRailPieces(data);
const fp=waverleyFitClear(waverleyFurniturePlan(waverleyStationPlan(data,stationRoof,WAVERLEY_ROOF_CUTOUTS),tracks),plan,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
const F=WAVERLEY_FURNITURE,B=WAVERLEY_FOOTBRIDGE,flat={rangeUnder:()=>({min:WAVERLEY_LEVELS.ground,max:WAVERLEY_LEVELS.ground,mean:WAVERLEY_LEVELS.ground})};
const luma=(c:number[])=>.2126*c[0]+.7152*c[1]+.0722*c[2];

test('S4 wave 6: each pendant is a white opal globe (R-wv1-b2), widest at its equator, drawn in to a grey gallery at the top',()=>{
 // Re-pinned wave 7 (station baseline 8965d8d0, S4 item 1: "faceted 7-gon blobs ... b2's are smooth ... a metal cap"): the globe is a
 // sphere `ball` round its centre, traced per pixel in a box (waverley-fitout-w7.test.ts), so its outline is round at every size. The
 // lathe's ring checks become the sphere's: round its centre `equator` over the foot, its foot at globeBottom (within the 2 cm the old
 // point sat under the sphere), its top under the rod's foot; white by vertex colour; the grey gallery is now the dark metal cap (w7 test).
 const G=waverleyFurnitureBatches({...fp,trays:[],columnScreens:[],kiosks:[],gates:[],railings:[],hungScreens:[],signs:[],cages:[],ole:[]}).globes;
 const deck=WAVERLEY_LEVELS.platform,g0=deck+F.globeBottom,cy=g0+WAVERLEY_GLOBE.equator,[hx,hz]=fp.clusters[0].heads[0];
 // Re-pinned wave 32 (deliberately; station baselines 8c4c42f5, S4: "large short-drop globes"): the sphere narrower (ball .17 -> .13)
 // round the same centre, `equator` 0.19 m over the globe bottom (the night heads, halo lift and pools pinned there), so its foot now
 // stands 0.06 m over the globe bottom, not within 0.025 m of it; the same 0.025 m band, moved up by the 0.04 m the radius shrank.
 assert.ok(Math.abs(WAVERLEY_GLOBE.equator-.19)<1e-9,'the centre where it was');
 assert.ok(WAVERLEY_GLOBE.ball<=F.shadeRadius&&cy-WAVERLEY_GLOBE.ball-g0<.065&&cy-WAVERLEY_GLOBE.ball>=g0+.04,'the sphere\'s foot just over the globe bottom');
 const rodFoot=g0+2*F.globeRadius-.04+F.shadeHeight;assert.ok(Math.abs(cy+WAVERLEY_GLOBE.ball-rodFoot)<1e-9,'its top at the rod\'s foot');
 let n=0;for(let i=0;i<G.positions.length;i+=3){if(Math.hypot(G.positions[i]-hx,G.positions[i+2]-hz)>.3)continue;n++;
  assert.ok(Math.abs(G.uvs[i/3*2]-hx)<1e-9&&Math.abs(G.uvs[i/3*2+1]-hz)<1e-9,'the box carries its globe\'s centre');
  const c=[G.colors[i],G.colors[i+1],G.colors[i+2]];assert.ok(luma(c)>.6&&c[0]-c[2]<.2,`globe colour ${c.map(v=>v.toFixed(2))}`);}
 assert.equal(n,24,'one box at the head');
 assert.equal(G.triangles,fp.clusters.reduce((s,c)=>s+c.heads.length,0)*12,'a box a globe: 12 triangles a pendant');
});

test('S4 wave 6: the cable trays are a ladder tray of cables, mapped along their length, in their own draw, darker than the white steel',()=>{
 const {trays,overhead}=waverleyFurnitureBatches({...fp,clusters:[],columnScreens:[],kiosks:[],gates:[],railings:[],hungScreens:[],signs:[],cages:[],ole:[]});
 // Re-pinned wave 7 (station baseline 8965d8d0, S4 item 2: several runs, with drops, R-wv1-b3): a quad a tray, a riser at each end and
 // the second run's quad after all the first runs (waverley-fitout-w7.test.ts), so the first runs keep their places and their v below.
 // Re-pinned again wave 7 pass 2 (S4 item 3, a jog per run): the second run is three pieces on a run of run2JogMin m or more.
 // Pass 3: each riser drawn on both faces (+4 a tray).
 // Pass 4 (fit-out p3 score): the second run one straight piece, its risers moved to the ironwork's draw.
 // Pass 4b: no second run on a tray shorter than run2Min m.
 // Re-pinned wave 8 pass 3 (station baseline 8b85c035, S4 item 1, the floating run end): each second run's two risers also carry the
 // ladder map on both faces, after all the runs (+8 triangles a second run).
 // Re-pinned wave 14 (deliberately; station baseline 7f37b527, S4 item 2, both scorers: the riser read as a perforated square panel beside
 // the run in wv-platform-11-east): the risers and their skins are gone, so a quad a tray and a quad a second run.
 assert.equal(trays.triangles,2*fp.trays.length+2*fp.trays.filter(([a,b])=>Math.hypot(b[0]-a[0],b[1]-a[1])>=WAVERLEY_FURNITURE.run2Min).length,'one quad a tray and the second run');
 // the underside left the ironwork's draw (its lips and hangers stay there): no up-facing quad at the tray's underside in `overhead`
 for(let i=0;i<overhead.normals.length;i+=3)assert.ok(!(overhead.normals[i+1]>.99&&Math.abs(overhead.positions[i+1]-F.trayBottom)<1e-6),'tray underside in the ironwork');
 // the quad's v runs one tile every trayTile m along the tray
 fp.trays.forEach(([a,b],k)=>{const len=Math.hypot(b[0]-a[0],b[1]-a[1]),vs=[0,1,2,3].map(j=>trays.uvs[(k*4+j)*2+1]);assert.ok(Math.abs(Math.max(...vs)-len/F.trayTile)<1e-6,`tray ${k}: v to ${Math.max(...vs).toFixed(2)}`);});
 const t=trayTexture(),d=t.image.data as Uint8Array,w=t.image.width,h=t.image.height,T=WAVERLEY_TRAY_MAP;
 assert.ok(t.wrapT===THREE.RepeatWrapping&&t.generateMipmaps&&w<=64&&h<=64);
 // rails at both edges, a rung across every 32 rows, cables between: the mean is mid-dark (it reads against the white girders)
 for(let j=0;j<h;j++){assert.equal(d[4*(j*w)],T.rail);assert.equal(d[4*(j*w+w-1)],T.rail);}
 for(let i=3;i<w-3;i++){assert.equal(d[4*i],T.rung);assert.equal(d[4*(32*w+i)],T.rung);}
 // Re-pinned wave 11 (deliberately, same 60-wide band, 80-140 -> 190-250; station baseline 50760dd3, S4 item 2: the dark-cabled map
 // rendered the trays as near-black ladders where R-wv1-b3's are pale galvanised mesh): the mean is pale; the tint still keeps it under
 // the white girders (waverley-fitout-w5.test.ts).
 // Re-pinned wave 32 (deliberately, same 60-wide band, 190-250 -> 110-170; station baselines 8c4c42f5, S2: the pale mesh tray read as
 // "a white perforated plate" over the column, and s1 found "almost no cable trays"): a mid-grey ladder of cables (about 138), between
 // wave 6's dark map and wave 11's white one, still under the white girders.
 let sum=0;for(let i=0;i<d.length;i+=4)sum+=d[i];const mean=sum/(w*h);assert.ok(mean>110&&mean<170,`mean ${mean.toFixed(0)}`);
 const st=buildWaverleyStation(data,flat);
 try{const m=st.roof.getObjectByName('waverley-cable-trays') as THREE.Mesh;assert.ok(m&&(m.material as THREE.MeshLambertMaterial).map===t);}finally{st.dispose();}
});

test('S4 wave 6: a cage face reads as mesh at every distance: a grey veil between the drawn wires, the far tint heavier',()=>{
 const mips=cageTexture().mipmaps as unknown as {data:Uint8Array;width:number}[];
 for(const {data:d,width:w}of mips){if(w<4)continue;
  let veil=0,n=0;for(let j=w*3/8;j<w*5/8;j++)for(let i=w*3/8;i<w*5/8;i++){const a=d[4*(j*w+i)+3];n++;if(a>0)veil++;}
  assert.equal(veil,n,`no fully open texel inside the frame at ${w} px`);
 }
 assert.ok(WAVERLEY_CAGE_FAR.veil>=.15&&WAVERLEY_CAGE_FAR.veil<.5&&WAVERLEY_CAGE_FAR.tint>.4);
});

test('S6 wave 6: the deck underside is framed by cross girders at the panel points, the plate recessed between, the envelope kept',()=>{
 const {soffit,paint}=waverleyFootbridges({data,ground:flat});
 let girders=0,bays=0;
 for(let i=1;i<soffit.positions.length;i+=3){const y=soffit.positions[i];if(Math.abs(y-B.soffit)<1e-6)girders++;else if(Math.abs(y-B.soffit-B.recess)<1e-6)bays++;}
 const length=WAVERLEY_FOOTBRIDGE_DECKS.filter(d=>d.width!==B.spur).reduce((s,d)=>s+d.path.slice(1).reduce((t,q,i)=>t+Math.hypot(q[0]-d.path[i][0],q[1]-d.path[i][1]),0),0);
 assert.ok(girders/4>=length/B.panel*.8,`${girders/4} cross girders for ${length.toFixed(0)} m of deck`);assert.ok(bays/4>=length/B.panel*.7,`${bays/4} bays`);
 assert.ok(B.recess>=.12&&B.recess<B.deck,'the recess stays inside the deck');
 // nothing of the bridges below the soffit over a track: the cross girders' faces run from the soffit up
 let faces=0;for(let i=0;i<paint.normals.length;i+=3)if(Math.abs(paint.normals[i+1])<1e-6&&Math.abs(paint.positions[i+1]-B.soffit-B.recess)<1e-6)faces++;
 assert.ok(faces>=girders/2,`${faces} girder-face corners at the recess`);
});

test('S6 wave 6: the deck lamps hang under the top chord, where the platform sees them against the balustrade',()=>{
 const {plan:fb}=waverleyFootbridges({data,ground:flat});
 const chordBottom=B.soffit+B.girder-B.chord;
 assert.ok(fb.deckLamps.length>=30);
 for(const [,y]of fb.deckLamps){assert.ok(y+B.globe<=chordBottom-B.lampDrop+1e-6,`globe top ${(y+B.globe).toFixed(2)} m under the chord's ${chordBottom.toFixed(2)}`);assert.ok(y-B.globe>B.soffit+B.deck+.3,'above the deck');}
});

test('S4 wave 6: the pendants\' halos are their globes\' warm white; the open platform lamps keep their kind\'s',()=>{
 const layer=createPlatformLamps([0,4,0,12,4,0],[],0,'wv',true,[{x:30,y:0,z:0,height:6,yaw:0,kind:2,slope:[0,0],reach:8,width:4} as never]);
 try{
  const halos=layer.group.getObjectByName('street-lamp-halos') as THREE.Points,c=halos.geometry.getAttribute('color');
  const warm=new THREE.Color(WV_PENDANT_HALO);
  for(const i of [0,1]){assert.ok(Math.abs(c.getX(i)-warm.r)<1e-6&&Math.abs(c.getZ(i)-warm.b)<1e-6,`pendant ${i}`);assert.ok(c.getX(i)>c.getZ(i),'warm: red over blue');}
  assert.ok(c.getZ(2)>=c.getX(2),'the open platform lamp keeps its cool halo');
 }finally{layer.dispose();}
});

test('S3 wave 6: the instanced signal posts and boxes go dark after dark (unlit paint, no glow), the lamps stay lit',()=>{
 const scene=new THREE.Scene(),signal=(id:number,point:[number,number]):OverlaySignal=>({id,point,ref:'YA 1004',kinds:['main'],
  edge:{wayId:9,from:1,to:2,t:.8,point},travel:[.6,.8],facing:[-.6,-.8],side:'left',sideSource:'assumed-left',berth:'1004',review:'osm-ref-match'});
 const layer=createSignals({attribution:'synthetic',signals:[signal(1,[11,21]),signal(2,[30,40])]},scene,{instanced:true});
 try{
  for(const name of ['signal-posts','signal-boxes']){
   const m=(scene.getObjectByName(name) as THREE.InstancedMesh).material as THREE.MeshBasicMaterial,sh={uniforms:{} as Record<string,{value:number}>,fragmentShader:'#include <common>\n#include <opaque_fragment>',vertexShader:'#include <common>\n#include <project_vertex>'};
   m.onBeforeCompile(sh as never,undefined as never);
   assert.ok(sh.fragmentShader.includes(`outgoingLight *= mix( 1.0, ${SIGNAL_PAINT_NIGHT.toFixed(2)}, uSignalPaintNight )`),name);
   assert.ok(sh.fragmentShader.indexOf('uSignalPaintNight );')<sh.fragmentShader.indexOf('if ( uHeadlampCount > 0 )'),'darkened before the headlamps add their light');
   layer.setNightLevel(1);assert.equal(sh.uniforms.uSignalPaintNight.value,1);layer.setNightLevel(0);assert.equal(sh.uniforms.uSignalPaintNight.value,0);
  }
  assert.ok(SIGNAL_PAINT_NIGHT>0&&SIGNAL_PAINT_NIGHT<=.1,'dark at night, not black');
  const lamp=(scene.getObjectByName('signal-lamps') as THREE.InstancedMesh).material as THREE.Material;assert.ok(!lamp.customProgramCacheKey().includes('signal-paint-night'),'the lamps are their own light');
 }finally{layer.dispose();}
});

test('S4 wave 6 pass 3: no lens core over a pendant (a clipped crescent at the globe\'s edge), the globes\' night glow graded and capped',()=>{
 const layer=createPlatformLamps([0,4,0,12,4,0],[],0,'wv',true,[{x:30,y:0,z:0,height:6,yaw:0,kind:2,slope:[0,0],reach:8,width:4} as never]);
 try{
  layer.setLevel(1);const cores=layer.group.getObjectByName('street-lamp-cores') as THREE.Points,c=cores.geometry.getAttribute('color');
  assert.equal(c.count,3,'the clear-air lens cores');
  for(const i of [0,1])assert.equal(c.getX(i)+c.getY(i)+c.getZ(i),0,`pendant ${i}: no lens core`);
  assert.ok(c.getX(2)>.5,'the open platform lamp keeps its core');
  // the halos drawn nearer the eye than the globe round each head, so the globe cannot cut a crescent out of the halo's peak
  const halo=(layer.group.getObjectByName('street-lamp-halos') as THREE.Points).material as THREE.PointsMaterial;
  const vs={uniforms:{} as Record<string,unknown>,vertexShader:THREE.ShaderLib.points.vertexShader,fragmentShader:THREE.ShaderLib.points.fragmentShader};
  halo.onBeforeCompile(vs as never,undefined as never);
  assert.ok(vs.vertexShader.includes(`mvPosition.xyz -= normalize( mvPosition.xyz ) * ${WV_PENDANT_HALO_EYE.toFixed(3)};`),'halo toward the eye');
  assert.ok(WV_PENDANT_HALO_EYE>WAVERLEY_GLOBE.ball+.2&&WV_PENDANT_HALO_EYE<1);
  assert.ok(vs.fragmentShader.includes(`diffuseColor.a *= smoothstep( ${(WV_PENDANT_HALO_HOLE*.55).toFixed(3)}, ${(WV_PENDANT_HALO_HOLE*1.3).toFixed(3)}, length( gl_PointCoord - 0.5 ) * 2.0 );`),'the centre open over the globe');
  assert.ok(WV_PENDANT_HALO_HOLE>=WAVERLEY_GLOBE.ball/1.6&&WV_PENDANT_HALO_HOLE<.6,'the hole at least the globe in the 3.2 m halo');
  assert.ok(vs.vertexShader.includes(`transformed.y += ${WV_PENDANT_HALO_LIFT.toFixed(3)};`),'centred on the globe');
  assert.ok(Math.abs(WV_PENDANT_HALO_LIFT-(F.globeBottom+WAVERLEY_GLOBE.equator-(WAVERLEY_STRUCTURE.lampRim-.02)))<1e-9,'the head to the globe\'s centre');
 }finally{layer.dispose();}
 const m=globeMaterial(),sh={uniforms:{} as Record<string,unknown>,fragmentShader:'#include <common>\n#include <emissivemap_fragment>',vertexShader:''};
 try{m.onBeforeCompile(sh as never,undefined as never);
  assert.match(sh.fragmentShader,/globeFacing \* globeFacing/);assert.ok(sh.fragmentShader.includes(`vec3(${WAVERLEY_BOWL_GRADE.cap.toFixed(2)}) )`),'capped');
  assert.ok(WAVERLEY_BOWL_GRADE.cap<=.5&&WAVERLEY_BOWL_GRADE.limb<=.3);}finally{m.dispose();}
});

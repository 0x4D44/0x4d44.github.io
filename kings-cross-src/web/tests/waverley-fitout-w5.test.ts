// Wave 5 fit-out and footbridges (S4, S6; fit-out p1 score section 4): open framed signal cages, visible cable trays, the overhead line's
// supports with every wire end on one, warm deck lamps, the balustrade lit and the soffit lifted after dark, kerbed covered ramp ends.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import type {Pt} from '../../core/geo.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import {WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import {waverleyFitClear,waverleyRailPieces,waverleyStationPlan,WAVERLEY_STRUCTURE} from '../src/waverley-station-structure.ts';
import {cageTexture,waverleyFurnitureBatches,waverleyFurniturePlan,WAVERLEY_CAGE_FAR,WAVERLEY_CAGE_FRAME_SHADE,WAVERLEY_FURNITURE,WAVERLEY_FURNITURE_PAINT} from '../src/waverley-furniture.ts';
import {balustradeMaterial,lanternMaterial,soffitMaterial,waverleyFootbridges,WAVERLEY_BRIDGE_NIGHT,WAVERLEY_FOOTBRIDGE,WAVERLEY_FOOTBRIDGE_DECKS,WAVERLEY_LANTERN_GLOW,WAVERLEY_RAMP} from '../src/waverley-footbridges.ts';
import {WAVERLEY_LEVELS} from '../src/waverley-mesh.ts';

const json=(name:string)=>JSON.parse(readFileSync(new URL(`../src/data/${name}`,import.meta.url),'utf8'));
const data=unpackWaverleyScene(json('waverley-scene.json'));
const stationRoof=waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID)),plan=waverleyStationPlan(data,stationRoof,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS),tracks=waverleyRailPieces(data);
const fp=waverleyFitClear(waverleyFurniturePlan(waverleyStationPlan(data,stationRoof,WAVERLEY_ROOF_CUTOUTS),tracks),plan,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
const segDist=(p:Pt,a:Pt,b:Pt):number=>{const dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz,t=l?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/l)):0;return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dz);};
const trackDist=(p:Pt):number=>Math.min(...tracks.map(([a,b])=>segDist(p,a,b)));
const deckGap=(p:Pt):number=>Math.min(...WAVERLEY_FOOTBRIDGE_DECKS.map(d=>Math.min(...d.path.slice(1).map((q,i)=>segDist(p,d.path[i],q)))-d.width/2));
const F=WAVERLEY_FURNITURE,S=WAVERLEY_STRUCTURE,ENVELOPE_TOP=4.8;
const gutterUnderside=S.gutterGirderTop-S.gutterGirderDepth;
const shader=(m:THREE.Material)=>{const sh={uniforms:{} as Record<string,unknown>,fragmentShader:'#include <common>\n#include <emissivemap_fragment>\n#include <lights_fragment_end>',vertexShader:'#include <common>'};m.onBeforeCompile(sh as never,undefined as never);return sh.fragmentShader;};

test('S4 wave 5: a cage is framed in dark angle at every distance, its mesh open once the face is small (no pale box at 50 m)',()=>{
 const mips=cageTexture().mipmaps as unknown as {data:Uint8Array;width:number}[];
 for(const {data:d,width:w}of mips){
  // the corner texel is frame: opaque and dark, at every level
  assert.equal(d[3],255,`frame opaque at ${w} px`);assert.ok(d[0]<=(w>=32?WAVERLEY_CAGE_FRAME_SHADE:WAVERLEY_CAGE_FAR.farShade),`frame dark at ${w} px (${d[0]})`);
  // pass 3 (w5 p1 score: far cages hollow picture frames): the far frame is one texel, the mesh inside a grey tint at 0.3-0.5 alpha
  if(w<32&&w>2){const q=4*((w>>1)*w+1);assert.equal(d[q],255,`frame one texel at ${w} px`);}
  if(w<8)continue;
  let on=0,n=0,tint=0;for(let j=w*3/8;j<w*5/8;j++)for(let i=w*3/8;i<w*5/8;i++){n++;const a=d[4*(j*w+i)+3];if(a>127)on++;if(a>=.3*255&&a<=.5*255&&d[4*(j*w+i)]===255)tint++;}
  if(w>=32)assert.ok(on/n>.1&&on/n<.7,`mesh at ${w} px: ${(on/n).toFixed(2)} wire`);else assert.equal(tint,n,`grey tint at ${w} px`);
 }
 // the frame is a real band (R-wv1-b2's angle), the wires pale, the cage tall over a head still above the train
 assert.ok(F.cageFrame>=8);assert.ok(WAVERLEY_FURNITURE_PAINT.cage<0xb0b0b0,'mid grey mesh, not the pale box');
 assert.ok(F.cageHeight>=1.25&&gutterUnderside-F.cageHeight-F.headHeight>=ENVELOPE_TOP+.05);
});

test('S4 wave 5: cable trays read under the girders: 0.45 m galvanised grey, side lips, hanger rods to the girder',()=>{
 const b=waverleyFurnitureBatches({...fp,clusters:[],columnScreens:[],kiosks:[],gates:[],railings:[],hungScreens:[],signs:[],cages:[],ole:[]}),P=b.overhead.positions,N=b.overhead.normals;
 // Re-pinned wave 7 (deliberately, floor 0x98 -> 0x88; station baseline 8965d8d0, S4 item 2: the tray still reads as "one straight light
 // run" against R-wv1-b3's darker galvanised trays): the tray's grey 0xaab1b5 -> 0x8f979c, still above a dark band and under the white steel.
 assert.ok(F.trayWidth>=.45&&F.trayLip>=.1);assert.ok((WAVERLEY_FURNITURE_PAINT.tray>>16)<0xc0&&(WAVERLEY_FURNITURE_PAINT.tray>>16)>0x88,'light galvanised (pass 3: registers from the platform eye), not the white steel nor a dark band');
 let lips=0,rods=0;const underGirder=S.platformGirderTop-S.platformGirderDepth;
 for(let i=0;i<P.length;i+=3){if(Math.abs(N[i+1])<.01&&Math.abs(P[i+1]-F.trayBottom-F.trayLip)<1e-6)lips++;if(Math.abs(P[i+1]-underGirder)<1e-6)rods++;}
 assert.ok(lips>=fp.trays.length*4,`${lips} lip-top vertices for ${fp.trays.length} trays`);
 assert.ok(rods>=fp.trays.length*4,`${rods} rod-top vertices at the girder's underside`);
});

test('S4 wave 5: the overhead line hangs on drop tubes and insulators at the gutter girders, every wire end on a support, none in a bridge',()=>{
 assert.ok(fp.ole.length>=150,`${fp.ole.length} supports`);
 for(const o of fp.ole){
  assert.ok(trackDist(o.at)<.05,`support off its track at ${o.at}`);assert.ok(Math.abs(Math.hypot(o.tube[0]-o.at[0],o.tube[1]-o.at[1])-F.oleOffset)<1e-6);
  assert.ok(Math.abs(o.top-gutterUnderside)<1e-6,`a support hangs from the gutter girder, not ${o.top.toFixed(2)} m (no long anchor tubes)`);
  assert.ok(plan.gutters.some(([x])=>Math.abs(x-o.at[0])<1e-6),'at a gutter girder');
  assert.ok(deckGap(o.tube)>1&&deckGap(o.at)>1,`support at ${o.at} in a footbridge`);
  assert.ok(fp.cages.every(c=>Math.hypot(c.x-o.tube[0],c.z-o.tube[1])>F.cageAcross/2+F.oleTube),'tube clear of the cages');
 }
 // every free end of a contact wire run is at a support (wv-roof-underside's floating wire, the p1 score's item 2)
 const key=(q:readonly number[])=>`${q[0].toFixed(2)},${q[2].toFixed(2)}`,count=new Map<string,number>();
 const contact=fp.wires.filter(([a,b])=>a[1]===F.contactWire&&b[1]===F.contactWire);for(const w of contact)for(const q of w)count.set(key(q),(count.get(key(q))??0)+1);
 let ends=0;for(const w of contact)for(const q of w)if(count.get(key(q))===1){ends++;assert.ok(fp.ole.some(o=>Math.hypot(o.at[0]-q[0],o.at[1]-q[2])<2.5),`wire end at ${q[0].toFixed(1)},${q[2].toFixed(1)} with no support`);}
 assert.ok(ends>=20,`${ends} run ends`);
 // droppers only under a messenger
 const messengers=fp.wires.filter(([a,b])=>a[1]===F.messenger&&b[1]===F.messenger);
 for(const [a,b]of fp.wires)if(a[1]!==b[1])assert.ok(messengers.some(([m,n])=>segDist([a[0],a[2]],[m[0],m[2]],[n[0],n[2]])<.05),'a dropper under no messenger');
 // geometry: four members a support, four long faces each; all under the gutter girder, nothing below the contact wire
 const {ole}=waverleyFurnitureBatches(fp);assert.ok(ole.triangles<=fp.ole.length*32&&ole.triangles>=fp.ole.length*24,`${ole.triangles} triangles`);
 const ys=ole.positions.filter((_,i)=>i%3===1);assert.ok(Math.max(...ys)<=gutterUnderside+1e-6&&Math.min(...ys)>=F.contactWire-.05);
});

test('S6 wave 5: the deck lamps glow amber, the balustrade takes their warm light and the soffit a dark warm lift after dark, by night only',()=>{
 const [r,g,b]=WAVERLEY_LANTERN_GLOW;assert.ok(g/r<=.3&&b/r<=.06&&r<=1.6,'warm and under the filmic map\'s white (wave 4: 3.0, 2.16, 1.26 clipped white)');
 const lantern=lanternMaterial(),soffit=soffitMaterial(),bal=balustradeMaterial();
 try{
  assert.match(shader(lantern),/vec3\( 1\.500, 0\.380, 0\.060 \) \* uWinNight/);
  const s=shader(soffit);assert.match(s,/totalEmissiveRadiance \+= vec3\( [0-9.]+, [0-9.]+, [0-9.]+ \) \* uWinNight/);
  assert.match(shader(bal),/totalEmissiveRadiance \+= vec3\( [0-9.]+, [0-9.]+, [0-9.]+ \) \* uWinNight/);
  const [sr,,sb]=WAVERLEY_BRIDGE_NIGHT.soffit,[br,bg,bb]=WAVERLEY_BRIDGE_NIGHT.balustrade;
  // MEASURED: the night exposure is about x3, and 0.11 lit the soffit a pale beige; the soffit stays a dark warm grey
  assert.ok(sr<=.02&&sr>sb,'soffit: a dark warm lift');assert.ok(br>bg&&bg>bb&&br<=.15,'balustrade: warm, not cream');
  assert.ok(bal.alphaTest>=.5&&bal.side===THREE.DoubleSide&&bal.map,'still the cut-out balustrade');
 }finally{lantern.dispose();soffit.dispose();bal.dispose();}
});

test('S6 wave 5: the deck soffit is its own draw, every face looking down, at the soffit',()=>{
 const ground={rangeUnder:()=>({min:WAVERLEY_LEVELS.ground,max:WAVERLEY_LEVELS.ground,mean:WAVERLEY_LEVELS.ground})};
 const {soffit,plan:fb}=waverleyFootbridges({data,ground});
 assert.ok(soffit.triangles>=2*WAVERLEY_FOOTBRIDGE_DECKS.length,`${soffit.triangles} soffit triangles`);
 for(let i=0;i<soffit.normals.length;i+=3)assert.ok(soffit.normals[i+1]<-.99,'faces down');
 // re-pinned wave 6 (station baseline f3cf4cb2, S6 item 3: a flat dark slab): the cross girders' soffits at the soffit, the deck plate
 // between them recessed WAVERLEY_FOOTBRIDGE.recess above it; nothing below the soffit (waverley-fitout-w6.test.ts counts them)
 for(let i=1;i<soffit.positions.length;i+=3){const y=soffit.positions[i];assert.ok(Math.abs(y-WAVERLEY_FOOTBRIDGE.soffit)<1e-6||Math.abs(y-WAVERLEY_FOOTBRIDGE.soffit-WAVERLEY_FOOTBRIDGE.recess)<1e-6,`soffit at ${y.toFixed(3)}`);}
 // the covered ramp ends inside the station are kerbed (HES: carriageway ramps with covered ends in the station)
 assert.ok(fb.kerbs.length>=4,`${fb.kerbs.length} kerb runs`);assert.ok(WAVERLEY_RAMP.kerb>=.12&&WAVERLEY_RAMP.kerb<=.2);
});

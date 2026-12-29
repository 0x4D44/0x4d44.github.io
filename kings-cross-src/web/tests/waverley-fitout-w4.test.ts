// Wave 4 fit-out and footbridges (S4, S6): pendants clear of the footbridges as round bowls, the overhead line and signal cages under the
// roof, the footbridge balustrade as close vertical bars, and deck lamps on both sides in front of it.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import type {Pt} from '../../core/geo.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import {buildWaverleyStation,WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import {waverleyFitClear,waverleyRailPieces,waverleyStationPlan,WAVERLEY_STRUCTURE} from '../src/waverley-station-structure.ts';
import {cageMaterial,cageTexture,globeMaterial,waverleyFurnitureBatches,waverleyFurniturePlan,WAVERLEY_FURNITURE,WAVERLEY_GLOBE,WAVERLEY_GLOBE_DAY} from '../src/waverley-furniture.ts';
import {waverleyBalustradeTexture,waverleyFootbridges,WAVERLEY_BALUSTRADE_PATTERN,WAVERLEY_ENCLOSED_SPAN,WAVERLEY_FOOTBRIDGE,WAVERLEY_FOOTBRIDGE_DECKS} from '../src/waverley-footbridges.ts';
import {WAVERLEY_LEVELS} from '../src/waverley-mesh.ts';
import {oleW44EarthWires} from '../src/waverley-ole-w44.ts';

const json=(name:string)=>JSON.parse(readFileSync(new URL(`../src/data/${name}`,import.meta.url),'utf8'));
const data=unpackWaverleyScene(json('waverley-scene.json'));
const stationRoof=waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID)),plan=waverleyStationPlan(data,stationRoof,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS),tracks=waverleyRailPieces(data);
const fp=waverleyFitClear(waverleyFurniturePlan(waverleyStationPlan(data,stationRoof,WAVERLEY_ROOF_CUTOUTS),tracks),plan,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
const segDist=(p:Pt,a:Pt,b:Pt):number=>{const dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz,t=l?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/l)):0;return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dz);};
const trackDist=(p:Pt):number=>Math.min(...tracks.map(([a,b])=>segDist(p,a,b)));
const inRing=(p:Pt,r:readonly Pt[]):boolean=>{let yes=false;for(let i=0,j=r.length-1;i<r.length;j=i++)if((r[i][1]>p[1])!==(r[j][1]>p[1])&&p[0]<(r[j][0]-r[i][0])*(p[1]-r[i][1])/(r[j][1]-r[i][1])+r[i][0])yes=!yes;return yes;};
const deckGap=(p:Pt):number=>Math.min(...WAVERLEY_FOOTBRIDGE_DECKS.map(d=>Math.min(...d.path.slice(1).map((q,i)=>segDist(p,d.path[i],q)))-d.width/2),
 inRing(p,WAVERLEY_ENCLOSED_SPAN.ring)?-1:Math.min(...WAVERLEY_ENCLOSED_SPAN.ring.map((q,i,r)=>segDist(p,q,r[(i+1)%r.length]))));
const F=WAVERLEY_FURNITURE,ENVELOPE={half:1.7,top:4.8};

test('S4 wave 4: a cluster by a footbridge hangs across its platform, no pendant reaching toward the deck; wv-footbridge-p11\'s among them',()=>{
 let turned=0;
 // Re-pinned wave 7 (S4 item 3, rows of five): a row by a footbridge stays the old cluster of bridgeCount.
 for(const c of fp.clusters){assert.ok(c.heads.length===F.clusterCount||c.heads.length===F.bridgeCount);const g=deckGap([c.x,c.z]);
  for(const h of c.heads)assert.ok(deckGap(h)>=Math.min(F.bridgeLampClear,g-.5),`pendant at ${h[0].toFixed(1)},${h[1].toFixed(1)}: ${deckGap(h).toFixed(2)} m from a deck, its centre ${g.toFixed(2)}`);
  const d:Pt=[Math.sin(c.rotY),Math.cos(c.rotY)];if(c.heads.every(h=>Math.abs((h[0]-c.x)*d[0]+(h[1]-c.z)*d[1])<1e-6))turned++;}
 assert.ok(turned>=2,`${turned} clusters turned across`);
 // The cluster in front of the main bridge in wv-footbridge-p11 (eye 73.5, 21.2 looking east; the score's 560-600, 135-185 overlap).
 const c=fp.clusters.find(q=>Math.hypot(q.x-77.8,q.z-19.6)<.5)!;assert.ok(c,'the p11 cluster');
 assert.ok(Math.max(...c.heads.map(h=>h[0]))<78.3,'its east pendant no longer hangs 2.7 m from the deck (x 78.7)');
});

test('S4 wave 4: each pendant is a round eight-sided opal lantern, smooth-shaded, not a five-sided prism',()=>{
 const b=waverleyFurnitureBatches({...fp,trays:[],columnScreens:[],kiosks:[],gates:[],railings:[],hungScreens:[],signs:[],cages:[]}),G=b.globes;
 const heads=fp.clusters.reduce((s,c)=>s+c.heads.length,0);
 // re-pinned wave 6 (station baseline f3cf4cb2, S4 item 1: white globes, not bowls): two bands of quads and a fan, 40 triangles (24 before)
 // Re-pinned wave 7 (station baseline 8965d8d0, S4 item 1: "faceted 7-gon blobs ... need 16 or more segments"): the globe is a sphere
 // traced per pixel in a 12-triangle box, so the eight-direction and vertex-grade checks below became the shader's: smooth (the sphere's
 // own normal, every direction) and graded (the night glow's share at the top, WAVERLEY_GLOBE.nightTop, at most half the foot's).
 assert.equal(G.triangles,heads*12,'a box a globe, the sphere traced in it');
 {const m=globeMaterial(),sh={uniforms:{} as Record<string,unknown>,fragmentShader:'#include <common>\n#include <normal_fragment_maps>\n#include <emissivemap_fragment>',vertexShader:'#include <common>\n#include <project_vertex>'};
  try{m.onBeforeCompile(sh as never,undefined as never);assert.match(sh.fragmentShader,/normal = normalize\( globeHit - vGlobeC \);/,'smooth: the sphere\'s normal');}finally{m.dispose();}
  assert.ok(WAVERLEY_GLOBE.nightTop<=.5,'graded: the top glows at most half the foot');}
 // a shallow bowl 0.4 m across, and opal by day: its own light when the night ramp is off (the first capture's undersides read brown)
 assert.ok(F.shadeRadius>=.2);
 const m=globeMaterial(),shader={uniforms:{} as Record<string,unknown>,fragmentShader:'#include <common>\n#include <emissivemap_fragment>',vertexShader:''};
 try{m.onBeforeCompile(shader as never,undefined as never);assert.match(shader.fragmentShader,/\(1\.0 - uGlobeNight\) \* bowlGrade \* vec3/);assert.ok(Math.min(...WAVERLEY_GLOBE_DAY)>.3);}finally{m.dispose();}
});
test('S4 wave 4: the signal aspects light themselves red',()=>{
 const m=cageMaterial(),shader={uniforms:{},fragmentShader:'#include <emissivemap_fragment>',vertexShader:''};
 try{m.onBeforeCompile(shader as never,undefined as never);assert.match(shader.fragmentShader,/vColor\.r > 0\.5/);// re-pinned wave 5 pass 3: alphaTest .5 -> .02 and blended, so a far cage keeps its mesh's grey tint (w5 p1 score: hollow frames); the gaps still cut out
  assert.ok(m.alphaTest>0&&m.transparent&&m.side===THREE.DoubleSide);}finally{m.dispose();}
});

test('S4 wave 4: the overhead line over the tracks under the roof, clear of the trains, and only the contact wire under a footbridge',()=>{
 const contact=fp.wires.filter(([a,b])=>a[1]===F.contactWire&&b[1]===F.contactWire),messenger=fp.wires.filter(([a,b])=>a[1]===F.messenger&&b[1]===F.messenger);
 const droppers=fp.wires.filter(([a,b])=>a[1]!==b[1]);
 const len=(w:[number,number,number][][])=>w.reduce((s,[a,b])=>s+Math.hypot(b[0]-a[0],b[2]-a[2]),0);
 assert.ok(len(contact)>2000,`${len(contact).toFixed(0)} m of contact wire`);assert.ok(len(messenger)>1500&&droppers.length>300,`${len(messenger).toFixed(0)} m of messenger, ${droppers.length} droppers`);
 assert.equal(contact.length+messenger.length+droppers.length,fp.wires.length);
 assert.ok(F.contactWire<WAVERLEY_FOOTBRIDGE.soffit&&F.contactWire>=ENVELOPE.top-.2&&F.messenger<WAVERLEY_STRUCTURE.gutterGirderTop-WAVERLEY_STRUCTURE.gutterGirderDepth);
 const outline=plan.outline,edge=(p:Pt)=>Math.min(...[outline,...plan.cutouts].map(r=>Math.min(...r.map((q,i)=>segDist(p,q,r[(i+1)%r.length])))));
 for(const [a,b]of fp.wires){const m:Pt=[(a[0]+b[0])/2,(a[2]+b[2])/2];assert.ok(trackDist(m)<.05,`wire off its track at ${m}`);
  for(const c of [[a[0],a[2]],[b[0],b[2]]] as Pt[])assert.ok(inRing(c,outline)&&edge(c)>=F.wireEave-1e-6,`wire end at ${c} within ${F.wireEave} m of the roof's edge`);
  if(Math.max(a[1],b[1])>F.contactWire+1e-6)assert.ok(deckGap(m)>F.wireBridgeClear,`messenger or dropper in a footbridge at ${m}`);}
});

test('S4 wave 4: signal cages hung from the gutter girders over the tracks, their heads above the train envelope, none in a footbridge',()=>{
 assert.ok(fp.cages.length>=20&&fp.cages.length<=120,`${fp.cages.length} cages`);
 for(const c of fp.cages){const p:Pt=[c.x,c.z];
  assert.ok(trackDist(p)>=F.cageOffset-1e-6&&trackDist(p)<F.cageOffset+1.5,`cage ${trackDist(p).toFixed(2)} m from a track`);
  assert.ok(deckGap(p)>=F.cageBridgeClear,`cage at ${p} by a footbridge`);
  assert.ok(plan.gutters.some(([x,z0,z1])=>Math.abs(x-c.x)<F.cageOffset+.01&&c.z>=Math.min(z0,z1)-1.5&&c.z<=Math.max(z0,z1)+1.5),`cage at ${p} under a gutter girder`);}
 const b=waverleyFurnitureBatches({...fp,clusters:[],trays:[],columnScreens:[],kiosks:[],gates:[],railings:[],hungScreens:[],signs:[]});
 const top=WAVERLEY_STRUCTURE.gutterGirderTop-WAVERLEY_STRUCTURE.gutterGirderDepth,ys=b.cages.positions.filter((_,i)=>i%3===1);
 assert.ok(Math.max(...ys)<=top+1e-6&&Math.min(...ys)>=ENVELOPE.top+.05,`cages ${Math.min(...ys).toFixed(2)}-${Math.max(...ys).toFixed(2)} m`);
 // re-pinned wave 42 (deliberately; station baselines e20b453b S4, both scorers: faces on small grids, R-wv1-b2 large stepped cages): +12 a cage (pass 3: a short fitting, two faces, and a hood bar, underside and lip, on each face) and +6 a stepped cage (waverley-cages-w42.ts), the old cap otherwise unchanged
 // re-pinned wave 55 (the owner's ruling of 2026-12-29: where a photo and an older look test disagree, the photo wins: signal heads): 42 -> 54 a cage, a round hood over each lens
 assert.ok(b.cages.triangles<=fp.cages.length*(30+12+12)+6*fp.cages.filter(c=>c.step).length);
 const t=cageTexture(),a=t.image.data as Uint8Array;let open=0;for(let i=3;i<a.length;i+=4)if(a[i]<128)open++;
 assert.ok(open/(a.length/4)>.4,'a mesh, mostly open');assert.equal((t.mipmaps as unknown as {data:Uint8Array}[]).at(-1)!.data[3],255,'the last mip is wire');
 const flat={rangeUnder:()=>({min:WAVERLEY_LEVELS.ground,max:WAVERLEY_LEVELS.ground,mean:WAVERLEY_LEVELS.ground})},s=buildWaverleyStation(data,flat);
 try{
  assert.ok(s.roof.getObjectByName('waverley-signal-cages') instanceof THREE.Mesh);
  const w=s.roof.getObjectByName('waverley-overhead-line');assert.ok(w instanceof THREE.LineSegments);// re-pinned wave 44 (deliberately; station baselines d9e12bbb S2, both scorers: overhead-line hardware sparse against R-wv1-b2): the one draw also carries an earth wire over each messenger run (waverley-ole-w44.ts); same equality
  assert.equal(w.geometry.getAttribute('position').count,2*(fp.wires.length+oleW44EarthWires(fp.wires).length));
 }finally{s.dispose();}
});

test('S6 wave 4: the balustrade is a dense run of close vertical bars (R-wv1-d), not rings in a saltire',()=>{
 const B=WAVERLEY_BALUSTRADE_PATTERN,t=waverleyBalustradeTexture(),n=t.image.width,a=t.image.data as Uint8Array;
 // Across a row at mid-height: count the bars (iron runs).
 const row=Math.round(n*.5);let bars=0,prev=false;for(let i=0;i<n;i++){const iron=a[4*(row*n+i)+3]>127;if(iron&&!prev)bars++;prev=iron;}
 assert.ok(bars>=B.bars-1,`${bars} bars a bay at mid-height`);assert.ok(WAVERLEY_FOOTBRIDGE.bay/B.bars<=.12,'bars at most 0.12 m apart');
});

test('S6 wave 4: deck lamps on both sides of the bridges, between the lattice and the balustrade',()=>{
 const ground={rangeUnder:()=>({min:WAVERLEY_LEVELS.ground,max:WAVERLEY_LEVELS.ground,mean:WAVERLEY_LEVELS.ground})};
 const {plan:fb}=waverleyFootbridges({data,ground});const main=WAVERLEY_FOOTBRIDGE_DECKS[0],half=main.width/2,F2=WAVERLEY_FOOTBRIDGE;
 // lamps away from the line's bends (within 3 m of a joint the other leg's offset is not this one's)
 // Re-pinned wave 7 pass 2 (fit-out p1 score, S6 item 3: "hang lamps on the footbridge as in wv1-d"; from wv-footbridge-p11 the
 // chord hid the inboard globes' tops): each globe now on a bracket outside the girder line, in front of the lattice, so the band
 // checked is outside the chord (and within a bracket's reach), not between the lattice and the balustrade.
 const onMain=fb.deckLamps.filter(([x,,z])=>main.path.every(q=>Math.hypot(q[0]-x,q[1]-z)>3)).map(([x,,z])=>Math.min(...main.path.slice(1).map((q,i)=>segDist([x,z],main.path[i],q)))).filter(d=>d<half+1);
 assert.ok(onMain.length>=30,`${onMain.length} lamps on the main bridge`);
 for(const d of onMain){assert.ok(d<half+.5,`lamp ${d.toFixed(2)} m off the line is on its bracket`);assert.ok(d>half+F2.chord/2+F2.globe-1e-6,'lamp clear of the lattice');}
});

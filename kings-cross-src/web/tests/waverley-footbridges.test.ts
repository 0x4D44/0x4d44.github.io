import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import type {Pt} from '../../core/geo.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import {createTerrain} from '../../core/terrain.ts';
import type {TerrainFile} from '../../core/terrain.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import terrainFile from '../src/data/waverley-terrain.json' with {type:'json'};
import frontage from '../src/data/waverley-frontage.json' with {type:'json'};
import {buildWaverleyStation,waverleyStationRoof,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID} from '../src/waverley-station.ts';
import {waverleyGround} from '../src/waverley-scene.ts';
import {waverleyRailPieces,waverleyStationPlan,WAVERLEY_STRUCTURE} from '../src/waverley-station-structure.ts';
import {caseGlassMaterial,waverleyCaseSpill,WAVERLEY_CASE_INTERIOR,WAVERLEY_CASE_GLASS_NIGHT,WAVERLEY_FOOTBRIDGE_COUNT,lanternMaterial,WAVERLEY_LANTERN_DAY,waverleyBalustradeTexture,waverleyBridgeDeck,WAVERLEY_FOOTBRIDGE_PAINT,WAVERLEY_FOOTBRIDGE_SHAFTS,WAVERLEY_ENCLOSED_SPAN,WAVERLEY_FOOTBRIDGE,WAVERLEY_FOOTBRIDGE_DECKS,WAVERLEY_RAMP,WAVERLEY_RAMPS} from '../src/waverley-footbridges.ts';
import type {WaverleyFootbridgePlan} from '../src/waverley-footbridges.ts';
import {windowNight} from '../src/materials.ts';

const data=unpackWaverleyScene(dataFile as never),context=createTerrain(terrainFile as unknown as TerrainFile),ground=waverleyGround(data,context);
const roof=waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID))!,tracks=waverleyRailPieces(data);
const segDist=(p:Pt,[a,b]:readonly [Pt,Pt]):number=>{const dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz,t=l?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/l)):0;return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dz);};
const trackDist=(p:Pt):number=>Math.min(...tracks.map(s=>segDist(p,s)));
const inRing=(p:Pt,r:readonly Pt[]):boolean=>{let yes=false;for(let i=0,j=r.length-1;i<r.length;j=i++)if((r[i][1]>p[1])!==(r[j][1]>p[1])&&p[0]<(r[j][0]-r[i][0])*(p[1]-r[i][1])/(r[j][1]-r[i][1])+r[i][0])yes=!yes;return yes;};
const ringDist=(p:Pt,r:readonly Pt[]):number=>Math.min(...r.map((a,i)=>segDist(p,[a,r[(i+1)%r.length]])));
const lengthOf=(p:readonly Pt[]):number=>p.slice(1).reduce((s,q,i)=>s+Math.hypot(q[0]-p[i][0],q[1]-p[i][1]),0);
const station=buildWaverleyStation(data,ground,context),group=station.platforms.getObjectByName('waverley-footbridges') as THREE.Group;
const plan=group.userData.footbridges as WaverleyFootbridgePlan;
/** Every corner and centroid of every triangle the footbridges and ramps draw. */
function points():{name:string;p:THREE.Vector3}[]{
 const out:{name:string;p:THREE.Vector3}[]=[];
 group.traverse(o=>{if(!(o instanceof THREE.Mesh))return;const pos=o.geometry.getAttribute('position'),idx=o.geometry.index!;
  for(let i=0;i<idx.count;i+=3){const v=[0,1,2].map(k=>new THREE.Vector3().fromBufferAttribute(pos,idx.getX(i+k)));out.push(...v.map(p=>({name:o.name,p})),{name:o.name,p:v[0].clone().add(v[1]).add(v[2]).divideScalar(3)});}});
 return out;
}

test('S6 footbridges: the OSM count and spans (main ~170 m, the 32 x 9.8 m enclosed span, the east bridge 33 + 19 m)',()=>{
 const main=WAVERLEY_FOOTBRIDGE_DECKS.find(d=>d.id==='way/233937572')!;
 assert.ok(Math.abs(lengthOf(main.path)-170)<2,`main bridge ${lengthOf(main.path).toFixed(1)} m`);
 assert.ok(Math.abs(lengthOf(WAVERLEY_FOOTBRIDGE_DECKS.find(d=>d.id==='way/323457477')!.path)-33.4)<.5);
 assert.ok(Math.abs(lengthOf(WAVERLEY_FOOTBRIDGE_DECKS.find(d=>d.id==='way/226878991')!.path)-19)<.5);
 const r=WAVERLEY_ENCLOSED_SPAN.ring,long=Math.hypot(r[1][0]-r[0][0],r[1][1]-r[0][1]),short=Math.hypot(r[0][0]-r[5][0],r[0][1]-r[5][1]);
 assert.ok(Math.abs(long-32)<1&&Math.abs(short-9.8)<.6,`enclosed span ${long.toFixed(1)} x ${short.toFixed(1)} m`);
 assert.equal(WAVERLEY_RAMPS.length,2);
 for(const ramp of WAVERLEY_RAMPS)assert.ok(Math.abs(lengthOf(ramp.slope)-100)<2&&lengthOf(ramp.covered)>40,`${ramp.name} ramp ${lengthOf(ramp.slope).toFixed(0)} + ${lengthOf(ramp.covered).toFixed(0)} m`);
 // the lattice: soffit and depth as R-wv1-d, the top clear of the roof's gutter girders
 const gutterUnderside=WAVERLEY_STRUCTURE.gutterGirderTop-WAVERLEY_STRUCTURE.gutterGirderDepth;
 assert.ok(WAVERLEY_FOOTBRIDGE.soffit>=4.8&&WAVERLEY_FOOTBRIDGE.girder>=1.5&&WAVERLEY_FOOTBRIDGE.soffit+WAVERLEY_FOOTBRIDGE.girder<gutterUnderside);
});

// Wave 3 re-pin: four batches -> five, the cast-iron balustrade's cut-out material (alphaTest) is its own draw.
test('S6 footbridges and ramps are drawn in seven batches, counted, under the Waverley caps',()=>{
 // Re-pinned wave 23: six -> seven, the lift cases' glass in its own night-lit material (station baseline d752f33c s2: the lift glass
 // in wv-footbridge-p11 an unlit mid blue-grey after dark).
 // Re-pinned wave 5: five -> six, the deck soffit in its own night-lit material (fit-out p1 score: a near-black soffit at night).
 const names=group.children.map(c=>c.name).sort();
 assert.deepEqual(names,['waverley-footbridge-balustrade','waverley-footbridge-case-glass','waverley-footbridge-ironwork','waverley-footbridge-soffit','waverley-ramp-decks','waverley-ramp-lanterns','waverley-ramp-walls']);
 let tris=0;group.traverse(o=>{if(o instanceof THREE.Mesh)tris+=o.geometry.index!.count/3;});
 assert.ok(tris>5000&&tris<60000,`${tris} triangles`);
 assert.ok(plan.columns.length>=20,`${plan.columns.length} columns`);
 // re-pinned wave 55 (deliberately; owner ruling 2026-12-29: the glazed walkway comes out, with its two lifts): 7 -> 6
 assert.ok(plan.shafts.length>=6,`${plan.shafts.length} lift shafts and stair towers`);
 assert.ok(plan.lamps.length>=2,`${plan.lamps.length} lamp standards`);
});

test('S6 nothing stands in a train: no part lower than 4.8 m within 1.7 m of a track centre line; columns and shafts clear of the tracks',()=>{
 for(const {name,p}of points())if(p.y<WAVERLEY_FOOTBRIDGE.envelopeTop-1e-6)assert.ok(trackDist([p.x,p.z])>=WAVERLEY_FOOTBRIDGE.envelopeHalf,`${name} at ${p.toArray().map(v=>v.toFixed(2))} is in a train's envelope`);
 for(const c of plan.columns)assert.ok(trackDist([c.x,c.z])>=WAVERLEY_FOOTBRIDGE.trackClear,`column at ${c.x},${c.z}`);
 for(const s of plan.shafts){const h=WAVERLEY_FOOTBRIDGE.shaftHalf;for(const [dx,dz]of [[-h,-h],[h,-h],[h,h],[-h,h]])assert.ok(trackDist([s.at[0]+dx,s.at[1]+dz])>=WAVERLEY_FOOTBRIDGE.envelopeHalf,`${s.id}`);}
});

test('S6 nothing pierces the roof: under the station roof every part is below the gutter girders; columns stand on the floor or a platform, clear of the roof columns, the bridges and the central block',()=>{
 const limit=WAVERLEY_STRUCTURE.gutterGirderTop-WAVERLEY_STRUCTURE.gutterGirderDepth;
 for(const {name,p}of points()){const q:Pt=[p.x,p.z];if(inRing(q,roof.outer)&&!roof.holes.some(h=>inRing(q,h))&&ringDist(q,roof.outer)>.05)assert.ok(p.y<=limit,`${name} at ${p.toArray().map(v=>v.toFixed(2))} reaches the roof's girders`);}
 const roofColumns=waverleyStationPlan(data,roof,WAVERLEY_ROOF_CUTOUTS).columns,bridges=frontage.bridges.map(b=>b.ring as Pt[]),block=data.buildings.find(b=>b.id==='way/225997712')!.outer;
 const platforms=data.platforms.map(p=>p.path);
 for(const c of plan.columns){
  const p:Pt=[c.x,c.z];
  assert.ok(!bridges.some(b=>inRing(p,b))&&!inRing(p,block),`column ${p} under a bridge or in the block`);
  assert.ok(roofColumns.every(r=>Math.hypot(r.x-c.x,r.z-c.z)>=1.2),`column ${p} on a roof column`);
  const floor=platforms.some(r=>inRing(p,r))?.915:ground.rangeUnder([[c.x-.3,c.z-.3],[c.x+.3,c.z-.3],[c.x+.3,c.z+.3],[c.x-.3,c.z+.3]],.3).min;
  assert.ok(Math.abs(c.y0-floor)<1e-6&&c.y1===WAVERLEY_FOOTBRIDGE.soffit,`column ${p} stands ${c.y0} on ${floor}`);
 }
});

test('S6 ramps leave Waverley Bridge at its drawn deck and fall to the station floor, the balustrade stepping down',()=>{
 const deck=waverleyBridgeDeck(context),wb=frontage.bridges[1].ring as Pt[];
 assert.equal(plan.ramps.length,2);
 for(const r of plan.ramps){
  const first=r.sections[0],last=r.sections.at(-1)!;
  assert.ok(ringDist(first.centre,wb)<.05,`${r.name} ramp starts on Waverley Bridge's face`);
  assert.ok(Math.abs(first.y-deck(first.centre))<1e-6,`${r.name} ramp meets the drawn deck`);
  // re-pinned wave 3: the deck is the MEASURED centreline (waverleyBridgeDeckRule), the falls 9.97 (north) and 9.42 m (south); same 3 m band
  const fall=first.y-last.y;assert.ok(fall>8.5&&fall<11.5,`${r.name} ramp falls ${fall.toFixed(2)} m`);
  assert.ok(Math.abs(last.y-(ground.heightAt(...last.centre)+.02))<.1,`${r.name} ramp lands on the floor`);
  for(let k=1;k<r.sections.length;k++)assert.ok(r.sections[k].y<=r.sections[k-1].y+1e-9,'the ramp only falls');
  for(const s of r.sections)assert.ok(s.left+s.right>=WAVERLEY_RAMP.carriageway*.6,`${r.name} ramp ${(s.left+s.right).toFixed(1)} m wide at ${s.s.toFixed(0)} m`);
 }
 // stepped: every upward face of the walls, balustrade, coping and piers is level (the parapet steps down, it never slopes)
 const walls=group.getObjectByName('waverley-ramp-walls') as THREE.Mesh,pos=walls.geometry.getAttribute('position'),nor=walls.geometry.getAttribute('normal'),idx=walls.geometry.index!;
 let tops=0;
 for(let i=0;i<idx.count;i+=3){const v=[0,1,2].map(k=>idx.getX(i+k));if(nor.getY(v[0])<.99)continue;tops++;
  assert.ok(Math.max(...v.map(j=>pos.getY(j)))-Math.min(...v.map(j=>pos.getY(j)))<1e-6,`a sloping top face at ${pos.getX(v[0]).toFixed(1)},${pos.getZ(v[0]).toFixed(1)}`);}
 assert.ok(tops>100,`${tops} level top faces`);
});

test('S6 the ramp lanterns glow only after dark (windowNight), as the platform blades do',()=>{
 const m=lanternMaterial(),shader={uniforms:{} as Record<string,unknown>,fragmentShader:'#include <common>\n#include <emissivemap_fragment>',vertexShader:''};
 m.onBeforeCompile(shader as never,undefined as never);
 assert.equal(shader.uniforms.uWinNight,windowNight);assert.match(shader.fragmentShader,/totalEmissiveRadiance = max\( totalEmissiveRadiance, .* \* uWinNight \)/);
 // Re-pinned wave 11 (deliberately; station baseline 50760dd3, S4 item 4: the deck lamps' undersides read brown, faceted boxes, where
 // R-wv1-d's are pale round glass): by day only the glass's faint light through it (WAVERLEY_LANTERN_DAY), each channel under 0.1 linear
 // (the night glow's red is 1.5), so the lamps still do not glow by day; after dark the night glow takes over (the max above).
 const day=m.emissive.clone().convertSRGBToLinear();assert.equal(m.emissive.getHex(),WAVERLEY_LANTERN_DAY);
 [day.r,day.g,day.b].forEach(v=>assert.ok(v<.1,'no glow by day: a faint glass light at most'));m.dispose();
});

test('S6 dispose frees the footbridge materials',()=>{
 const s=buildWaverleyStation(data,ground,context),g=s.platforms.getObjectByName('waverley-footbridges')!;let freed=0;
 for(const name of ['waverley-footbridge-ironwork','waverley-ramp-walls','waverley-ramp-lanterns','waverley-footbridge-balustrade'])((g.getObjectByName(name) as THREE.Mesh).material as THREE.Material).addEventListener('dispose',()=>freed++);
 s.dispose();assert.equal(freed,4);
});

test('S6 wave 3: an ornate cast-iron balustrade behind the lattice, globe lamps on the deck, and framed lift cases (R-wv1-d, R-wv1-b)',()=>{
 const F=WAVERLEY_FOOTBRIDGE,deckTop=F.soffit+F.deck,limit=WAVERLEY_STRUCTURE.gutterGirderTop-WAVERLEY_STRUCTURE.gutterGirderDepth;
 const mesh=group.getObjectByName('waverley-footbridge-balustrade') as THREE.Mesh|undefined;
 assert.ok(mesh,'the balustrade is drawn');
 const m=mesh.material as THREE.MeshLambertMaterial;
 assert.ok(m.alphaTest>=.5&&m.map===waverleyBalustradeTexture()&&m.side===THREE.DoubleSide,'a cut-out pattern, seen from both sides');
 // the pattern is pierced (neither a solid plate nor bare), and its mips keep the bars (max alpha), so a far bridge keeps its railing
 const t=waverleyBalustradeTexture(),a=t.image.data as Uint8Array;let iron=0;for(let i=3;i<a.length;i+=4)if(a[i]>127)iron++;
 const share=iron/(a.length/4);assert.ok(share>.25&&share<.7,`${(share*100).toFixed(0)}% iron`);
 const mips=t.mipmaps as unknown as {data:Uint8Array}[];assert.equal(mips.at(-1)!.data[3],255,'the last mip is iron');
 // it stands on the deck, 1.05 m high, and runs both sides of the main bridge
 const pos=mesh.geometry.getAttribute('position');let run=0;
 for(let i=0;i<pos.count;i++)assert.ok(pos.getY(i)>=deckTop-1e-6&&pos.getY(i)<=deckTop+F.balustrade+1e-6,`balustrade vertex at ${pos.getY(i).toFixed(2)} m`);
 const idx=mesh.geometry.index!;for(let i=0;i<idx.count;i+=6){const v=[0,1,2].map(k=>idx.getX(i+k)),lo=v.filter(j=>pos.getY(j)<deckTop+.01);if(lo.length===2)run+=Math.hypot(pos.getX(lo[0])-pos.getX(lo[1]),pos.getZ(lo[0])-pos.getZ(lo[1]));}
 // both sides of the main bridge to the enclosed span and of the east bridge: 225 m at wave 3 (MEASURED)
 assert.ok(run>200,`${run.toFixed(0)} m of balustrade`);
 // globe lamps along the decks at the balustrade's top, under the roof's girders
 assert.ok(plan.deckLamps.length>=25,`${plan.deckLamps.length} deck lamps`);
 for(const [x,y,z]of plan.deckLamps)assert.ok(y>deckTop+.8&&y+F.globe<limit,`deck lamp at ${x.toFixed(1)},${y.toFixed(2)},${z.toFixed(1)}`);
 // every lift case carries the shed columns' gilt (its pilaster caps), not a bare box
 const paint=group.getObjectByName('waverley-footbridge-ironwork') as THREE.Mesh,pp=paint.geometry.getAttribute('position'),col=paint.geometry.getAttribute('color');
 const gilt=new THREE.Color(WAVERLEY_FOOTBRIDGE_PAINT.gilt);assert.ok(plan.shafts.length>=6); // wave 55: as above
 for(const s of plan.shafts){let n=0;for(let i=0;i<pp.count;i++)if(Math.abs(pp.getX(i)-s.at[0])<F.shaftHalf+.3&&Math.abs(pp.getZ(i)-s.at[1])<F.shaftHalf+.3&&Math.abs(col.getX(i)-gilt.r)<.02&&Math.abs(col.getY(i)-gilt.g)<.02&&Math.abs(col.getZ(i)-gilt.b)<.02)n++;
  assert.ok(n>=4*24,`${s.id}: ${n} gilt vertices`);}
 assert.ok(WAVERLEY_FOOTBRIDGE_SHAFTS.length>=plan.shafts.length);
});

test('S6 wave 23: the count and spans, each from OSM with the photo it was read from (owner ruling 2026-12-02 20:11)',()=>{
 const C=WAVERLEY_FOOTBRIDGE_COUNT,ids=new Set(C.flatMap(c=>c.ways));
 // two high-level bridges and two ramps; every deck and ramp drawn is in the table
 // re-pinned wave 55 (deliberately; owner ruling 2026-12-29: the glazed walkway comes out): the enclosed span is not drawn, so not counted
 assert.deepEqual(C.map(c=>c.what),['main bridge','east bridge','north ramp','south ramp']);
 for(const d of WAVERLEY_FOOTBRIDGE_DECKS.filter(d=>d.width!==WAVERLEY_FOOTBRIDGE.spur))assert.ok(ids.has(d.id),`${d.id} in the table`);
 for(const r of WAVERLEY_RAMPS)for(const w of r.ways.split('+'))assert.ok(ids.has(w),`${w} in the table`);
 assert.ok(!ids.has(WAVERLEY_ENCLOSED_SPAN.id));
 // the spans are the drawn ones
 const deckLen=(id:string)=>lengthOf(WAVERLEY_FOOTBRIDGE_DECKS.find(d=>d.id===id)!.path);
 const span=(what:string)=>C.find(c=>c.what===what)!.span;
 assert.ok(Math.abs(deckLen('way/233937572')-span('main bridge'))<2);
 assert.ok(Math.abs(deckLen('way/323457477')+deckLen('way/226878991')-span('east bridge'))<1.5);
 for(const r of WAVERLEY_RAMPS)assert.ok(Math.abs(lengthOf(r.slope)+lengthOf(r.covered)-span(`${r.name} ramp`))<2,`${r.name} ramp`);
 // the main bridge and both ramps are read from reference photos (R-wv1-d is S6's view); the rest are OSM alone
 for(const what of ['main bridge','north ramp','south ramp'])assert.ok(C.find(c=>c.what===what)!.photos.length>0,what);
 assert.ok(C.find(c=>c.what==='main bridge')!.photos.includes('R-wv1-d'));
});

test('S6 wave 23: the lift cases\' glass is its own draw, lit from inside after dark only',()=>{
 // re-pinned wave 23 pass 3 (w23 footbridge p1 cmp score: "a flat emissive card"): the glass is four faces a case whose UVs carry the
 // case (u: 4 x height in dm + face + across, v: metres up) for the interior drawn in caseGlassMaterial; no top (it z-fought the cornice)
 const mesh=group.getObjectByName('waverley-footbridge-case-glass') as THREE.Mesh;
 assert.equal(mesh.geometry.index!.count/3,8*plan.shafts.length,'four glass faces in every lift case');
 const col=mesh.geometry.getAttribute('color'),c=new THREE.Color(WAVERLEY_FOOTBRIDGE_PAINT.caseGlass),uv=mesh.geometry.getAttribute('uv'),pos=mesh.geometry.getAttribute('position');
 // vertex colours are linear; the glass keeps its pale blue-grey paint by day
 assert.ok(Math.abs(col.getX(0)-c.r)<.02&&Math.abs(col.getZ(0)-c.b)<.02,'the case glass colour');
 for(let i=0;i<uv.count;i++){
  const s=plan.shafts.find(s=>Math.hypot(s.at[0]-pos.getX(i),s.at[1]-pos.getZ(i))<2)!,H=s.y1-s.y0;
  assert.ok(Math.abs(Math.floor(uv.getX(i)/4)/10-H)<.06,'u carries the case height');
  assert.ok(Math.abs(uv.getY(i)-(pos.getY(i)-s.y0))<1e-3,'v is the height above the case floor');
 }
 const m=caseGlassMaterial();
 try{
  const sh={uniforms:{} as Record<string,unknown>,fragmentShader:'#include <common>\n#include <emissivemap_fragment>\n#include <lights_fragment_end>',vertexShader:'#include <common>\n#include <uv_vertex>'};
  m.onBeforeCompile(sh as never,undefined as never);
  assert.match(sh.vertexShader,/vCaseUv = uv;/);
  assert.match(sh.fragmentShader,/if \( uWinNight > 0\.003 \) \{[\s\S]*totalEmissiveRadiance \+= vec3\( 0\.200, 0\.088, 0\.022 \) \* caseLight \* uWinNight;\n\}/);
  assert.equal(sh.uniforms.uWinNight,windowNight,'gated on the night level: by day uWinNight is 0');
  const I=WAVERLEY_CASE_INTERIOR,[r,g,b]=WAVERLEY_CASE_GLASS_NIGHT;
  assert.ok(r>=2*g&&g>=3*b,'warm and saturated, in the balustrade\'s family (pass 2 read a flat beige)');
  assert.ok(I.cabTop<.6&&I.shaftGlow<I.cabTop,'brightest low in the cab, darker to its roof, darker still in the shaft above');
  assert.ok(I.cab<I.transom&&I.paneVary>0&&I.railDark>0&&I.mullionDark>0,'rails, the mullion\'s shadow and the panes vary');
 }finally{m.dispose();}
});

test('S6 wave 23: the lift cases spill a little light on the floor, inside the pendants\' pool extent only',()=>{
 const spill=waverleyCaseSpill(plan.shafts,[60,-80,100,60]);
 assert.deepEqual(spill.map(s=>[s.x,s.z]),plan.shafts.filter(s=>s.at[0]>=60&&s.at[0]<=100&&s.at[1]>=-80&&s.at[1]<=60).map(s=>s.at));
 for(const s of spill){assert.equal(s.heads.length,4);for(const [x,z]of s.heads)assert.ok(Math.hypot(x-s.x,z-s.z)<WAVERLEY_FOOTBRIDGE.shaftHalf,'heads inside the case: the pool falls off from the glass');}
 assert.equal(waverleyCaseSpill(plan.shafts,[0,0,1,1]).length,0);
});

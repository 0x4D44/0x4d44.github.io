// Wave 38, S4 (station baselines 37a7706a, both scorers: "kiosks and offices are boxes with printed fronts", wv-roof-underside x 15-195,
// y 455-590): the kiosks' bars real and their doors set in openings, the fronts dark glass lit from inside after dark, no lettering, and
// the fascias and frames in the station's green.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import {waverleyFitClear,waverleyRailPieces,waverleyStationPlan,WAVERLEY_W34_OFFICE} from '../src/waverley-station-structure.ts';
import {waverleyFurnitureBatches,waverleyFurniturePlan,WAVERLEY_FURNITURE,WAVERLEY_FURNITURE_PAINT,WAVERLEY_W12_KIOSK,WAVERLEY_W32_KIOSK,WAVERLEY_W38_KIOSK} from '../src/waverley-furniture.ts';
import {w38FrontsNight,waverleyW34Fronts,WAVERLEY_W38_FRONTS} from '../src/waverley-w34-fronts.ts';
import {WAVERLEY_W36_KIOSKS} from '../src/waverley-w36-kiosks.ts';
import {Batch} from '../src/materials.ts';
import {WAVERLEY_LEVELS} from '../src/waverley-mesh.ts';

const data=unpackWaverleyScene(dataFile as never),roof=waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID));
const plan=waverleyStationPlan(data,roof,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
const fp=waverleyFitClear(waverleyFurniturePlan(waverleyStationPlan(data,roof,WAVERLEY_ROOF_CUTOUTS),waverleyRailPieces(data)),plan,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
const none={clusters:[],trays:[],columnScreens:[],benches:[],wires:[],kiosks:[],gates:[],railings:[],hungScreens:[],signs:[],cages:[],ole:[]};
const deck=WAVERLEY_LEVELS.platform,k=fp.kiosks[0]!,L=k.length,D=WAVERLEY_FURNITURE.kioskDepth,K=WAVERLEY_W12_KIOSK,W=WAVERLEY_W38_KIOSK;
/** A batch's faces (4 indices to 6) in the kiosk's frame: u along, v across, y over the deck, the normal (nu, nv, ny) and the colour. */
function faces(b:Batch){
 const along=k.rotY+Math.PI/2,ax=Math.cos(along),az=-Math.sin(along),P=b.positions,N=b.normals,C=b.colors,out:{u:number[];v:number[];y:number[];nu:number;nv:number;ny:number;c:number[]}[]=[];
 for(let t=0;t<b.indices.length;t+=6){const ids=[...new Set(b.indices.slice(t,t+6))];const u:number[]=[],v:number[]=[],y:number[]=[];
  for(const i of ids){const dx=P[3*i]!-k.x,dz=P[3*i+2]!-k.z;u.push(dx*ax+dz*az);v.push(-dx*az+dz*ax);y.push(P[3*i+1]!-deck);}
  const i=b.indices[t]!;out.push({u,v,y,nu:N[3*i]!*ax+N[3*i+2]!*az,nv:-N[3*i]!*az+N[3*i+2]!*ax,ny:N[3*i+1]!,c:[C[3*i]!,C[3*i+1]!,C[3*i+2]!]});}
 return out;
}
const one=waverleyFurnitureBatches({...none,kiosks:[k]}).fittings,base=waverleyFurnitureBatches({...none}).fittings;
const kiosk=faces(one).slice(faces(base).length);
const near=(a:number,b:number)=>Math.abs(a-b)<1e-6;

test('W38 S4: each long side\'s mullions and transom stand proud of the painted glass, real bars',()=>{
 const glass=D/2-WAVERLEY_W36_KIOSKS.kiosk.recess+WAVERLEY_W36_KIOSKS.front,gw=L-2*K.pier;
 for(const sg of [-1,1]){
  // faces looking out across the platform, standing W.stand in front of the glass, within the shopfront's width and height
  const bars=kiosk.filter(f=>f.nv*sg>.99&&f.v.every(v=>near(v,sg*(glass+W.stand))));
  const upright=bars.filter(f=>Math.max(...f.y)-Math.min(...f.y)>1),cross=bars.filter(f=>Math.max(...f.u)-Math.min(...f.u)>1);
  assert.equal(upright.length,K.bays-1,'a mullion between each two lights');assert.equal(cross.length,1,'a transom');
  for(const f of upright)assert.ok(near(Math.max(...f.u)-Math.min(...f.u),K.bar)&&Math.max(...f.y)<=K.head+1e-6&&Math.min(...f.y)>=K.stall-1e-6);
  assert.ok(cross[0]!.y.every(y=>Math.abs(y-K.transom)<=K.bar/2+1e-6)&&near(Math.max(...cross[0]!.u)-Math.min(...cross[0]!.u),gw));
  // each mullion's two cheeks run from the glass to its face
  const cheeks=kiosk.filter(f=>Math.abs(Math.abs(f.nu)-1)<1e-6&&f.v.some(v=>near(v,sg*glass))&&f.v.some(v=>near(v,sg*(glass+W.stand))));
  assert.equal(cheeks.length,2*(K.bays-1),'two cheeks a mullion');
  assert.ok(glass+W.stand<D/2,'inside the corner posts\' face');
 }
});

test('W38 S4: each end has a door set in an opening: the wall round it, two reveals and a head, the door set back with a glazed light and a fanlight',()=>{
 const [dw,dh,rd]=W.door,top=WAVERLEY_FURNITURE.kioskHeight-.35;
 assert.ok(dw<D-.4&&dh<top-.1&&rd>=.1,'jambs and a head band round a deep opening');
 for(const sg of [-1,1]){
  const out=kiosk.filter(f=>f.nu*sg>.99);
  // the end wall: nothing at the end face across the opening below its head
  const wall=out.filter(f=>f.u.every(u=>near(u,sg*L/2)));assert.equal(wall.length,3,'the wall in three pieces round the opening');
  for(const f of wall)assert.ok(f.v.every(v=>v<=-dw/2+1e-6)||f.v.every(v=>v>=dw/2-1e-6)||f.y.every(y=>y>=dh-1e-6),'no wall across the opening');
  // the door, set back rd in the opening: its leaf painted on the fronts from the deck to the rail (stiles, rails, a glazed light lit at
  // night, a panel, a handle; pass 2), the fanlight over it here in two lights to the head
  const fan=out.filter(f=>f.u.every(u=>near(u,sg*(L/2-rd))));
  assert.equal(fan.length,2);for(const f of fan)assert.ok(f.y.every(y=>y>=W.leaf[2]-1e-6&&y<=dh+1e-6));
  const leaf=faces(waverleyW34Fronts([k],[])).filter(f=>f.nu*sg>.99);
  assert.equal(leaf.length,1);assert.ok(leaf[0]!.u.every(u=>near(u,sg*(L/2-rd)))&&Math.min(...leaf[0]!.y)<.01&&near(Math.max(...leaf[0]!.y),W.leaf[2]),'the leaf in the opening, deck to rail');
  assert.ok(leaf[0]!.v.every(v=>Math.abs(v)<=dw/2+1e-6)&&near(Math.max(...leaf[0]!.v)-Math.min(...leaf[0]!.v),dw));
  // the reveals face into the opening, the head faces down
  const rev=kiosk.filter(f=>Math.abs(Math.abs(f.nv)-1)<1e-6&&f.u.some(u=>near(u,sg*L/2))&&f.u.some(u=>near(u,sg*(L/2-rd))));
  assert.equal(rev.length,2);for(const f of rev)assert.ok(near(Math.abs(f.v[0]!),dw/2)&&f.nv*Math.sign(f.v[0]!)<0,'facing into the opening');
  assert.ok(kiosk.some(f=>f.ny<-.99&&f.y.every(y=>near(y,dh))&&f.u.some(u=>near(u,sg*(L/2-rd)))),'a head soffit');
 }
});

test('W38 S4: a kiosk is 124 triangles in the fittings and 8 in the fronts, +20 over wave 37 (+220 for the 11), inside the +250 allocation',()=>{
 // MEASURED wave 37 (37a7706a): 104 a kiosk in the fittings, 8 in the fronts (waverley-w32-fitout.test.ts, waverley-w34-hall.test.ts)
 const fronts=waverleyW34Fronts([k],[]).triangles;assert.equal(one.triangles-base.triangles,124);assert.equal(fronts,8);
 assert.equal(fp.kiosks.length,11);assert.ok(fp.kiosks.length*(124+8-104-8)<=250,'the wave-38 office allocation');
});

test('W38 S4: no lettering on any front, and the fascias, frames and doors in the station\'s green',()=>{
 const src=readFileSync(new URL('../src/waverley-w34-fronts.ts',import.meta.url),'utf8');
 assert.ok(!/fillText|strokeText/.test(src),'no glyphs painted on the fronts');
 const green=(h:number|string)=>{const c=new THREE.Color(h);return c.g>c.r*1.2&&c.g>c.b*1.05;};
 for(const h of [WAVERLEY_FURNITURE_PAINT.fascia,WAVERLEY_FURNITURE_PAINT.frame,WAVERLEY_FURNITURE_PAINT.door,WAVERLEY_W34_OFFICE.fascia,WAVERLEY_W34_OFFICE.frame,WAVERLEY_W38_FRONTS.frame,WAVERLEY_W38_FRONTS.fascia])assert.ok(green(h),h.toString(16));
 // the glass dark by day, a faint room only (R-wv1-b MEASURED: its clear lights ~0.4 of the wall's luma); lit after dark, under clipping
 const luma=(h:string)=>{const c=new THREE.Color(h);return .2126*c.r+.7152*c.g+.0722*c.b;},wall=luma('#'+WAVERLEY_FURNITURE_PAINT.kiosk.toString(16));
 for(const h of WAVERLEY_W38_FRONTS.glass)assert.ok(luma(h)<.5*wall,`day glass ${h}`);
 assert.ok(luma(WAVERLEY_W38_FRONTS.lit[0])>luma(WAVERLEY_W38_FRONTS.lit[1])&&luma(WAVERLEY_W38_FRONTS.lit[1])>2.5*luma(WAVERLEY_W38_FRONTS.glass[1]),'graded, lit');
 assert.ok(new THREE.Color(WAVERLEY_W38_FRONTS.lit[0]).r<=WAVERLEY_W38_FRONTS.litMax+1e-3,'under clipping');
 assert.notEqual(WAVERLEY_W32_KIOSK.awningTop,WAVERLEY_FURNITURE_PAINT.fascia,'the awning reads off the fascia');
 // pass 2: each plaque in a darker moulding (no empty placard): on both long sides and both ends, a little larger than the plaque
 const edge=new THREE.Color(W.edgeColor);let ring=0;for(let i=0;i<one.colors.length;i+=3)if(Math.abs(one.colors[i]!-edge.r)<1e-6&&Math.abs(one.colors[i+2]!-edge.b)<1e-6)ring++;
 assert.equal(ring,16,'four moulding faces');assert.ok(W.edge>=.03&&new THREE.Color(W.edgeColor).getHSL({h:0,s:0,l:0}).l<new THREE.Color(WAVERLEY_FURNITURE_PAINT.fascia).getHSL({h:0,s:0,l:0}).l,'a darker edge');
});

test('W38 S4: the fronts\' night map is added after dark only; the day program is unchanged',()=>{
 const m=new THREE.MeshLambertMaterial({emissiveMap:new THREE.Texture()}),level={value:1};let night=false;
 const run=()=>{const shader={uniforms:{} as Record<string,THREE.IUniform>,vertexShader:'',fragmentShader:'#include <common>\n#include <emissivemap_fragment>'};m.onBeforeCompile(shader as never,undefined as never);return shader;};
 const day0=run().fragmentShader;
 const off=w38FrontsNight(m,level,()=>night,new THREE.Texture());assert.ok(off);
 assert.equal(run().fragmentShader,day0,'day text unchanged');assert.ok(!m.customProgramCacheKey().endsWith('-w38-fronts-night'));
 night=true;const s=run();assert.match(s.fragmentShader,/totalEmissiveRadiance \+= uW38FrontLevel \* texture2D\( uW38FrontNight, vEmissiveMapUv \)\.rgb;/);
 assert.equal(s.uniforms.uW38FrontLevel,level);assert.ok(m.customProgramCacheKey().endsWith('-w38-fronts-night'),'its own program after dark');
 off!();night=false;assert.equal(run().fragmentShader,day0);
 assert.equal(w38FrontsNight(new THREE.MeshLambertMaterial(),level,()=>true,new THREE.Texture()),undefined,'no emissive map, no hook');
});

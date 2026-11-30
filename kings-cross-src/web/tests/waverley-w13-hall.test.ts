// Wave 13, the hall and the central block (station baseline 30f13284, "What blocks 9", S5): the concourse units' elevation carved as
// R-wv1-b3's stone screen (a moulded cornice, capitals and sunk panels on the pilasters, a balustrade over the cornice), and the ceiling
// ornament round the dome about 30% darker by day (R-wv1-c).
import test from 'node:test';
import assert from 'node:assert/strict';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {rgb} from '../src/materials.ts';
import {CONCOURSE_CARVING_CELLS,concourseUnitBatches,WAVERLEY_BLOCK_PAINT,WAVERLEY_CONCOURSE_UNIT,WAVERLEY_CONCOURSE_UNIT_IDS} from '../src/waverley-station-block.ts';
import {WAVERLEY_HALL_PAINT} from '../src/waverley-booking-hall.ts';

const data=unpackWaverleyScene(dataFile as never),U=WAVERLEY_CONCOURSE_UNIT;
const same=(a:ArrayLike<number>,b:ArrayLike<number>)=>[0,1,2].every(i=>Math.abs(a[i]!-b[i]!)<1e-6);
const ch=(n:number)=>[n>>16,(n>>8)&255,n&255];

test('W13 S5: the ceiling ornament and its lit edge at 0.89 of wave 11 in each sRGB channel; its shadow and the frieze gilt as they were',()=>{
 const P=WAVERLEY_HALL_PAINT;
 for(const [now,was]of [[P.stencil,0x927245],[P.stencilLight,0x9e7c4b]] as const)ch(now).forEach((c,i)=>assert.ok(Math.abs(c-.89*ch(was)[i]!)<=1,`0x${now.toString(16)} channel ${i}`));
 // The drum's frieze and rosettes keep their wave-12 paint (the hall p3 pass that quietened them was held).
 assert.deepEqual([P.stencilShade,P.gilt,P.giltShade,P.giltLight,P.frame],[0x3c2a1d,0xdcc27a,0x7a6430,0xdec98a,0x8a7050]);
});

test('W13 S5: every concourse unit wall carries a moulded cornice with a dark corona soffit, every pilaster a capital and a sunk panel',()=>{
 const soffit=rgb(U.carved.soffit),[cw,chh]=U.capital,K=CONCOURSE_CARVING_CELLS;
 for(const id of WAVERLEY_CONCOURSE_UNIT_IDS){
  const area=data.buildings.find(b=>b.id===id)!,levels=Number(area.tags['building:levels']),h=levels>0?3*levels:U.height,{stone,carved}=concourseUnitBatches([area],()=>0);
  let soffits=0,panels=0,capitals=0;
  // Re-pinned in wave 14 pass 2 (block p1 cmp score, "blocks S5" 1: no carving at native size): the sunk panel and the necking are
  // painted on the carving map now, so each pier carries one carved quad on the map's pier cell (its die, rosette and necking) in place
  // of the recess-coloured panel and necking quads. The assertion is unchanged: each carved pier counts 8, the corners the old panel and
  // necking quads gave, so a pier without its carving still fails it.
  // Wave 15 pass 2 (re-pin, deliberate): each die is now two quads on the pier cell, split where its head grades into the console's
  // shadow; the one that starts at the cell's foot (v 0) is counted, so the per-pier count and the assertion are unchanged.
  for(let q=0;q<carved.count;q+=4){const u=carved.uvs[q*2]!,v=carved.uvs[q*2+1]!;if(u>=K.pier[0]-1e-9&&u<=K.pier[1]+1e-9&&Math.abs(v)<1e-9)panels+=8;}
  for(let v=0;v<stone.count;v++){const y=stone.positions[v*3+1]!,ny=stone.normals[v*3+1]!,c=stone.colors.slice(v*3,v*3+3);
   if(same(c,soffit)&&ny<-.99&&Math.abs(y-(h-.16))<1e-6)soffits++;
   // A capital's underside: a downward face at the capital's foot.
   if(ny<-.99&&Math.abs(y-(h-U.cornice-chh))<1e-6)capitals++;}
  // Wave 16 (re-pin, deliberate): the console is a scrolled bracket with no underside (its front slopes down to the pier's face), so a
  // capital is counted by its front on the map's console cell standing on the capital's foot; 4 corners each, as the underside gave.
  for(let q=0;q<carved.count;q+=4){const us=[0,1,2,3].map(k=>carved.uvs[(q+k)*2]!),vs=[0,1,2,3].map(k=>carved.uvs[(q+k)*2+1]!),ys=[0,1,2,3].map(k=>carved.positions[(q+k)*3+1]!);
   if(us.every(u=>u>=K.console[0]-1e-9&&u<=K.console[1]+1e-9)&&vs.every(v=>v>=K.console[2]-1e-9)&&Math.abs(Math.min(...ys)-(h-U.cornice-chh))<1e-6)capitals+=4;}
  assert.ok(soffits>=4*4,`${id}: ${soffits/4} corona soffits`);
  // p3: the recess paint is on each pilaster's sunk panel and its necking under the capital.
  assert.ok(panels>=2*4*4&&2*capitals===panels,`${id}: ${panels/8} sunk panels and neckings, ${capitals/4} capitals`);
  void cw;
 }
});

test('W13 S5: a balustrade over the girder band of every single-storey unit wall long enough for a shopfront, one bay to the map',()=>{
 const units=data.buildings.filter(b=>WAVERLEY_CONCOURSE_UNIT_IDS.includes(b.id)),{balustrade}=concourseUnitBatches(units,()=>0),[bh,bo]=U.balustrade;
 assert.ok(balustrade.triangles>=2*10,`${balustrade.triangles} balustrade triangles`);
 const ys=new Set<number>();for(let v=0;v<balustrade.count;v++)ys.add(+balustrade.positions[v*3+1]!.toFixed(4));
 assert.deepEqual([...ys].sort((a,b)=>a-b),[U.height,U.height+bh].map(y=>+y.toFixed(4)),'only on the 3.5 m units, its top under the girder\'s');
 assert.ok(U.height+bh<U.height+U.girder[0]&&bo>U.girder[1],'in front of the girder, which shows over it');
 // u runs in bays from the wall's start, so a pier on the map (its half at each end of the tile, 0.1 of it) falls on every pilaster
 // and covers the corner run-out (p3: bo x tan(half the turn), up to 0.25 of the shortest wall, 1.35 m at a 98 degree turn).
 for(let q=0;q<balustrade.count;q+=4){const us=[0,1,2,3].map(k=>balustrade.uvs[(q+k)*2]!),u0=Math.min(...us);assert.ok(u0<=0&&u0>-.3,`quad ${q/4} starts at u ${u0.toFixed(3)}`);}
});

test('W13 S5 p3: the cornice and balustrade meet their neighbours on each corner\'s mitre, and every girder wall has its balustrade (p1 cmp defects 1-2)',()=>{
 for(const id of WAVERLEY_CONCOURSE_UNIT_IDS){
  const area=data.buildings.find(b=>b.id===id)!,levels=Number(area.tags['building:levels']),h=levels>0?3*levels:U.height,{stone,balustrade}=concourseUnitBatches([area],()=>0);
  // The corona's face (0.34 m out, from h-0.16 to h-0.06): at a convex corner each of its corners is shared with the next wall's; at a
  // concave one (way/636953342 has one) both walls' stop at the corner, four corners unshared.
  const r=area.outer.slice(0,area.outer.length-(area.outer[0]![0]===area.outer.at(-1)![0]&&area.outer[0]![1]===area.outer.at(-1)![1]?1:0));
  let signed=0;for(let i=0;i<r.length;i++){const p=r[i]!,q=r[(i+1)%r.length]!;signed+=p[0]!*q[1]!-q[0]!*p[1]!;}
  const concave=r.filter((q,i)=>{const p=r[(i-1+r.length)%r.length]!,t=r[(i+1)%r.length]!;return ((q[0]!-p[0]!)*(t[1]!-q[1]!)-(q[1]!-p[1]!)*(t[0]!-q[0]!))*signed<0;}).length;
  const corona:number[][]=[];
  for(let v=0;v<stone.count;v++){const y=stone.positions[v*3+1]!;if(Math.abs(stone.normals[v*3+1]!)<1e-6&&(Math.abs(y-(h-.16))<1e-6||Math.abs(y-(h-.06))<1e-6))corona.push([stone.positions[v*3]!,y,stone.positions[v*3+2]!,Math.floor(v/4)]);}
  const alone=corona.filter(p=>!corona.some(q=>q[3]!==p[3]&&Math.hypot(q[0]!-p[0]!,q[1]!-p[1]!,q[2]!-p[2]!)<1e-4));
  assert.ok(corona.length>0&&alone.length===4*concave,`${id}: ${alone.length} of ${corona.length} corona corners meet no neighbour`);
  // The balustrade: one quad on every wall under the girder band.
  const walls=area.outer.length-(area.outer[0]![0]===area.outer.at(-1)![0]&&area.outer[0]![1]===area.outer.at(-1)![1]?1:0);
  if(h+U.girder[0]<=U.girderClear)assert.equal(balustrade.count/4,walls,`${id}: a balustrade on each of its ${walls} walls`);else assert.equal(balustrade.count,0);
 }
});

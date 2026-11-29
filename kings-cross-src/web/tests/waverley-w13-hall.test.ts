// Wave 13, the hall and the central block (station baseline 30f13284, "What blocks 9", S5): the concourse units' elevation carved as
// R-wv1-b3's stone screen (a moulded cornice, capitals and sunk panels on the pilasters, a balustrade over the cornice), and the ceiling
// ornament round the dome about 30% darker by day (R-wv1-c).
import test from 'node:test';
import assert from 'node:assert/strict';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {rgb} from '../src/materials.ts';
import {concourseUnitBatches,WAVERLEY_BLOCK_PAINT,WAVERLEY_CONCOURSE_UNIT,WAVERLEY_CONCOURSE_UNIT_IDS} from '../src/waverley-station-block.ts';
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
 const soffit=rgb(WAVERLEY_BLOCK_PAINT.channel),panel=rgb(U.carved.panel),[cw,chh]=U.capital;
 for(const id of WAVERLEY_CONCOURSE_UNIT_IDS){
  const area=data.buildings.find(b=>b.id===id)!,levels=Number(area.tags['building:levels']),h=levels>0?3*levels:U.height,{stone}=concourseUnitBatches([area],()=>0);
  let soffits=0,panels=0,capitals=0;
  for(let v=0;v<stone.count;v++){const y=stone.positions[v*3+1]!,ny=stone.normals[v*3+1]!,c=stone.colors.slice(v*3,v*3+3);
   if(same(c,soffit)&&ny<-.99&&Math.abs(y-(h-.16))<1e-6)soffits++;
   if(same(c,panel))panels++;
   // A capital's underside: a downward face at the capital's foot.
   if(ny<-.99&&Math.abs(y-(h-U.cornice-chh))<1e-6)capitals++;}
  assert.ok(soffits>=4*4,`${id}: ${soffits/4} corona soffits`);
  assert.ok(panels>=4*4&&capitals===panels,`${id}: ${panels/4} sunk panels and ${capitals/4} capitals`);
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
 // and covers the corner run-out (bo, about 0.09 of a full bay; up to 0.145 of the shortest, a 2 m wall).
 for(let q=0;q<balustrade.count;q+=4){const us=[0,1,2,3].map(k=>balustrade.uvs[(q+k)*2]!),u0=Math.min(...us);assert.ok(u0<0&&u0>-.15,`quad ${q/4} starts at u ${u0.toFixed(3)}`);}
});

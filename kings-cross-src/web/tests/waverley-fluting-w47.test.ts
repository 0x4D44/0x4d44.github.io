// Wave 47, S2 column fluting (station baseline 8095ac11 s1: "the shafts are plain, where b3's are fluted"): flat-faced flutes with a narrow
// lit fillet between each (p3), on the shaft's same 48 triangles.
import assert from 'node:assert/strict';
import test from 'node:test';
import {waverleyStationPlan,waverleyStructureBatches,WAVERLEY_PAINT,WAVERLEY_STRUCTURE} from '../src/waverley-station-structure.ts';
import {WAVERLEY_W47_FLUTING} from '../src/waverley-fluting-w47.ts';
import {rgb} from '../src/materials.ts';
import {WAVERLEY_LEVELS} from '../src/waverley-mesh.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';

const S=WAVERLEY_STRUCTURE;

test('W47 S2: every flute has a lit fillet at the full radius and a floor in the paint\'s shade, on the same 48 triangles',()=>{
 const data=unpackWaverleyScene(dataFile as never),roof=waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID));
 const plan=waverleyStationPlan(data,roof,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS),c=plan.columns.find(c=>!c.ghost)!;
 const {fittings:f}=waverleyStructureBatches({...plan,signs:[],screens:[],benches:[],railings:[],offices:[],ramps:[],columns:[c]},{detail:true});
 const F=WAVERLEY_W47_FLUTING,y1=WAVERLEY_LEVELS.platform+S.pedestalHeight,y2=S.platformGirderTop-S.platformGirderDepth-S.abacus-S.capitalHeight,paint=rgb(WAVERLEY_PAINT.column);
 const corner=(v:number):{r:number;col:number[]}|null=>{const y=f.positions[3*v+1]!,r=Math.hypot(f.positions[3*v]!-c.x,f.positions[3*v+2]!-c.z);
  if(Math.abs(y-y1)>1e-6&&Math.abs(y-y2)>1e-6)return null;if(Math.abs(r-S.shaftRadius)>1e-6&&Math.abs(r-S.shaftRadius*S.fluteDepth)>1e-6)return null;
  return {r,col:[0,1,2].map(i=>f.colors[3*v+i]!)};};
 const ratio=(col:number[])=>col[0]!/paint[0]!;
 let tris=0,fillets=0,walls=0;
 for(let t=0;t<f.indices.length;t+=3){const vs=[f.indices[t]!,f.indices[t+1]!,f.indices[t+2]!].map(corner);if(!vs.every(Boolean))continue;tris++;
  const rs=vs.map(q=>ratio(q!.col));
  if(vs.every(q=>Math.abs(q!.r-S.shaftRadius)<1e-6)){fillets++;assert.ok(rs.every(k=>Math.abs(k-F.lit)<1e-6)&&F.lit>=1.05,`a fillet ${rs} of the paint`);}
  else{walls++;for(const [k,q]of rs.map((k,i)=>[k,vs[i]!] as const)){
   if(Math.abs(q.r-S.shaftRadius)<1e-6)assert.ok(Math.abs(k-1)<1e-6,'a wall in the column paint at the fillet');
   else assert.ok(Math.abs(k-F.floor)<1e-6&&F.floor>=.85&&F.floor<1,`a floor ${k} of the paint`);}}}
 // three quads a flute, two triangles each: the 48 triangles the 12-flute zig-zag drew
 assert.equal(tris,48,`${tris} shaft triangles`);
 assert.equal(fillets,2*F.flutes,`${fillets} fillet triangles`);assert.equal(walls,4*F.flutes,`${walls} wall triangles`);
 // each fillet faces straight out (flat, at the full radius) and is at least a fifth of the pitch, ~3 px on the near shaft
 assert.ok(F.fillet>=.2&&F.fillet<=.35,`fillet ${F.fillet} of the pitch`);
});

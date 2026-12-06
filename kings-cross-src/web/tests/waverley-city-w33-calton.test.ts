// Waverley wave 33, city (C4, wv-calton-hill-d2): the Calton crag's west buttress drops plumb (CALTON_PLUMB), where its stepped blocks,
// seen end-on, made zig-zag seams; the crowns on the crag unchanged in number. waverley-city-monuments.ts.
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {caltonCrag,CALTON_CRAG,CALTON_PLUMB,type CragClump} from '../src/waverley-city-monuments.ts';
import {Batch} from '../src/materials.ts';

const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());

test('W33 C4: the Calton crag\'s west buttress drops plumb under its first block; its east face keeps its steps',()=>{
 const b=new Batch({colored:true});caltonCrag(b,scene.terrain);const P=b.positions,cells=CALTON_CRAG.steps*2+1;let plumb=0,stepped=0;
 // each cell (section i, rows k to k+1) is two triangles, 18 numbers, and starts at its section's row k; the first section is the closing end
 for(let i=1;i<P.length/18/cells;i++){const z=Array.from({length:cells},(_,k)=>P[(i*cells+k)*18+2]).slice(4),run=Math.max(...z)-Math.min(...z),x=P[i*cells*18];
  if(x<=CALTON_PLUMB.full){plumb++;assert.ok(run<.01,`x ${x}: the blocks stand out ${run.toFixed(2)} m`);}else if(x>=CALTON_PLUMB.none&&run>1)stepped++;}
 assert.ok(plumb>=6&&stepped>=15,`${plumb} plumb, ${stepped} stepped`);
});

test('W33 C4: the crowns on the Calton crag keep BASE\'s number (68, fe31e32c)',()=>{
 const c:CragClump[]=[];caltonCrag(new Batch({colored:true}),scene.terrain,c);assert.equal(c.length,68);
});

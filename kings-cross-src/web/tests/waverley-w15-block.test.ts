// Wave 15, the concourse units (station baseline 55ec11cb, "What blocks 9", S5): real relief in place of painted, after R-wv1-b3 -
// consoles projecting from the pier heads, deeper piers, the shop glass recessed about 0.25 m behind its stone surround with the render cut
// round it, darker feet and more contrast between masses; and the hall windows a little dimmer by day (R-wv1-c).
import test from 'node:test';
import assert from 'node:assert/strict';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {rgb} from '../src/materials.ts';
import {concourseUnitBatches,WAVERLEY_CONCOURSE_UNIT,WAVERLEY_CONCOURSE_UNIT_IDS} from '../src/waverley-station-block.ts';
import {WAVERLEY_HALL_GLASS} from '../src/waverley-booking-hall.ts';

const data=unpackWaverleyScene(dataFile as never),U=WAVERLEY_CONCOURSE_UNIT;
const same=(a:ArrayLike<number>,b:ArrayLike<number>)=>[0,1,2].every(i=>Math.abs(a[i]!-b[i]!)<1e-6);
const lum=(css:string)=>{const n=parseInt(css.slice(1),16);return .2126*(n>>16)+.7152*((n>>8)&255)+.0722*(n&255);};

test('W15 S5: consoles project 0.2-0.3 m beyond deeper piers, no further than the corona',()=>{
 const [,,cd]=U.capital,corona=Math.max(...U.moulding.map(p=>p[0]));
 assert.ok(cd>=.2&&cd<=.3,`console ${cd} m proud of the shaft`);assert.ok(U.pilasterDepth>=.28,`piers ${U.pilasterDepth} m proud`);
 assert.ok(U.pilasterDepth+cd<=corona+1e-9,'the console stays under the corona');
});

test('W15 S5: every pane sits at least 0.25 m behind its surround\'s face, and no render is drawn in front of it',()=>{
 const glass=rgb(U.paint.glass),render=rgb(U.paint.render),[,so]=U.surround;
 assert.ok(so+U.glassBack>=.25,`reveal ${so+U.glassBack} m deep`);
 for(const id of WAVERLEY_CONCOURSE_UNIT_IDS){
  const area=data.buildings.find(b=>b.id===id)!,{trim}=concourseUnitBatches([area],()=>0);
  // A pane's quads (low glass, under the fascia) and the render's, as boxes in the wall's plane (x, z and y extents).
  const quads=(c:ArrayLike<number>)=>{const out:{min:number[];max:number[]}[]=[];
   for(let q=0;q+3<trim.count;q+=4){if(![0,1,2,3].every(k=>same(trim.colors.slice((q+k)*3,(q+k)*3+3),c)))continue;
    const ps=[0,1,2,3].map(k=>[0,1,2].map(i=>trim.positions[(q+k)*3+i]!));if(Math.abs(trim.normals[q*3+1]!)>.5)continue;
    out.push({min:[0,1,2].map(i=>Math.min(...ps.map(p=>p[i]!))),max:[0,1,2].map(i=>Math.max(...ps.map(p=>p[i]!)))});}
   return out;};
  const panes=quads(glass).filter(b=>b.max[1]!<=U.glassTop+1e-6&&b.min[1]!>=U.riser-1e-6),walls=quads(render);
  assert.ok(panes.length>0,`${id} has panes`);
  // The render no longer runs as one sheet over the whole wall: none of its quads overlaps a pane's middle.
  for(const p of panes){const mid=[0,1,2].map(i=>(p.min[i]!+p.max[i]!)/2);
   for(const w of walls)assert.ok(!(mid[1]!>w.min[1]!&&mid[1]!<w.max[1]!&&[0,2].every(i=>mid[i]!>=w.min[i]!-.02&&mid[i]!<=w.max[i]!+.02)),`${id}: render over a pane at ${mid.map(v=>v.toFixed(2))}`);}
 }
});

test('W15 S5: darker feet, more tone between bays, the piers lighter than the surrounds',()=>{
 assert.ok(U.carved.foot<=.75,`foot ${U.carved.foot}`);assert.ok(U.carved.vary>=.1,`vary ${U.carved.vary}`);assert.ok(U.carved.pier>1,'piers lighter than the surrounds');
});

test('W15 S5: the hall windows a little dimmer by day, still lighter than the sash',()=>{
 for(const css of WAVERLEY_HALL_GLASS.window)assert.ok(lum(css)<=86,`${css} (lum ${lum(css).toFixed(0)})`);
 assert.ok(lum(WAVERLEY_HALL_GLASS.window[1])>lum(WAVERLEY_HALL_GLASS.windowSash)+20);
});

test('W15 p2 S5: the hall panes another quarter dimmer than pass 1 and warm (red over blue)',()=>{
 for(const css of WAVERLEY_HALL_GLASS.window){const n=parseInt(css.slice(1),16);assert.ok(lum(css)<=.8*82,`${css}`);assert.ok((n>>16)>(n&255),`${css} warm`);}
});

test('W15 p3 S5: lit faces lifted (sun > 1), the shade band crisp (its foot well under the lit die), the plinth prouder than the piers',()=>{
 assert.ok(U.sun**(1/2.2)>=1.1&&U.sun**(1/2.2)<=1.2,'sunlit faces 10-20% up as seen');
 assert.ok(U.castFoot**(1/2.2)<=.75,'the shadow band\'s foot at most 0.75x as seen');
 assert.ok(U.plinthSteps[1][1]>U.pilasterDepth&&Math.abs(U.plinth-U.plinthSteps[1][0])<1e-9,'the piers stand on a plinth that runs in front of them');
 assert.ok(U.carved.vary**1>=.25,'bay tone about +-12% as seen');
});

test('W15 p2 S5: a projecting stone fascia graded into the cornice\'s shadow over a dark soffit; the pier heads shaded under the consoles; a 0.5-0.8 m plinth at 0.7x',()=>{
 const soffit=rgb(U.carved.soffit),dressed=rgb(U.carved.stone);
 assert.ok(U.plinthSteps[1][0]>=.5&&U.plinthSteps[1][0]<=.8&&Math.abs(U.plinthTone**(1/2.2)-.7)<.05,'the plinth 0.7x as seen (the factor scales linear colour)');
 assert.ok(U.cast**(1/2.2)<=.7&&U.cast**(1/2.2)>=.55,'cast shadow 30-45% darker as seen');
 for(const id of WAVERLEY_CONCOURSE_UNIT_IDS){
  const area=data.buildings.find(b=>b.id===id)!,{stone,carved,pools}=concourseUnitBatches([area],()=>0);
  let fascia=0,under=0,heads=0;
  for(let q=0;q<stone.count;q+=4){const c0=stone.colors.slice(q*3,q*3+3),c2=stone.colors.slice((q+2)*3,(q+2)*3+3),ny=stone.normals[q*3+1]!,ys=[0,1,2,3].map(k=>stone.positions[(q+k)*3+1]!),lo=Math.min(...ys),hi=Math.max(...ys);
   if(Math.abs(c0[0]!-dressed[0]*U.sun)<1e-6&&Math.abs(c2[0]!-dressed[0]*U.cast)<1e-6&&Math.abs(lo-U.fascia[0])<1e-6&&Math.abs(hi-U.fascia[1])<1e-6)fascia++;
   if(same(c0,soffit)&&ny<-.99&&Math.abs(lo-U.fascia[0])<1e-6)under++;}
  for(let q=0;q<carved.count;q+=4){const b=carved.colors[q*3]!,t=carved.colors[(q+2)*3]!;if(Math.abs(t/b-U.cast/U.castFoot)<1e-6)heads++;}
  assert.ok(fascia>=1&&under>=1,`${id}: ${fascia} fascia faces, ${under} soffits`);
  assert.ok(heads>pools.length,`${id}: ${heads} shaded pier heads for ${pools.length} bays`);
 }
});

// Wave 14, the central block and the hall (station baseline 7f37b527, "What blocks 9", S5): the concourse units' shopfronts set in stone
// surrounds with recessed glass, a heavier cornice drip with its shadow band, stepped plinths and piers standing out in sun and shade
// (R-wv1-b3); the hall's windows dim by day (R-wv1-c).
import test from 'node:test';
import assert from 'node:assert/strict';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {rgb} from '../src/materials.ts';
import {concoursePlinthCourses,concourseUnitBatches,WAVERLEY_BLOCK_PAINT,WAVERLEY_CONCOURSE_UNIT,WAVERLEY_CONCOURSE_UNIT_IDS} from '../src/waverley-station-block.ts';
import {BOOKING_HALL_WINDOW_UV,bookingHallBatches,WAVERLEY_HALL_GLASS} from '../src/waverley-booking-hall.ts';

const data=unpackWaverleyScene(dataFile as never),U=WAVERLEY_CONCOURSE_UNIT;
const same=(a:ArrayLike<number>,b:ArrayLike<number>)=>[0,1,2].every(i=>Math.abs(a[i]!-b[i]!)<1e-6);
const lum=(css:string)=>{const n=parseInt(css.slice(1),16);return .2126*(n>>16)+.7152*((n>>8)&255)+.0722*(n&255);};

test('W14 S5: every shopfront sits recessed in a stone surround, its reveals in shade and its riser\'s top lit',()=>{
 const shade=rgb(U.carved.side),soffit=rgb(U.carved.soffit),[,so]=U.surround;
 assert.ok(so>=.12,'the surround stands at least 0.12 m proud');
 for(const id of WAVERLEY_CONCOURSE_UNIT_IDS){
  const area=data.buildings.find(b=>b.id===id)!,{stone,trim,pools}=concourseUnitBatches([area],()=>0);
  let reveals=0,soffits=0,sills=0;
  for(let q=0;q<stone.count;q+=4){const c=stone.colors.slice(q*3,q*3+3),ny=stone.normals[q*3+1]!,ys=[0,1,2,3].map(k=>stone.positions[(q+k)*3+1]!);
   const lo=Math.min(...ys),hi=Math.max(...ys);
   if(same(c,shade)&&Math.abs(ny)<1e-6&&Math.abs(lo-U.riser)<1e-6&&Math.abs(hi-U.glassTop)<1e-6)reveals++;
   if(same(c,soffit)&&ny<-.99&&Math.abs(lo-U.glassTop)<1e-6)soffits++;
   if(ny>.99&&Math.abs(lo-U.riser)<1e-6&&hi===lo)sills++;}
  // Two reveals and a soffit to every bay; a riser top to every pane (two in a door bay).
  assert.ok(reveals>=2*pools.length&&soffits>=pools.length&&sills>=pools.length,`${id}: ${pools.length} bays, ${reveals} reveals, ${soffits} soffits, ${sills} riser tops`);
  // The glass stands behind the surround's face.
  const glass=rgb(U.paint.glass);let deepest=0;
  for(let v=0;v<trim.count;v++)if(same(trim.colors.slice(v*3,v*3+3),glass)&&trim.positions[v*3+1]!<U.fascia[0])deepest++;
  assert.ok(deepest>0,`${id} has glass`);
 }
 // Nothing on the shopfronts is green any more: the mullions and doors bronze (redder than green).
 for(const c of [U.paint.mullion,U.paint.door])assert.ok((c>>16)>((c>>8)&255),`0x${c.toString(16)} is not green`);
});

test('W14 S5: a heavy cornice drip (corona 0.45 m or more out) over a shadow band, piers 0.2 m proud with shaded sides, a stepped plinth',()=>{
 const corona=Math.max(...U.moulding.map(p=>p[0]));assert.ok(corona>=.45,`corona ${corona} m out`);
 const L=(n:number)=>.2126*(n>>16)+.7152*((n>>8)&255)+.0722*(n&255);
 assert.ok(L(U.carved.drip)<.6*L(U.carved.stone)&&L(U.carved.side)<.75*L(U.carved.stone),'the drip band and the sides well under the lit stone');
 assert.ok(U.pilasterDepth>=.2,'piers stand 0.2 m out');
 const [[t0,d0],[t1,d1]]=U.plinthSteps;assert.ok(t0<t1&&d0>d1,'a dark course under a set-back one');
 const drip=rgb(U.carved.drip),shade=rgb(U.carved.side),plinth=rgb(WAVERLEY_BLOCK_PAINT.plinth);
 for(const id of WAVERLEY_CONCOURSE_UNIT_IDS){
  const area=data.buildings.find(b=>b.id===id)!,levels=Number(area.tags['building:levels']),h=levels>0?3*levels:U.height,{stone,pools}=concourseUnitBatches([area],()=>0);
  let band=0,frieze=0,piers=0,course=0;
  const render=rgb(U.paint.render);
  for(let q=0;q<stone.count;q+=4){const c=stone.colors.slice(q*3,q*3+3),cTop=stone.colors.slice((q+2)*3,(q+2)*3+3),ny=stone.normals[q*3+1]!,ys=[0,1,2,3].map(k=>stone.positions[(q+k)*3+1]!),lo=Math.min(...ys),hi=Math.max(...ys);
   // Pass 2: the shadow band graded from the render at its foot to the drip colour under the cornice (a cast shadow, not a strip).
   if(same(c,render)&&same(cTop,drip)&&Math.abs(lo-Math.max(U.fascia[1],h-.3-U.dripShadow))<1e-6&&Math.abs(hi-(h-.3))<1e-6)band++;
   // Pass 2: the frieze graded too, darkest (the soffit's colour) up under the corona.
   if(same(c,drip)&&same(cTop,rgb(U.carved.soffit))&&Math.abs(lo-(h-.3))<1e-6&&Math.abs(hi-(h-.2))<1e-6&&Math.abs(ny)<1e-6)frieze++;
   // Pass 2: the shaft's sides up to the console's foot (the console's own sides are in the same shade).
   if(same(c,shade)&&Math.abs(lo-U.plinth)<1e-6&&Math.abs(hi-(h-U.cornice-U.capital[1]))<1e-6)piers++;
   if(same(c,plinth)&&Math.abs(hi-t0)<1e-6)course++;}
  // Wave 16 (re-pin, deliberate): the plinth's courses moved to the untextured trim batch (w16 block: an even-toned course).
  // Wave 18 (re-pin, deliberate; station baselines 7a84404b S5 3: "the plinth is olive-dark rather than buff in shade"): the low course
  // now the dressed stone warmed in shade (concoursePlinthCourses), not the block's grey-olive plinth paint.
  // Wave 19 (re-pin, deliberate; w18 block p2 cmp score, "what still blocks S5" 2: a tone step between neighbouring bays in the wall
  // stone): each plinth piece takes its bay's tone, so a course is matched as its colour times a tone in 1 +- vary.
  const toned=(c:ArrayLike<number>,r:ArrayLike<number>):boolean=>{const f=c[0]!/r[0]!;return f>=1-U.carved.vary-1e-9&&f<=1+U.carved.vary+1e-9&&[0,1,2].every(i=>Math.abs(r[i]!*f-c[i]!)<1e-9);};
  {const {trim}=concourseUnitBatches([area],()=>0);for(let q=0;q<trim.count;q+=4){const ys=[0,1,2,3].map(k=>trim.positions[(q+k)*3+1]!);if(toned(trim.colors.slice(q*3,q*3+3),concoursePlinthCourses()[0])&&Math.abs(Math.max(...ys)-t0)<1e-6)course++;}}
  assert.ok(h-.3-Math.max(U.fascia[1],h-.3-U.dripShadow)<=.25+1e-9,'the band no deeper than 0.25 m');
  assert.ok(band>=1&&frieze>=1&&course>=1,`${id}: ${band} shadow bands, ${frieze} shaded friezes, ${course} plinth course faces`);
  assert.ok(piers>=2*pools.length,`${id}: ${piers} shaded pier sides for ${pools.length} bays`);
 }
});

test('W14 S5: the hall windows dim by day (R-wv1-c), still under the dome rim and the laylights',()=>{
 for(const css of WAVERLEY_HALL_GLASS.window)assert.ok(lum(css)<=110,`${css} (lum ${lum(css).toFixed(0)}) is dim glass`);
 // Wave 15 pass 2 (re-pin, deliberate): the dim panes sit in the dim window's own bars (`windowSash`, wave 14 p2), not the guard's
 // `sash`, and pass 2 cut them another 25%; same 20-point margin, now against the bars they are drawn in.
 assert.ok(lum(WAVERLEY_HALL_GLASS.window[1])>lum(WAVERLEY_HALL_GLASS.windowSash)+20,'the panes still read lighter than their sash');
});

test('W14 S5: the dim windows sample only the middle of their cell, so the laylights and the eye beside it keep main\'s mipmaps',()=>{
 assert.deepEqual(WAVERLEY_HALL_GLASS.windowGuard,['#a9b4b9','#8794a0'],'the guard columns are main\'s window');
 const [u0,u1]=BOOKING_HALL_WINDOW_UV;assert.ok(u0>=.5+.25*64/512&&u1<=.75-.25*64/512,'at least 64 px of guard each side');
 const {glass}=bookingHallBatches(0,11);let windows=0;
 for(let v=0;v<glass.count;v++){const u=glass.uvs[v*2]!;if(u>.5+1e-6&&u<.75-1e-9){windows++;assert.ok(u>=u0-1e-9&&u<=u1+1e-9,`window u ${u}`);}}
 assert.ok(windows>0,'there are windows');
});

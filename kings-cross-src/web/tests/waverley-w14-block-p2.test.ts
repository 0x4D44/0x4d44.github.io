// Wave 14 pass 2, the central block and the hall (block p1 cmp score, "what still blocks S5 > 9.0"): carved relief on the concourse
// units (panelled pier dies, consoles at the pier heads, a moulded string course over the lintels) on a carving map, the stone's tone
// varied bay to bay and weathered at its feet, the hall windows' frames and bars darker, and the shopfront glass at night dimmer with a
// fit-out seen through it (night program only).
import test from 'node:test';
import assert from 'node:assert/strict';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {rgb} from '../src/materials.ts';
import type {Rgb} from '../src/materials.ts';
import {CONCOURSE_CARVING_CELLS,concoursePlinthCourses,concourseUnitBatches,WAVERLEY_CONCOURSE_UNIT,WAVERLEY_CONCOURSE_UNIT_IDS} from '../src/waverley-station-block.ts';
import {bookingHallBatches,WAVERLEY_HALL_GLASS,WAVERLEY_HALL_PAINT} from '../src/waverley-booking-hall.ts';
import {shopfrontNight,WAVERLEY_HALL_NIGHT} from '../src/waverley-night.ts';
import {Glsl} from './glsl.ts';

const data=unpackWaverleyScene(dataFile as never),U=WAVERLEY_CONCOURSE_UNIT,K=CONCOURSE_CARVING_CELLS;
const inCell=(u:number,v:number,c:readonly number[])=>u>=c[0]!-1e-9&&u<=c[1]!+1e-9&&v>=c[2]!-1e-9&&v<=c[3]!+1e-9;
const lum=(n:number)=>.2126*(n>>16)+.7152*((n>>8)&255)+.0722*(n&255);
const lumCss=(css:string)=>lum(parseInt(css.slice(1),16));

test('W14 p2 S5: every pier carries a carved die and a console, every shopfront a string course, on the carving map',()=>{
 assert.ok(U.capital[1]>=.4,'the console 0.4 m tall or more');
 for(const id of WAVERLEY_CONCOURSE_UNIT_IDS){
  const area=data.buildings.find(b=>b.id===id)!,{carved,pools}=concourseUnitBatches([area],()=>0);
  let piers=0,consoles=0,strings=0;
  for(let q=0;q<carved.count;q+=4){const uv=[0,1,2,3].map(k=>[carved.uvs[(q+k)*2]!,carved.uvs[(q+k)*2+1]!]);
   // Wave 15 pass 2 (re-pin, deliberate): a die is two quads on the pier cell (its head graded into the console's shadow); the one at
   // the cell's foot (v 0) is counted as the die, the other must still lie on the cell.
   if(uv.every(([u,v])=>inCell(u!,v!,K.pier))){if(uv.some(([,v])=>Math.abs(v!)<1e-9))piers++;}else if(uv.every(([u,v])=>inCell(u!,v!,K.console)))consoles++;else if(uv.every(([u,v])=>inCell(u!,v!,K.string)))strings++;
   // Wave 16 (re-pin, deliberate: the console became a scrolled bracket whose two sides lie on the map's scroll cell, w16 block test).
   else if(uv.every(([u,v])=>inCell(u!,v!,K.scroll)))continue;
   else assert.fail(`${id}: carved quad ${q/4} off its cells`);}
  assert.ok(piers>pools.length&&consoles===piers,`${id}: ${piers} dies, ${consoles} consoles for ${pools.length} bays`);
  assert.ok(strings>=pools.length,`${id}: ${strings} string courses`);
 }
});

test('W14 p2 S5: the dressed stone varies bay to bay and darkens towards its feet',()=>{
 const area=data.buildings.find(b=>b.id==='way/636953336')!,{stone,carved}=concourseUnitBatches([area],()=>0),dressed=rgb(U.carved.stone);
 // The jambs' faces: the dressed stone's hue, graded up their height.
 const tones=new Set<string>();let graded=0;
 for(let q=0;q<stone.count;q+=4){const c0=stone.colors.slice(q*3,q*3+3),c2=stone.colors.slice((q+2)*3,(q+2)*3+3),y0=stone.positions[q*3+1]!,y2=stone.positions[(q+2)*3+1]!;
  if(Math.abs(c2[0]!/c2[1]!-dressed[0]/dressed[1])>1e-6||Math.abs(y0-y2)<1)continue;
  tones.add(c2[0]!.toFixed(4));if(c0[0]!<c2[0]!-1e-6&&y0<y2)graded++;}
 assert.ok(tones.size>=4,`${tones.size} tones of dressed stone`);assert.ok(graded>=10,`${graded} faces darker at the foot`);
 const tints=new Set<string>();for(let v=0;v<carved.count;v++)tints.add(carved.colors[v*3]!.toFixed(4));
 assert.ok(tints.size>=4,`${tints.size} carving tints`);
});

test('W14 p2 S5: the hall windows sit in dark frames with dark heavy bars; the ceiling\'s frame paint is unchanged',()=>{
 const P=WAVERLEY_HALL_PAINT;assert.equal(P.frame,0x8a7050);
 assert.ok(lum(P.winFrame)<.4*lum(P.frame)&&lum(P.winFrame)<=lum(P.wall),`window frame 0x${P.winFrame.toString(16)} near the wall's dark`);
 assert.ok(lumCss(WAVERLEY_HALL_GLASS.windowSash)<.6*lumCss(WAVERLEY_HALL_GLASS.sash),'the dim window\'s bars darker than the guard\'s');
 const {interior}=bookingHallBatches(0,11),f=rgb(P.winFrame);let n=0;
 for(let v=0;v<interior.count;v++)if([0,1,2].every(i=>Math.abs(interior.colors[v*3+i]!-f[i]!)<1e-6))n++;
 assert.ok(n>=4*12,`${n/4} window frames`);
});

test('W14 p2 S5 night: the shopfront glass dimmer than main\'s, with shelves, uprights and stock breaking it up; the day text main\'s',()=>{
 const N=WAVERLEY_HALL_NIGHT,glass=[0x34/255,0x44/255,0x4e/255],code=shopfrontNight(0),day=shopfrontNight(0,false);
 assert.doesNotMatch(day,/shopShelf/);assert.match(day,/smoothstep\(0\.45,2\.45,vStationLampWorld\.y-\(0\.000\)\)/);
 assert.doesNotMatch(code,/--/);
 const run=(x:number,y:number):number=>{const vars={vStationLampWorld:[x,y,0],vStationLampNormal:[0,0,1],diffuseColor:[...glass,1],uStationLampLevel:1,totalEmissiveRadiance:[0,0,0]};
  new Glsl('').run(code,{vars});const e=vars.totalEmissiveRadiance as number[];return .2126*e[0]!+.7152*e[1]!+.0722*e[2]!;};
 const samples:number[]=[];for(let x=0;x<3.6;x+=.05)for(let y=.6;y<2.45;y+=.05)samples.push(run(x,y));
 const mean=samples.reduce((a,b)=>a+b,0)/samples.length,old=(N.shop[0]+N.shop[1])/2*(.2126*N.shopColour[0]+.7152*N.shopColour[1]+.0722*N.shopColour[2]);
 assert.ok(mean<.6*old,`mean ${mean.toFixed(3)} under 0.6 of main's ${old.toFixed(3)}`);
 const sd=Math.sqrt(samples.reduce((a,b)=>a+(b-mean)**2,0)/samples.length);
 assert.ok(sd>.3*mean,`the glass varies (sd ${sd.toFixed(3)} of mean ${mean.toFixed(3)}), not a flat wash`);
 assert.ok(run(1.3,2.35)>run(1.3,.8),'brighter under the shop\'s ceiling lights');
});

test('W14 p3 S5: the returns lit as a mid shade, never below the plinth, and the plinth steps without end faces (block p2 cmp defect)',()=>{
 const side=rgb(U.carved.side),plinth=rgb(0x8f846f),dressed=rgb(U.carved.stone);
 assert.ok(U.returnTilt[1]>=.85&&Math.abs(Math.hypot(...U.returnTilt)-1)<1e-3,'the returns\' normals mostly out of the wall');
 for(const id of WAVERLEY_CONCOURSE_UNIT_IDS){
  const area=data.buildings.find(b=>b.id===id)!,{stone,trim}=concourseUnitBatches([area],()=>0);let returns=0,tilted=0;
  for(let q=0;q<stone.count;q+=4){const c=[0,1,2].map(i=>stone.colors[q*3+i]!),ys=[0,1,2,3].map(k=>stone.positions[(q+k)*3+1]!),lo=Math.min(...ys),hi=Math.max(...ys),ny=stone.normals[q*3+1]!;
   const is=(r:Rgb)=>c.every((v,i)=>Math.abs(v-r[i]!)<1e-6);
   if(is(side)&&Math.abs(ny)<1e-6){returns++;assert.ok(lo>=U.plinth-1e-6,`${id}: a return down to ${lo.toFixed(2)} m`);}
   // A plinth step's quads: under the upper step's top, upright or level, and never an end face (normal along the wall, ruled out by
   // every upright step face being a long run).
   if((is(plinth)||is(dressed))&&hi<=U.plinthSteps[1][0]+1e-6&&Math.abs(ny)<1e-6){
    const xs=[0,1,2,3].map(k=>[stone.positions[(q+k)*3]!,stone.positions[(q+k)*3+2]!]),run=Math.max(...xs.map(a=>Math.max(...xs.map(b=>Math.hypot(a[0]!-b[0]!,a[1]!-b[1]!)))));
    assert.ok(run>.5,`${id}: a ${run.toFixed(2)} m plinth face (an end face)`);}
   // Pass 3 fix: every plinth step's upright face takes light from above (its normal tilted up), so a step turned from the sun is not black.
   if((is(plinth)||is(dressed))&&hi<=U.plinthSteps[1][0]+1e-6&&hi-lo>.05&&ny>.3&&ny<.9)tilted++;}
  // Wave 16 (re-pin, deliberate): the plinth moved to the untextured trim batch (an even-toned course) and stops at each door's opening,
  // returned to the wall there (the w15 block p3 defect: the plinth ran across the doors). The same checks on it: every upright face a
  // long run, except a door's two returns, each as deep as its course is proud; and the low course's faces lit from above.
  for(let q=0;q<trim.count;q+=4){const c=[0,1,2].map(i=>trim.colors[q*3+i]!),ys=[0,1,2,3].map(k=>trim.positions[(q+k)*3+1]!),lo=Math.min(...ys),hi=Math.max(...ys),ny=trim.normals[q*3+1]!;
   // Wave 18 (re-pin, deliberate; S5 3, the plinth olive-dark): both courses now concoursePlinthCourses()'s warmed stone.
   // Wave 19 (re-pin, deliberate; w18 block p2 cmp score, "what still blocks S5" 2: a tone step between neighbouring bays in the wall
   // stone): each plinth piece takes its bay's tone, so a course is matched as its colour times a tone in 1 +- vary.
   const toned=(c:ArrayLike<number>,r:ArrayLike<number>):boolean=>{const f=c[0]!/r[0]!;return f>=1-U.carved.vary-1e-9&&f<=1+U.carved.vary+1e-9&&[0,1,2].every(i=>Math.abs(r[i]!*f-c[i]!)<1e-9);},course=concoursePlinthCourses().some(r=>toned(c,r));
   if(course&&hi<=U.plinthSteps[1][0]+1e-6&&Math.abs(ny)<1e-6){
    const xs=[0,1,2,3].map(k=>[trim.positions[(q+k)*3]!,trim.positions[(q+k)*3+2]!]),run=Math.max(...xs.map(a=>Math.max(...xs.map(b=>Math.hypot(a[0]!-b[0]!,a[1]!-b[1]!)))));
    assert.ok(run>.5||U.plinthSteps.some(([t,o])=>Math.abs(hi-t)<1e-6&&Math.abs(run-o)<1e-6),`${id}: a ${run.toFixed(2)} m plinth face (an end face)`);}
   if(course&&hi<=U.plinthSteps[1][0]+1e-6&&hi-lo>.05&&ny>.3&&ny<.9)tilted++;}
  assert.ok(tilted>=4,`${id}: ${tilted} plinth faces lit from above`);
  assert.ok(returns>0,`${id} has returns`);
 }
});

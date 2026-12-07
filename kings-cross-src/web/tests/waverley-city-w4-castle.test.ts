// Waverley wave 4, city (C1, C4): the Nelson Monument sooted and stepped as a telescope, the Governor's House's square tower beside its
// round one, the Castle's curtain walls standing taller and paler, and the Calton crag's face without the zig-zag seen from above
// (web/src/waverley-city-monuments.ts, web/src/waverley-city.ts).
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {castleWalls,caltonCrag,governorsHouse,NELSON,NELSON_FORM,GOVERNORS_HOUSE,BATTLEMENT,CASTLE_WALL,CASTLE_FRONT,CASTLE_COURSE,CASTLE_FACE,castleWallSection,pierGrade} from '../src/waverley-city-monuments.ts';
import {buildWaverleyCityLandmarks,CASTLE_TONE,castleBuildingAt} from '../src/waverley-city.ts';
import {LANDUSE} from '../src/waverley-city-ground.ts';
import {Batch} from '../src/materials.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import sceneFile from '../src/data/waverley-scene.json' with {type:'json'};

const data=unpackWaverleyScene(sceneFile);
const flat={heightAt:()=>0,rangeUnder:()=>({min:0,max:0,mean:0})};
const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());

test('Nelson is a sooted telescope: its stone at NELSON_FORM.tone, its fifth stage at most 0.8 of the first, its courses 0.3 m proud',()=>{
 const built=buildWaverleyCityLandmarks(flat);
 try{
  const m=built.group.getObjectByName('waverley-city-monuments') as THREE.Mesh,P=m.geometry.getAttribute('position'),C=m.geometry.getAttribute('color');
  const drum=data.buildings.find(b=>b.id===NELSON.drum)!,c=drum.outer.reduce((a,v)=>[a[0]+v[0]/drum.outer.length,a[1]+v[1]/drum.outer.length],[0,0]);
  const stage=(drum.height-drum.minHeight)/5,rings=(y:number)=>{const r:number[]=[];for(let i=0;i<P.count;i++){const d=Math.hypot(P.getX(i)-c[0],P.getZ(i)-c[1]);if(d<4*NELSON_FORM.stout&&Math.abs(P.getY(i)-y)<1e-6)r.push(d);}return r;};
  const first=Math.min(...rings(drum.minHeight)),fifth=Math.min(...rings(drum.minHeight+4*stage));
  assert.ok(fifth/first<=.8,`fifth stage ${fifth.toFixed(2)} m over the first ${first.toFixed(2)} m: a telescope, not a cylinder`);
  assert.ok(Math.max(...rings(drum.minHeight+stage))-first>=.3-1e-6,'the first string course stands 0.3 m proud');
  // re-pinned in wave 6 (same tolerance): the sixth stage and up are the darker crown (NELSON_FORM.crown, R-wv3-d2's dark crown); the
  // band from the fifth stage's top to its merlons' tops, where both meet, is left out
  const crownY=drum.height+NELSON_FORM.battlement.height+.01;
  // re-pinned wave 7 (same tolerances): the radius windows scale with NELSON_FORM.stout (R-wv3-d2's stout tower)
  let pale=0,n=0,crown=0;for(let i=0;i<P.count;i++)if(Math.hypot(P.getX(i)-c[0],P.getZ(i)-c[1])<3.5*NELSON_FORM.stout&&P.getY(i)>drum.minHeight+.5){const y=P.getY(i);
   // re-pinned W36 (deliberate, same tolerances): the stages' dark windows (NELSON_FORM.window, both 43b84808 city baselines: "a bare
   // shaft") take their own tone; every other point is still the sooted stone or the crown
   if(y>drum.height-1e-6&&y<=crownY||Math.abs(C.getX(i)-NELSON_FORM.window.tone)<1e-6)continue;n++;const want=y>crownY?NELSON_FORM.crown:NELSON_FORM.tone;if(y>crownY)crown++;if(Math.abs(C.getX(i)-want)>1e-6)pale++;}
  assert.ok(n>100&&pale===0&&crown>20,`${pale} of ${n} Nelson points not at the sooted tone (${crown} in the crown)`);
  // W20: Nelson's tone .4 to the obelisk's sooted .55 (pass 1's .75 read lighter than the obelisk to the landing scorer); bound as before
  assert.ok(NELSON_FORM.tone<=.55,'darker than the pale Calton stone');
 }finally{built.dispose();}
});

// re-pinned W26 (same counts and tolerances): city scorer 1 (f3184577) read wave 4's square tower beside the round one as the defect,
// R-wv3-d2 showing two round crenellated towers of different heights; the west tower is round (GOVERNORS_HOUSE.west), still taller
test('the Governor’s House has a round battlemented west tower beside its round bay tower, standing over it',()=>{
 const house=data.buildings.find(b=>b.id===GOVERNORS_HOUSE.id)!,b=new Batch({colored:true});governorsHouse(b,house,17,flat);
 const {at:[x,z],r,rise}=GOVERNORS_HOUSE.west,P=b.positions;let top=0,merlonTops=0;
 for(let i=0;i<P.length;i+=3){const inSq=Math.hypot(P[i]-x,P[i+2]-z)<=r+1e-6;
  if(inSq&&Math.abs(P[i+1]-(17+rise))<1e-6)top++;if(inSq&&Math.abs(P[i+1]-(17+rise+BATTLEMENT.height))<1e-6)merlonTops++;}
 assert.ok(top>=16,`its round roof at 17 + ${rise} m (${top} points)`);
 assert.ok(merlonTops/4>=8,`merlons round its top (${merlonTops/4})`);
 assert.ok(rise>GOVERNORS_HOUSE.towerRise,'taller than the round tower (R-wv3-d2)');
 // inside the mapped outline, all round
 const pip=(px:number,pz:number)=>{let y=false;const o=house.outer;for(let i=0,j=o.length-1;i<o.length;j=i++){const a=o[i],q=o[j];if((a[1]>pz)!==(q[1]>pz)&&px<(q[0]-a[0])*(pz-a[1])/(q[1]-a[1])+a[0])y=!y;}return y;};
 for(let k=0;k<8;k++){const a=k*Math.PI/4;assert.ok(pip(x+Math.cos(a)*r,z+Math.sin(a)*r),`its wall at ${k*45} degrees on the house`);}
 // round, not square: no wall point stands past r from its axis at its top
 // re-pinned W36 (deliberate, same tolerance): its top now flares round a corbel course (GOVERNORS_HOUSE.windows.corbel, both 43b84808
 // city baselines: "oversized crenels", R-wv3-d2's corbelled parapets), whose lip is a circle corbel.out past r; a point there is round
 const lip=r+GOVERNORS_HOUSE.windows.corbel.out;
 let square=0;for(let i=0;i<P.length;i+=3){const d=Math.hypot(P[i]-x,P[i+2]-z);if(Math.abs(P[i+1]-(17+rise))<1e-6&&d>r+1e-6&&d<r*1.6&&Math.abs(d-lip)>1e-6)square++;}
 assert.equal(square,0,'no square corners at its top');
});

test('the Castle’s curtain walls stand 6.5 m and more over the ground inside them, in a paler grey stone',()=>{
 const b=new Batch();castleWalls(b,LANDUSE.castleWalls.filter(w=>w.curtain),scene.terrain);const P=b.positions,t=scene.terrain;
 let over=0;for(let i=0;i<P.length;i+=3){let g=-Infinity;for(let k=0;k<8;k++){const a=k*Math.PI/4;g=Math.max(g,t.heightAt(P[i]+Math.cos(a)*2,P[i+2]+Math.sin(a)*2));}over=Math.max(over,P[i+1]-g);}
 assert.ok(over>=6.5,`the tallest curtain stands ${over.toFixed(2)} m over its ground`);
 assert.ok(CASTLE_WALL.curtain>=6.5);
 const [r,g,bl]=CASTLE_TONE.walls;assert.ok(.2126*r+.7152*g+.0722*bl>=.75&&r-bl<=.06,`Castle stone ${CASTLE_TONE.walls}: pale and grey`);
});

test('the Calton crag’s face foot runs smoothly along the crest: no zig-zag from one 3 m section to the next (wv-overview)',()=>{
 const b=new Batch({colored:true});caltonCrag(b,scene.terrain);
 const bins=new Map<number,number>(),P=b.positions;for(let i=0;i<P.length;i+=3){const k=Math.round(P[i]/3);bins.set(k,Math.max(bins.get(k)??-Infinity,P[i+2]));}
 const ks=[...bins.keys()].sort((p,q)=>p-q),steps=ks.slice(1).map((k,i)=>Math.abs(bins.get(k)!-bins.get(ks[i])!));
 // measured: 2.08 m mean and 6.64 m worst with the per-section hash, 1.02 and 2.62 on the 48 m wave
 assert.ok(steps.length>20,'the crag is drawn');
 assert.ok(steps.reduce((s,d)=>s+d,0)/steps.length<=1.3,`mean step ${(steps.reduce((s,d)=>s+d,0)/steps.length).toFixed(2)} m`);
 assert.ok(Math.max(...steps)<=3.5,`worst step ${Math.max(...steps).toFixed(2)} m`);
});

// pass 2 (scorer: the 7 m curtains hid the barracks' windows and the Palace's roof; the pale walls read as fencing, flat panels at night)
test('a curtain drops to a parapet where a Castle building stands behind it, so the building reads over the wall line',()=>{
 const cliff={heightAt:(_x:number,z:number)=>z>0?-1.2*z:0,rangeUnder:()=>({min:0,max:0,mean:0})};
 const top=(f?:(p:[number,number])=>boolean)=>{const b=new Batch({colored:true});castleWalls(b,[{curtain:true,line:[[0,0],[60,0]]}],cliff,undefined,f);let t=-Infinity;for(let i=1;i<b.positions.length;i+=3)t=Math.max(t,b.positions[i]);return t;};
 assert.ok(Math.abs(top()-CASTLE_WALL.curtain-.06)<1e-6,'a free curtain at its full rise (its coping 0.06 m over)');
 assert.ok(Math.abs(top(([,z])=>z<-5)-CASTLE_FRONT.rise-.06)<1e-6,'one fronting a building at the parapet rise');
 // fronting its middle only: it ramps from parapet to full rise, never steeper than the walk cut, and is not cut there
 {const b=new Batch();castleWalls(b,[{curtain:true,line:[[0,0],[90,0]]}],cliff,undefined,([x,z])=>z<-5&&x>30&&x<60);
  const P=b.positions,at=(x0:number)=>{let t=-Infinity;for(let i=0;i<P.length;i+=3)if(Math.abs(P[i]-x0)<1.6)t=Math.max(t,P[i+1]);return t;};
  // re-pinned wave 7 pass 3 (same tolerance): with the 18 m curtain the ramp up from the parapet (CASTLE_FRONT.ramp) has not reached the
  // full rise 25 m from the fronted stretch, so the end is held to what the ramp reaches there, capped at the curtain
  assert.ok(at(45)<CASTLE_FRONT.rise+.5&&at(5)>Math.min(CASTLE_WALL.curtain,CASTLE_FRONT.rise+CASTLE_FRONT.ramp*25)-.5,`parapet ${at(45).toFixed(2)} m mid-run, full ${at(5).toFixed(2)} m at the end`);
  for(let x=1;x<89;x+=3)assert.ok(at(x)>0,`wall drawn at x ${x}`);}
 // re-pinned wave 7: the city baseline asked for taller curtains before the ranges (C1 1st gap, R-wv3-a); 5.5 m still leaves the
 // barracks' two upper storeys and roof over it at the frozen view (checked in the wave 7 capture)
 assert.ok(CASTLE_FRONT.rise<=5.5,'low enough to show the storeys behind');
 // on the real Castle: the barracks behind the north curtain and the Palace block are found
 const at=castleBuildingAt();let inside=0;for(let x=-760;x<=-520;x+=4)for(let z=270;z<=448;z+=4)if(at([x,z]))inside++;
 assert.ok(inside*16>3000,`Castle buildings cover ${inside*16} m2 of the precinct`);
});

test('a long curtain is masonry, not fencing: smooth along its run, level courses, graded foot to top, a string course under the coping',()=>{
 const cliff={heightAt:(_x:number,z:number)=>z>0?-1.2*z:0,rangeUnder:()=>({min:0,max:0,mean:0})};
 const b=new Batch({colored:true});castleWalls(b,[{curtain:true,line:[[0,0],[30,0],[60,3]]}],cliff);
 const P=b.positions,N=b.normals,U=b.uvs,C=b.colors;
 // the faces' u runs on along the wall (no seam every 3 m), and v is the height, so the courses lie level
 let maxU=0,levelV=0,faces=0;for(let i=0;i<P.length/3;i++){if(Math.abs(N[i*3+1])>.01)continue;maxU=Math.max(maxU,U[i*2]);if(Math.abs(C[i*3]-CASTLE_COURSE.top)>1e-6)continue;if(Math.abs(U[i*2+1]-P[i*3+1])<1e-6)levelV++;faces++;}
 assert.ok(maxU>55,`u runs the length of the wall (${maxU.toFixed(1)})`);assert.ok(faces>0&&levelV===faces,`courses level: v is the height at ${levelV} of ${faces} wall-top corners`);
 // the vertical faces are smooth-shaded: some face normal is neither the first leg's nor the second's (blended at the bend)
 const legs=[[0,1],[-3/Math.hypot(30,3),30/Math.hypot(30,3)]];let blended=0;for(let i=0;i<P.length/3;i++){const nx=N[i*3],nz=N[i*3+2];if(Math.abs(N[i*3+1])>.01)continue;if(!legs.some(([x,z])=>Math.abs(Math.abs(nx*x+nz*z)-1)<1e-3))blended++;}
 assert.ok(blended>0,'a blended normal at the bend');
 // graded: the top corners darker than the feet; the string course in its shadow tone
 const tops=new Set<number>(),dark=new Set<number>();for(let i=0;i<C.length;i+=3){if(Math.abs(C[i]-CASTLE_COURSE.top)<1e-6)tops.add(i);if(Math.abs(C[i]-CASTLE_COURSE.tone)<1e-6)dark.add(i);}
 assert.ok(tops.size>=40,`${tops.size} wall-top corners at the graded tone`);assert.ok(dark.size>=40,`${dark.size} string-course corners`);
 assert.ok(CASTLE_COURSE.top<.85&&CASTLE_COURSE.tone<CASTLE_COURSE.top);
});

test('with the parapets in front of the Castle buildings, no drawn wall face climbs a crag face either (the 35 degree walk cut)',()=>{
 const b=new Batch();castleWalls(b,LANDUSE.castleWalls,scene.terrain,undefined,castleBuildingAt());
 const P=b.positions,cos=Math.cos((35+5)*Math.PI/180);let steep=0;
 for(let t=0;t<b.indices.length;t+=3){const [i,j,k]=[0,1,2].map(n=>b.indices[t+n]*3),u=[P[j]-P[i],P[j+1]-P[i+1],P[j+2]-P[i+2]],v=[P[k]-P[i],P[k+1]-P[i+1],P[k+2]-P[i+2]];
  const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n);if(!l)continue;const ny=Math.abs(n[1])/l;if(ny>.05&&ny<cos)steep++;}
 assert.equal(steep,0,`${steep} drawn faces climb a crag face`);
});

// pass 3 (scorer: the left curtain hid the round tower's lowest window row; the north curtain's piers read as posts)
test('a curtain drops in front of a tall Castle tower 30 m behind it; the piers are shallow and darker than the wall',()=>{
 // the round tower (way/1362947350, 17 m part, centre about -581.6,380.8) and the curtain point in front of it at -572,352 (30 m off)
 const at=castleBuildingAt();assert.ok(at([-575,365]),'18 m in front of the tower counts as the tower');
 // its top there, with the tower and without any fronting: down by the curtain's rise less the parapet's (7 - 3 m)
 const top=(f?:(p:[number,number])=>boolean)=>{const b=new Batch();castleWalls(b,LANDUSE.castleWalls,scene.terrain,undefined,f);const P=b.positions;let y=-Infinity;for(let i=0;i<P.length;i+=3)if(Math.hypot(P[i]+572,P[i+2]-352)<3)y=Math.max(y,P[i+1]);return y;};
 const full=top(),fronted=top(at);
 assert.ok(Number.isFinite(full)&&full-fronted>=CASTLE_WALL.curtain-CASTLE_FRONT.rise-.5,`the curtain before the tower drops ${(full-fronted).toFixed(2)} m`);
 assert.ok(CASTLE_FACE.buttressProud<.7&&CASTLE_FACE.buttressProud>.5,'shallower, still over the round-7 test\'s 0.5 m');
 const w=new Batch({colored:true});castleWalls(w,[{curtain:true,line:[[0,0],[60,0]]}],{heightAt:(_x:number,z:number)=>z>0?-1.2*z:0,rangeUnder:()=>({min:0,max:0,mean:0})});
 // re-pinned wave 5: the wall's grade steepened (CASTLE_COURSE.top .72 to .6), so a flat pier tone could not stay under the wall top's
 // without standing dark at the foot; each pier is now graded with the face, at buttressTone of its tone at that height (pierGrade)
 const sec=castleWallSection({heightAt:(_x:number,z:number)=>z>0?-1.2*z:0},[30,0],[0,1],CASTLE_WALL.curtain);
 let piers=0;for(let i=0;i<w.positions.length;i+=3)if(w.positions[i+2]>1.5){piers++;assert.ok(Math.abs(w.colors[i]-pierGrade(w.positions[i+1],sec.lo,sec.hi))<1e-6,'a pier in its graded tone');}
 assert.ok(piers>0&&CASTLE_FACE.buttressTone<1,'piers drawn, darker than the wall face at every height');
});

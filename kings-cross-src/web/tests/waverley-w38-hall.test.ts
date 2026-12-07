// Wave 38, S5 (station baselines 37a7706a s1/s2, both scorers): no corner paterae on the hall ceiling; warm, graded window glass in a
// moulded surround under a projecting head; panel mouldings shaded by tone; the concourse units' stone at the station's saturation and
// their shop glass lighter.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {readFileSync} from 'node:fs';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import {rgb} from '../src/materials.ts';
import {concourseUnitBatches,WAVERLEY_BLOCK_HEIGHT,WAVERLEY_CONCOURSE_UNIT,WAVERLEY_CONCOURSE_UNIT_IDS} from '../src/waverley-station-block.ts';
import {bookingHallBatches,bookingHallFrame,WAVERLEY_HALL,WAVERLEY_HALL_GLASS,WAVERLEY_HALL_PAINT,WAVERLEY_W27_WALLS} from '../src/waverley-booking-hall.ts';
import {WAVERLEY_W38_HALL} from '../src/waverley-w38-hall.ts';
import {w39CofferRibs,WAVERLEY_W39_WALLS} from '../src/waverley-w39-hall.ts';

const {interior}=bookingHallBatches(0,WAVERLEY_BLOCK_HEIGHT);
const same=(v:number,hex:number):boolean=>{const c=rgb(hex);return [0,1,2].every(i=>Math.abs(interior.colors[v*3+i]!-c[i]!)<1e-6);};
const hsv=(hex:number):[number,number]=>{const c=new THREE.Color(hex),o={h:0,s:0,l:0};c.getHSL(o,THREE.SRGBColorSpace);
 const r=(hex>>16)/255,g=(hex>>8&255)/255,b=(hex&255)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b);return [o.h*360,mx?(mx-mn)/mx:0];};
const lum=(hex:number):number=>.2126*(hex>>16)+.7152*(hex>>8&255)+.0722*(hex&255);
const css=(s:string):number=>parseInt(s.slice(1),16);

test('W38 S5 3: no ornament at the ceiling\'s corner paterae; the ring, chain and square fillets stay',()=>{
 const H=WAVERLEY_HALL,F=bookingHallFrame(),[cx,cz]=F.centre,[off,R]=H.spandrel.patera,P=WAVERLEY_HALL_PAINT;
 let near=0,orn=0;const ribs=w39CofferRibs().flatMap(r=>r.pts);
 for(let v=0;v<interior.count;v++){if(![P.stencil,P.stencilLight,P.stencilShade].some(h=>same(v,h)))continue;orn++;
  const dx=interior.positions[v*3]!-cx,dz=interior.positions[v*3+2]!-cz,s=dx*F.u[0]+dz*F.u[1],t=dx*F.n[0]+dz*F.n[1];
  // Re-pinned wave 39 (deliberate; station baselines 0cbce0ad s1/s2 S5: c shows coffers round the dome): WAVERLEY_W39_HALL's coffer
  // ribs run through the old paterae's discs; a vertex there is a rib's corner (in the stencil, or its lit or shadow copy shifted by at
  // most the relief), never a patera's. Same disc, same zero.
  if(Math.hypot(Math.abs(s)-off,Math.abs(t)-off)<R+.1&&!ribs.some(([rs,rt])=>Math.hypot(s-rs,t-rt)<=WAVERLEY_HALL.spandrelRelief+1e-6))near++;}
 assert.equal(near,0,`${near} ornament vertices on a patera`);assert.ok(orn>=1800,`${orn} ornament vertices left`);
});

test('W38 S5 2: the dim window glass warm amber-brown, lighter at the head, within the wave 14/15 limits',()=>{
 const [top,foot]=WAVERLEY_HALL_GLASS.window.map(css) as [number,number];
 // Re-pinned wave 39 (deliberate; station baselines 0cbce0ad s1/s2 S5: "small dark panes as in c"): the glass is WAVERLEY_W39_WALLS'
 // (0.92 of wave 38's); the same hue, saturation, grade and luma limits below hold it.
 assert.deepEqual(WAVERLEY_HALL_GLASS.window,WAVERLEY_W39_WALLS.glass);
 for(const c of [top,foot]){const [h,s]=hsv(c);assert.ok(h>=35&&h<=50&&s>=.45,`0x${c.toString(16)}: hue ${h.toFixed(0)}, saturation ${s.toFixed(2)}`);}
 assert.ok(lum(top)>=lum(foot)*1.1,'lighter at the head');
 assert.ok(lum(top)<=.8*82&&lum(foot)>lum(css(WAVERLEY_HALL_GLASS.windowSash))+20,'still dim, over its sash');
});

test('W38 S5 2: every window in a lit architrave under a projecting head whose soffit is in shade',()=>{
 const H=WAVERLEY_HALL,[,wh,wy]=H.window,ar=WAVERLEY_W38_HALL.architrave,K=WAVERLEY_W27_WALLS,yh=wy+wh+.12+ar,[hh,hd]=WAVERLEY_W38_HALL.hood;
 let soffits=0,fronts=0,arch=0;
 // Triangle by triangle (two to a quad): its three corners' heights, its normal and paint.
 const I=interior.indices;
 for(let i=0;i<I.length;i+=3){const vs=[I[i]!,I[i+1]!,I[i+2]!],ys=vs.map(v=>interior.positions[v*3+1]!),ny=interior.normals[vs[0]!*3+1]!,q=vs[0]!;
  if(!vs.every(v=>same(v,K.dado))&&!vs.every(v=>same(v,K.panel)))continue;
  if(ny<-.9&&ys.every(y=>Math.abs(y-yh)<1e-6)&&same(q,K.dado))soffits++;
  if(Math.abs(ny)<.1&&same(q,K.panel)&&ys.every(y=>Math.abs(y-yh)<1e-6||Math.abs(y-yh-hh)<1e-6))fronts++;
  if(Math.abs(ny)<.1&&same(q,K.panel)&&ys.every(y=>Math.abs(y-(wy-.12-ar))<1e-6||Math.abs(y-yh)<1e-6))arch++;}
 // Four walls: two windows in each outer bay, three in the middle one; two triangles each.
 assert.equal(soffits,2*28,'a shaded soffit over every window');assert.equal(fronts,2*28,'its lit front');assert.equal(arch,2*28,'an architrave round it');
 assert.ok(hd>=.12&&lum(K.dado)<.6*lum(K.panel),'the head stands out and its soffit is dark');
});

test('W38 S5 2: each wall panel\'s moulding foot in the pilaster\'s darker paint, its top and sides lit',()=>{
 const K=WAVERLEY_W27_WALLS,H=WAVERLEY_HALL;let feet=0,lit=0;
 for(let q=0;q<interior.indices.length;q+=3){const v=interior.indices[q]!,y=interior.positions[v*3+1]!;
  if(y>H.height-H.entablature||Math.abs(interior.normals[v*3+1]!)>.1)continue;
  // the moulding strips are trapezoids (one triangle each side of a diagonal): count the mitred quads by their paint at y in a panel band
  // Re-pinned wave 39 (deliberate; station baselines 0cbce0ad s1/s2 S5: the panels "single flat frames"): the sides a step under the
  // lit top (WAVERLEY_W39_WALLS.side) so all four mitres read; they count with the top here, still lit over the foot. Same floor.
  if(same(v,K.pilaster)&&y>1&&y<6.2)feet++;if((same(v,K.panel)||same(v,WAVERLEY_W39_WALLS.side))&&y>1&&y<6.2)lit++;}
 assert.ok(feet>=2*36,`${feet/2} dark moulding feet`);assert.ok(lit>=3*2*36,`${lit} lit moulding triangles`);
 assert.ok(lum(WAVERLEY_W39_WALLS.side)>lum(K.pilaster),'the sides lit over the foot');
 assert.ok(lum(K.pilaster)<.75*lum(K.panel),'the foot reads darker');
});

test('W38 S5 1: the concourse units\' stone at the station wall\'s saturation, hue kept; the shop glass lighter and still blue',()=>{
 const C=WAVERLEY_CONCOURSE_UNIT.carved;
 for(const k of ['lit','shade','stone','recess','soffit','drip','side','light','soot','panel','panelField'] as const){
  const [h,s]=hsv(C[k]);assert.ok(s<=.26&&h>=30&&h<=45,`${k} 0x${C[k].toString(16)}: hue ${h.toFixed(0)}, saturation ${s.toFixed(2)}`);}
 assert.ok(lum(C.stone)>=lum(0xc8b28a)-3,'no darker than wave 37\'s stone');
 const g=WAVERLEY_CONCOURSE_UNIT.paint.glass,[r,gg,b]=[g>>16,g>>8&255,g&255];
 assert.ok(lum(g)>=1.3*lum(0x34444e)&&b>gg&&gg>r,`glass 0x${g.toString(16)}`);
 // and the units are drawn in it
 const data=unpackWaverleyScene(JSON.parse(readFileSync(new URL('../src/data/waverley-scene.json',import.meta.url),'utf8')));
 const {stone}=concourseUnitBatches(data.buildings.filter(b=>WAVERLEY_CONCOURSE_UNIT_IDS.includes(b.id)),()=>0),d=rgb(C.stone);
 let n=0;for(let v=0;v<stone.count;v++){const c=[0,1,2].map(i=>stone.colors[v*3+i]!);if(c[1]!>0){const f=c[1]!/d[1]!;if([0,2].every(i=>Math.abs(c[i]!-d[i]!*f)<1e-6))n++;}}
 assert.ok(n>100,`${n} stone vertices in the new stone's hue`);
});

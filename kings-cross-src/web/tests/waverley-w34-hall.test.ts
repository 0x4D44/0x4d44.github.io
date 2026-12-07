// Wave 34, station (baselines dc25aa63, S5 and S4): by day the hall's ceiling keeps its panelling and the globes shine, none of it after
// dark; the kiosks and platform offices have painted blue-framed fronts.
import test from 'node:test';
import assert from 'node:assert/strict';
import {w34HallDay,WAVERLEY_W34_HALL_DAY} from '../src/waverley-night.ts';
import {WAVERLEY_HALL,WAVERLEY_HALL_PAINT} from '../src/waverley-booking-hall.ts';
import {w34FrontUV,waverleyW34Fronts,WAVERLEY_W34_FRONTS} from '../src/waverley-w34-fronts.ts';
import {WAVERLEY_LEVELS} from '../src/waverley-mesh.ts';
import {rgb} from '../src/materials.ts';
import {Glsl} from './glsl.ts';

const light=(hex:number,y:number,ny:number,level:number):number[]=>{
 const vars={vStationLampWorld:[0,y,0],vStationLampNormal:[0,ny,ny?0:1],diffuseColor:[...rgb(hex),1],uStationLampLevel:level,totalEmissiveRadiance:[0,0,0]};
 new Glsl('').run(w34HallDay(0),{vars});return vars.totalEmissiveRadiance as number[];};

test('W34 S5: by day the hall ceiling takes a fill, its ornament over its ground, and the globes shine; after dark neither',()=>{
 const P=WAVERLEY_HALL_PAINT,Y=WAVERLEY_HALL.height,g=(a:number[])=>a[1]!;
 const ground=light(P.ceiling,Y,-1,0),orn=light(P.stencil,Y,-1,0);
 assert.ok(g(ground)>.004,`ceiling ${ground}`);assert.ok(g(orn)>1.4*g(ground),'the ornament reads over it');
 assert.ok(g(light(P.ceiling,Y,0,0))<.5*g(ground),'uprights far less');
 assert.deepEqual(light(WAVERLEY_HALL_PAINT.wall,3,-1,0),[0,0,0],'nothing under the entablature');
 assert.ok(g(light(P.pendant,6.5,-.5,0))>1&&g(light(P.pendant,6.5,-1,0))>g(light(P.pendant,6.5,0,0)),'the globes lit, brightest below');
 for(const hex of [P.ceiling,P.pendant])assert.deepEqual(light(hex,Y,-1,1),[0,0,0],'none at night');
 assert.ok(WAVERLEY_W34_HALL_DAY.gain<.4,'dark still');
});

test('W34 S4: a kiosk has a front on each side and end, an office those and a lantern, each facing out, on the atlas',()=>{
 const at=[{x:10,z:20,rotY:-1.3,length:2.6}],k=waverleyW34Fronts(at,[]),o=waverleyW34Fronts([],[{...at[0]!,length:10.2}]);
 // wave 38 office (deliberately): the kiosk's ends a real door opening (waverley-furniture.ts WAVERLEY_W38_KIOSK), its leaf painted in the opening, still 8
 assert.equal(k.triangles,8);assert.equal(o.triangles,8+6);
 for(const b of [k,o])for(let i=0;i<b.positions.length;i+=3){
  const [x,y,z]=[0,1,2].map(j=>b.positions[i+j]!-(j===0?10:j===1?WAVERLEY_LEVELS.platform:20)),n=[0,1,2].map(j=>b.normals[i+j]!);
  assert.ok(y!>0&&y!<2.7&&Math.abs(n[1]!)<1e-6,'upright, over the deck');
  // the lantern's sides face across the platform from its own middle; every other face looks away from the building's
  // re-pinned wave 36 kiosks (deliberately): .7 -> .5, the kiosk's shopfront now on its set-back face, 0.57 m out (waverley-w36-kiosks.ts)
  if(y!<WAVERLEY_W34_FRONTS.lamp[1]-.01)assert.ok(x!*n[0]!+z!*n[2]!>.5,'facing out');}
 for(const c of Object.keys(WAVERLEY_W34_FRONTS.cells) as (keyof typeof WAVERLEY_W34_FRONTS.cells)[]){const [u0,v0,u1,v1]=w34FrontUV(c);assert.ok(u0>=0&&u1<=1&&v0>=0&&v1<=1&&u0<u1&&v0<v1,c);}
});

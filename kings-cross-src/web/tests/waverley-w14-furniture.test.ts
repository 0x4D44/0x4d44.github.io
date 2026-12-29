// Wave 14, station furniture and columns (station baseline 7f37b527, S4 and S2): the second tray run hung on stays, not riser panels;
// low-pitched west canopies greying into Waverley Bridge's shadow; turned, moulded pedestals; leafier capitals with round volutes; the
// trays' night tint.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import {waverleyCapital,waverleyPedestal,waverleyStationPlan,WAVERLEY_STRUCTURE,WAVERLEY_W14_PEDESTAL,WAVERLEY_W6_CAPITAL} from '../src/waverley-station-structure.ts';
import * as F from '../src/waverley-furniture.ts';
import {Batch,rgb} from '../src/materials.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';

const data=unpackWaverleyScene(dataFile as never),roof=waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID));
const plan=waverleyStationPlan(data,roof,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);

test('W14 S4: the west canopies are steep (wave 55), valanced and grey into the deck\'s shadow along their visible run (R-wv2-b)',()=>{
 const C=F.WAVERLEY_W8_CANOPY,list=F.waverleyWestCanopies(plan);
 assert.ok(list.length>=5,`${list.length} canopies`);
 // re-pinned wave 55 (deliberate; owner ruling 2026-12-29: the Waverley Bridge front may be reworked, pitched canopies back under the deck, R-wv2-b): every roof pitched 30-50 degrees; was at most 30
 for(const c of list)assert.ok(Math.atan2(C.rise,c.halfWidth)>=30*Math.PI/180&&Math.atan2(C.rise,c.halfWidth)<=50*Math.PI/180,`pitch ${(Math.atan2(C.rise,c.halfWidth)*180/Math.PI).toFixed(1)} over ${c.halfWidth.toFixed(2)} m`);
 // wave 55, the same ruling: R-wv2-b's valances are about half their roofs' height, and its roofs stay pale until near the deck; was
 // valance >= 1.1, shadeRamp >= 15
 assert.ok(C.valance>=.7&&C.valance<=.6*C.rise,'a valance shallower than its roof');
 assert.ok(C.shadeRamp>=6&&C.shade<=.45);
 // and the roof's vertex colours do grade: a roof vertex half way down the ramp is between full paint and the shade
 const c=list.find(q=>Math.hypot(q.b[0]-q.a[0],q.b[1]-q.a[1])>=C.under+C.shadeRamp+5)!,b=new Batch({colored:true,uv:false});F.westCanopyBatch(b,[c]);
 const L=Math.hypot(c.b[0]-c.a[0],c.b[1]-c.a[1]),u=[(c.b[0]-c.a[0])/L,(c.b[1]-c.a[1])/L],r=rgb(C.roof)[1]!;
 const ks:number[]=[];for(let i=0;i<b.positions.length;i+=3){if(b.normals[i+1]!<.5)continue;const s=(b.positions[i]!-c.a[0])*u[0]!+(b.positions[i+2]!-c.a[1])*u[1]!;if(s>L-C.under-1e-3)ks.push(b.colors[i+1]!/r);}
 assert.ok(ks.length&&ks.every(k=>k<=C.shade+1e-6),'in the deck\'s shade under it');
});

test('W14 S4/S2: the pedestal is a turned casting with gilt torus, collar and lip, round-shaded, inside the old plinth (R-wv1-b)',()=>{
 const P=WAVERLEY_W14_PEDESTAL.profile,S=WAVERLEY_STRUCTURE,green=rgb(0x24493a),gilt=rgb(0xf2c34a),b=new Batch({colored:true,uv:false});
 waverleyPedestal(b,0,0,0,green,gilt);
 assert.ok(P.length>=8,'at least seven mouldings');
 assert.ok(P.every(([,r])=>r<=S.pedestalRadius+S.plinthOut+1e-9),'no wider than the old plinth');
 assert.ok(Math.abs(P[P.length-1]![0]-S.pedestalHeight)<1e-9,'up to the shaft\'s seat');
 assert.ok(P.filter(p=>p[2]==='g').length>=3,'a gilt torus, collar and lip');
 // the radius goes in and out (a moulded profile, not a straight die): at least three local extrema
 let turns=0;for(let i=1;i+1<P.length;i++){const d0=P[i]![1]-P[i-1]![1],d1=P[i+1]![1]-P[i]![1];if(d0*d1<0)turns++;}
 assert.ok(turns>=3,`${turns} turns in the profile`);
 // round shading: the side vertices' normals point along their own bearing from the axis (not the facet's middle)
 let round=0;for(let i=0;i<b.positions.length;i+=3){const x=b.positions[i]!,z=b.positions[i+2]!,nx=b.normals[i]!,nz=b.normals[i+2]!,r=Math.hypot(x,z),nr=Math.hypot(nx,nz);
  if(r>.2&&nr>.3&&Math.abs((x*nx+z*nz)/(r*nr)-1)<1e-6)round++;}
 assert.ok(round>=(P.length-1)*8*4*.9,`${round} round-shaded side corners`);
 // no lozenge decal: the roundels are hexagons, four of them
 assert.equal(b.triangles,(P.length-1)*8*2+6+4*4,'eight quads a moulding, the top, four hexagon roundels');
});

test('W14 S2: the capital is a leafy cup under a narrower hollowed abacus, with a round scroll at each corner (R-wv1-b, b3)',()=>{
 const K=WAVERLEY_W6_CAPITAL,cap=waverleyCapital(),S=WAVERLEY_STRUCTURE;
 assert.ok(K.abacus.half<=.38&&K.abacus.hollow>=.08,'a narrower, more hollowed abacus');
 assert.ok(K.highLeaf.half>=.1&&K.lowLeaf.half>=.1&&K.highLeaf.out<=.4,'broad leaves, tips not spiking out');
 // the volute fans: triangles whose three corners lie in a diagonal plane, round an eye, inside the old reach
 const P=cap.positions,I=cap.indices,V=K.volute;let fan=0;
 for(let t=0;t<I.length;t+=3){const vs=[I[t]!,I[t+1]!,I[t+2]!].map(v=>[P[3*v]!,P[3*v+1]!,P[3*v+2]!]);const ys=vs.map(v=>v[1]!),rs=vs.map(v=>Math.hypot(v[0]!,v[2]!));
  const eye=vs.some(v=>Math.abs(Math.hypot(v[0]!,v[2]!)-V.eye)<1e-6&&Math.abs(v[1]!-V.rise)<1e-6);
  if(eye){fan++;assert.ok(Math.max(...rs)<=S.capitalRadius+S.leafOut+S.curl+1e-9&&Math.max(...ys)<S.capitalHeight,'under the abacus, inside the reach');}}
 assert.equal(fan,4*V.turns,'a fan round each of four eyes');
});

test('W14 S4 night: the trays\' colour takes the steel\'s tint after dark and is white by day',()=>{
 const scene=buildWaverleyScene({lighting:false}),glow=createWaverleyGlow(scene.group);
 const m=(scene.group.getObjectByName('waverley-cable-trays') as THREE.Mesh).material as THREE.MeshLambertMaterial;
 glow.setLevel(0);assert.deepEqual([m.color.r,m.color.g,m.color.b],[1,1,1]);
 glow.setLevel(1);F.WAVERLEY_TRAY_NIGHT.forEach((v,k)=>assert.ok(Math.abs([m.color.r,m.color.g,m.color.b][k]!-v)<1e-9));
 assert.ok(F.WAVERLEY_TRAY_NIGHT[2]<F.WAVERLEY_TRAY_NIGHT[0],'less blue than red');
 glow.setLevel(0);assert.deepEqual([m.color.r,m.color.g,m.color.b],[1,1,1]);
 glow.dispose();scene.dispose();
});

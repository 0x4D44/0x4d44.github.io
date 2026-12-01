// Wave 21 Balmoral roofscape and dressings (F1; both frontage baselines 8987e54d and the w20 p2 score, wv-balmoral-east-end against
// R-wv2-a2, wv-waverley-bridge-mound against R-wv2-b): a steep slate mansard from the cornice on the street fronts, the dormers forward
// with it, and the west face's dressings pale by day.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {BALMORAL_COLOURS,BALMORAL_LEVELS,BALMORAL_W20,BALMORAL_W21,balmoralPaintWest} from '../src/waverley-frontage-balmoral.ts';
import {rgb} from '../src/materials.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';

const built=buildWaverleyScene({lighting:false});
after(()=>built.dispose());
const frontage=built.group.getObjectByName('waverley-frontage')!.userData.frontage,P=frontage.P as number,L=BALMORAL_LEVELS,y1=P+L.cornice+.6;
const m=built.group.getObjectByName('waverley-frontage-structure') as THREE.Mesh,pos=m.geometry.getAttribute('position'),nrm=m.geometry.getAttribute('normal'),col=m.geometry.getAttribute('color');
const idx=m.geometry.index!;
const is=(i:number,hex:number)=>{const c=rgb(hex);return [col.getX(i),col.getY(i),col.getZ(i)].every((v,k)=>Math.abs(v-c[k]!)<1e-3);};
const hotel=frontage.hotel as {features:{kind:string;x:number;z:number;n:[number,number]}[]};

test('wave 21 F1: the North Bridge front carries a steep slate mansard from the cornice to P+top, under the night rule\'s 0.6',()=>{
 const W=BALMORAL_W21.mansard,k=(W.top-L.cornice-.6)/W.inset,ny=1/Math.hypot(1,k);
 // slate triangles facing east (the North Bridge front) at the steep pitch, spanning the cornice's top to the mansard's top
 let faces=0;
 for(let t=0;t<idx.count;t+=3){const v=[idx.getX(t),idx.getX(t+1),idx.getX(t+2)];
  if(!v.every(i=>is(i,BALMORAL_COLOURS.slate)))continue;
  const n=[nrm.getX(v[0]!),nrm.getY(v[0]!),nrm.getZ(v[0]!)];
  if(Math.abs(n[1]!-ny)>.03||n[0]!<.8*Math.sqrt(1-ny*ny))continue;
  const ys=v.map(i=>pos.getY(i));
  if(Math.min(...ys)<y1-.01||Math.max(...ys)>P+W.top+.01)continue;
  if(Math.max(...ys)>P+W.top-.01&&Math.min(...ys)<y1+.01)faces++;}
 assert.ok(faces>=2,`${faces} steep slate triangles on the North Bridge front`);
 assert.ok(ny<.6,'under the night rule\'s dark-roof test');
 assert.ok(W.top>L.mansard,'over the old mansard\'s top');
});

test('wave 21 F1: on the North Bridge front the street dormers stand on the wall line',()=>{
 const east=hotel.features.filter(f=>f.kind==='dormer'&&f.n[0]>.8);
 assert.ok(east.length>=3,`${east.length} dormers on the North Bridge front`);
 // each dormer's stone face (normal along the front's) from y1 to y1+3 stands within 0.1 m of the wall line through its plan point
 let forward=0;
 for(const f of east){
  const at=[] as number[];
  for(let i=0;i<pos.count;i++){if(!is(i,BALMORAL_COLOURS.stone))continue;const y=pos.getY(i);if(Math.abs(y-y1)>.01&&Math.abs(y-y1-3)>.01)continue;
   const dx=pos.getX(i)-f.x,dz=pos.getZ(i)-f.z,along=Math.abs(dx*f.n[1]-dz*f.n[0]);if(along>1.25)continue;
   if(nrm.getX(i)*f.n[0]+nrm.getZ(i)*f.n[1]>.99)at.push(dx*f.n[0]+dz*f.n[1]);}
  if(at.some(o=>Math.abs(o)<.1))forward++;}
 assert.ok(forward>=east.length/2,`${forward} of ${east.length} dormer faces on the wall line`);
});

test('wave 21 F1: by day the west face\'s dressings take the pale tint, keyed on their colour; the pilasters are among them',()=>{
 const text=balmoralPaintWest('1.0');
 assert.ok(text.includes('#ifdef USE_COLOR')&&text.includes(BALMORAL_W21.westHead.map(v=>v.toFixed(3)).join(',')),'the tint in the day paint program');
 assert.ok(BALMORAL_W21.westHead[0]>BALMORAL_W21.westHead[2],'warmer, not bluer');
 // the pilasters (P+9.1-12.0, under the first-floor shelf at P+11.85) carry the west head colour
 let pil=0;for(let i=0;i<pos.count;i++)if(is(i,BALMORAL_W20.westHead)&&pos.getY(i)<P+11.5&&nrm.getX(i)<-.8)pil++;
 // the west face carries few flat-wall windows (most stand in its canted bays): 20 front-face vertices MEASURED, 0 on main 8987e54d
 assert.ok(pil>=8,`${pil} west-head vertices on the pilasters`);
});

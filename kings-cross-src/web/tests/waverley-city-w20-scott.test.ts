// Wave 20 city (C2): the 318381d5 baselines' gaps on wv-scott-monument: canopied statue niches in the arch gables and on the
// buttresses' short stages, crocketed shaft and lesser pinnacles, the buttress bases on stepped plinths, a slimmer needle. Written
// against names that may not exist before the change (read through the module namespace), so it runs (and fails) there.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import * as City from '../src/waverley-city.ts';
import * as Mon from '../src/waverley-city-monuments.ts';
import {buildWaverleyCityLandmarks} from '../src/waverley-city.ts';
import {rectangleOf} from '../src/waverley-city-roofs.ts';
import {Batch} from '../src/materials.ts';
import type {Pt} from '../../core/geo.ts';
import cityData from '../src/data/waverley-city.json' with {type:'json'};

const flat={heightAt:()=>0,rangeUnder:()=>({min:0,max:0,mean:0})};
type Niche={width:number;back:number;backShade:number;deep:number;short:number;setoff:number};
const niche=()=>{const N=(Mon as unknown as {SCOTT_NICHE?:Niche}).SCOTT_NICHE;assert.ok(N,'SCOTT_NICHE');return N;};

test('W20 C2: a short buttress stage carries a canopied niche with a figure on each outward face, and a set-off along its top',()=>{
 const N=niche(),F=Mon.SCOTT_FACES;
 // a 3 m base and a 6 m block standing in it (as OSM's), the monument's middle to the -z side: the block's +z face is outward
 const base:Pt[]=[[-2,-2],[2,-2],[2,2],[-2,2]],blk:Pt[]=[[-1.5,-1.5],[1.5,-1.5],[1.5,1.5],[-1.5,1.5]],b=new Batch({colored:true});
 Mon.scottFaces(b,[{ring:base,minHeight:0,top:3},{ring:blk,minHeight:0,top:6}],0,[0,-20],b);
 const P=b.positions,Nn=b.normals,C=b.colors;let back=0,fig=0,set=0;
 for(let i=0;i<P.length;i+=3){
  if(Nn[i+2]>.99&&Math.abs(P[i+2]-1.52)<1e-6&&(Math.abs(C[i]-N.back)<1e-6||Math.abs(C[i]-N.backShade)<1e-6)&&P[i+1]>3&&P[i+1]<6)back++;
  if(Nn[i+2]>.99&&P[i+2]>1.52&&P[i+2]<1.52+N.deep&&Math.abs(C[i]-F.figure[0])<1e-6)fig++;
  if(Nn[i+1]>.3&&Nn[i+2]>.3&&Math.abs(C[i]-F.lit)<1e-6&&P[i+1]>=6-1e-6&&P[i+1]<=6+N.setoff+1e-6)set++;}
 assert.ok(back>=5,`${back} niche-back vertices on the block's outward face`);
 assert.ok(fig>=4,`${fig} figure vertices`);
 assert.ok(set>=4,`${set} set-off vertices over the block's top`);
});

test('W20 C2: a canopied statue niche stands in each outward arch gable; the buttress bases stand in pale steps',()=>{
 const N=niche(),W=(City as unknown as {SCOTT_W20?:{steps:number[][];baseHeight:number;baseMax:number}}).SCOTT_W20;assert.ok(W,'SCOTT_W20');
 const built=buildWaverleyCityLandmarks(flat);
 try{
  const m=built.group.getObjectByName('waverley-scott-monument') as THREE.Mesh,p=m.geometry.getAttribute('position'),c=m.geometry.getAttribute('color');
  // niche backs in the gable fields, between the arches' crowns (13 m and over) and their tops (20 m): 5 vertices each
  let backs=0;for(let i=0;i<p.count;i++){const y=p.getY(i);if(y>13&&y<20&&(Math.abs(c.getX(i)-N.back)<1e-6||Math.abs(c.getX(i)-N.backShade)<1e-6))backs++;}
  assert.ok(backs>=4*5,`${backs} gable-niche back vertices`);
  // each base's step tops: lit corners at each step's height, out past the base's plan rectangle
  const lit=(W as unknown as {stepTone:number}).stepTone,bases=cityData.scott.parts.filter(q=>!q.minHeight&&q.height===W.baseHeight).map(q=>q.ring.map(r=>[r[0],r[1]] as Pt)).filter(r=>{const R=rectangleOf(r);return 4*R.L*R.W<W.baseMax;});
  assert.equal(bases.length,4);
  for(const r of bases){const R=rectangleOf(r);for(const [o,h]of W.steps){let n=0;
   for(let i=0;i<p.count;i++)if(Math.abs(p.getY(i)-h)<1e-4&&Math.abs(c.getX(i)-lit)<1e-6){const dx=p.getX(i)-R.c[0],dz=p.getZ(i)-R.c[1],a=Math.abs(dx*R.u[0]+dz*R.u[1]),b2=Math.abs(-dx*R.u[1]+dz*R.u[0]);
    if(Math.abs(a-(R.L+o))<1e-3&&Math.abs(b2-(R.W+o))<1e-3)n++;}
   assert.ok(n>=4,`step ${o} m out at ${h} m: ${n} corners`);}}
 }finally{built.dispose();}
});

test('W20 C2: the needle slimmer; the shaft and lesser pinnacles crocketed, in the lit stone',()=>{
 assert.ok(City.SCOTT_TIP.scale<=.22,`needle scale ${City.SCOTT_TIP.scale}`);
 const W=(City as unknown as {SCOTT_W20?:{shaftKnob:number;shaftAt:number[];lesserKnob:number;lesserAt:number[]}}).SCOTT_W20;assert.ok(W,'SCOTT_W20');
 assert.ok(W.shaftKnob>0&&W.shaftAt.length>0&&W.lesserKnob>0&&W.lesserAt.length>0,JSON.stringify(W));
 // a shaft pinnacle's knobs (crocketedPinnacle) sit at its share up the spire: lit vertices there, round each slim shaft's top
 const built=buildWaverleyCityLandmarks(flat);
 try{
  const m=built.group.getObjectByName('waverley-scott-monument') as THREE.Mesh,p=m.geometry.getAttribute('position'),c=m.geometry.getAttribute('color'),lit=Mon.SCOTT_FACES.lit;
  const shafts=cityData.scott.parts.filter(q=>q.roofShape==='skillion');let hit=0;
  for(const s of shafts){const cx=s.ring.reduce((a,q)=>a+q[0],0)/s.ring.length,cz=s.ring.reduce((a,q)=>a+q[1],0)/s.ring.length,y=s.height+City.SCOTT_PINNACLES.shaftSpire*W.shaftAt[0]-.04;
   for(let i=0;i<p.count;i++)if(Math.abs(p.getY(i)-y)<1e-3&&Math.abs(c.getX(i)-lit)<1e-6&&Math.hypot(p.getX(i)-cx,p.getZ(i)-cz)<1){hit++;break;}}
  assert.equal(hit,shafts.length,`${hit} of ${shafts.length} shaft pinnacles crocketed`);
 }finally{built.dispose();}
});

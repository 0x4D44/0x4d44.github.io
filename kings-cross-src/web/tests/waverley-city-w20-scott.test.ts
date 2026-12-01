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
type Niche={width:number;back:number;backShade:number;deep:number;short:number;proud:number;shortDepth:number;statue:readonly number[]};
const niche=()=>{const N=(Mon as unknown as {SCOTT_NICHE?:Niche}).SCOTT_NICHE;assert.ok(N,'SCOTT_NICHE');return N;};

test('W20 C2: a short buttress stage carries a canopied niche with a figure on each outward face, under a lit canopy',()=>{
 const N=niche(),F=Mon.SCOTT_FACES;
 // (pass 2: the statue paler than SCOTT_FACES.figure; the short stage's niche shallow, so nothing stands past an edge-on outline)
 assert.ok(N.statue[0]>F.figure[0]&&N.shortDepth<=.25,JSON.stringify(N));
 // a 3 m base and a 6 m block standing in it (as OSM's), the monument's middle to the -z side: the block's +z face is outward
 const base:Pt[]=[[-2,-2],[2,-2],[2,2],[-2,2]],blk:Pt[]=[[-1.5,-1.5],[1.5,-1.5],[1.5,1.5],[-1.5,1.5]],b=new Batch({colored:true});
 Mon.scottFaces(b,[{ring:base,minHeight:0,top:3},{ring:blk,minHeight:0,top:6}],0,[0,-20],b);
 const P=b.positions,Nn=b.normals,C=b.colors;let back=0,fig=0,set=0;
 for(let i=0;i<P.length;i+=3){
  if(Nn[i+2]>.99&&Math.abs(P[i+2]-1.52)<1e-6&&(Math.abs(C[i]-N.back)<1e-6||Math.abs(C[i]-N.backShade)<1e-6)&&P[i+1]>3&&P[i+1]<6)back++;
  // (pass 2b: the figure's front shaded turned up toward the sky)
  if(Nn[i+2]>.5&&Nn[i+1]>.5&&P[i+2]>1.52&&P[i+2]<1.52+N.deep*N.shortDepth&&Math.abs(C[i]-N.statue[0])<1e-6)fig++;
  if(Nn[i+2]>.99&&Math.abs(P[i+2]-(1.52+(N.deep+N.proud)*N.shortDepth))<1e-6&&Math.abs(C[i]-F.lit)<1e-6&&P[i+1]>3&&P[i+1]<6)set++;}
 assert.ok(back>=5,`${back} niche-back vertices on the block's outward face`);
 assert.ok(fig>=4,`${fig} figure vertices`);
 assert.ok(set>=3,`${set} canopy-front vertices`);
});

test('W20 C2: a canopied statue niche stands in each outward arch gable; the buttress bases stand in pale steps',()=>{
 const N=niche(),W=(City as unknown as {SCOTT_W20?:{steps:number[][];baseHeight:number;baseMax:number;stepTone:number;nosingTone:number}}).SCOTT_W20;assert.ok(W,'SCOTT_W20');
 const built=buildWaverleyCityLandmarks(flat);
 try{
  const m=built.group.getObjectByName('waverley-scott-monument') as THREE.Mesh,p=m.geometry.getAttribute('position'),c=m.geometry.getAttribute('color');
  // niche backs in the gable fields, between the arches' crowns (13 m and over) and their tops (20 m): 5 vertices each
  let backs=0;for(let i=0;i<p.count;i++){const y=p.getY(i);if(y>13&&y<20&&(Math.abs(c.getX(i)-N.back)<1e-6||Math.abs(c.getX(i)-N.backShade)<1e-6))backs++;}
  assert.ok(backs>=4*5,`${backs} gable-niche back vertices`);
  // each base's step tops: lit corners at each step's height, out past the base's plan rectangle
  assert.ok(W.nosingTone>W.stepTone&&W.stepTone>Mon.SCOTT_FACES.lit,'the nosings paler than the risers, both paler than the lit stone');
  const lit=W.nosingTone,bases=cityData.scott.parts.filter(q=>!q.minHeight&&q.height===W.baseHeight).map(q=>q.ring.map(r=>[r[0],r[1]] as Pt)).filter(r=>{const R=rectangleOf(r);return 4*R.L*R.W<W.baseMax;});
  assert.equal(bases.length,4);
  for(const r of bases){const R=rectangleOf(r);for(const [o,h]of W.steps){let n=0;
   for(let i=0;i<p.count;i++)if(Math.abs(p.getY(i)-h)<1e-4&&Math.abs(c.getX(i)-lit)<1e-6){const dx=p.getX(i)-R.c[0],dz=p.getZ(i)-R.c[1],a=Math.abs(dx*R.u[0]+dz*R.u[1]),b2=Math.abs(-dx*R.u[1]+dz*R.u[0]);
    if((Math.abs(a-(R.L+o))<1e-3||Math.abs(a-R.L)<1e-3)&&(Math.abs(b2-(R.W+o))<1e-3||Math.abs(b2-R.W)<1e-3)&&(Math.abs(a-(R.L+o))<1e-3||Math.abs(b2-(R.W+o))<1e-3))n++;}
   // (pass 2c: out on the outward sides only; at least one corner out past both)
   assert.ok(n>=4,`step ${o} m out at ${h} m: ${n} corners`);}}
 }finally{built.dispose();}
});

test('W20 C2: the needle slimmer (pass 2: the shaft and lesser pinnacles keep their w19 form, crockets withdrawn)',()=>{
 assert.ok(City.SCOTT_TIP.scale<=.22,`needle scale ${City.SCOTT_TIP.scale}`);
});

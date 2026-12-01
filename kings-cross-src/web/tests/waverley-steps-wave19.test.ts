// Wave 19, the Waverley Steps (F5, frontage baselines 7a84404b, both scorers) against R-wv1-d2: slender trees that branch high with
// clusters of fittings at their junctions, silver escalator rails, a deep sign box over the mall entrance, orange shopfronts.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {rgb} from '../src/materials.ts';
import {FASCIA_DEPTH,STEPS_COLOURS,STEPS_ROOF,TREE_FITTINGS,WAVERLEY_STEPS} from '../src/waverley-frontage-steps.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';

let real:ReturnType<typeof buildWaverleyScene>|undefined;
const scene=()=>real??=buildWaverleyScene({lighting:false});
const steps=()=>scene().parts.buildings.getObjectByName('waverley-frontage')!.userData.frontage.steps;
const mesh=(name:string)=>scene().parts.buildings.getObjectByName(name) as THREE.Mesh;
test.after(()=>real?.dispose());
const hsl=(h:number)=>{const o={h:0,s:0,l:0};new THREE.Color(h).getHSL(o,THREE.SRGBColorSpace);return o;};
const same=(c:THREE.BufferAttribute|THREE.InterleavedBufferAttribute,i:number,h:number)=>{const [r,g,b]=rgb(h);return Math.abs(c.getX(i)-r)<1e-3&&Math.abs(c.getY(i)-g)<1e-3&&Math.abs(c.getZ(i)-b)<1e-3;};

test('wave 19 F5 item 1 (R-wv1-d2): slender trunks forking high, a cluster of fittings at each junction of the near trees',()=>{
 assert.ok(WAVERLEY_STEPS.tree<=.26&&STEPS_ROOF.fork>=.6,'slender, forking high');
 const st=steps(),trees=st.trees as {fittings:number;armTops:unknown[];x:number;z:number}[],nt=st.nearTree as {fittings:number;armTops:unknown[];x:number;z:number};
 const fitted=[nt,...trees.slice(0,TREE_FITTINGS.trees)];
 for(const t of fitted)assert.equal(t.fittings,t.armTops.length*(TREE_FITTINGS.cans+1),'cans and a camera at every junction');
 for(const t of trees.slice(TREE_FITTINGS.trees))assert.equal(t.fittings,0,'none down the run, where they read as noise');
 // the fittings in the wall's mesh beside each fitted tree, their lenses dark
 const W=mesh('waverley-steps-wall').geometry,P=W.getAttribute('position'),C=W.getAttribute('color');
 for(const t of fitted){let body=0,lens=0;for(let i=0;i<C.count;i++){if(Math.hypot(P.getX(i)-t.x,P.getZ(i)-t.z)>6)continue;if(same(C,i,TREE_FITTINGS.colour))body++;if(same(C,i,TREE_FITTINGS.lens))lens++;}
  assert.ok(body>=t.armTops.length*20&&lens>=t.armTops.length*TREE_FITTINGS.cans*4,`${body} fitting and ${lens} lens vertices`);}
 assert.ok(hsl(TREE_FITTINGS.lens).l<.3&&hsl(TREE_FITTINGS.colour).l>.6,'pale cans, dark lenses');
});

test('wave 19 F5 item 2 (R-wv1-d2): the escalator rails silver, the units\' step risers still dark',()=>{
 assert.ok(hsl(STEPS_COLOURS.handrail).l>=.55&&hsl(STEPS_COLOURS.handrail).s<=.1,'brushed stainless rails');
 assert.ok(hsl(STEPS_COLOURS.escRiser).l<=.35,'dark risers');
 const C=mesh('waverley-frontage-structure').geometry.getAttribute('color');let rail=0,riser=0;
 for(let i=0;i<C.count;i++){if(same(C,i,STEPS_COLOURS.handrail))rail++;if(same(C,i,STEPS_COLOURS.escRiser))riser++;}
 assert.ok(rail>=200&&riser>=40,`${rail} rail and ${riser} riser vertices`);
});

test('wave 19 F5 items 3-4 (R-wv1-d2): a deep sign box over the mall entrance; the lower shopfronts in orange',()=>{
 assert.ok(FASCIA_DEPTH>=.45,'a deep box');
 const st=steps(),f=st.frame,W=mesh('waverley-steps-wall').geometry,P=W.getAttribute('position'),C=W.getAttribute('color');
 // the light-box's face stands FASCIA_DEPTH off the mall's wall (STEPS_WALL.share across the strip)
 let far=0;for(let i=0;i<C.count;i++)if(same(C,i,STEPS_COLOURS.lightBox)){const x=P.getX(i),z=P.getZ(i);let best=Infinity,tb=0;
  for(let s=0;s<=6;s+=.05)for(let t=0;t<=.2;t+=.002){const p=f.at(s,t),d=Math.hypot(p[0]-x,p[1]-z);if(d<best){best=d;tb=t;}}
  far=Math.max(far,(tb-.03)*f.width(1));}
 assert.ok(far>=FASCIA_DEPTH-.05,`light-box face ${far.toFixed(2)} m off the wall`);
 for(const h of [STEPS_COLOURS.shopFrame,STEPS_COLOURS.signBand]){const c=hsl(h);assert.ok(c.h>=.05&&c.h<=.1&&c.s>=.6&&c.l>=.4,`orange ${h.toString(16)}`);}
});

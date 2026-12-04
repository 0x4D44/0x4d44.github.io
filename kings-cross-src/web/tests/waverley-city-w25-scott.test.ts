// Wave 25 city (C2): the 023634bf baselines' gaps on wv-scott-monument: a longer, slimmer needle to the same OSM top; gabled
// canopies over each open stage's arcades with their shadow under them, crocketed corner piers on the stages under a walk; and by
// day the stone cooler and darker up the spire. Written against names that may not exist before the change (read through the module
// namespace), so it runs (and fails) there.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import * as City from '../src/waverley-city.ts';
import {buildWaverleyCityLandmarks,SCOTT_TIERS,SCOTT_SPIRE,scottSoot} from '../src/waverley-city.ts';
import {rectangleOf} from '../src/waverley-city-roofs.ts';
import {SCOTT_FACES,SCOTT_ARCH} from '../src/waverley-city-monuments.ts';
import type {Pt} from '../../core/geo.ts';
import cityData from '../src/data/waverley-city.json' with {type:'json'};

const flat={heightAt:()=>0,rangeUnder:()=>({min:0,max:0,mean:0})};
type W25={hood:{rake:number;out:number;soffit:number;shade:number;crockets:readonly number[]};pier:{side:number;out:number;set:number;drop:number;top:number};tint:{body:readonly number[];upper:readonly number[]}};
const w25=()=>{const W=(City as unknown as {SCOTT_W25?:W25}).SCOTT_W25;assert.ok(W,'SCOTT_W25');return W;};
const spire=()=>cityData.scott.parts.find(p=>p.id===SCOTT_SPIRE)!;
const scaled=(k:number):Pt[]=>{const r=spire().ring as Pt[],c=r.reduce((a,q)=>[a[0]+q[0]/r.length,a[1]+q[1]/r.length],[0,0]);return r.map(q=>[c[0]+(q[0]-c[0])*k,c[1]+(q[1]-c[1])*k] as Pt);};

test('W25 C2: the needle over the last stage runs 11 m or more to the OSM 61.11 m top, slimmer',()=>{
 assert.equal(spire().height,61.11,'the SOURCED OSM top');
 assert.ok(spire().height-SCOTT_TIERS.at(-1)!.top>=11,`needle ${(spire().height-SCOTT_TIERS.at(-1)!.top).toFixed(2)} m`);
 assert.ok(City.SCOTT_TIP.scale<=.16,`needle scale ${City.SCOTT_TIP.scale}`);
 const built=buildWaverleyCityLandmarks(flat);
 try{const m=built.group.getObjectByName('waverley-scott-monument') as THREE.Mesh;m.geometry.computeBoundingBox();assert.ok(Math.abs(m.geometry.boundingBox!.max.y-61.11)<1e-3,'top kept');}finally{built.dispose();}
});

test('W25 C2: each open stage face carries a gabled canopy, a lit front off the face, a soffit and its shadow under it; the stages under a walk have crocketed corner piers',()=>{
 const W=w25(),built=buildWaverleyCityLandmarks(flat);
 try{
  const m=built.group.getObjectByName('waverley-scott-monument') as THREE.Mesh,p=m.geometry.getAttribute('position'),c=m.geometry.getAttribute('color');
  const grey=(i:number,t:number)=>Math.abs(c.getX(i)-t)<1e-6&&Math.abs(c.getY(i)-t)<1e-6&&Math.abs(c.getZ(i)-t)<1e-6;
  let lo=spire().height-spire().roofHeight;
  for(const [k,t]of SCOTT_TIERS.entries()){const R=rectangleOf(scaled(t.scale)),v:Pt=[-R.u[1],R.u[0]],y0=lo,y1=t.top+3.5;lo=t.top;
   const off=(i:number)=>{const dx=p.getX(i)-R.c[0],dz=p.getZ(i)-R.c[1];return [Math.abs(dx*R.u[0]+dz*R.u[1])-R.L,Math.abs(dx*v[0]+dz*v[1])-R.W];};
   let soffit=0,shade=0,front=0,pier=0,down=0;const nm=m.geometry.getAttribute('normal');
   for(let i=0;i<p.count;i++){const y=p.getY(i);if(y<y0||y>y1)continue;const [a,b]=off(i),out=Math.max(a,b);
    if(grey(i,W.hood.soffit)&&out>W.hood.out-.01&&out<W.hood.out+.01)soffit++;
    // pass 2: the canopy's outer soffit corners (out `out` m, over the lancets' heads) never face the ground alone (black by day)
    if(Math.abs(out-W.hood.out)<1e-3&&y>t.top-City.SCOTT_GALLERY.head-1e-4&&y<t.top&&nm.getY(i)<-.5)down++;
    if(grey(i,W.hood.shade)&&y<t.top&&Math.abs(out-.03)<1e-3)shade++;
    if(grey(i,SCOTT_FACES.lit)&&Math.abs(out-W.hood.out)<1e-3){front++;
     // pass 2 (w25 p1 landing scorer: the gable covered the top stage's lancets): the canopy springs at the lancets' points (its
     // coping's lower edge a rake's width under them, outside the outer lancet), not 0.5-0.9 m down at their springing as in pass 1
     if(Math.min(a,b)<-.6&&y<t.top)assert.ok(y>=t.top-City.SCOTT_GALLERY.head-W.hood.rake-1e-4,`stage ${k}: a canopy front corner at ${y.toFixed(2)} m, down over the lancets`);}
    if(Math.abs(y-(t.top-W.pier.top))<1e-4&&Math.max(a,b)>W.pier.out-1e-3&&Math.max(a,b)<W.pier.out+1e-3&&Math.min(a,b)<=-W.pier.set+1e-3&&Math.min(a,b)>=-W.pier.set-W.pier.side-1e-3)pier++;}
   // the soffit's outer edge and its end: 4 faces x 2 rakes x (2 + 2) corners; the shadow, 4 corners on each of 4 faces; the fronts
   assert.ok(soffit>=4*2*4,`stage ${k}: ${soffit} soffit corners out ${W.hood.out} m`);
   // (pass 2: graded, the stone at the lancets' points to `shade` under the canopy: two corners a face in the shade's tone)
   assert.equal(down,0,`stage ${k}: ${down} canopy corners turned down`);
   // (pass 2b: the last stage's head, 0.6 m, leaves no room under its canopy for a shade band)
   if(k<SCOTT_TIERS.length-1)assert.ok(shade>=4*2,`stage ${k}: ${shade} shadow corners`);
   assert.ok(front>=4*2*4,`stage ${k}: ${front} lit canopy-front corners`);
   // the angle buttresses' outer top corners, `out` proud of a face and set back from the arris: two each, two buttresses at each of
   // the four corners of a stage with a walk over it
   if(k<SCOTT_TIERS.length-1)assert.ok(pier>=4*2*2,`stage ${k}: ${pier} angle buttress tops`);else assert.equal(pier,0,'the last stage, under the needle, keeps its slim outline');}
 }finally{built.dispose();}
});

test('W25 C2: by day the stone is cooler and darker up the spire, graded from the canopy; 1 after dark',()=>{
 const W=w25(),f=(x:number)=>x.toFixed(3);
 assert.ok(W.tint.upper.every((u,i)=>u<=W.tint.body[i])&&W.tint.upper[0]<W.tint.upper[2]&&W.tint.body[0]<=W.tint.body[2],'darker up, red cut most');
 const s={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};
 (scottSoot as (m:THREE.Material,u?:unknown)=>THREE.Material)(new THREE.MeshLambertMaterial(),{from:15,to:38,fade:46,tip:50}).onBeforeCompile(s as never,undefined as never);
 assert.ok(s.fragmentShader.includes(`diffuseColor.rgb *= mix( mix( vec3( ${W.tint.body.map(f).join(', ')} ), vec3( ${W.tint.upper.map(f).join(', ')} ), smoothstep( 15.000, 38.000, vScottW.y ) ), vec3( 1.0 ), clamp( uScottNight, 0.0, 1.0 ) );`),'the day tint, graded up, 1 at night');
 const plain={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};
 scottSoot(new THREE.MeshLambertMaterial()).onBeforeCompile(plain as never,undefined as never);
 assert.ok(!plain.fragmentShader.includes('vec3( 1.0 ), clamp( uScottNight'),'only the monument\'s own stone (with its height range) takes it');
});

test('W25 C2 (s2 gap 2): the arches\' outer order is cut deeper and its reveals in deeper shade',()=>{
 const A=SCOTT_ARCH as {recess:number;reveal:number};assert.ok(A.recess>=.4&&A.reveal<=.6,`recess ${A.recess}, reveal ${A.reveal}`);
});

test('W25 C2 pass 2: no unlit ink on the canopies: the soffit in the stone, shaded with the face\'s normal; the shade under them not near-black',()=>{
 const W=w25();assert.ok(W.hood.soffit>=.9&&W.hood.shade>=.6,`soffit ${W.hood.soffit}, shade ${W.hood.shade}`);
});

test('W25 C2 pass 2b: the last stage\'s lancets run 2.5 m or more under the needle (a shorter sill and head there only)',()=>{
 const L=(City as unknown as {SCOTT_W25?:{last?:{sill:number;head:number}}}).SCOTT_W25?.last;assert.ok(L,'SCOTT_W25.last');
 const T=SCOTT_TIERS,h=T.at(-1)!.top-T.at(-2)!.top-L.sill-L.head;assert.ok(h>=2.5,`${h.toFixed(2)} m of lancet`);
 assert.ok(City.SCOTT_GALLERY.sill===1&&City.SCOTT_GALLERY.head===1.2,'the other stages keep theirs');
});

test('W25 C2 pass 2c: no side pinnacles on the ledge at the last stage\'s foot, in front of its lancets; the lower ledges keep theirs',()=>{
 const built=buildWaverleyCityLandmarks(flat);
 try{const p=(built.group.getObjectByName('waverley-scott-monument') as THREE.Mesh).geometry.getAttribute('position');
  // a side pinnacle's shaft top, 0.3 m over its ledge (crocketedPinnacle from 0.1 m under it, a 0.4 m shaft)
  const at=(y:number)=>{let n=0;for(let i=0;i<p.count;i++)if(Math.abs(p.getY(i)-y)<1e-4)n++;return n;};
  assert.equal(at(SCOTT_TIERS.at(-2)!.top+.3),0,'the last stage\'s foot');
  for(const t of SCOTT_TIERS.slice(0,-2))assert.ok(at(t.top+.3)>=12,`the ledge at ${t.top} m`);
 }finally{built.dispose();}
});

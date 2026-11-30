// Wave 16 city (C2): the w15 landing scorer's three named defects on wv-scott-monument (the statue seen through a gap behind a pier's
// end shaft, the shaded niche heads darker than main's stone, the crockets as dark flecks on the lit piers) and the upper stages lifted
// by day. Written against exported names that exist before the change, so it runs (and fails) there.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import * as City from '../src/waverley-city.ts';
import {buildWaverleyCityLandmarks,scottSoot,SCOTT_SPIRE,SCOTT_TIERS} from '../src/waverley-city.ts';
import {scottFaces,SCOTT_FACES} from '../src/waverley-city-monuments.ts';
import {Batch} from '../src/materials.ts';
import type {Pt} from '../../core/geo.ts';
import cityData from '../src/data/waverley-city.json' with {type:'json'};

const flat={heightAt:()=>0,rangeUnder:()=>({min:0,max:0,mean:0})};
const sq:Pt[]=[[8.8,-1.2],[11.2,-1.2],[11.2,1.2],[8.8,1.2]];
type F16=typeof SCOTT_FACES&{back?:number;shade?:number;sunward?:number};

test('W16 C2: each shafted face has its stone behind the shafts, just inside the face, so no gap shows past an end shaft',()=>{
 const F=SCOTT_FACES as F16,b=new Batch({colored:true});(scottFaces as (...a:unknown[])=>void)(b,[{ring:sq,minHeight:0,top:20}],0,[0,0]);
 assert.ok((F.back??0)>0&&(F.back??0)<.1,`back ${F.back}`);
 // on the +x face (x = 11.2): a stone-toned quad in the plane x = 11.2 - back, facing +x, spanning the shafts' width along z
 const P=b.positions,N=b.normals,C=b.colors;let lo=Infinity,hi=-Infinity;
 for(let i=0;i<P.length;i+=3)if(Math.abs(P[i]-(11.2-(F.back??0)))<1e-6&&N[i]>.99&&C[i]===1){lo=Math.min(lo,P[i+2]);hi=Math.max(hi,P[i+2]);}
 const w=2.4*F.span;assert.ok(lo<=-w/2-F.shaft/2+1e-6&&hi>=w/2+F.shaft/2-1e-6,`backing z ${lo} to ${hi}`);
});

test('W16 C2: a niche on a face turned from the noon sun (+z is south) is at least the stone\'s tone; one facing south keeps its shade',()=>{
 const F=SCOTT_FACES as F16,b=new Batch({colored:true});(scottFaces as (...a:unknown[])=>void)(b,[{ring:sq,minHeight:0,top:20}],0,[0,-10]);
 // the niches on the +x (east) and +z (south) faces, told apart by their normal
 const P=b.positions,N=b.normals,C=b.colors,tone=(nx:number,nz:number)=>{const s=new Set<number>();for(let i=0;i<P.length;i+=3)if(N[i]*nx+N[i+2]*nz>.99&&C[i]!==1&&C[i]!==F.lit)s.add(+C[i].toFixed(4));return [...s];};
 const east=tone(1,0),south=tone(0,1);
 assert.deepEqual(south,[F.tone],`south niches ${south}`);assert.equal(east.length,1);assert.ok(east[0]>=1,`east (shaded) niches ${east}`);
});

test('W16 C2: the slim shafts\' pinnacles carry no crockets; the gablets\' rakes carry lit ones; the crockets on the outline are lit',()=>{
 const built=buildWaverleyCityLandmarks(flat);
 try{
  const m=built.group.getObjectByName('waverley-scott-monument') as THREE.Mesh,p=m.geometry.getAttribute('position'),c=m.geometry.getAttribute('color'),lit=SCOTT_FACES.lit;
  // round each slim shaft (OSM skillion part): no knob's foot (crocketedPinnacle: 4 cm under its share `at` .3 and .6 of the spire)
  const spire=City.SCOTT_PINNACLES.shaftSpire;
  for(const s of cityData.scott.parts.filter(q=>q.roofShape==='skillion')){const k=s.ring.reduce((a,q)=>[a[0]+q[0]/s.ring.length,a[1]+q[1]/s.ring.length],[0,0]);
   let knobs=0;for(let i=0;i<p.count;i++){const y=p.getY(i);if([.3,.6].some(f=>Math.abs(y-(s.height+spire*f-.04))<1e-4)&&Math.hypot(p.getX(i)-k[0],p.getZ(i)-k[1])<1)knobs++;}
   assert.equal(knobs,0,`${s.id}: ${knobs} crocket corners`);}
  // over each tier's top, beside the gablets (not the pinnacles at the corners): lit knobs
  const G=City.SCOTT_GABLET as typeof City.SCOTT_GABLET&{rake?:readonly number[]};assert.ok((G.rake?.length??0)>=2,'crockets up each rake');
  for(const t of SCOTT_TIERS){let n=0;for(let i=0;i<p.count;i++)if(Math.abs(c.getX(i)-lit)<1e-6&&p.getY(i)>t.top+.2&&p.getY(i)<t.top+2.5)n++;assert.ok(n>=4*2*2*3,`tier ${t.top}: ${n} lit crocket corners`);}
 }finally{built.dispose();}
});

test('W16 C2: by day the stone over the canopy grows lighter with height (falling to 1 after dark); unchanged when no range is given',()=>{
 const U=(City as unknown as {SCOTT_UPPER?:{up:number}}).SCOTT_UPPER;assert.ok(U&&U.up>1.3&&U.up<2.2,`up ${U?.up}`);
 const sh=(m:THREE.Material)=>{const s={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};m.onBeforeCompile(s as never,undefined as never);return s.fragmentShader;};
 const plain=sh(scottSoot(new THREE.MeshLambertMaterial())),ramp=sh((scottSoot as (m:THREE.Material,u?:unknown)=>THREE.Material)(new THREE.MeshLambertMaterial(),{from:21.11,to:52}));
 assert.ok(!plain.includes('smoothstep( 21.110'),'no ramp without a range');
 assert.ok(ramp.includes(`mix( 1.0, ${U!.up.toFixed(3)}, smoothstep( 21.110, 52.000, p.y ) ), 1.0, clamp( uScottNight, 0.0, 1.0 ) )`),'the ramp, gated on the night level');
 void SCOTT_SPIRE;
});

test('W16 C2 p2: the lift fades back toward 1 over the spire (a pale tip read two-tone from wv-roof-from-north-bridge)',()=>{
 const U=(City as unknown as {SCOTT_UPPER?:{up:number;tip?:number}}).SCOTT_UPPER!;assert.ok((U.tip??U.up)<=1.25&&(U.tip??U.up)>=.6,`tip ${U.tip}`);
 const m=(scottSoot as (m:THREE.Material,u?:unknown)=>THREE.Material)(new THREE.MeshLambertMaterial(),{from:15,to:38,fade:46,tip:52}),s={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};
 m.onBeforeCompile(s as never,undefined as never);
 assert.ok(s.fragmentShader.includes(`mix( ${U.up.toFixed(3)}, ${(U.tip??0).toFixed(3)}, smoothstep( 46.000, 52.000, p.y ) )`),'faded over the spire');
});

test('W16 C2: the open stages\' tracery (mullions and spandrels) is in the lit stone on the outer face',()=>{
 const built=buildWaverleyCityLandmarks(flat);
 try{
  const m=built.group.getObjectByName('waverley-scott-monument') as THREE.Mesh,p=m.geometry.getAttribute('position'),c=m.geometry.getAttribute('color'),n=m.geometry.getAttribute('normal'),lit=SCOTT_FACES.lit;
  // vertical lit faces inside each open stage's height band (the walls between the lancets): not just the crockets
  for(const [k,t] of SCOTT_TIERS.entries()){const lo=k?SCOTT_TIERS[k-1].top:21.11;let v=0;
   for(let i=0;i<p.count;i++)if(Math.abs(c.getX(i)-lit)<1e-6&&Math.abs(n.getY(i))<.01&&p.getY(i)>lo+.95&&p.getY(i)<t.top-1.15)v++;
   assert.ok(v>=4*2*4,`tier ${t.top}: ${v} lit tracery corners`);}
 }finally{built.dispose();}
});

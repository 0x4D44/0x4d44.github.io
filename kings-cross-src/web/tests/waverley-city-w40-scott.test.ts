// Wave 40 city (C2), wv-scott-monument against R-wv3-b (b3b73706 city baselines, both scorers): the upper stages' pale ribs and
// string courses read as stacked frames; the near pier streaked slabs, not niches. (The statue, gap 3: not changed.)
// Read through the namespace, so it runs (and fails) before the change.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import * as W40 from '../src/waverley-scott-w40.ts';
import {scottSoot,buildWaverleyCityLandmarks} from '../src/waverley-city.ts';
import {SCOTT_NICHE,SCOTT_FACES} from '../src/waverley-city-monuments.ts';

type Upper={tracery:number;edge:number;cornice:number;coping:number;transom:number};
const w=()=>W40 as unknown as {SCOTT_W40?:{upper:Upper};SCOTT_W40_NICHES?:{deep:number;at:readonly {id:string;w:number;y:readonly number[]}[]};SCOTT_W40_PLAID?:{tone:readonly number[]}};
const frag=(opts:Record<string,unknown>)=>{const m=(scottSoot as (m:THREE.Material,u?:unknown)=>THREE.Material)(new THREE.MeshLambertMaterial(),opts),
 s={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};m.onBeforeCompile(s as never,undefined as never);return s.fragmentShader;};
const flat={heightAt:()=>0,rangeUnder:()=>({min:0,max:0,mean:0})};

test('W40 C2: by day over the walk the pale ribs, cornices, rakes and transoms darkened, each by its mark; the night and other callers as before',()=>{
 const U=w().SCOTT_W40?.upper;assert.ok(U,'SCOTT_W40');
 for(const v of Object.values(U))assert.ok(v>.3&&v<.8,`${v}`);
 const s=frag({from:21.11,to:38,fade:46,tip:50,foot:21.11,axis:[1,2],base:0});
 assert.equal(s.split('float w40 = ').length,2);assert.ok(s.includes('float w40 = ( 1.0 - clamp( uScottNight, 0.0, 1.0 ) )'),'by day');
 assert.ok(s.indexOf('float w40 = ')>s.indexOf('float qd = '),'after W37');
 const body=s.slice(s.indexOf('float w40 = '),s.indexOf('#endif',s.indexOf('float w40 = ')));
 const lines=body.split('\n').filter(l=>l.includes('diffuseColor'));assert.equal(lines.length,5);
 for(const l of lines)assert.match(l,/diffuseColor\.rgb \*= mix\( 1\.0, 0\.\d+, w40 \* /,l);
 assert.ok(!frag({from:1,to:2}).includes('float w40')&&!frag({from:21.11,to:38,fade:46,tip:50,foot:21.11,axis:[1,2]}).includes('float w40'),'other callers as before');
});

test('W40 C2: a canopied niche on the near pier\'s 7 m shaft, framed out from its face; 24,654 triangles',()=>{
 const N=w().SCOTT_W40_NICHES;assert.ok(N,'SCOTT_W40_NICHES');
 assert.ok(N.deep>1&&N.at.some(a=>a.id==='way/1354065064'),'deeper than the short stages\', on the 7 m shaft');
 const b=buildWaverleyCityLandmarks(flat);
 try{const g=(b.group.getObjectByName('waverley-scott-monument') as THREE.Mesh).geometry,p=g.getAttribute('position'),c=g.getAttribute('color');
  // MEASURED: the shaft's outer face runs (-182.3,-41.7) to (-181.3,-41.1); its back, figure and lit canopy within 1 m of its middle
  const near=(i:number)=>Math.hypot(p.getX(i)+181.8,p.getZ(i)+41.4)<1,eq=(i:number,v:number)=>Math.abs(c.getX(i)-v)<1e-6&&Math.abs(c.getY(i)-v)<1e-6;
  let back=0,fig=0,lit=0,y0=Infinity,y1=-Infinity;
  for(let i=0;i<p.count;i++){if(!near(i))continue;const y=p.getY(i);
   if(eq(i,SCOTT_NICHE.back)&&y>3&&y<7){back++;y0=Math.min(y0,y);y1=Math.max(y1,y);}
   if(Math.abs(c.getX(i)-SCOTT_NICHE.statue[0])<1e-6&&y>3&&y<7)fig++;if(eq(i,SCOTT_FACES.lit)&&y>5&&y<7)lit++;}
  assert.ok(back>=5,`${back} niche-back vertices`);assert.ok(y1-y0>2,`a niche ${(y1-y0).toFixed(2)} m tall`);
  assert.ok(fig>=8,`${fig} figure vertices`);assert.ok(lit>=3,`${lit} canopy vertices`);
  assert.ok(g.index!.count/3<=24654,`${g.index!.count/3} triangles`);}finally{b.dispose();}
});

// Wave 37 city (C2), wv-scott-monument against R-wv3-b (af54d1be baselines, both scorers): the upper stages framed by pale corner
// posts and string courses; the stone browner than the photo's soot; the needle a thin finial; the statue a chair-like block.
// Read through the namespace, so it runs (and fails) before the change.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import * as City from '../src/waverley-city.ts';
import {scottSoot,buildWaverleyCityLandmarks,SCOTT_W26,SCOTT_W34,SCOTT_TIERS} from '../src/waverley-city.ts';
import {SCOTT_FACES,SCOTT_STATUE} from '../src/waverley-city-monuments.ts';

type W37={coping:number;grey:readonly number[];needle:{crockets:readonly number[];crocket:number}};
const w37=()=>{const W=(City as unknown as {SCOTT_W37?:W37}).SCOTT_W37;assert.ok(W,'SCOTT_W37');return W;};
const frag=(opts:Record<string,unknown>)=>{const m=(scottSoot as (m:THREE.Material,u?:unknown)=>THREE.Material)(new THREE.MeshLambertMaterial(),opts),
 s={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};m.onBeforeCompile(s as never,undefined as never);return s.fragmentShader;};
const f=(v:number)=>v.toFixed(3);

test('W37 C2: by day the posts\' lit edge a thin arris, the cornices unlifted, the copings over the walk darker, the stone\'s brown taken out; the night as before',()=>{
 const W=w37(),s=frag({from:21.11,to:38,fade:46,tip:50,foot:21.11,axis:[1,2],base:0});
 assert.ok(SCOTT_W34.at[0]>=.7&&SCOTT_W34.cornice<=1,'a thin edge, cornices in their own tone');
 assert.ok(W.coping<.8&&W.grey[0]>=.3&&W.grey[1]>W.grey[0]&&W.grey[1]<.7);
 assert.ok(s.includes('float qd = 1.0 - clamp( uScottNight, 0.0, 1.0 );'),'by day');
 assert.ok(s.includes(`diffuseColor.rgb *= mix( 1.0, ${f(W.coping)}, qd * smoothstep(`)&&s.includes(`abs( vColor.g - ${f(SCOTT_W26.coping)} )`),'the copings');
 assert.ok(s.includes(`vec3( dot( diffuseColor.rgb, vec3( 0.299, 0.587, 0.114 ) ) ), qd * mix( ${f(W.grey[0])}, ${f(W.grey[1])}, smoothstep( 21.110, 38.000, vScottW.y ) )`),'the grey');
 assert.ok(s.indexOf('float qd')>s.indexOf('float hk'),'after W34');
 assert.ok(!frag({from:1,to:2}).includes('float qd')&&!frag({from:21.11,to:38,fade:46,tip:50,foot:21.11,axis:[1,2]}).includes('float qd'),'other callers as before');
});

test('W37 C2: the needle crocketed up its height at 4 px or more; the statue\'s head on a neck over narrower shoulders; 24,620 triangles',()=>{
 const W=w37();assert.ok(W.needle.crockets.length>=7&&W.needle.crocket>=.45,'crockets');
 const b=buildWaverleyCityLandmarks({heightAt:()=>0,rangeUnder:()=>({min:0,max:0,mean:0})});
 try{const g=(b.group.getObjectByName('waverley-scott-monument') as THREE.Mesh).geometry,p=g.getAttribute('position'),c=g.getAttribute('color');
  const y0=SCOTT_TIERS.at(-1)!.top,top=61.11,e=W.needle.crocket/2;
  for(const k of W.needle.crockets){const apex=y0+(top-y0)*k-.1+e*3.5;let n=0;for(let i=0;i<p.count;i++)if(Math.abs(p.getY(i)-apex)<1e-4&&Math.abs(c.getX(i)-SCOTT_FACES.lit)<1e-6)n++;
   assert.ok(n>=4*4,`${n} crocket apex vertices at ${apex.toFixed(2)} m`);}
  assert.ok(g.index!.count/3<=24620,`${g.index!.count/3} triangles`);}finally{b.dispose();}
 const B=SCOTT_STATUE.blocks,w=(k:readonly number[])=>k[1]-k[0];
 const head=B.reduce((m,k)=>k[5]>m[5]?k:m),neck=B.find(k=>Math.abs(k[5]-head[4])<1e-9);assert.ok(neck,'a neck under the head');
 const shoulders=B.find(k=>Math.abs(k[5]-neck![4])<1e-9);assert.ok(shoulders,'shoulders under the neck');
 assert.ok(w(neck!)<w(head)*.7&&w(head)<w(shoulders!)*.6,'the head clear of the neck and shoulders');
 const torso=B.find(k=>Math.abs(k[5]-shoulders![4])<1e-9);assert.ok(torso&&w(shoulders!)<w(torso),'shoulders narrower than the torso');
});

// Wave 34 city (C2), wv-scott-monument against R-wv3-b: the upper stages' corner shafts and bands broad clean pale buff where the photo
// is near black with thin warm edges; the lancets' heads plain. Read through the namespace, so it runs (and fails) before the change.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import * as City from '../src/waverley-city.ts';
import {scottSoot,buildWaverleyCityLandmarks,SCOTT_W26,SCOTT_W27} from '../src/waverley-city.ts';
import {SCOTT_FACES} from '../src/waverley-city-monuments.ts';

type W34={mark:number;shaft:number;edge:number;at:number[];plane:number;planes:number[];cornice:number;head:number[];headAt:number[];tracery:number;recess:number};
const w34=()=>{const W=(City as unknown as {SCOTT_W34?:W34}).SCOTT_W34;assert.ok(W,'SCOTT_W34');return W;};
const frag=(opts:Record<string,unknown>)=>{const m=(scottSoot as (m:THREE.Material,u?:unknown)=>THREE.Material)(new THREE.MeshLambertMaterial(),opts),
 s={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};m.onBeforeCompile(s as never,undefined as never);return s.fragmentShader;};

test('W34 C2: by day over the walk the shafts and planes sooted, their thin edges and the lancets\' heads lit; other callers as before',()=>{
 const W=w34(),s=frag({from:21.11,to:38,fade:46,tip:50,foot:21.11,axis:[1,2],base:0});
 assert.ok(W.shaft<.5&&W.plane<.8&&W.edge>=1&&W.cornice>=1&&Math.min(...W.head)>1&&W.tracery>1&&W.recess<1&&W.recess>.4);
 assert.ok(W.planes[0]>SCOTT_W27.reveal&&W.planes[1]<SCOTT_W27.panel&&W.planes[3]<SCOTT_W26.cornice,'the panels and faces, not the reveals or cornices');
 assert.equal(s.split('float hk = ').length,2);assert.ok(s.includes('float hk = ( 1.0 - clamp( uScottNight, 0.0, 1.0 ) )'),'by day');
 const body=s.slice(s.indexOf('float hk = '),s.indexOf('#endif',s.indexOf('float hk = ')));
 for(const l of body.split('\n').filter(l=>l.includes('diffuseColor')))assert.match(l,/diffuseColor\.rgb \*= mix\( (1\.0|vec3\( 1\.0 \)), .*\bhk\b/,l);
 assert.ok(s.indexOf('float hk')>s.indexOf('float gday'),'after W33');
 assert.ok(!frag({from:1,to:2}).includes('float hk')&&!frag({from:21.11,to:38,fade:46,tip:50,foot:21.11,axis:[1,2]}).includes('float hk'));
});

test('W34 C2: every corner shaft has its outer arris marked, and the lancets\' heads, too faint to move the night; no triangles',()=>{
 const W=w34();assert.ok(W.mark>0&&W.mark*255<.3,'under a third of a level');
 const b=buildWaverleyCityLandmarks({heightAt:()=>0,rangeUnder:()=>({min:0,max:0,mean:0})});
 try{const g=(b.group.getObjectByName('waverley-scott-monument') as THREE.Mesh).geometry,c=g.getAttribute('color');
  const n=(v:number,e:number)=>{let k=0;for(let i=0;i<c.count;i++)if(Math.abs(c.getY(i)-v)<1e-6&&Math.abs(c.getZ(i)-v-e*W.mark)<W.mark*.1)k++;return k;};
  // 3 piered stages, 4 corners, 2 shafts, each four walls: the arris's two vertices on the two walls that meet there, and a cap corner
  assert.ok(n(SCOTT_W26.arris,1)>=24*4,`${n(SCOTT_W26.arris,1)} arris`);assert.ok(n(SCOTT_W26.arris,0)>n(SCOTT_W26.arris,1)*2,'one arris in four');
  assert.ok(n(SCOTT_FACES.lit,3)>=4*4*3*4,`${n(SCOTT_FACES.lit,3)} head`);assert.ok(n(SCOTT_FACES.lit,1)>=4*4*(2*4+6),`${n(SCOTT_FACES.lit,1)} tracery`);
  // W37 re-pin (deliberate, the same exact cap): 24,568 to 24,600 for the W37 needle crockets (SCOTT_W37.needle: two more to each arris)
  // W40 re-pin (deliberate, the same exact cap): 24,600 to 24,654 for the W40 near-pier niche (54), waverley-scott-w40.ts
  assert.ok(g.index!.count/3<=24654,`${g.index!.count/3} triangles`);}finally{b.dispose();}
});

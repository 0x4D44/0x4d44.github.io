// Wave 32 city (C2): the 8c4c42f5 baselines' gaps on wv-scott-monument against R-wv3-b: the stage ledges clean and slim where the
// photo bristles with small pinnacles; the stone mottled mid grey-brown with pale lit faces and stretched pale streaks on the lower
// piers, where the photo is soot-dark. Read through the module namespace, so it runs (and fails) before the change.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import * as City from '../src/waverley-city.ts';
import {buildWaverleyCityLandmarks,SCOTT_TIERS,SCOTT_GALLERY_WALK,SCOTT_W29,scottSoot} from '../src/waverley-city.ts';

type W32={walk:{side:number;rise:number;edge:number};pale:number};
const w32=()=>{const W=(City as unknown as {SCOTT_W32?:W32}).SCOTT_W32;assert.ok(W,'SCOTT_W32');return W;};
const flat={heightAt:()=>0,rangeUnder:()=>({min:0,max:0,mean:0})};
const mesh=<T>(fn:(p:THREE.BufferAttribute,t:number)=>T):T=>{const b=buildWaverleyCityLandmarks(flat);
 try{const g=(b.group.getObjectByName('waverley-scott-monument') as THREE.Mesh).geometry,p=g.getAttribute('position') as THREE.BufferAttribute;
  return fn(p,(g.index?.count??p.count)/3);}finally{b.dispose();}};
const frag=(opts:Record<string,unknown>)=>{const m=(scottSoot as (m:THREE.Material,u?:unknown)=>THREE.Material)(new THREE.MeshLambertMaterial(),opts),
 s={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};m.onBeforeCompile(s as never,undefined as never);return s.fragmentShader;};
const full={from:21.11,to:38,fade:46,tip:50,foot:21.11,axis:[1,2],base:0};
const f=(v:number)=>v.toFixed(3);

test('W32 C2 outline: a row of small spikes on every gallery walk\'s coping, legible at native size (>= 0.6 m, 4 px at 89 m)',()=>{
 const K=w32().walk;assert.ok(K.side>=.6&&K.side<=.8&&K.rise>=1.2&&K.rise<=2.4,`side ${K.side}, rise ${K.rise}`);
 // the canopy walk (the spire part's walls, 21.11 m) and the three stage walks; every walk 4 faces x 4 spikes, 4 apex vertices each
 mesh(p=>{for(const yt of [21.11,...SCOTT_TIERS.slice(0,-1).map(t=>t.top)]){const apex=yt+SCOTT_GALLERY_WALK.parapet+K.rise;let n=0;
  for(let i=0;i<p.count;i++)if(Math.abs(p.getY(i)-apex)<1e-3)n++;
  assert.ok(n>=16*4,`walk at ${yt} m: ${n} spike apex vertices`);}});
 // pass 2: in the older pinnacles' darker warm stone (SCOTT_W31.angle.tone), so they read by day against the lit mullions behind
 const b=buildWaverleyCityLandmarks(flat);try{const g=(b.group.getObjectByName('waverley-scott-monument') as THREE.Mesh).geometry,p=g.getAttribute('position'),c=g.getAttribute('color'),T=City.SCOTT_W31.angle.tone;
  const apex=21.11+SCOTT_GALLERY_WALK.parapet+K.rise;let n=0;for(let i=0;i<p.count;i++)if(Math.abs(p.getY(i)-apex)<1e-3&&Math.abs(c.getY(i)-T[1])<1e-6)n++;
  assert.ok(n>=16*4,`${n} canopy-walk spike apexes in the pinnacles' tone`);}finally{b.dispose();}
});

test('W32 C2: the monument inside the wave\'s +300 triangles over 8c4c42f5 (24,312, MEASURED)',()=>{
 // re-pinned (Waverley wave 40 scott, deliberately: the near-pier niche adds 54 triangles inside wave 40's +150 allocation, matching the W33/W34/W37 caps at 24,654; same assertion; was 24312+300)
 mesh((_p,t)=>assert.ok(t<=24654,`${t} triangles`));
});

// Pass 2 (the w32 p1 landing scorer: the pass-1 sun cut and weathering cap read too dark against R-wv3-b by the Balmoral's ratio):
// those withdrawn; the soot's streaks calmed both ways, the pale side down and the dark side up, by day only.
test('W32 C2 tone: by day the soot\'s streaks calmed both ways, no sun cut, W29\'s weathering as BASE; 1 after dark',()=>{
 const W=w32() as W32&{dark?:number;sun?:number;weather?:number};
 assert.ok(W.pale<1&&W.pale>=.75&&W.dark!==undefined&&W.dark>1&&W.dark<=1.5,`pale ${W.pale}, dark ${W.dark}`);
 assert.ok(W.sun===undefined&&W.weather===undefined&&SCOTT_W29.weather[1]===1.3,'the pass-1 sun cut and weathering cap withdrawn');
 const s=frag(full);
 assert.ok(s.includes('float zday = 1.0 - clamp( uScottNight, 0.0, 1.0 );')&&s.includes(`diffuseColor.rgb *= mix( 1.0, mix( ${f(W.dark!)}, ${f(W.pale)}, zt ), zday );`),'the streaks calmed, by day');
 assert.ok(!s.includes('zl )'),'no W32 sun line');
 assert.ok(s.indexOf('zt ), zday')>s.indexOf('float wk ='),'after W30\'s lines (the pinned lines untouched)');
 for(const o of [{from:21.11,to:38,fade:46,tip:50,foot:21.11,axis:[1,2]},{from:1,to:2}])assert.ok(!frag(o).includes('zday'),'not on the other stone callers');
});

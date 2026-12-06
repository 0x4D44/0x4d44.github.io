// Wave 31 city (C2): the 9f1ab05b baselines' and the w30 scott-p3 landing scorer's gaps on wv-scott-monument against R-wv3-b: the
// W30 angle pinnacles paler and softer than the older ones, no crocket-and-finial outline; the upper ledges' outline clean; the tone
// gradient the wrong way (the photo lighter toward the base). Read through the module namespace, so it runs (and fails) before the change.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import * as City from '../src/waverley-city.ts';
import {buildWaverleyCityLandmarks,SCOTT_TIERS,SCOTT_W30,SCOTT_W27,scottSoot} from '../src/waverley-city.ts';
import {SCOTT_FACES} from '../src/waverley-city-monuments.ts';

type W31={angle:{tone:readonly number[];sideAt:readonly (readonly number[])[];crocket:number;finialDrop:number};
 grade:{stone:readonly number[];low:readonly number[];mid:readonly number[];lowSky:number;lowSun:number;midBody:number;west:readonly number[];sunShare:readonly number[];calm:number;even:readonly number[]}};
const w31=()=>{const W=(City as unknown as {SCOTT_W31?:W31}).SCOTT_W31;assert.ok(W,'SCOTT_W31');return W;};
const flat={heightAt:()=>0,rangeUnder:()=>({min:0,max:0,mean:0})};
const mesh=<T>(fn:(p:THREE.BufferAttribute,c:THREE.BufferAttribute,t:number)=>T):T=>{const b=buildWaverleyCityLandmarks(flat);
 try{const g=(b.group.getObjectByName('waverley-scott-monument') as THREE.Mesh).geometry,p=g.getAttribute('position') as THREE.BufferAttribute;
  return fn(p,g.getAttribute('color') as THREE.BufferAttribute,(g.index?.count??p.count)/3);}finally{b.dispose();}};
const frag=(opts:Record<string,unknown>)=>{const m=(scottSoot as (m:THREE.Material,u?:unknown)=>THREE.Material)(new THREE.MeshLambertMaterial(),opts),
 s={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};m.onBeforeCompile(s as never,undefined as never);return s.fragmentShader;};
const full={from:21.11,to:38,fade:46,tip:50,foot:21.11,axis:[1,2],base:0};
const lum=(c:readonly number[])=>.2126*c[0]+.7152*c[1]+.0722*c[2];

test('W31 C2: the angle pinnacles in the older pinnacles\' darker warm stone, finial and all, out of the soot band',()=>{
 const T=w31().angle.tone,A=SCOTT_W30.angle;
 assert.ok(lum(T)<=.65*A.tone&&lum(T)>=.5*A.tone&&T[0]>T[1]&&T[1]>T[2]&&T[1]<(SCOTT_W30.plain[0]+SCOTT_W30.plain[1])/2,`tone ${T}: about 0.6 of W30's ${A.tone}, warm, low in the soot and greying ramp`);
 mesh((p,c)=>{for(const t of SCOTT_TIERS.slice(0,-1)){const tip=t.top-A.under;let n=0;
  for(let i=0;i<p.count;i++)if(Math.abs(p.getY(i)-(tip-.05+A.finial/2*3))<1e-4&&Math.abs(c.getY(i)-T[1])<1e-6)n++;
  assert.ok(n>=4,`stage to ${t.top} m: ${n} finial tips in the pinnacles' tone`);}});
});

test('W31 C2: crockets up both side arrises of every angle pinnacle, lit, a short pair low and a pair under the finial',()=>{
 const W=w31().angle,A=SCOTT_W30.angle;assert.ok(W.crocket>=.4&&W.sideAt.length>=2,`crocket ${W.crocket} (3 px at native size)`);
 mesh((p,c)=>{for(const t of SCOTT_TIERS.slice(0,-1))for(const [f,h] of W.sideAt){const y=t.top-A.under-A.spire+A.spire*f+h;let n=0;
  for(let i=0;i<p.count;i++)if(Math.abs(p.getY(i)-y)<1e-4&&Math.abs(c.getY(i)-SCOTT_FACES.lit)<1e-6)n++;
  // 4 pinnacles x 2 side arrises, each crocket a three-sided pyramid (its apex in 3 vertices)
  assert.ok(n>=4*2*3,`stage to ${t.top} m, ${f} up the spire: ${n} crocket apex vertices`);}});
});

test('W31 C2: the lesser pinnacles crocketed on the upper ledges too',()=>{
 const L=SCOTT_W27.lesser;assert.ok((L.at as readonly number[]).includes(46)&&L.size>=.34,`at ${L.at}, size ${L.size}`);
 mesh(p=>{const yc=46+.4+(3.75-.4)*L.f-.05+L.size*1.6;let k=0;for(let i=0;i<p.count;i++)if(Math.abs(p.getY(i)-yc)<1e-4)k++;
  assert.ok(k>=8*4*4,`${k} crocket apex vertices over the 46 m ledge`);});
});

test('W31 C2 tone: by day the base stage\'s sky light lifted and its sun held, the middle stages darker; 1 after dark',()=>{
 const G=w31().grade;assert.ok(G.lowSky>1&&G.lowSky<=2&&G.lowSun<=1&&G.lowSun>=.8&&G.midBody<1&&G.midBody>=.85,`${G.lowSky}, ${G.lowSun}, ${G.midBody}`);
 assert.ok(G.low[1]<=G.mid[1]+2&&G.mid[3]<=SCOTT_TIERS[2].top+2&&G.stone[1]<2.1,'the base under the canopy\'s top, the middle stages to the third walk; not the lit steps or marble');
 const s=frag(full),f=(v:number)=>v.toFixed(3);
 assert.ok(s.includes('float vday = 1.0 - clamp( uScottNight, 0.0, 1.0 );')&&/float vk = [^;]*\* \( 1\.0 - vc \) \* vday;/.test(s),'gated on the night level, out of the core');
 assert.ok(s.includes(`reflectedLight.indirectDiffuse *= va * ve * mix( 1.0, ${f(G.lowSky)}, vlo * vk * vw ); }`)&&s.includes(`reflectedLight.directDiffuse *= va * mix( 1.0, ${f(G.lowSun)}, vlo * vk );`)&&s.includes(`float va = mix( 1.0, ${f(G.midBody)}, vmid * vk );`),'the grade');
 assert.ok(s.indexOf('float vday')>s.indexOf('float sday'),'after the W30 light');
 // pass 2 (the w31 p1 landing scorer: the west pier bleached, the base's soot stripes harsh): the sky lift off the west faces, the soot evened
 assert.ok(G.west[0]>0&&G.west[1]<1&&G.sunShare[0]>0&&G.sunShare[1]<1&&s.includes(`vw *= 1.0 - smoothstep( ${f(G.sunShare[0])}, ${f(G.sunShare[1])}, vdl / max( vdl + vil, 0.00001 ) );`)&&G.calm>0&&G.calm<1&&s.includes(`reflectedLight.indirectDiffuse *= va * ve * mix( 1.0, ${f(G.lowSky)}, vlo * vk * vw ); }`)&&s.includes(`max( scottSoot( vScottW ), vec3( 0.01 ) ), ${f(G.calm)} * vlo * vk );`),`west ${G.west}, calm ${G.calm}`);
 const b=s.slice(s.indexOf('{ float vday'),s.indexOf('}',s.indexOf('{ float vday'))+1);assert.ok(b.length>20&&!/\bfloat \w+ = [^;]+, \w+ =/.test(b),'one declaration a statement');
 for(const o of [{from:21.11,to:38,fade:46,tip:50,foot:21.11,axis:[1,2]},{from:1,to:2}])assert.ok(!frag(o).includes('vday'),'not on the other stone callers');
});

test('W31 C2: the monument inside the wave\'s +400 triangles over 9f1ab05b (24,040, MEASURED)',()=>{
 mesh((_p,_c,t)=>assert.ok(t<=24040+400,`${t} triangles`));
});

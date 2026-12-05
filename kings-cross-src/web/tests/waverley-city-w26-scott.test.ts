// Wave 26 city (C2): the f3184577 baselines' gaps on wv-scott-monument: one warm-neutral stone by day, lighter, the upper stages'
// blue cast gone; lit cornices, copings and buttress arrises; traceried lancets; each stage stepped in at its gallery; a lit roll
// round each ground arch's inner order. Written against names that may not exist before the change (read through the module
// namespace), so it runs (and fails) there.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import * as City from '../src/waverley-city.ts';
import * as Mon from '../src/waverley-city-monuments.ts';
import {buildWaverleyCityLandmarks,SCOTT_TIERS,scottSoot} from '../src/waverley-city.ts';

const flat={heightAt:()=>0,rangeUnder:()=>({min:0,max:0,mean:0})};
type W26={day:{body:readonly number[];upper:readonly number[];tip:readonly number[];sky:number};cornice:number;coping:number;arris:number;transom:{h:number;at:number;tone:number;under:number}};
type Roll={w:number;out:number;tone:number;under:number};
const w26=()=>{const W=(City as unknown as {SCOTT_W26?:W26}).SCOTT_W26;assert.ok(W,'SCOTT_W26');return W;};
const roll=()=>{const R=(Mon as unknown as {SCOTT_ARCH_ROLL?:Roll}).SCOTT_ARCH_ROLL;assert.ok(R,'SCOTT_ARCH_ROLL');return R;};
const mesh=<T>(fn:(p:THREE.BufferAttribute,c:THREE.BufferAttribute)=>T):T=>{const built=buildWaverleyCityLandmarks(flat);
 try{const m=built.group.getObjectByName('waverley-scott-monument') as THREE.Mesh;return fn(m.geometry.getAttribute('position') as THREE.BufferAttribute,m.geometry.getAttribute('color') as THREE.BufferAttribute);}finally{built.dispose();}};
const grey=(c:THREE.BufferAttribute,i:number,t:number)=>Math.abs(c.getX(i)-t)<1e-6&&Math.abs(c.getY(i)-t)<1e-6&&Math.abs(c.getZ(i)-t)<1e-6;

test('W26 C2 (s1 gap 1): by day one lighter warm-neutral stone, the upper stages\' blue cast taken out; 1 after dark',()=>{
 const W=w26(),f=(x:number)=>x.toFixed(3);
 // pass 2 (w26 p1 landing scorer): set against the scene, not R-wv3-b's raw pixels: about the stone's old value, the hue evened,
 // the needle's top toned down to the body
 assert.ok([...W.day.body,...W.day.upper].every(g=>g>=.7&&g<=1.2),'about the scene\'s value by day');
 assert.ok(W.day.tip.every(g=>g<1)&&W.day.tip[2]<W.day.tip[0],'the needle top darker and warmer');
 // the upper gain warms the stages over the canopy against the body (MEASURED on f3184577 the upper box, sky in, (48,52,61), blue
 // over red; the arch stage (44,38,34))
 const up=W.day.upper,body=W.day.body;
 assert.ok(up[0]>=up[2]&&up[0]/up[2]>body[0]/body[2],`upper ${up.join()} against body ${body.join()}`);
 assert.ok(W.day.sky>1,'the shaded faces lifted by the sky');
 const s={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};
 (scottSoot as (m:THREE.Material,u?:unknown)=>THREE.Material)(new THREE.MeshLambertMaterial(),{from:15,to:38,fade:46,tip:50}).onBeforeCompile(s as never,undefined as never);
 assert.ok(s.fragmentShader.includes(`diffuseColor.rgb *= mix( mix( vec3( ${W.day.body.map(f).join(', ')} ), vec3( ${W.day.upper.map(f).join(', ')} ), smoothstep( 15.000, 38.000, vScottW.y ) ) * mix( vec3( 1.0 ), vec3( ${W.day.tip.map(f).join(', ')} ), smoothstep( 46.000, 50.000, vScottW.y ) ), vec3( 1.0 ), clamp( uScottNight, 0.0, 1.0 ) );`),'the day gain, graded up, the needle toned, 1 at night');
 assert.ok(s.fragmentShader.includes(`reflectedLight.indirectDiffuse *= mix( ${f(W.day.sky)}, 1.0, clamp( uScottNight, 0.0, 1.0 ) );`),'the day sky gain, 1 at night');
 const plain={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};
 scottSoot(new THREE.MeshLambertMaterial()).onBeforeCompile(plain as never,undefined as never);
 assert.ok(!plain.fragmentShader.includes(`mix( ${f(W.day.sky)}, 1.0`),'only the monument\'s own stone takes it');
});

test('W26 C2 (s2 gap 2): each stage steps in at its gallery, harder than wave 25; the needle kept',()=>{
 const s=[1,...SCOTT_TIERS.map(t=>t.scale)];
 for(let k=1;k<s.length;k++)assert.ok(s[k]<=s[k-1]*.86,`stage ${k}: ${s[k]} on ${s[k-1]}`);
 assert.ok(SCOTT_TIERS.at(-1)!.scale/SCOTT_TIERS[0].scale<=.45,'the top stage under half the first\'s width');
 assert.ok(City.SCOTT_TIP.scale<=.16&&61.11-SCOTT_TIERS.at(-1)!.top>=11,'the W25 needle');
});

test('W26 C2 (s1 gap 2, s2 gap 1): lit cornices on every walk, lit gablet copings, lit corner piers, a transom in each lancet but the last stage\'s',()=>{
 const W=w26();
 mesh((p,c)=>{const lo=SCOTT_TIERS[0].top-8;
  for(const t of [21.11,...SCOTT_TIERS.slice(0,-1).map(s=>s.top)]){let n=0;for(let i=0;i<p.count;i++)if(grey(c,i,W.cornice)&&Math.abs(p.getY(i)-t)<1)n++;assert.ok(n>=4*4*2,`walk ${t}: ${n} lit cornice corners`);}
  let cope=0,arris=0,tr=0,tu=0;
  for(let i=0;i<p.count;i++){const y=p.getY(i);if(y<lo)continue;
   if(grey(c,i,W.coping))cope++;if(grey(c,i,W.arris))arris++;if(grey(c,i,W.transom.tone))tr++;if(grey(c,i,W.transom.under))tu++;}
  assert.ok(cope>=SCOTT_TIERS.length*4*2*3,`${cope} lit coping corners`);
  assert.ok(arris>=(SCOTT_TIERS.length-1)*4*2*8,`${arris} lit pier corners`);
  const lancets=(SCOTT_TIERS.length-1)*4*City.SCOTT_GALLERY.lancets;
  assert.ok(tr>=lancets*4&&tu>=lancets*4,`transoms: ${tr} front, ${tu} under corners for ${lancets} lancets`);
  // none in the last stage's lancets, the lantern under the needle
  for(let i=0;i<p.count;i++)if(grey(c,i,W.transom.tone)&&p.getY(i)>SCOTT_TIERS.at(-2)!.top)assert.fail(`a transom at ${p.getY(i).toFixed(2)} m in the last stage`);
 });
});

test('W26 C2 (s2 gap 3): a lit roll round each ground arch\'s inner order, between reveals in deeper shade',()=>{
 const R=roll();assert.ok(R.tone>Mon.SCOTT_FACES.lit&&R.under<Mon.SCOTT_ARCH.reveal&&Mon.SCOTT_ARCH.reveal<=.45,`roll ${R.tone}/${R.under}, reveal ${Mon.SCOTT_ARCH.reveal}`);
 mesh((p,c)=>{let n=0,lo=Infinity;for(let i=0;i<p.count;i++)if(grey(c,i,R.tone)&&p.getY(i)<20){n++;lo=Math.min(lo,p.getY(i));}
  // four ground arches, each a head of 14 segments and two jambs, a quad's four corners each
  assert.ok(n>=4*16*4,`${n} roll corners`);assert.ok(lo<.01,'down the jambs to the ground');});
});

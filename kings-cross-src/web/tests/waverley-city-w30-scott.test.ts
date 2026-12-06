// Wave 30 city (C2): the 4a847bfc baselines' gaps on wv-scott-monument against R-wv3-b: the stone mid brown and even (by day the
// plain stone sooted and greyed up the spire, the lit trim lifted) and the upper stages clean and slim between the ledges (an angle
// pinnacle out on each piered stage's corners). Read through the module namespace, so it runs (and fails) before the change.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import * as City from '../src/waverley-city.ts';
import {buildWaverleyCityLandmarks,SCOTT_TIERS,SCOTT_SPIRE,scottSoot} from '../src/waverley-city.ts';
import {rectangleOf} from '../src/waverley-city-roofs.ts';
import type {Pt} from '../../core/geo.ts';
import cityData from '../src/data/waverley-city.json' with {type:'json'};

type W30={body:number;neutral:number;plain:readonly number[];trim:readonly number[];lift:number;
 angle:{under:number;side:number;out:number;shaft:number;spire:number;corbel:number;tone?:number}};
const w30=()=>{const W=(City as unknown as {SCOTT_W30?:W30}).SCOTT_W30;assert.ok(W,'SCOTT_W30');return W;};
const flat={heightAt:()=>0,rangeUnder:()=>({min:0,max:0,mean:0})};
const spire=()=>cityData.scott.parts.find(p=>p.id===SCOTT_SPIRE)!;
const scaled=(k:number):Pt[]=>{const r=spire().ring as Pt[],c=r.reduce((a,q)=>[a[0]+q[0]/r.length,a[1]+q[1]/r.length],[0,0]);return r.map(q=>[c[0]+(q[0]-c[0])*k,c[1]+(q[1]-c[1])*k] as Pt);};
const frag=(opts:Record<string,unknown>)=>{const m=(scottSoot as (m:THREE.Material,u?:unknown)=>THREE.Material)(new THREE.MeshLambertMaterial(),opts),
 s={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};m.onBeforeCompile(s as never,undefined as never);return s.fragmentShader;};
const full={from:21.11,to:38,fade:46,tip:50,foot:21.11,axis:[1,2],base:0};
const f=(v:number)=>v.toFixed(3);

test('W30 C2 stone: by day the plain stone sooted and greyed over the canopy, the lit trim lifted, the crossing\'s core kept; 1 after dark',()=>{
 const W=w30();
 assert.ok(W.body>=.5&&W.body<=1.2&&W.neutral>0&&W.neutral<=.9&&W.lift>1&&W.lift<=1.35,`body ${W.body}, neutral ${W.neutral}, lift ${W.lift}`);
 // the classes by vertex colour: plain 1 (and the panels' .8) sooted; the arrises (1.35) and copings (1.17) lifted; the lit stone
 // (SCOTT_FACES.lit 1.15) left as it was; never the marble (4.4) or the lit steps (2.1, 3)
 const ramp=(a:number,b:number,x:number)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
 const plain=(v:number)=>ramp(W.plain[0],W.plain[1],v)*(1-ramp(W.plain[2],W.plain[3],v)),trim=(v:number)=>ramp(W.trim[0],W.trim[1],v)*(1-ramp(W.trim[2],W.trim[3],v));
 assert.ok(plain(1)===1&&plain(.8)===1&&plain(1.15)===0&&plain(.45)===0,'plain stone');
 assert.ok(trim(1.15)===0&&plain(1.15)===0&&trim(1.35)===1&&trim(1.17)>0&&trim(1)===0&&trim(2.1)===0&&trim(4.4)===0,'lit trim');
 const s=frag(full);
 assert.ok(s.includes('float wday = 1.0 - clamp( uScottNight, 0.0, 1.0 );'),'gated on the night level');
 assert.ok(s.includes(`diffuseColor.rgb *= mix( 1.0, ${f(W.body)}, wp ) * mix( 1.0, ${f(W.lift)}, wt );`),'soot and lift');
 assert.ok(s.includes(`diffuseColor.rgb = mix( diffuseColor.rgb, vec3( wg ), ${f(W.neutral)} * smoothstep( ${f(full.from)}, ${f(full.to)}, vScottW.y ) * wp );`),'greyed over the canopy');
 assert.ok(/float wp = [^;]*\* \( 1\.0 - wc \) \* wday;/.test(s)&&/float wt = [^;]*\* wday;/.test(s),'both by day only, the soot not in the core');
 const b=s.slice(s.indexOf('{ float wday'),s.indexOf('}',s.indexOf('{ float wday'))+1);assert.ok(b.length>20&&!/\bfloat \w+ = [^;]+, \w+ =/.test(b),'one declaration a statement');
 assert.ok(s.indexOf('float wday')>s.indexOf('float qw ='),'after the W29 weathering');
 for(const o of [{from:21.11,to:38,fade:46,tip:50,foot:21.11,axis:[1,2]},{from:1,to:2}])assert.ok(!frag(o).includes('wday'),'not on the other stone callers');
});

test('W30 C2 outline: an angle pinnacle out on each corner of every piered stage, high in it under the walk, within the triangle allocation',()=>{
 const W=w30(),A=W.angle;assert.ok(A.side>=.4&&A.shaft+A.spire>=3&&A.under>=.8&&A.under<=2,`side ${A.side} (4 px at native size), ${A.shaft + A.spire} m tall, ${A.under} m under the walk`);
 const built=buildWaverleyCityLandmarks(flat);
 try{const g=(built.group.getObjectByName('waverley-scott-monument') as THREE.Mesh).geometry,p=g.getAttribute('position') as THREE.BufferAttribute;
  // W31 re-pin (deliberate): plus the wave-31 brief's +400 (SCOTT_W31); waverley-city-w31-scott.test.ts pins it over 9f1ab05b.
  const t=(g.index?.count??p.count)/3;
  // W32 re-pin (deliberate): plus the wave-32 brief's +300 (SCOTT_W32.walk); waverley-city-w32-scott.test.ts pins it over 8c4c42f5.
  assert.ok(t<=23740+300+400+300,`${t} triangles (4a847bfc's 23,740 plus the W30 allocation of 300, the W31 of 400 and the W32 of 300)`);
  let lo=spire().height-spire().roofHeight;
  for(const T of SCOTT_TIERS.slice(0,-1)){const R=rectangleOf(scaled(T.scale)),v:Pt=[-R.u[1],R.u[0]],ya=T.top-A.under-A.spire-A.shaft;assert.ok(ya-A.corbel>lo+1,`stage to ${T.top} m: the corbel off the floor`);lo=T.top;
   const corners=new Set<string>();
   for(let i=0;i<p.count;i++){const y=p.getY(i);if(y<ya-.01||y>ya+A.shaft+.01)continue;
    const dx=p.getX(i)-R.c[0],dz=p.getZ(i)-R.c[1],a=Math.abs(dx*R.u[0]+dz*R.u[1])-R.L,b=Math.abs(dx*v[0]+dz*v[1])-R.W;
    // the shaft's outer corner: out past both faces of the stage by the pinnacle's offset and half its side
    if(a>A.out/Math.SQRT2+A.side/2-.05&&b>A.out/Math.SQRT2+A.side/2-.05&&a<A.out/Math.SQRT2+A.side/2+.05&&b<A.out/Math.SQRT2+A.side/2+.05)corners.add(`${Math.sign(dx*R.u[0]+dz*R.u[1])},${Math.sign(dx*v[0]+dz*v[1])}`);}
   assert.equal(corners.size,4,`stage to ${T.top} m: ${[...corners]}`);}
 }finally{built.dispose();}
});

test('W30 pass 2: by day the plain stone\'s shade lifted and the arrises weathered paler, faded with the pixel footprint; 1 after dark',()=>{
 const W=w30() as W30&{fill?:number;shadow?:number;shadeShare?:readonly number[];weather?:readonly number[];cell?:number;stretch?:number;fade?:readonly number[]};
 assert.ok(W.shadow!==undefined&&W.shadow>1&&W.shadow<=2.5&&W.weather!==undefined&&W.weather[1]>1&&W.weather[1]<=1.4&&W.weather[0]>=.9,`shadow ${W.shadow}, weather ${W.weather}`);
 const s=frag(full);
 assert.ok(s.includes('float sday = 1.0 - clamp( uScottNight, 0.0, 1.0 );')&&s.includes(`reflectedLight.indirectDiffuse *= mix( 1.0, ${f(W.shadow)}, ss * sp );`),'the shade lifted, by day');
 assert.ok(/float sp = [^;]*\* \( 1\.0 - sc \) \* sday;/.test(s),'on the plain stone, not in the core');
 assert.ok(W.fill!==undefined&&W.fill>0&&W.fill<=.4&&s.includes(`reflectedLight.indirectDiffuse += ${f(W.fill)} * vec3( ${City.SCOTT_FACING.bounce.map(f).join(', ')} ) * diffuseColor.rgb * ss * ( 1.0 - sc ) * sday; }`),`the shade filled with the stone's own albedo (its soot pattern kept), in shade only, ${W.fill}, by day, not in the core`);
 assert.ok(s.indexOf('float sday')>s.indexOf('reflectedLight.directDiffuse *= mix( 1.0, '),'after the W29 light');
 assert.ok(s.includes(`mix( ${f(W.weather[0])}, ${f(W.weather[1])}, smoothstep( 0.3, 0.7, scottNoise(`)&&s.includes('), wt * wk ); }'),'the arrises weathered, by day (wt carries wday)');
 assert.ok(!frag({from:21.11,to:38,fade:46,tip:50,foot:21.11,axis:[1,2]}).includes('sday'),'not on the other stone callers');
});

test('W30 pass 2: each angle pinnacle carries a finial over its tip',()=>{
 const A=w30().angle as W30['angle']&{finial?:number};assert.ok(A.finial!==undefined&&A.finial>=.3,`finial ${A.finial} (3 px at native size)`);
 const built=buildWaverleyCityLandmarks(flat);
 try{const p=(built.group.getObjectByName('waverley-scott-monument') as THREE.Mesh).geometry.getAttribute('position') as THREE.BufferAttribute;
  for(const T of SCOTT_TIERS.slice(0,-1)){const tip=T.top-A.under;let n=0;for(let i=0;i<p.count;i++)if(Math.abs(p.getY(i)-(tip-.05+A.finial/2*3))<1e-4)n++;
   assert.ok(n>=4,`stage to ${T.top} m: ${n} finial tips`);}
 }finally{built.dispose();}
});

// W31 re-pin (deliberate): the 9f1ab05b s2 baseline and the w30 scott-p3 landing scorer named these pinnacles paler and softer than
// the older ones (luma 100-170 against about 72); they now take SCOTT_W31.angle.tone, darker, low in the soot and greying ramp
// (under its midpoint, so at most half greyed) and under the trim band, so this pins the W31 tone in the same way (same vertex count).
test('W30 pass 3: the angle pinnacles in the warm stone, out of the soot and greying band and under the lifted trim',()=>{
 const W=w30(),T3=(City as unknown as {SCOTT_W31:{angle:{tone:readonly number[]}}}).SCOTT_W31.angle.tone,T=T3[0];assert.ok(T3[1]<(W.plain[0]+W.plain[1])/2&&T<W.trim[0],`tone ${T3}`);
 const built=buildWaverleyCityLandmarks(flat);
 try{const g=(built.group.getObjectByName('waverley-scott-monument') as THREE.Mesh).geometry,c=g.getAttribute('color') as THREE.BufferAttribute;
  let n=0;for(let i=0;i<c.count;i++)if(Math.abs(c.getX(i)-T)<1e-6&&Math.abs(c.getY(i)-T3[1])<1e-6)n++;
  assert.ok(n>=12*(4*3+4*4+4*3),`${n} vertices in the pinnacles tone (corbel, shaft and spire of each of 12)`);}finally{built.dispose();}
});

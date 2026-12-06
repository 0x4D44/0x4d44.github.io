// Wave 29 city (C2): the 47e0174d baselines' gaps on wv-scott-monument against R-wv3-b: the body one flat grey-brown (lit faces and
// arrises off a sooted body, broad two-sided weathering) and the arch and stage voids near-black (the faces turned in to the core lit
// by the bounce). By day only, shader only. Read through the module namespace, so it runs (and fails) before the change.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import * as City from '../src/waverley-city.ts';
import {buildWaverleyCityLandmarks,scottSoot} from '../src/waverley-city.ts';

type W29={sun:number;shade:number;low:readonly number[];fill:number;floor:number;floorCore:readonly number[];shadeShare:readonly number[];weather:readonly number[];cell:number;stretch:number;fade:readonly number[];outward:readonly number[];away:readonly number[];core:readonly number[];under:number;inside:number};
const w29=()=>{const W=(City as unknown as {SCOTT_W29?:W29}).SCOTT_W29;assert.ok(W,'SCOTT_W29');return W;};
const frag=(opts:Record<string,unknown>)=>{const m=(scottSoot as (m:THREE.Material,u?:unknown)=>THREE.Material)(new THREE.MeshLambertMaterial(),opts),
 s={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};m.onBeforeCompile(s as never,undefined as never);return s.fragmentShader;};
const full={from:21.11,to:38,fade:46,tip:50,foot:21.11,axis:[1,2],base:0};
const f=(v:number)=>v.toFixed(3);

test('W29 C2 stone: by day the sun up and the sky down on the body, a two-sided weathering faded with the pixel footprint; 1 after dark',()=>{
 const W=w29();
 assert.ok(W.sun>1&&W.sun<=1.5&&W.shade<1&&W.shade>=.7,`sun ${W.sun}, shade ${W.shade}`);
 assert.ok(W.weather[0]<1&&W.weather[1]>1&&W.weather[0]>=.5&&W.weather[1]<=1.4,`weather ${W.weather}`);
 assert.ok(W.cell>=.8&&W.cell*W.stretch>W.cell*2,'tall patches, not speckle');
 const s=frag(full);
 assert.ok(s.includes(`reflectedLight.directDiffuse *= mix( 1.0, ${f(W.sun)}, qday );`),'the sun, by day only');
 assert.ok(s.includes(`mix( vec3( mix( ${f(W.shade)}, 1.0, qh ) ), ${f(W.low[2])} * vec3( ${City.SCOTT_FACING.bounce.map(f).join(', ')} ), qlo )`)&&s.includes(`mix( 1.0, ${f(W.inside)}, qin * qday )`),'the sky down on the body, up on the lower stage\'s shade and in the crossing');
 assert.ok(s.includes('float qday = 1.0 - clamp( uScottNight, 0.0, 1.0 );'),'gated on the night level');
 assert.ok(s.includes(`mix( ${f(W.weather[0])}, ${f(W.weather[1])}, smoothstep( 0.2, 0.8, scottNoise(`)&&s.includes('qk * ( 1.0 - clamp( uScottNight, 0.0, 1.0 ) )'),'the weathering, by day, faded');
 assert.ok(s.includes(`smoothstep( ${f(W.fade[0])}, ${f(W.fade[1])}, length( fwidth( vScottW ) ) )`),'faded where a pixel spans too much');
 for(const k of ['{ float qk','{ vec3 qn']){const b=s.slice(s.indexOf(k),s.indexOf('}',s.indexOf(k)+2)+1);assert.ok(b.length>2&&!/\bfloat \w+ = [^;]+, \w+ =/.test(b),`one declaration a statement: ${k}`);}
 // the W29 lines after the W28 sun line (the pinned lines untouched)
 assert.ok(s.indexOf('qday')>s.indexOf('reflectedLight.directDiffuse *= mix( '+f((City as unknown as {SCOTT_W28:{sun:number}}).SCOTT_W28.sun)),'after the W28 sun');
});

test('W29 C2 voids: the crossing under the canopy, within the core\'s reach of the spire\'s axis, all but the faces turned out',()=>{
 const W=w29();assert.ok(W.inside>=1.5&&W.inside<=5&&W.core[1]<=5.6&&W.under<=18,`inside ${W.inside}, core ${W.core}, under ${W.under}`); // the arches' spandrels 3-4 m out, the buttress towers from 7 m; the canopy's vault from 15 m
 const s=frag({...full,base:2});
 assert.ok(s.includes('vec2 qa = vec2( 1.000, 2.000 ) - vScottW.xz;'),'about the axis given');
 assert.ok(W.floor>0&&W.floor<=.03&&s.includes(`reflectedLight.indirectDiffuse = max( reflectedLight.indirectDiffuse, ${f(W.floor)} * vec3( ${City.SCOTT_FACING.bounce.map(f).join(', ')} ) * qfl * qday - reflectedLight.directDiffuse );`)&&s.includes(`float qfl = ( 1.0 - smoothstep( ${f(W.floorCore[0])}, ${f(W.floorCore[1])}, qd ) )`)&&W.floorCore[1]<=9,`a floor of light in the crossing and the flying arches, ${W.floor}, ${W.floorCore}`);
 assert.ok(s.includes(`smoothstep( ${f(W.core[0])}, ${f(W.core[1])}, qd )`)&&s.includes(`smoothstep( ${f(2+W.under)}, ${f(2+W.under+2)}, vScottW.y )`),'within the core, under the canopy over the base');
 assert.ok(s.includes(`smoothstep( ${f(W.outward[0])}, ${f(W.outward[1])}, - dot( qn.xz, qa / qd ) )`)&&s.includes('float qin = qc * ( 1.0 - qout );'),'not the faces turned out');
});

test('W29 C2 lower stage: the faces in shade under the canopy take the bounce, eased out by the facing lift\'s start',()=>{
 const W=w29();assert.ok(W.low[2]>1&&W.low[2]<=4&&W.low[0]<W.low[1]&&W.low[1]<=16,`low ${W.low}`);
 const s=frag({...full,base:2});
 assert.ok(s.includes(`smoothstep( ${f(2+W.low[0])}, ${f(2+W.low[1])}, vScottW.y )`),'under the canopy, over the base');
 assert.ok(s.includes(`smoothstep( ${f(W.shadeShare[0])}, ${f(W.shadeShare[1])}, qdl / max( qdl + qil, 0.00001 ) )`),'in shade only (by its direct light\'s share)');
 assert.ok(W.fill>0&&W.fill<=.3&&s.includes(`reflectedLight.indirectDiffuse += ${f(W.fill)} * vec3( ${City.SCOTT_FACING.bounce.map(f).join(', ')} ) * diffuseColor.rgb * max( qlo, qin ) * qday;`),`a warm floor of the stone's own colour, ${W.fill}`);
 assert.ok(s.indexOf('float qdl')<s.indexOf('reflectedLight.indirectDiffuse *= mix( vec3( 1.0 ), mix('),'the share read before the lift');
});

test('W29 C2: nothing without the base and axis (the other stone callers unchanged); the monument\'s geometry untouched',()=>{
 const plain=frag({from:21.11,to:38,fade:46,tip:50,foot:21.11,axis:[1,2]}),noAxis=frag({from:21.11,to:38,fade:46,tip:50,foot:21.11,base:0});
 for(const s of [plain,noAxis,frag({from:1,to:2})])assert.ok(!s.includes('qday')&&!s.includes('qk *'),'no W29 lines');
 const flat={heightAt:()=>0,rangeUnder:()=>({min:0,max:0,mean:0})},b=buildWaverleyCityLandmarks(flat);
 try{const g=(b.group.getObjectByName('waverley-scott-monument') as THREE.Mesh).geometry,t=(g.index?.count??g.getAttribute('position').count)/3;
  // W30 re-pin (deliberate): plus the wave-30 brief's +300 for the angle pinnacles (SCOTT_W30.angle); W29 itself added none.
  // W31 re-pin (deliberate): plus the wave-31 brief's +400 (SCOTT_W31); waverley-city-w31-scott.test.ts pins it over 9f1ab05b.
  // W32 re-pin (deliberate): plus the wave-32 brief's +300 (SCOTT_W32.walk); waverley-city-w32-scott.test.ts pins it over 8c4c42f5.
  assert.ok(t<=23372+400+300+400+300,`${t} triangles (the w28 cap and the w30, w31 and w32 allocations; W29 adds none)`);}finally{b.dispose();}
});

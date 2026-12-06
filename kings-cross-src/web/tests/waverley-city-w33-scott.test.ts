// Wave 33 city (C2): the fe31e32c baselines' two gaps both scorers name on wv-scott-monument against R-wv3-b: broad pale lit faces
// where the photo's soot-dark stone is lit only on its arrises; stretched vertical streaks on the lower piers. Read through the module
// namespace, so it runs (and fails) before the change.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import * as City from '../src/waverley-city.ts';
import {scottSoot,SCOTT_W30,SCOTT_W26} from '../src/waverley-city.ts';
import {SCOTT_FACES} from '../src/waverley-city-monuments.ts';

type W33={knee:number;slope:number;up:readonly number[];lower:readonly number[];grain:{cell:number;stretch:number};weatherStretch:number};
const w33=()=>{const W=(City as unknown as {SCOTT_W33?:W33}).SCOTT_W33;assert.ok(W,'SCOTT_W33');return W;};
const frag=(opts:Record<string,unknown>)=>{const m=(scottSoot as (m:THREE.Material,u?:unknown)=>THREE.Material)(new THREE.MeshLambertMaterial(),opts),
 s={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};m.onBeforeCompile(s as never,undefined as never);return s.fragmentShader;};
const full={from:21.11,to:38,fade:46,tip:50,foot:21.11,axis:[1,2],base:0};
const f=(v:number)=>v.toFixed(3);

test('W33 C2 tone: by day the light over the knee rolled off after the tone map, on every face but the upright arrises',()=>{
 const W=w33();
 assert.ok(W.knee>=.06&&W.knee<=.1&&W.slope>=.3&&W.slope<=.6,`knee ${W.knee}, slope ${W.slope}`);
 const s=frag(full),i=s.indexOf('float ky = dot( gl_FragColor.rgb');
 assert.ok(i>s.indexOf('#include <tonemapping_fragment>')&&i<s.indexOf('#include <colorspace_fragment>'),'after the tone map, before the colour space');
 assert.ok(s.includes(`float kf = ky > ${f(W.knee)} ? ( ${f(W.knee)} + ( ky - ${f(W.knee)} ) * ${f(W.slope)} ) / ky : 1.0;`),'a soft knee');
 const AS=(W as W33&{arrisSlope?:number}).arrisSlope;assert.ok(AS!==undefined&&AS>W.slope&&AS<1,'the arrises rolled off more gently (pass 1c: kept at BASE they read as cream bands)');
 assert.ok(s.includes(`float kfa = ky > ${f(W.knee)} ? ( ${f(W.knee)} + ( ky - ${f(W.knee)} ) * ${f(AS!)} ) / ky : 1.0;`),'the arrises\' gentler knee');
 assert.ok(s.includes('gl_FragColor.rgb *= mix( 1.0, mix( kfa, kf, ka ), kday );')&&s.includes('float kday = 1.0 - clamp( uScottNight, 0.0, 1.0 );'),'by day only');
 const A=(W as W33&{arris:readonly number[]}).arris;assert.ok(A&&A[0]>SCOTT_W26.coping&&A[1]<SCOTT_W26.arris&&SCOTT_W30.trim[2]>SCOTT_W26.arris,'between the copings and the arrises');
 assert.ok(s.includes(`ka = 1.0 - smoothstep( ${f(A[0])}, ${f(A[1])}, vColor.g )`),'the arrises (SCOTT_W26.arris) kept lighter, not the copings (pass 1b)');
 for(const o of [{from:21.11,to:38,fade:46,tip:50,foot:21.11,axis:[1,2]},{from:1,to:2}])assert.ok(!frag(o).includes('float ky ='),'not on the other stone callers');
});

test('W33 C2 grain: under the canopy walk, by day, the soot and weathering redrawn on near-square cells, the tones kept',()=>{
 const W=w33();
 assert.ok(W.grain.cell<=.7&&W.grain.stretch<=2&&W.weatherStretch<=1.5,'near-square cells');
 const amp=(W.grain as {amp?:number}).amp;assert.ok(amp!==undefined&&amp>0&&amp<=.6,'at a gentler contrast than the old streaks (pass 1b: full contrast read leopard-spotted)');
 assert.ok(frag(full).includes(`mix( 0.5, scottNoise( vec3( vScottW.x / ${f(W.grain.cell)}`),'the fine soot cells drawn toward the middle');
 assert.ok(W.lower[0]<W.lower[1]&&W.lower[1]<=21.11,'under the canopy walk (21.11 m)');
 const s=frag(full);
 assert.ok(s.includes(`vScottW.y / ${f(W.grain.cell*W.grain.stretch)}`),'the finer soot cells');
 assert.ok(s.includes('float gk = gday * ( 1.0 - smoothstep( 19.000, 21.000, vScottW.y ) ) * ( 1.0 - clamp( scottUp, 0.0, 1.0 ) );'),'by day, under the walk, not where the W17 evening is');
 assert.ok(s.indexOf('float gk =')>s.indexOf('zt ), zday'),'after W32\'s line (the pinned lines untouched)');
 for(const o of [{from:21.11,to:38,fade:46,tip:50,foot:21.11,axis:[1,2]},{from:1,to:2}])assert.ok(!frag(o).includes('float gk ='),'not on the other stone callers');
});

test('W33 C2 pass 1d: by day the lower stone\'s sunlight down, not the arrises\'; the statue\'s marble out of every W33 rule',()=>{
 const W=w33() as W33&{sun?:number;sunTo?:readonly number[];marble?:readonly number[]};assert.ok(W.sun!==undefined&&W.sunTo&&W.marble,'the pass 1d terms');
 assert.ok(W.sun>=.5&&W.sun<.9&&W.marble[1]<SCOTT_FACES.marble[1]&&W.marble[0]>SCOTT_W26.arris,`sun ${W.sun}, marble ${W.marble}`);
 const s=frag(full),m=`1.0 - smoothstep( ${f(W.marble[0])}, ${f(W.marble[1])}, vColor.g );`;
 for(const v of ['gk','uk','kday'])assert.ok(s.includes(`${v} *= ${m}`),`${v}: not the marble`);
 assert.ok(s.includes(`float uk = ( 1.0 - clamp( uScottNight, 0.0, 1.0 ) ) * ( 1.0 - smoothstep( ${f(W.sunTo[0])}, ${f(W.sunTo[1])}, vScottW.y ) );`)&&s.includes(`reflectedLight.directDiffuse *= mix( 1.0, ${f(W.sun)}, uk );`),'the sun, by day, the lower stage');
 assert.ok(s.indexOf('float uk =')>s.indexOf('float sday ='),'after W30\'s light');
 assert.ok(!frag({from:1,to:2}).includes('float uk ='),'not on the other stone callers');
});

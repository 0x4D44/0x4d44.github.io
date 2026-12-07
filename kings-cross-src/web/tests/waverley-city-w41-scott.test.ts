// Wave 41 city (C2), wv-scott-monument against R-wv3-b (9aad319c city baselines, both scorers): the lower stage and plinth paler and
// greyer than the photo's soot, pale-streaked slabs; the upper stages' lighter ribs and courses. A day knee on the lit stone's luma
// and the lower stage's warmth (waverley-scott-w41.ts). Read through the namespace, so it runs (and fails) before the change.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import * as W41 from '../src/waverley-scott-w41.ts';
import {scottSoot,buildWaverleyCityLandmarks} from '../src/waverley-city.ts';
import {SCOTT_FACES,SCOTT_NICHE} from '../src/waverley-city-monuments.ts';

type T={knee:readonly number[];slope:readonly number[];warm:readonly number[];spare:readonly number[]};
type D={recess:{mark:readonly number[];tone:number};soffit:{ny:readonly number[];tone:number};inner:{dot:readonly number[];r:readonly number[];tone:number};plinth:{y:readonly number[];tone:number};upper:number};
const w=()=>W41 as unknown as {SCOTT_W41?:T;SCOTT_W41_SOOT?:D};
const frag=(opts:Record<string,unknown>)=>{const m=(scottSoot as (m:THREE.Material,u?:unknown)=>THREE.Material)(new THREE.MeshLambertMaterial(),opts),
 s={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};m.onBeforeCompile(s as never,undefined as never);return s.fragmentShader;};
const full={from:21.11,to:38,fade:46,tip:50,foot:21.11,axis:[1,2],base:0};

test('W41 C2: by day a knee on the lit stone (above the median, the modelling kept), the lower stage warmed luma-neutral toward hue 39 deg',()=>{
 const S=w().SCOTT_W41;assert.ok(S,'SCOTT_W41');
 // the knee sits above BASE's medians (MEASURED: lower 53, upper 43 sRGB, i.e. linear ~.035 and ~.024) and keeps over half above it
 assert.ok(S.knee[0]>.035&&S.knee[1]>.024&&S.knee[0]<.1&&S.knee[1]<.1,`${S.knee}`);
 for(const v of S.slope)assert.ok(v>=.3&&v<1,`${v}`); // the streaks pulled in, not clipped flat (wave-33: a flattened stone was held)
 const L=.2126*S.warm[0]+.7152*S.warm[1]+.0722*S.warm[2];assert.ok(Math.abs(L-1)<.01,`luma-neutral ${L}`);
 // BASE's lower-stage mid tone (57,52,46) sRGB, warmed in linear, lands within 3 deg of the photo's 39 deg hue
 const lin=(c:number)=>Math.pow(c/255,2.2),srgb=(c:number)=>255*Math.pow(c,1/2.2),[r,g,b]=[57,52,46].map((c,i)=>srgb(lin(c)*S.warm[i]));
 const hue=60*(g-b)/(r-b);assert.ok(Math.abs(hue-39)<=3,`hue ${hue.toFixed(1)}`);
 const s=frag(full);
 assert.equal(s.split('float w41 = ').length,2);assert.ok(s.includes('float w41 = ( 1.0 - clamp( uScottNight, 0.0, 1.0 ) )'),'by day');
 assert.ok(s.indexOf('float w41 = ')<s.indexOf('#include <opaque_fragment>')&&s.indexOf('float w41 = ')>s.indexOf('vec3 outgoingLight'),'after the lights, before the output');
 assert.ok(s.includes(`smoothstep( ${S.spare[0].toFixed(3)}, ${S.spare[1].toFixed(3)}, vColor.r - vColor.b )`),'spares the warm marks');
 assert.ok(!frag({from:1,to:2}).includes('float w41')&&!frag({from:21.11,to:38,fade:46,tip:50,foot:21.11,axis:[1,2]}).includes('float w41'),'other callers as before');
});

test('W41 C2: the spared marks are the marble statue and the niche figures, every shade of them, and no stone',()=>{
 const S=w().SCOTT_W41;assert.ok(S?.spare,'SCOTT_W41.spare');
 for(const c of [SCOTT_FACES.marble,SCOTT_NICHE.statue])assert.ok(c[0]-c[2]>S.spare[1],`${c}`);
 const b=buildWaverleyCityLandmarks({heightAt:()=>0,rangeUnder:()=>({min:0,max:0,mean:0})});
 try{const c=(b.group.getObjectByName('waverley-scott-monument') as THREE.Mesh).geometry.getAttribute('color');
  let spared=0,stone=0,warmest=0;
  for(let i=0;i<c.count;i++){const d=c.getX(i)-c.getZ(i);if(d>S.spare[1])spared++;else{stone++;warmest=Math.max(warmest,d);}assert.ok(d<=S.spare[0]||d>=S.spare[1],`a colour in the ramp: ${d}`);}
  // MEASURED: 1,008 niche-figure vertices and the statue's 152; the stone's warmest tint .25
  assert.ok(spared>=1100&&spared<1400,`${spared} spared vertices`);assert.ok(stone>spared*10&&warmest<S.spare[0],`${stone} stone, warmest ${warmest}`);}finally{b.dispose();}
});

test('W41 C2 pass 4: by day the recesses, soffits, inner jambs, plinth and upper stages sooted; the outward faces and the plain stone not marked',()=>{
 const D=w().SCOTT_W41_SOOT;assert.ok(D,'SCOTT_W41_SOOT');
 for(const t of [D.recess.tone,D.soffit.tone,D.inner.tone,D.plinth.tone,D.upper])assert.ok(t>=.5&&t<1,`${t}`);
 // MEASURED on the built mesh: the dark marks (.26 to .6) under the ramp, the plain stone (.9 and up) over it
 assert.ok(D.recess.mark[0]>.6&&D.recess.mark[1]<.9,`${D.recess.mark}`);assert.ok(D.soffit.ny[1]<0,'turned down only');
 assert.ok(D.inner.dot[0]>0&&D.inner.r[0]>5.4,'turned to the axis, past the piers');
 const s=frag(full),body=s.slice(s.indexOf('float w41 = '),s.indexOf('#endif',s.indexOf('float w41 = ')));
 for(const t of [D.recess.tone,D.soffit.tone,D.inner.tone,D.plinth.tone,D.upper])assert.ok(body.includes(`mix( 1.0, ${t.toFixed(3)}, `),`${t} in the day block`);
 assert.ok(body.includes('outgoingLight = mix( outgoingLight, w41o, w41 )'),'all under the day gate');
});

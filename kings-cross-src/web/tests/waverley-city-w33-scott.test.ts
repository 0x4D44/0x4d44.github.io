// Wave 33 city (C2), wv-scott-monument against R-wv3-b: broad pale lit faces where the photo is soot-dark and lit on its arrises;
// stretched streaks on the lower piers. Pass 2: pass 1's highlight roll-off, which flattened the monument (the p1 landing scorer),
// is withdrawn, and its tests rewritten to pin the planes darkened and the mouldings kept.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import * as City from '../src/waverley-city.ts';
import {scottSoot,buildWaverleyCityLandmarks,SCOTT_W26} from '../src/waverley-city.ts';
import {SCOTT_FACES} from '../src/waverley-city-monuments.ts';

type W33={plain:number[];top:number[];wall:number;pier:number;back:number;upper:number;arris:number;block:number[];amp:number;feather:number;share:number;knee?:number};
const w33=()=>(City as unknown as {SCOTT_W33:W33}).SCOTT_W33;
const frag=(opts:Record<string,unknown>)=>{const m=(scottSoot as (m:THREE.Material,u?:unknown)=>THREE.Material)(new THREE.MeshLambertMaterial(),opts),
 s={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};m.onBeforeCompile(s as never,undefined as never);return s.fragmentShader;};
const full={from:21.11,to:38,fade:46,tip:50,foot:21.11,axis:[1,2],base:0},others=[{from:21.11,to:38,fade:46,tip:50,foot:21.11,axis:[1,2]},{from:1,to:2}];
const f=(v:number)=>v.toFixed(3);

test('W33 C2 pass 2: no highlight roll-off; by day the plain planes alone darkened, the arrises over the walk lifted',()=>{
 const W=w33(),s=frag(full);
 assert.ok(W.knee===undefined&&!s.includes('float ky =')&&!s.includes('float uk ='),'the knee and the sun cut withdrawn');
 assert.ok(W.wall<W.pier&&W.back<W.pier&&W.pier<.8&&W.upper<1&&W.arris>=1&&W.arris<1.35,'planes darker, arrises not');
 for(const [k,v] of Object.entries({shafts:SCOTT_FACES.lit,coping:SCOTT_W26.coping,arris:SCOTT_W26.arris,marble:SCOTT_FACES.marble[1]}))assert.ok(Math.abs(v-1)>W.plain[1],`${k}: not a plane`);
 assert.ok(s.includes(`float gp = gday * ( 1.0 - smoothstep( ${f(W.plain[0])}, ${f(W.plain[1])}, abs( vColor.g - 1.0 ) ) );`)&&s.includes('diffuseColor.rgb *= mix( 1.0, mix( '+f(W.upper)+', gz, gl ), gv );'),'by the plain colour, upright');
 assert.ok(s.includes('float gday = 1.0 - clamp( uScottNight, 0.0, 1.0 );'),'by day');
 assert.ok(s.indexOf('float gday')>s.indexOf('zt ), zday'),'after W32\'s line');
 for(const o of others)assert.ok(!frag(o).includes('float gday'),'not on the other stone callers');
});

test('W33 C2 pass 2: the mesh has both the plain planes the rule darkens and the shafts it spares, inside BASE\'s 24,568 triangles',()=>{
 const W=w33(),b=buildWaverleyCityLandmarks({heightAt:()=>0,rangeUnder:()=>({min:0,max:0,mean:0})});
 try{const g=(b.group.getObjectByName('waverley-scott-monument') as THREE.Mesh).geometry,p=g.getAttribute('position'),c=g.getAttribute('color'),n=g.getAttribute('normal');let plane=0,trim=0;
  for(let i=0;i<p.count;i++)if(p.getY(i)<W.top[1]&&Math.abs(n.getY(i))<.04){if(Math.abs(c.getY(i)-1)<W.plain[0])plane++;else if(c.getY(i)>1.1)trim++;}
  assert.ok(plane>500&&trim>500,`${plane} plane, ${trim} trim vertices`);assert.ok(g.index!.count/3<=24568,`${g.index!.count/3} triangles`);}finally{b.dispose();}
});

test('W33 C2 pass 2: the streaks under the walk redrawn as ashlar on the plain stone, the collar\'s soot only lightened',()=>{
 const W=w33(),s=frag(full);
 assert.ok(W.block[0]>W.block[1]&&W.block[1]>=.4&&W.block[0]<=1.5&&W.amp<=.2,'blocks at a stone course\'s scale, gentle (pass 2b: at 0.6 a checkerboard)');
 assert.ok(s.includes(`float gc = floor( gh / ${f(W.block[1])} );`)&&s.includes('/ '+f(W.block[0])+' + 0.5 * gc )'),'in running bond');
 assert.ok(s.includes(', gp * gl * ge );'),'the plain stone under the walk only (not the niches)');
 assert.ok(W.feather>0&&W.feather<1&&s.includes(`max( gm, ${f(W.share)} )`),'the collar never darker');
});

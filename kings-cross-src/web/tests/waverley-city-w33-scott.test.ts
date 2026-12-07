// Wave 33 city (C2), wv-scott-monument against R-wv3-b: broad pale lit faces where the photo is soot-dark and lit on its arrises;
// stretched streaks on the lower piers. Pass 3: passes 1 and 2's highlight roll-off, pier darkening and
// ashlar are withdrawn (their landing scorers), so their tests are rewritten to pin what stays: the gable, collar and niches.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import * as City from '../src/waverley-city.ts';
import {scottSoot,buildWaverleyCityLandmarks,SCOTT_W26} from '../src/waverley-city.ts';
import {SCOTT_FACES} from '../src/waverley-city-monuments.ts';

type W33={plain:number[];low:number[];top:number[];body:number[];wall:number;upper:number;arris:number;feather:number;share:number;niche:number;nicheTop:number;nicheDark:number;knee?:number;block?:unknown;pier?:number};
const w33=()=>(City as unknown as {SCOTT_W33:W33}).SCOTT_W33;
const frag=(opts:Record<string,unknown>)=>{const m=(scottSoot as (m:THREE.Material,u?:unknown)=>THREE.Material)(new THREE.MeshLambertMaterial(),opts),
 s={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};m.onBeforeCompile(s as never,undefined as never);return s.fragmentShader;};
const full={from:21.11,to:38,fade:46,tip:50,foot:21.11,axis:[1,2],base:0},others=[{from:21.11,to:38,fade:46,tip:50,foot:21.11,axis:[1,2]},{from:1,to:2}];
const f=(v:number)=>v.toFixed(3);

test('W33 C2: by day the gable walls\' plain planes alone darkened, the lower piers and towers BASE, the upper arrises lifted',()=>{
 const W=w33(),s=frag(full);
 assert.ok(W.knee===undefined&&W.block===undefined&&W.pier===undefined&&!s.includes('float ky =')&&!s.includes('float gc ='),'the roll-off, ashlar and pier darkening withdrawn');
 assert.ok(W.wall>=.4&&W.wall<.6&&W.upper<1&&W.arris>=1&&W.arris<1.35,'planes darker, arrises not');
 assert.ok(W.low[0]>=12&&W.body[1]<=7.3,'over the springing, inside the buttress towers (7.3 m)');
 for(const [k,v] of Object.entries({shafts:SCOTT_FACES.lit,coping:SCOTT_W26.coping,arris:SCOTT_W26.arris,marble:SCOTT_FACES.marble[1]}))assert.ok(Math.abs(v-1)>W.plain[1],`${k}: not a plane`);
 assert.ok(s.includes(`float gz = mix( 1.0, ${f(W.wall)}, ( 1.0 - go ) * smoothstep( ${f(W.low[0])}, ${f(W.low[1])}, gh ) );`)&&s.includes('diffuseColor.rgb *= mix( 1.0, mix( '+f(W.upper)+', gz, gl ), gv );'),'the body over the springing');
 assert.ok(s.includes('float gday = 1.0 - clamp( uScottNight, 0.0, 1.0 );')&&s.includes('float gv = gday *'),'by day');
 assert.ok(s.indexOf('float gday')>s.indexOf('zt ), zday'),'after W32\'s line');
 for(const o of others)assert.ok(!frag(o).includes('float gday'),'not on the other stone callers');
});

test('W33 C2: the collar\'s soot only lightened; the base niches\' backs, which the mesh has, darkened; BASE\'s 24,568 triangles',()=>{
 const W=w33(),s=frag(full);
 assert.ok(W.feather>0&&W.feather<1&&s.includes(`max( gt, ${f(W.share)} )`)&&s.includes('float gf = gday * go'),'the collar, by day, never darker');
 assert.ok(W.nicheDark<.7&&s.includes(`diffuseColor.rgb *= mix( 1.0, ${f(W.nicheDark)}, gday *`),'the niches, by day');
 const b=buildWaverleyCityLandmarks({heightAt:()=>0,rangeUnder:()=>({min:0,max:0,mean:0})});
 try{const g=(b.group.getObjectByName('waverley-scott-monument') as THREE.Mesh).geometry,p=g.getAttribute('position'),c=g.getAttribute('color'),n=g.getAttribute('normal');let backs=0,walls=0;
  for(let i=0;i<p.count;i++){if(p.getY(i)<W.nicheTop&&Math.abs(c.getY(i)-W.niche)<.01)backs++;if(p.getY(i)>W.low[0]&&p.getY(i)<W.top[1]&&Math.abs(n.getY(i))<.04&&Math.abs(c.getY(i)-1)<W.plain[0])walls++;}
  assert.ok(backs>=12&&walls>100,`${backs} niche back, ${walls} wall vertices`);// W37 re-pin (deliberate, the same exact cap): 24,568 to 24,600 for the W37 needle crockets (SCOTT_W37.needle: two more to each arris)
  // W40 re-pin (deliberate, the same exact cap): 24,600 to 24,654 for the W40 near-pier niche (54), waverley-scott-w40.ts
  assert.ok(g.index!.count/3<=24654,`${g.index!.count/3} triangles`);}finally{b.dispose();}
});

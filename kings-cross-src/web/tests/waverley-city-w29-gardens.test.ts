// Waverley wave 29, city (C3, C6; both city baselines on 47e0174d): a pale daylight sky veil at Waverley only; the Castle's rock and walls
// lifted by day in one exposure; the Scott path's dead end curved into the path it meets
// (web/src/station-weather.ts WAVERLEY_SKY_HAZE, atmosphere.ts Haze.sky; waverley-city.ts CASTLE_DAY_LIFT;
// waverley-city-ground.ts GARDEN_PATH_CURVE.join).
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createAtmosphere} from '../src/atmosphere.ts';
import {addWorld} from '../src/world.ts';
import {forcedObservation,weatherState} from '../src/weather.ts';
import {WAVERLEY_HAZE,PERTH_HAZE} from '../src/station-weather.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import * as C from '../src/waverley-city.ts';
import * as G from '../src/waverley-city-ground.ts';

const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const fsOf=(name:string)=>{const m=scene.group.getObjectByName(name) as THREE.Mesh|undefined;assert.ok(m,name);
 const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 (m.material as THREE.Material).onBeforeCompile(sh as never,undefined as never);return sh.fragmentShader;};
const noon=Date.parse('2026-06-21T11:00:00Z'),night=Date.parse('2026-11-23T22:00:00Z');
function sky(haze:typeof WAVERLEY_HAZE|typeof PERTH_HAZE|{far:number;fade:readonly [number,number]},timeMs:number){
 const s=new THREE.Scene(),world=addWorld(s,{grid:false}),camera=new THREE.PerspectiveCamera(50,1.6,.1,20000);camera.position.set(0,12,0);
 const a=createAtmosphere({scene:s,world,sites:null,location:{lat:55.9519,lon:-3.1904},haze,cityFogTint:[.215,.185,.16],litFogCloud:true});
 try{a.update({camera,target:new THREE.Vector3(),weather:weatherState(forcedObservation('clear')),timeMs,wallMs:1000});const r=a.state()!.rig;return{horizon:[...r.dome.horizon],zenith:[...r.dome.zenith],fog:[...r.fog]};}finally{a.dispose();}
}
const sat=(c:readonly number[])=>(Math.max(...c)-Math.min(...c))/Math.max(...c);
const mean=(c:readonly number[])=>(c[0]+c[1]+c[2])/3;

test('W29 C6: by day the Waverley sky is paler and less saturated toward the horizon and in its fog; the night sky and Perth keep theirs',()=>{
 const {sky:_veil,...bare}=WAVERLEY_HAZE;
 const veiled=sky(WAVERLEY_HAZE,noon),plain=sky(bare,noon);
 for(const k of ['horizon','zenith','fog'] as const){assert.ok(sat(veiled[k])<sat(plain[k])-.05,`${k}: saturation ${sat(plain[k]).toFixed(2)} to ${sat(veiled[k]).toFixed(2)}`);assert.ok(mean(veiled[k])>=mean(plain[k]),`${k} no darker`);}
 assert.ok(sat(veiled.horizon)<.3,`the horizon a pale blue-white (${sat(veiled.horizon).toFixed(2)})`);
 assert.deepEqual(sky(WAVERLEY_HAZE,night),sky(bare,night),'the night sky unchanged');
 assert.equal((PERTH_HAZE as {sky?:unknown}).sky,undefined,'Perth keeps the rig\'s sky');
});

test('W29 C6: the Castle\'s rock and walls lifted by day in one exposure, gated on the sun, green paint half lifted',()=>{
 const L=C.CASTLE_DAY_LIFT;assert.ok(L.k>1.5&&L.k<=2&&L.greenKeep<1);
 for(const name of ['waverley-castle-crag','waverley-city-monuments','waverley-ground-cover']){const fs=fsOf(name),b=fs.split('// castle-day-lift-begin')[1]?.split('// castle-day-lift-end')[0];
  assert.ok(b,`${name}: the lift`);
  assert.ok(b.includes(`${(L.k-1).toFixed(3)} * vec3(`),`${name}: one exposure for rock and walls`);
  assert.ok(b.includes('dot( directionalLights[ 0 ].color, vec3( 0.3333 ) )'),`${name}: by day only`);}
});

test('W29 C3: the Scott path\'s dead end at (-112, -36) is curved into the path it meets',()=>{
 // W31 re-pin (deliberate): 96 to 100, the Scott view's path branch (SCOTT_PATH_BRANCH, 4 pieces) so the near path curves on out of the frame
 const segs=G.gardenPathSegments();assert.ok(segs.length<=100);
 const end=(x:number,z:number)=>segs.some(([ax,az,bx,bz])=>Math.hypot(ax-x,az-z)<1e-6||Math.hypot(bx-x,bz-z)<1e-6);
 assert.ok(!end(-112,-36),'the square end cut back');
 const J=G.GARDEN_PATH_CURVE.join;assert.ok(segs.some(([ax,az,bx,bz])=>Math.hypot(ax+112,az+36)<=J.radius+1&&Math.hypot(bx+112,bz+36)<=J.radius+1),'a curve piece by it');
});


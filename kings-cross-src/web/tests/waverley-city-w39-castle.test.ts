// Waverley wave 39, city (C6, C1): grass and scrub back on the Castle crag as a weight its own vertices carry (web/src/waverley-w39-castle.ts
// CASTLE_VEG), the far hills' fields broken up (waverley-backdrop.ts BACKDROP_BREAKUP), and the curtain's flood in pools from its lamps by
// night (CASTLE_WALL_POOLS).
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {CASTLE_VEG,CASTLE_WALL_POOLS,castleVegAt} from '../src/waverley-w39-castle.ts';
import {BACKDROP_BREAKUP} from '../src/waverley-backdrop.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {lightWaverleyNight} from '../src/station-weather.ts';
import {Glsl} from './glsl.ts';

const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const compile=(root:THREE.Object3D,name:string)=>{const m=root.getObjectByName(name) as THREE.Mesh;assert.ok(m,name);
 const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 (m.material as THREE.Material).onBeforeCompile(sh as never,undefined as never);return sh;};
const luma=(c:number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const hue=([r,g,b]:readonly number[])=>{const mx=Math.max(r!,g!,b!),mn=Math.min(r!,g!,b!),d=mx-mn;return mx===g?60*((b!-r!)/d)+120:mx===r?60*(((g!-b!)/d+6)%6):60*((r!-g!)/d)+240;};

test('W39 C6: the crag\'s vertices carry green on part of the rock, not all of it, and both rock programs draw it',()=>{
 const m=scene.group.getObjectByName('waverley-castle-crag') as THREE.Mesh,A=m.geometry.getAttribute('castleVeg');
 assert.ok(A&&A.count===m.geometry.getAttribute('position').count,'a weight per vertex');
 let on=0;for(let i=0;i<A.count;i++)if(A.getX(i)>CASTLE_VEG.at)on++;
 // 0cbce0ad: no weight at all (the bare rock)
 assert.ok(on>.08*A.count&&on<.5*A.count,`green on ${(on/A.count).toFixed(3)} of the crag's vertices`);
 assert.equal(castleVegAt(-400,40,300,1),0,'none outside the Castle\'s box');
 assert.ok(castleVegAt(-640,35,300,.9)>castleVegAt(-640,60,300,.1),'a low ledge greener than a high sheer face');
 for(const name of ['waverley-castle-crag','waverley-ground-cover']){const sh=compile(scene.group,name);
  assert.match(sh.vertexShader,/vCastleVeg = castleVeg;/,name);assert.match(sh.fragmentShader,/W39 C6: grass and scrub on the rock/,name);}
 // the turf is R-wv3-a's crag vegetation (the w39 p1 landing scorer, MEASURED: ~(175,187,130), hue 73 deg, saturation .30, about 1.25x
 // the rock beside it), not wave 37's olive nor pass 1's chartreuse (92,100,60), saturation .4, which rendered at .53
 const G=CASTLE_VEG.grass,sat=(c:readonly number[])=>(Math.max(...c)-Math.min(...c))/Math.max(...c);
 assert.ok(Math.abs(hue(G)-73)<=3,`grass hue ${hue(G).toFixed(1)}`);assert.ok(sat(G)<=.32,`grass saturation ${sat(G).toFixed(2)}`);
 const rock=luma([92,92,86]);assert.ok(luma([...G])>=1.1*rock&&luma([...G])<=1.3*rock,'grass luma about 1.2x the rock\'s');
 assert.ok(sat(CASTLE_VEG.dead)<sat(G)&&hue(CASTLE_VEG.dead)<55,'dead grass brown-grey');
 // no turf on a face steeper than about 35 deg from level (the scorer: patches climbing near-vertical faces)
 // pass 3 (the w39 p2 landing scorer: a pale cream sheet, peak (198,196,151), and turf on boulder faces seen from below): the turf capped
 // near the basalt's own tone and kept to a true facet that rises (screen derivatives)
 assert.ok(CASTLE_VEG.cap>0&&CASTLE_VEG.cap<=1.2,`cap ${CASTLE_VEG.cap}`);assert.ok(CASTLE_VEG.facet[0]>=.3,`facet ${CASTLE_VEG.facet}`);
 for(const name of ['waverley-castle-crag','waverley-ground-cover'])assert.match(compile(scene.group,name).fragmentShader,/vegFlat \*= smoothstep\([^;]*abs\( vegNf\.y \)/,name);
 assert.ok(CASTLE_VEG.flat[0]>=Math.cos(45*Math.PI/180)&&CASTLE_VEG.flat[1]>=Math.cos(30*Math.PI/180)-.01,`flat ${CASTLE_VEG.flat}`);
});

test('W39 C6: the far hills\' fields broken at two sizes and a wider tone spread',()=>{
 const sh=compile(scene.group,'waverley-backdrop-ground');
 assert.ok(sh.fragmentShader.includes(BACKDROP_BREAKUP.farFine.toFixed(3)),'the finer field size in the program');
 // by day the haze thinner over the darker fields and woods, never by night (gated on airNight)
 assert.match(sh.fragmentShader,/airAmount = min\( 1\.0, airAmount \* mix\( 1\.0, bkFarVeil, clamp\( \( airNight/,'the uneven veil');
 assert.ok(BACKDROP_BREAKUP.veil[0]<1&&BACKDROP_BREAKUP.veil[0]>=.6,`veil ${BACKDROP_BREAKUP.veil}`);
 // 0cbce0ad: .84-1.1 (a smooth slab under the haze)
 assert.ok(BACKDROP_BREAKUP.farTone[1]-BACKDROP_BREAKUP.farTone[0]>=.4,`spread ${BACKDROP_BREAKUP.farTone}`);
});

test('W39 C1 night: the curtain\'s flood in pools from its lamps, the summit copings as before',()=>{
 const local=buildWaverleyScene({lighting:false}),undo=lightWaverleyNight(local.group,.6),glow=createWaverleyGlow(local.group);glow.setLevel(1);
 try{const src=compile(local.group,'waverley-city-monuments').fragmentShader,a=src.indexOf('// castle-wash-begin'),body=src.slice(src.indexOf('\n',a),src.indexOf('// castle-wash-end',a)).replace(/^\s*#.*$/gm,''),g=new Glsl('');
  assert.ok(body.includes('castle-wall-pools'),'the pools in the curtain wash');
  const run=(x:number,y:number,z=330)=>{const vars={vStationLampWorld:[x,y,z],vStationLampNormal:[.64,0,-.75],diffuseColor:[.3,.28,.24,1],totalEmissiveRadiance:[0,0,0],uStationLampLevel:1,uStationLampFog:0,fogNear:-17,fogFar:2200,vFogDepth:600};g.run(body,{vars});return luma(vars.totalEmissiveRadiance as number[]);};
  const S=CASTLE_WALL_POOLS.spacing,foot=Array.from({length:12},(_,k)=>run(-700+k*S/12,58));
  // 0cbce0ad: even along the wall (max/min 1.0)
  assert.ok(Math.max(...foot)>=1.8*Math.min(...foot),`along the foot ${Math.min(...foot).toFixed(4)}-${Math.max(...foot).toFixed(4)}`);
  const mid=foot.indexOf(Math.max(...foot)),x=-700+mid*S/12;
  assert.ok(run(x,58)>=1.6*run(x,68),'falling up the wall over a lamp');
  // the summit copings (86 m) take wave 38's wash: every point along them the same
  const top=Array.from({length:6},(_,k)=>run(-700+k*S/6,86));assert.ok(Math.max(...top)<=1.001*Math.min(...top),'summit unchanged');
 }finally{glow.dispose();undo();local.dispose();}
});

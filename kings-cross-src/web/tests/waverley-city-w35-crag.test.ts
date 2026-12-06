// Waverley wave 35, city (C6, C1): the Castle crag's baked rock relief near the eye, no scrub floating off the rock, no slot between the
// north curtains, and no hard facet plates on the floodlit rock (web/src/waverley-w35-crag.ts; waverley-city-monuments.ts CRAG_SCRUB_OUT, CASTLE_SLOT).
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {CRAG_RELIEF,cragReliefTexels} from '../src/waverley-w35-crag.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {lightWaverleyNight} from '../src/station-weather.ts';
import {Glsl} from './glsl.ts';

const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const compile=(root:THREE.Object3D,name:string)=>{const m=root.getObjectByName(name) as THREE.Mesh;assert.ok(m,name);
 const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 (m.material as THREE.Material).onBeforeCompile(sh as never,undefined as never);return sh;};

test('W35 C6: the relief is broken rock - strong light and shade, turf on some ledges, scrub in the clefts, neither covering the rock nor in rows',()=>{
 const d=cragReliefTexels(),[W,H]=CRAG_RELIEF.px,n=W*H;assert.equal(d.length,4*n);
 let turf=0,scrub=0,open=0,openAll=0;const lit:number[]=[];
 for(let i=0;i<n;i++){lit.push(d[4*i]);openAll+=d[4*i+1];if(d[4*i+2]>127)turf++;if(d[4*i+3]>127){scrub++;open+=d[4*i+1];}}
 lit.sort((a,b)=>a-b);assert.ok(lit[Math.floor(n*.9)]-lit[Math.floor(n*.1)]>=80,'light and shade');
 assert.ok(turf>.03*n&&turf<.15*n,`turf ${(turf/n).toFixed(3)}`);assert.ok(scrub>.05*n&&scrub<.25*n,`scrub ${(scrub/n).toFixed(3)}`);
 assert.ok(open/scrub<.9*openAll/n,'the scrub in the clefts');
 // no ledge runs the whole face as a course: no row of the map mostly turf
 for(let y=0;y<H;y++){let t=0;for(let x=0;x<W;x++)if(d[4*(y*W+x)+2]>127)t++;assert.ok(t<.45*W,`row ${y}: ${t}`);}
});

test('W35 C6: the drawn crag and the ground\'s rock wear the relief near the eye, and the old basalt is not computed there',()=>{
 for(const name of ['waverley-castle-crag','waverley-ground-cover']){const sh=compile(scene.group,name);
  assert.equal((sh.uniforms.cragReliefMap?.value as THREE.Texture|undefined)?.name,'waverley-crag-relief',name);
  assert.match(sh.fragmentShader,/if \( cragReliefK < 1\.0 \)\n/,name);}
 assert.ok(!compile(scene.group,'waverley-calton-crag').fragmentShader.includes('cragRelief'),'Calton untouched');
});

test('W35 C6/C1: no scrub clump is seen off the rock, and the slot between the curtains is wall (castle view)',()=>{
 const cam=new THREE.PerspectiveCamera(45,1280/800,.5,20000);cam.position.set(-600,12.4,30);cam.lookAt(-595,80,372);cam.updateProjectionMatrix();cam.updateMatrixWorld();scene.group.updateMatrixWorld(true);
 const rc=new THREE.Raycaster(),of=['waverley-castle-crag','waverley-crag-scrub','waverley-ground-cover','waverley-city-monuments','waverley-building-tops'].map(n=>scene.group.getObjectByName(n)!);
 const hit=(x:number,y:number)=>{rc.setFromCamera(new THREE.Vector2(x/640-1,1-y/400),cam);return rc.intersectObjects(of,false)[0]?.object.name;};
 // MEASURED on 27fa62cf: each of the first met a scrub dome, each of the second a roof or the grass behind
 for(const [x,y] of [[746,447.5],[715.5,409],[996,479],[1172,474.5]])assert.notEqual(hit(x,y),'waverley-crag-scrub',`${x},${y}`);
 for(const [x,y] of [[924,391],[924,401],[927,396],[927,406]])assert.equal(hit(x,y),'waverley-city-monuments',`${x},${y}`);
});

test('W35 C6 night: the flood on the rock differs little between two facets; night program only',()=>{
 assert.ok(!compile(scene.group,'waverley-castle-crag').fragmentShader.includes('W35 C6: no facet plates'));
 const local=buildWaverleyScene({lighting:false}),undo=lightWaverleyNight(local.group,.6),glow=createWaverleyGlow(local.group);glow.setLevel(1);
 try{const src=compile(local.group,'waverley-castle-crag').fragmentShader,a=src.indexOf('// castle-wash-begin'),body=src.slice(src.indexOf('\n',a),src.indexOf('// castle-wash-end',a)).replace(/^\s*#.*$/gm,''),g=new Glsl('');
  const run=(n:number[])=>{const vars={vStationLampWorld:[-640,56,300],vStationLampNormal:n,diffuseColor:[.3,.3,.3,1],totalEmissiveRadiance:[0,0,0],uStationLampLevel:1,uStationLampFog:0,fogNear:-17,fogFar:2200,vFogDepth:600};g.run(body,{vars});return (vars.totalEmissiveRadiance as number[])[0]!;};
  const v=[[.66,0,-.75],[-.7,0,-.71],[0,.9,-.44]].map(run);
  assert.ok(Math.max(...v)<=2.2*Math.min(...v),`facets ${v.map(x=>x.toFixed(3))}`);
 }finally{glow.dispose();undo();local.dispose();}
});

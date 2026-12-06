// Waverley wave 32, city (C4, wv-calton-hill-d2): the Calton crag shaded smoothly across its triangles (CALTON_CRAG.facet,
// .bump) and its program blending its two drawing planes instead of switching between them (CALTON_PROJ); the Calton Road
// turret's blind shaft darker and cooler than its wall (CALTON_ROAD_BLOCK.blind).
// waverley-city-monuments.ts, waverley-city.ts.
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {CALTON_CRAG,CALTON_PROJ} from '../src/waverley-city-monuments.ts';
import {CALTON_ROAD_BLOCK} from '../src/waverley-city.ts';

const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const mesh=(name:string)=>{const m=scene.group.getObjectByName(name) as THREE.Mesh<THREE.BufferGeometry,THREE.MeshLambertMaterial>;assert.ok(m,name);return m;};
const fragment=(name:string)=>{const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 mesh(name).material.onBeforeCompile(sh as never,undefined as never);return sh.fragmentShader;};

test('W32 C4: the Calton crag\'s face shades smoothly across its cells, its blocks and recesses kept',()=>{
 assert.ok(CALTON_CRAG.facet===0,'no per-cell normal');
 assert.ok(CALTON_CRAG.bump<=.05,`jitter ${CALTON_CRAG.bump} (.1 on 8c4c42f5)`);
 // pass 2: the strips' tone and lean, constant down each strip, kept at 8c4c42f5's (the jointing read from wv-waverley-bridge-mound)
 assert.ok(CALTON_CRAG.joint>=.25&&CALTON_CRAG.jointTilt>=.08,`strip tone ${CALTON_CRAG.joint}, lean ${CALTON_CRAG.jointTilt}`);
 assert.ok(CALTON_CRAG.steps>=4&&CALTON_CRAG.recess>=3,'the W15 blocks and recesses stand');
 // every corner a cell shares with its neighbours takes one normal, but for the strips' lean (pass 2: within 10 degrees, two leans of .08)
 const g=mesh('waverley-calton-crag').geometry,P=g.getAttribute('position'),N=g.getAttribute('normal'),seen=new Map<string,THREE.Vector3>();let shared=0,split=0;
 for(let i=0;i<P.count;i++){const k=`${P.getX(i).toFixed(3)},${P.getY(i).toFixed(3)},${P.getZ(i).toFixed(3)}`,n=new THREE.Vector3(N.getX(i),N.getY(i),N.getZ(i)),m=seen.get(k);
  if(!m){seen.set(k,n);continue;}shared++;if(m.dot(n)<Math.cos(10*Math.PI/180))split++;}
 assert.ok(shared>100&&split/shared<=.02,`${split} of ${shared} shared corners take another normal`);
});

test('W32 C4: the crag\'s program blends its two planes by the normal, with no per-pixel switch and no depth slicing of its blocks',()=>{
 const fs=fragment('waverley-calton-crag'),a=fs.indexOf('// calton-crag-breakup-begin'),b=fs.indexOf('// calton-crag-breakup-end'),body=fs.slice(a,b);
 assert.ok(a>0&&b>a);
 assert.ok(!/bool cbZy = abs/.test(body),'no hard plane switch');
 assert.match(body,/caltonBush\( vCragBW\.xy, vCragBW\.z, false,/);assert.match(body,/caltonBush\( vCragBW\.zy, vCragBW\.x, true,/);
 assert.match(body,new RegExp(`smoothstep\\( ${CALTON_PROJ.blend[0].toFixed(3)}, ${CALTON_PROJ.blend[1].toFixed(3)}, abs\\( cbN\\.x \\)`));
 assert.ok(CALTON_PROJ.blend[1]-CALTON_PROJ.blend[0]>=.1&&CALTON_PROJ.blend[1]-CALTON_PROJ.blend[0]<=.1+1e-9,'a soft blend, narrow enough that a pixel takes one plane\'s full pattern (pass 2: .3 washed the mound view\'s jointing)');
 assert.match(body,/vec2 cbUv = vCragBW\.xy; float cbT = 0\.0;/);assert.match(body,/cbUv = vCragBW\.zy;/);assert.match(body,/mix\( cbRockX, cbRockZ, cbW \)/);
 assert.ok(!fragment('waverley-castle-crag').includes('cbBushZ'),'the Castle crag untouched');
});

test('W32 C4: the Calton Road turret\'s blind shaft darker and cooler, so it stands darker than its wall',()=>{
 const lum=(c:readonly number[])=>.2126*c[0]+.7152*c[1]+.0722*c[2],B=CALTON_ROAD_BLOCK.blind;
 assert.ok(lum(B)<=.7&&B[2]>B[0],`the blind shaft ${lum(B).toFixed(3)} (.833 on 8c4c42f5), blue over red`);
});

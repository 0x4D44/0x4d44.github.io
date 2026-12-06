// Waverley wave 35, gardens and hill greens (C3, C6; both city baselines on 27fa62cf).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import * as Tr from '../src/waverley-city-trees.ts';
import * as G from '../src/waverley-city-ground.ts';
import {HILL_GRASS} from '../src/waverley-hill-grass.ts';
import {burialGrassMaterial} from '../src/waverley-city-burial.ts';

const compile=(m:THREE.Material)=>{const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};m.onBeforeCompile(sh as never,undefined as never);return sh;};

test('W35 C3: the castle side\'s trees take dark, olive and pale species tints, by day only',()=>{
 const {vertexShader:vs,fragmentShader:fs}=compile(Tr.leafSprites(new THREE.MeshLambertMaterial())),K=Tr.LEAF_SPECIES.kinds,l=(t:readonly number[])=>.2126*t[0]+.7152*t[1]+.0722*t[2];
 assert.equal(K[K.length-1].upTo,1);for(let i=1;i<K.length;i++)assert.ok(K[i].upTo>K[i-1].upTo);
 assert.ok(Math.min(...K.map(k=>l(k.tint)))<.5*Math.max(...K.map(k=>l(k.tint))),'a dark species among them');
 assert.ok(K.some(k=>k.tint[0]>k.tint[1]*1.15),'an olive');
 for(const k of K)assert.ok(vs.includes(`if ( leafH < ${k.upTo.toFixed(3)} )`));
 assert.ok(vs.includes('mix( vec3( 1.0 ), leafSp, leafBox')&&fs.includes('mix( vec3( 1.0 ), vLeafTint.rgb, 1.0 - leafDark )'));
});
test('W35 C3: a crown\'s leaf cells shade into each other',()=>{
 const fs=compile(Tr.leafSprites(new THREE.MeshLambertMaterial())).fragmentShader;
 assert.ok(!fs.includes('best')&&fs.includes('a.x * a.y * a.z * exp(')&&fs.includes('float all = 1e-30;'),'no cell dropped with weight left');
});
test('W35 C3: a conifer is sprays of leaves, no more faces than the cone\'s 36, its fringe ragged',()=>{
 const g=Tr.coniferGeometry();assert.ok(g.index!.count/3<=36&&g.getAttribute('leafCorner'));
 assert.ok(compile(Tr.leafSprites(new THREE.MeshLambertMaterial())).fragmentShader.includes('if ( vLeafTint.w > 0.5 ) {'));
});
test('W35 C3: the Scott path leaves the view by the frame\'s foot, not at a point on the crest; its edge is kerbed',()=>{
 const c=new THREE.PerspectiveCamera(50,1.6,.1,1000);c.position.set(-240,5.81,10);c.lookAt(-176,40,-51);c.updateMatrixWorld();
 const B=G.SCOTT_PATH_BRANCH,q=(t:number)=>[0,1].map(k=>(1-t)*(1-t)*B.from[k]+2*(1-t)*t*B.via[k]+t*t*B.to[k]);
 // MEASURED (Node raycast on the drawn lawn): at (-201.5, -1) the lawn stands 3.32 m, at x 1136, y 803
 const [x,z]=q(.4),v=new THREE.Vector3(x,3.32,z).project(c);assert.ok(Math.abs(x+201.5)<1&&(1-v.y)*400>800,'out of the frame two fifths of the way');
 assert.ok(Math.hypot(B.from[0]+240,B.from[1]-10)<30,'leaves before the crest');
 const m=G.groundCrisp(new THREE.MeshLambertMaterial());assert.ok(compile(m).fragmentShader.includes('gpKerb * gpNear'));
});
test('W35 C6: the hill\'s turf about half W34\'s; the burial lawn broken with straw',()=>{
 assert.ok(HILL_GRASS.tall<=.15&&HILL_GRASS.depth<=.2&&HILL_GRASS.steps<=40);
 assert.ok(compile(burialGrassMaterial()).fragmentShader.includes('turfG = mix( turfG, turfL'));
});

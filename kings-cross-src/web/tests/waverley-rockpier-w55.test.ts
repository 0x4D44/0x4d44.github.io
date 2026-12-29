// Wave 55: the Calton crag's broken rock and ragged scrub (C4, C6), North Bridge's pier tops over the parapet (F3).
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {CALTON_CRAG,caltonBushGlsl} from '../src/waverley-city-monuments.ts';
import {NORTH_BRIDGE,NORTH_PIER} from '../src/waverley-frontage-bridges.ts';
import {NB_PIER_TOP_W55,WAVERLEY_W55_CRAG} from '../src/waverley-rockpier-w55.ts';
import {rgb} from '../src/materials.ts';

const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());

test('W55 C4: the crag\'s scrub is a ragged noise cover, not one round bush a cell, and its rock is lit by its own relief',()=>{
 const g=caltonBushGlsl('nz','0.5'),bush=g.slice(g.indexOf('vec4 caltonBush('),g.indexOf('float cragFractureW55'));
 assert.ok(bush.length>200);
 assert.ok(!/for \(|atan\(|length\( d \)/.test(bush),'no cell loop, no round outline');
 assert.match(bush,/smoothstep\( th - [\d.]+, th \+ [\d.]+, m \)/);
 assert.match(g,/float cragRockW55\([^}]*e = h - cragFractureW55/);
 // pass 2: every noise in the world's axes (no plane to stretch or swirl), the scrub, bracken and bare rock in zones
 assert.ok(!/nz\( vec3\( uv/.test(bush)&&g.split('nz( q /').length===8,'world noise only: three tuft octaves, the bracken, the tone, two rock octaves');
 const K=WAVERLEY_W55_CRAG;assert.ok(K.bracken.x[1]<=K.nose.x[0]&&K.nose.dark<.8&&K.top.thick>0,'bracken west, bare dark rock east, scrub on top');
 for(const name of ['waverley-calton-crag','waverley-ground-cover']){const m=(scene.group.getObjectByName(name) as THREE.Mesh).material as THREE.Material,sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};
  m.onBeforeCompile(sh as never,undefined as never);assert.match(sh.fragmentShader,/\* ?cragRockW55\( ?v\w+ ?\)/,name);}
 // the tones: R-wv3-d2's rock, MEASURED (52,51,40): blue .78 and red 1.02 of green
 for(const c of CALTON_CRAG.tones){const v=parseInt(c.slice(1),16),r=v>>16,gr=v>>8&255,b=v&255;assert.ok(r/gr<=1.09&&r>=gr&&b/gr>=.72&&b/gr<=.85,c);}
 assert.ok(WAVERLEY_W55_CRAG.scrub.at[0]-WAVERLEY_W55_CRAG.scrub.at[1]>=.2,'the scrub field still gathers it');
});

test('W55 F3: every pier top a cornice, a set-back blocking and a weathered slope, its crown over half the parapet above it',()=>{
 const g=(scene.parts.buildings.getObjectByName('waverley-frontage-structure') as THREE.Mesh).geometry,P=g.getAttribute('position'),N=g.getAttribute('normal'),C=g.getAttribute('color'),c=rgb(NORTH_PIER.capStone);
 const nb=scene.group.getObjectByName('waverley-frontage')!.userData.frontage.northBridge,piers=nb.piers as {vertices:readonly [number,number];caps:{deck:number;crown:number}[]}[];
 assert.equal(piers.length,3);
 for(const pier of piers){assert.equal(pier.caps.length,2);
  for(const cap of pier.caps){assert.ok(cap.crown-cap.deck-NORTH_BRIDGE.parapet>=.5*NORTH_BRIDGE.parapet);
   let slope=0,flat=0;const T=NB_PIER_TOP_W55;
   for(let i=pier.vertices[0];i<pier.vertices[1];i++){if(Math.abs(C.getX(i)-c[0])+Math.abs(C.getY(i)-c[1])+Math.abs(C.getZ(i)-c[2])>1e-4)continue;const y=P.getY(i);
    if(y>cap.crown-T.slope-1e-4&&y<cap.crown+1e-4){if(N.getY(i)>.99)flat++;else if(N.getY(i)>.3)slope++;}}
   assert.ok(slope>=16&&flat>=4,`${slope} slope and ${flat} flat vertices`);}}
});

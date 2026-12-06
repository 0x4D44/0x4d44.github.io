// Waverley wave 30, city (C6, C3; both city baselines on 4a847bfc): the Castle crag's day light toward R-wv3-a's grey-brown and its
// west ramp quieter; the Scott path's join curved on round the bend it meets, in finer chords, with a cut verge (web/src/waverley-city.ts
// CASTLE_BASALT; waverley-city-ground.ts GARDEN_PATHS.verge, GARDEN_PATH_CURVE). Pass 3 withdrew the clefts and the curtains' day stone.
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import * as C from '../src/waverley-city.ts';
import * as G from '../src/waverley-city-ground.ts';

const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const fsOf=(name:string)=>{const m=scene.group.getObjectByName(name) as THREE.Mesh|undefined;assert.ok(m,name);
 const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 (m.material as THREE.Material).onBeforeCompile(sh as never,undefined as never);return sh.fragmentShader;};
const X=(o:unknown)=>o as Record<string,unknown>;
const sunGate='dot( directionalLights[ 0 ].color, vec3( 0.3333 ) )';

test('W30 C6: by day the crag\'s light toward R-wv3-a\'s grey-brown, its turned faces a touch cooler, gated on the sun and the far fade',()=>{
 const B=X(C.CASTLE_BASALT) as {dayTint?:readonly number[];shadeCool?:readonly number[];far:readonly number[]};
 // pass 3 (landing scorer, w30 p2: hue 57 read olive): green over red only a little, blue held down
 assert.ok(B.dayTint&&B.dayTint[1]>B.dayTint[0]&&B.dayTint[1]-B.dayTint[0]<=.05&&B.dayTint[2]<1,'CASTLE_BASALT.dayTint');
 assert.ok(B.shadeCool&&B.shadeCool[2]>B.shadeCool[0],'CASTLE_BASALT.shadeCool');
 for(const name of ['waverley-castle-crag','waverley-ground-cover']){const fs=fsOf(name),i=fs.indexOf('vec3 dayTint = ');
  assert.ok(i>0,`${name}: the day tint`);const line=fs.slice(i,fs.indexOf('\n',i));
  assert.ok(line.includes(B.dayTint.map(v=>v.toFixed(3)).join(', '))&&line.includes(sunGate)&&line.includes('awayK')&&line.includes(`smoothstep( ${B.far[0].toFixed(1)}, ${B.far[1].toFixed(1)}, length(`),`${name}: by day, near only`);
  assert.ok(fs.includes('reflectedLight.directDiffuse *= dayTint;')&&fs.includes('reflectedLight.indirectDiffuse *= dayTint;'),name);}
});

test('W30 C6: the west ramp near the rock beside it; pass 3 withdrew the painted clefts, keeping BASE\'s ledges and the walls\' stone',()=>{
 const B=X(C.CASTLE_BASALT) as {ramp:{joint:number;amp:number};scrub:{topRock:number};lip:number;grade:number;away:{k:number}};
 assert.ok(B.ramp.joint>=.75&&B.ramp.amp<=.15&&B.scrub.topRock>=.8,'the ramp (city s1: a dark striped facet plate)');
 // pass 3 (landing scorer, w30 p2: the clefts read as paint and BASE's stepped light ledges smeared): BASE's lips, grade and shade
 assert.ok(B.lip===.3&&B.grade===.15&&B.away.k===.55,'BASE ledges');
 for(const name of ['waverley-castle-crag','waverley-ground-cover']){const fs=fsOf(name);assert.ok(!fs.includes('castleBasaltGully'),`${name}: no painted clefts`);}
 assert.equal(X(C.CASTLE_RUBBLE_FACE).day,undefined,'the curtains keep BASE\'s stone (pass 2\'s grey split them from the ranges)');
});

test('W30 C3: the Scott path\'s join runs on round the bend at (-112, -38) in fine chords; corners in chords by their turn; a cut verge',()=>{
 const segs=G.gardenPathSegments();assert.ok(segs.length<=96,`${segs.length} segments (the W22/W27 cap)`);
 const J=G.GARDEN_PATH_CURVE.join as {steps:number;fine?:number;per?:number;radius:number};assert.ok(J.fine&&J.fine>J.steps&&J.per,'GARDEN_PATH_CURVE.join.fine');
 // the join's far end lies on the bent-on segment toward (-116, -58), past the bend
 const onNext=(x:number,z:number)=>{const ax=-112,az=-38,dx=-4,dz=-20,l=Math.hypot(dx,dz),t=((x-ax)*dx+(z-az)*dz)/l;return t>3&&t<J.radius&&Math.abs((x-ax)*dz-(z-az)*dx)/l<1e-6;};
 const near=(x:number,z:number)=>Math.hypot(x+112,z+38)<=J.radius+1;
 const chain=segs.filter(([ax,az,bx,bz])=>near(ax,az)&&near(bx,bz)&&Math.hypot(bx-ax,bz-az)<4);
 assert.ok(segs.some(([,,bx,bz])=>onNext(bx,bz)),'the curve ends past the bend');
 assert.ok(chain.length>=5,`${chain.length} short chords by the join`);
 const P=G.GARDEN_PATHS as unknown as {verge?:{width:number;tone:readonly number[]};half:number};assert.ok(P.verge&&P.verge.width>0&&P.verge.tone.every(v=>v<1),'GARDEN_PATHS.verge');
 const fs=fsOf('waverley-ground-cover');
 assert.ok(fs.includes(`gpVerge = ( 1.0 - smoothstep( ${(P.half+P.verge.width/2).toFixed(3)} - gpW, ${(P.half+P.verge.width).toFixed(3)} + gpW, gpD ) ) * ( 1.0 - gpOn );`),'the verge outside the path');
 assert.ok(fs.indexOf('diffuseColor.rgb *= mix( vec3( 1.0 ), vec3( '+P.verge.tone.map(v=>v.toFixed(3)).join(', ')+' ), gpVerge );')>0,'the verge darkened');
});

// Waverley wave 30, city (C6, C3; both city baselines on 4a847bfc): the Castle crag's day light toward R-wv3-a's hue with cooler shade,
// deep clefts, broken shelf lips and a quieter west ramp; the curtains greyer by day with a darker weathered foot; the Scott path's join
// curved on round the bend it meets, in finer chords, with a cut verge (web/src/waverley-city.ts CASTLE_BASALT, CASTLE_RUBBLE_FACE.day;
// waverley-city-ground.ts GARDEN_PATHS.verge, GARDEN_PATH_CURVE).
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

test('W30 C6: by day the crag\'s light toward R-wv3-a\'s hue (less red, less blue) and its turned faces cooler, gated on the sun',()=>{
 const B=X(C.CASTLE_BASALT) as {dayTint?:readonly number[];shadeCool?:readonly number[]};
 assert.ok(B.dayTint&&B.dayTint[1]>B.dayTint[0]&&B.dayTint[0]<1&&B.dayTint[2]<1,'CASTLE_BASALT.dayTint');
 assert.ok(B.shadeCool&&B.shadeCool[2]>B.shadeCool[0],'CASTLE_BASALT.shadeCool');
 for(const name of ['waverley-castle-crag','waverley-ground-cover']){const fs=fsOf(name),i=fs.indexOf('vec3 dayTint = ');
  assert.ok(i>0,`${name}: the day tint`);const line=fs.slice(i,fs.indexOf('\n',i));
  assert.ok(line.includes(B.dayTint.map(v=>v.toFixed(2)).join(', '))&&line.includes(sunGate)&&line.includes('awayK'),`${name}: by day, cooler on the turned faces`);
  assert.ok(fs.includes('reflectedLight.directDiffuse *= dayTint;')&&fs.includes('reflectedLight.indirectDiffuse *= dayTint;'),name);}
});

test('W30 C6: deep clefts on the steep faces, kept out of the fill and faded far off; the shelves\' lips quieter and broken; the west ramp near the rock',()=>{
 const B=X(C.CASTLE_BASALT) as {gully?:{cell:number;width:readonly number[];tone:number;toneHi:number;east:number};lip:number;grade:number;lipBreak?:number;ramp:{joint:number;amp:number};scrub:{topRock:number};far:readonly number[]};
 assert.ok(B.gully&&B.gully.cell>=8&&B.gully.tone<=.35&&B.gully.width[1]*B.gully.cell>=1.5,'CASTLE_BASALT.gully: a cleft some metres wide every few columns, dark');
 assert.ok(B.lip<=.15&&B.grade<=.06&&B.lipBreak,'quieter lips and grade');
 assert.ok(B.ramp.joint>=.75&&B.ramp.amp<=.15&&B.scrub.topRock>=.8,'the ramp near the rock beside it');
 for(const name of ['waverley-castle-crag','waverley-ground-cover']){const fs=fsOf(name);
  assert.ok(fs.includes('float castleBasaltGully( float u, float y )'),`${name}: the cleft`);
  assert.ok(fs.includes(`float gully = steepK*( 1.0 - smoothstep( ${B.far[0].toFixed(1)}, ${B.far[1].toFixed(1)}, length( w - cameraPosition ) ) )*`),`${name}: steep faces, near only`);
  assert.ok(fs.includes(`rock *= mix( 1.0, mix( ${B.gully.tone.toFixed(2)}, ${B.gully.toneHi.toFixed(2)}, castleBasaltNoise(`)&&fs.includes('max( max( c.y, rec ), gully )'),`${name}: dark, its core varying, and unlit`);
  // pass 2 (landing scorer, w30 p1: parallel-sided bars with rounded tops; a bar on the slab under the west curtain): tapered, ragged, not on the slab
  assert.ok(fs.includes(')*on, 1e-4 );')&&fs.includes('gd += 0.6*gw*( castleBasaltNoise('),`${name}: each cleft tapers to its run's ends, its edge ragged`);
  assert.ok(fs.includes(`gully *= 1.0 - smoothstep( ${(B.gully.east-4).toFixed(1)}, ${(B.gully.east+4).toFixed(1)}, w.x );`)&&B.gully.east<-590,`${name}: none on the slab`);
  assert.ok(fs.includes(`lip *= smoothstep( 0.0, 0.35, min( cf, 1.0 - cf ) )*smoothstep( 0.35, 0.65, castleBasaltNoise( vec3( u/${B.lipBreak.toFixed(2)},`),`${name}: lips eased and broken`);}
});

test('W30 C6/C1: by day the curtains greyer, darker down to a weathered foot; the night unchanged (gated on the sun, vColor guarded)',()=>{
 const D=(X(C.CASTLE_RUBBLE_FACE).day) as {tint:readonly number[];top:number;foot:number;at:readonly number[]}|undefined;
 assert.ok(D&&D.foot<.8&&D.top>1&&D.tint[2]>D.tint[0]&&D.at[0]<D.at[1],'CASTLE_RUBBLE_FACE.day');
 const fs=fsOf('waverley-city-monuments'),b=fs.split('// castle-rubble-begin')[1]?.split('// castle-rubble-end')[0];assert.ok(b,'the rubble');
 const i=b.indexOf('#if NUM_DIR_LIGHTS > 0 && ( defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) )');assert.ok(i>0,'guarded');
 const day=b.slice(i,b.indexOf('#endif',i));
 assert.ok(day.includes('vColor.rgb')&&day.includes(`smoothstep(${C.CASTLE_BASALT.sunGate[0].toFixed(2)},${C.CASTLE_BASALT.sunGate[1].toFixed(2)},dot(directionalLights[ 0 ].color,vec3(0.3333)))`),'by day, from the vertex grade');
 assert.ok(day.includes(`mix(${D.top.toFixed(3)},${D.foot.toFixed(3)},footK)`),'top to foot');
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

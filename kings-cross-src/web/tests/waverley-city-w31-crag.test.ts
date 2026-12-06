// Waverley wave 31, city (C6, C1): the Castle crag by tone only - a darker, warmer basalt than 9f1ab05b's pale cool grey, its
// shelves' lips and undercuts broken into ledges of varied length and weight (no repeated pale stamps), and by night a flood graded
// from the wall foot down the rock (web/src/waverley-city.ts CASTLE_BASALT.tone/.stamp; web/src/waverley-night.ts CASTLE_NIGHT_ROCK).
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import * as C from '../src/waverley-city.ts';
import * as N from '../src/waverley-night.ts';
import {lightWaverleyNight} from '../src/station-weather.ts';

const scene=buildWaverleyScene({lighting:false});
after(()=>scene.dispose());
const compile=(m:THREE.Material)=>{const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 m.onBeforeCompile(sh as never,undefined as never);return sh.fragmentShader;};
const fsOf=(g:THREE.Object3D,name:string)=>{const m=g.getObjectByName(name) as THREE.Mesh|undefined;assert.ok(m,name);return compile(m.material as THREE.Material);};
type Stamp={start:number;len:readonly number[];k:readonly number[];edge:number};
const B=C.CASTLE_BASALT as unknown as {tone:readonly number[];stamp?:Stamp};
const R=N.CASTLE_NIGHT_ROCK as unknown as {crest?:readonly number[];below?:number};

test('W31 C6: the basalt darker and warmer than 9f1ab05b\'s (110,107,104), by tone only',()=>{
 const [r,g,b]=B.tone,l=.2126*r+.7152*g+.0722*b;
 assert.ok(l<=.88*107.4&&l>=84,`albedo luma ${l.toFixed(1)}: about 15-25 levels under BASE's lit rock, within the W24 floor`);
 assert.ok(r-b>=10&&r>=g&&g>=b,`warmer grey-brown: red over blue ${r-b} (BASE 6)`);
 for(const name of ['waverley-castle-crag','waverley-ground-cover'])assert.ok(!/gully|cleftPaint|dayTint/.test(fsOf(scene.group,name)),`${name}: no painted clefts or tint (wave 30's withdrawals)`);
});

test('W31 C6 (city s1): the shelves\' lips and undercuts run part of a column, varied in weight - no repeated stamps',()=>{
 const S=B.stamp;assert.ok(S,'CASTLE_BASALT.stamp');
 assert.ok(S.start>0&&S.len[0]<S.len[1]&&S.len[1]<=1&&S.k[0]<.5&&S.k[1]===1,'varied start, length and weight');
 assert.ok(S.edge>0&&S.edge<=.1,'crisp ends, not smeared');
 const fs=fsOf(scene.group,'waverley-castle-crag');
 assert.match(fs,/float stamp = mix\( [\d.]+, [\d.]+, castleBasaltHash\( vec3\( ci, bi, 5\.9 \) \) \)\*smoothstep\( stampA, /);
 assert.match(fs,/ lip \*= stamp;\n under \*= stamp;\n/,'both the lip and its undercut');
 assert.ok(fs.indexOf('under *= stamp;')<fs.indexOf('float shelf = 1.0 + aaY*steepK*keep*'),'before the shelf is drawn');
});

test('W31 C6 night: the rock\'s flood brightest at the wall foot, falling down the face; night only',()=>{
 assert.ok(R.crest&&R.below!==undefined&&R.below<=.7&&R.crest[0]>=50&&R.crest[1]-R.crest[0]>=10,'CASTLE_NIGHT_ROCK.crest/.below');
 const line=`castleFall *= mix(${R.below!.toFixed(2)},1.0,smoothstep(${R.crest![0]!.toFixed(1)},${R.crest![1]!.toFixed(1)},vStationLampWorld.y));`;
 assert.ok(!fsOf(scene.group,'waverley-castle-crag').includes(line),'not in the day program');
 const local=buildWaverleyScene({lighting:false}),undo=lightWaverleyNight(local.group,.6),glow=N.createWaverleyGlow(local.group);glow.setLevel(1);
 try{for(const name of N.CASTLE_NIGHT_ROCK.names){if(!local.group.getObjectByName(name))continue;assert.ok(fsOf(local.group,name).includes(line),`${name}: graded from the wall foot`);}
  for(const name of ['waverley-city-monuments','waverley-building-walls'])assert.ok(!fsOf(local.group,name).includes(line),`${name} keeps its wash`);}
 finally{glow.dispose?.();undo?.();local.dispose();}
});

// Wave 42, platform toes and deck (station baselines e20b453b s1 and s2, S3): the Mound ramps' toes blunt, not knife-thin; the deck
// repaired, trodden and stained (waverley-toes-w42.ts).
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import {waverleyStationPlan,WAVERLEY_STRUCTURE} from '../src/waverley-station-structure.ts';
import {WAVERLEY_LEVELS} from '../src/waverley-mesh.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {WAVERLEY_W42_DECK,WAVERLEY_W42_TOES} from '../src/waverley-toes-w42.ts';

const data=unpackWaverleyScene(dataFile as never),roof=waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID)!)!;
const plan=waverleyStationPlan(data,roof,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS),ramps=plan.ramps??[];
const d=(p:readonly number[],q:readonly number[])=>Math.hypot(q[0]-p[0],q[1]-p[1]);

test('W42 S3 1: the Mound ramps end in a blunt toe (R-wv2-b), the long runs kept',()=>{
 const rise=WAVERLEY_LEVELS.platform-WAVERLEY_LEVELS.ground,mound=ramps.filter(r=>r[0][0]<-120);
 assert.ok(WAVERLEY_W42_TOES.taper<=.3,'drawn in by a quarter or so, not wave 41\'s .55');
 assert.ok(mound.length>=5,`${mound.length} Mound ramps`);
 const ratio=mound.map(([a,b,b2,a2])=>d(a2,b2)/d(a,b)),runs=mound.map(([a,b,b2,a2])=>d([(a[0]+b[0])/2,(a[1]+b[1])/2],[(a2[0]+b2[0])/2,(a2[1]+b2[1])/2]));
 assert.ok(ratio.every(r=>r>=.42)&&ratio.filter(r=>r>=.6).length>=3,`toes ${ratio.map(r=>r.toFixed(2)).join(', ')} of the head (wave 41: 0.30-0.45)`);
 assert.ok(runs.filter(r=>r>=15*rise-1e-6).length>=mound.length-2,`the runs kept long: ${runs.map(r=>r.toFixed(1)).join(', ')}`);
 assert.ok(ramps.length>=12&&ramps.every(([a,b,b2,a2])=>d(a2,b2)>=WAVERLEY_STRUCTURE.rampMin-1e-6&&d(a2,b2)<=d(a,b)+1e-6),'none lost, none wider at the foot');
});

test('W42 S3 2: the deck carries squared repairs, a trodden band and stained joints, on the level deck, near and mid field, day and night',()=>{
 const scene=buildWaverleyScene({lighting:false}),glow=createWaverleyGlow(scene.group);after(()=>{glow.dispose();scene.dispose();});
 const m=(scene.group.getObjectByName('waverley-platform-surfaces') as THREE.Mesh).material as THREE.Material;
 for(const level of [0,1]){glow.setLevel(level);
  const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
  m.onBeforeCompile(t,undefined as never);glow.setLevel(0);const fs=t.fragmentShader;
  assert.ok(fs.indexOf('waverley-w42-deck-begin')>fs.indexOf('waverley-w39-deck-end')&&fs.indexOf('waverley-w39-deck-end')>0,`after wave 39's deck (level ${level})`);
  assert.ok(fs.includes('if (edgeD < coperD) waverleyW42EdgeDir = ab;')&&fs.indexOf('waverleyW42CoperD = coperD;')>0&&fs.indexOf('waverleyW42CoperD = coperD;')<fs.indexOf('waverley-w42-deck-begin'),'the track-edge distance handed on from the flag wear');
  assert.ok(fs.includes('w42Level')&&fs.includes('w42Seam')&&fs.includes('w42Walk')&&fs.includes('w42Line'),'repairs with a seam, the band, the joints');}
 const D=WAVERLEY_W42_DECK;
 assert.ok(D.patch.size[0][0]>=1.2&&D.patch.size[1][0]>=.8,'repairs a metre or more: they read at native size, not as speckle');
 assert.ok(D.patch.darkTone[0]>=.8&&D.patch.paleTone[1]<=1.1&&D.walk.dark<=.1&&D.joint.dark<=.15,'subtle, not paint');
 assert.ok(D.far[1]<=.25,'gone at distance (fine patterns at distance read as noise)');
 assert.ok(D.patch.inboard>=.9&&D.joint.pitch>0,'behind the coper and tactile strip; joints parallel to the edge');
 assert.ok(D.walk.band[0]>2.5,'the band inboard of the guidance line (wave 28: 2.27 m), not over it');
});

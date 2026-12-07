// Wave 41, platforms (station baselines 9aad319c s1 and s2, S3): the Mound ramps longer and tapering (waverley-platforms-w41.ts).
import assert from 'node:assert/strict';
import test from 'node:test';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import {waverleyStationPlan,WAVERLEY_EDGE_BANDS,WAVERLEY_STRUCTURE} from '../src/waverley-station-structure.ts';
import {WAVERLEY_LEVELS} from '../src/waverley-mesh.ts';
import {w41FootOffset} from '../src/waverley-platforms-w41.ts';
import {WAVERLEY_W42_TOES} from '../src/waverley-toes-w42.ts';

const data=unpackWaverleyScene(dataFile as never),roof=waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID)!)!;
const plan=waverleyStationPlan(data,roof,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS),ramps=plan.ramps??[];
const d=(p:readonly number[],q:readonly number[])=>Math.hypot(q[0]-p[0],q[1]-p[1]);

test('W41 S3 1: the end ramps run long and taper to the toe (R-wv2-b), none lost; the Mound ramps 1 in 15 or longer, each foot drawn in to (1 - taper) of its head or rampMin',()=>{
 assert.ok(ramps.length>=12,`${ramps.length} end ramps (BASE's 1 in 8 laid 12)`);
 const L8=(WAVERLEY_LEVELS.platform-WAVERLEY_LEVELS.ground)*WAVERLEY_STRUCTURE.rampGrade;
 const runs=ramps.map(([a,b,b2,a2])=>d([(a[0]+b[0])/2,(a[1]+b[1])/2],[(a2[0]+b2[0])/2,(a2[1]+b2[1])/2]));
 assert.ok(runs.reduce((s,r)=>s+r,0)/runs.length>=2*L8,`mean run ${(runs.reduce((s,r)=>s+r,0)/runs.length).toFixed(1)} m, at least twice 1 in 8's ${L8.toFixed(1)} m`);
 const west=ramps.map((r,i)=>[r,runs[i]] as const).filter(([r])=>r[0][0]<-50);
 assert.ok(west.length>=5&&west.filter(([,run])=>run>=15*(WAVERLEY_LEVELS.platform-WAVERLEY_LEVELS.ground)-1e-6).length>=west.length-1,`the Mound ramps long: ${west.map(([,r])=>r.toFixed(1)).join(', ')}`);
 // Re-pinned in wave 42 (waverley-toes-w42.ts, station baseline e20b453b s1: wave 41's .55 left "knife-thin wedges" at the toes): the
 // foot drawn in by WAVERLEY_W42_TOES.taper, which replaces wave 41's in waverleyPlatformRamps; same assertion and tolerance.
 for(const [a,b,b2,a2]of ramps)assert.ok(d(a2,b2)<=Math.max((1-WAVERLEY_W42_TOES.taper)*d(a,b),WAVERLEY_STRUCTURE.rampMin+.01)+1e-6,`the foot ${d(a2,b2).toFixed(2)} m tapers from the head's ${d(a,b).toFixed(2)} m`);
});

test('W41 S3 1 (pass 3): the two flanks\' warning strips close in with a tapering ramp and never cross at its foot',()=>{
 const w=WAVERLEY_EDGE_BANDS[1];let n=0;
 for(const [a,b,b2,a2]of ramps){const head=d(a,b),foot=d(a2,b2);if(head<w.to*2+.2)continue;n++;
  assert.ok(2*w41FootOffset(head,foot,w.to)<foot-.05,`foot ${foot.toFixed(2)} m: the strips ${w41FootOffset(head,foot,w.from).toFixed(2)}-${w41FootOffset(head,foot,w.to).toFixed(2)} m in from each flank stay apart`);
  assert.ok(Math.abs(w41FootOffset(head,foot,w.from)/w.from-Math.min(1,foot/head))<1e-9,'in step with the width');}
 assert.ok(n>=8,`${n} ramps carry both strips`);
});

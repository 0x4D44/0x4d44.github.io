// Waverley wave 50, the footbridge gussets (S6) and the column pedestal (S2); both 9fbd9a3b station baselines (waverley-gussets-w50.ts).
import test from 'node:test';
import assert from 'node:assert/strict';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {WAVERLEY_LEVELS} from '../src/waverley-mesh.ts';
import {waverleyFootbridges} from '../src/waverley-footbridges.ts';
import {waverleyW44Gusset,WAVERLEY_W44_GUSSETS,WAVERLEY_W44_PLATE_U} from '../src/waverley-footbridge-w44.ts';
import {waverleyW50Near,WAVERLEY_W50_BASE_SPREAD} from '../src/waverley-gussets-w50.ts';
import {WAVERLEY_STRUCTURE,WAVERLEY_W14_PEDESTAL} from '../src/waverley-station-structure.ts';

const flat={rangeUnder:()=>({min:WAVERLEY_LEVELS.ground,max:WAVERLEY_LEVELS.ground,mean:WAVERLEY_LEVELS.ground})};
/** The ironwork on 9fbd9a3b on this flat ground (MEASURED); this item adds no triangle (brief: up to 1,500). */
// re-pinned wave 55 (deliberately; owner ruling 2026-12-29: the glazed walkway comes out; MEASURED): the enclosed span and its two lifts were 3,853 triangles of this draw; the bounds move down by exactly that
const W55_SPAN=3853;
const BASE_PAINT=26525-W55_SPAN;
const area=(p:{foot:number;head:number;rise:number})=>(p.foot+p.head)*p.rise;

test('W50 S6: the gussets grade by size, large beside each bearing and small mid-span, no triangle added',()=>{
 const P=WAVERLEY_W44_GUSSETS.plates;
 // the plate next to a bearing at least four times the mid-span plates' area, the bearing post larger still
 for(const k of [0,1])assert.ok(area(P[2])>=4*area(P[k]),`large ${area(P[2]).toFixed(3)} vs plate ${k} ${area(P[k]).toFixed(3)} m2`);
 assert.ok(area(P[3])>area(P[2]),'the bearing post the largest');
 // distance in panels from the nearest bearing: a column at 5, the ends at 0 and 10
 const bear=Array.from({length:11},(_,i)=>i===0||i===5||i===10);
 assert.deepEqual(waverleyW50Near(bear),[0,1,2,2,1,0,1,2,2,1,0]);
 const pick=(up:boolean)=>waverleyW50Near(bear).map((d,i)=>waverleyW44Gusset(i,10,up,[0,0],bear[i],7,false,d).variant);
 assert.deepEqual(pick(false),[3,2,1,1,2,3,2,1,1,2,3],'bottom chord: bearing, large, slim mid-span');
 assert.deepEqual(pick(true),[3,2,0,0,2,3,2,0,0,2,3],'top chord: bearing, large, small mid-span');
 // on the built bridge every plate shows, the large and bearing plates on the panel points next to and over the columns
 const {paint}=waverleyFootbridges({data:unpackWaverleyScene(dataFile as never),ground:flat} as never),U=WAVERLEY_W44_PLATE_U,count=[0,0,0,0];
 for(let i=0;i<paint.count;i++){const v=paint.uvs[2*i+1]!,u=paint.uvs[2*i]!;if(v<101||v>=105)continue;count[Math.floor((u-(U.base-1))/U.step)]!++;}
 const all=count.reduce((a,b)=>a+b,0);
 assert.ok(all>4000,`${all} plate corners`);
 for(let k=0;k<4;k++)assert.ok(count[k]!>=.1*all,`plate ${k}: ${count[k]} of ${all} corners`);
 assert.equal(paint.triangles,BASE_PAINT,`${paint.triangles} ironwork triangles`);
});

test('W50 S2: the pedestal slimmer (widest under 1.8 shaft widths, R-wv1-b about 1.6-1.7), its die straight, heights kept',()=>{
 const P=WAVERLEY_W14_PEDESTAL.profile,shaft=2*WAVERLEY_STRUCTURE.shaftRadius,widest=Math.max(...P.map(p=>p[1]));
 assert.ok(2*widest/shaft<=WAVERLEY_W50_BASE_SPREAD,`base ${(2*widest/shaft).toFixed(2)} shaft widths across (9fbd9a3b 1.94)`);
 // the die from its foot (0.36 m) to the collar (0.82 m) within 0.005 m of straight (9fbd9a3b tapered 0.015)
 const foot=P.find(p=>Math.abs(p[0]-.36)<1e-9)![1],head=P.find(p=>Math.abs(p[0]-.82)<1e-9)![1];
 assert.ok(Math.abs(foot-head)<=.005,`die ${foot} -> ${head}`);
 // the cornice's flare out of the neck no more than 0.025 m (9fbd9a3b 0.048, a cup)
 const neck=P.find(p=>Math.abs(p[0]-.95)<1e-9)![1],lip=P.find(p=>Math.abs(p[0]-1.16)<1e-9)![1];
 assert.ok(lip-neck<=.025&&lip-neck>0,`cornice ${(lip-neck).toFixed(3)} m out of the neck`);
});

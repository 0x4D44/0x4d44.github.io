// Waverley wave 45, the footbridge (S6; both 6e336ca8 station baselines, wv-footbridge-p11): plated bearing posts that give the gussets a
// rhythm at native size, and an open X in the stair spur's stub where its one panel had closed into a plated box.
import test from 'node:test';
import assert from 'node:assert/strict';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {WAVERLEY_LEVELS} from '../src/waverley-mesh.ts';
import {footbridgeIronMaterial,waverleyFootbridges,WAVERLEY_FOOTBRIDGE,WAVERLEY_FOOTBRIDGE_DECKS} from '../src/waverley-footbridges.ts';
import {waverleyW44Gusset,WAVERLEY_W44_GUSSETS,WAVERLEY_W44_PLATE_U} from '../src/waverley-footbridge-w44.ts';

const flat={rangeUnder:()=>({min:WAVERLEY_LEVELS.ground,max:WAVERLEY_LEVELS.ground,mean:WAVERLEY_LEVELS.ground})};
const built=waverleyFootbridges({data:unpackWaverleyScene(dataFile as never),ground:flat} as never),F=WAVERLEY_FOOTBRIDGE;
/** The ironwork on 6e336ca8 on this flat ground (MEASURED); the wave's allocation is 600 triangles (brief), this item uses none. */
// Re-pinned wave 47 footbridge (deliberately, the same exact form): the globe hangers (+4 a lamp, 78 lamps), the end posts' moulded caps
// and the free spurs' arched stub heads (waverley-footbridge-w47.ts) add 576 MEASURED, inside wave 47's +1,500 allocation (brief); 25,853 before.
// Wave 47 pass 2: the arched heads full spandrel plates (segmental arch, +96 MEASURED; the hangers unchanged in count): 26,429 -> 26,525.
// re-pinned wave 55 (deliberately; owner ruling 2026-12-29: the glazed walkway comes out; MEASURED): the enclosed span and its two lifts were 3,853 triangles of this draw; the bounds move down by exactly that
const W55_SPAN=3853;
const BASE_PAINT=26525-W55_SPAN;

test('W45 S6 gap 2: the bearing plates over the columns meet chord to chord, a plated post among the working plates',()=>{
 const P=WAVERLEY_W44_GUSSETS.plates,clear=F.girder-2*F.chord;
 // top and bottom bearing plates meet at mid-depth (no gap that would show the vertical, no overlap that would z-fight)
 assert.ok(Math.abs(2*P[3].rise-clear)<1e-6,`bearing plates ${P[3].rise} m each, ${clear.toFixed(2)} m between the chords`);
 // the post is the tallest plate by a clear margin, so it reads as a different thing, not a fourth size of the same plate
 for(let k=0;k<3;k++)assert.ok(P[3].rise>=1.4*P[k].rise,`bearing ${P[3].rise} vs plate ${k} ${P[k].rise}`);
 // pass 2: a waist 15-20 px across at the post over platform 11's column (about 87 px a metre there, MEASURED on the p1 capture), so the
 // night balustrade shows either side; the stiffener inside it; and no shadow line where the two plates' heads meet (it read as a seam)
 assert.ok(2*P[3].head*87>=15&&2*P[3].head*87<=20&&P[3].head>WAVERLEY_W44_GUSSETS.stiff,`waist ${(2*P[3].head).toFixed(2)} m`);
 const m=footbridgeIronMaterial(),sh={uniforms:{},fragmentShader:'#include <common>\n#include <emissivemap_fragment>\n#include <lights_fragment_end>',vertexShader:'#include <common>\n#include <uv_vertex>'};
 m.onBeforeCompile(sh as never,undefined as never);m.dispose();
 assert.ok(sh.fragmentShader.includes('w44v > 2.5 ? 9.0 : rise - gp.y'),'the bearing plates\' meeting heads carry no edge shadow');
 // a column under a panel point mid-run still takes it, on both chords
 for(const up of [false,true])assert.equal(waverleyW44Gusset(10,20,up,[0,0],true,7).variant,3);
});

test('W45 S6 gap 1: the stair spur\'s stub (way/380552929) takes working plates, not four bearing plates, inside the allocation',()=>{
 const {paint}=built,U=WAVERLEY_W44_PLATE_U,spur=WAVERLEY_FOOTBRIDGE_DECKS.find(d=>d.id==='way/380552929')!,[q,e]=spur.path as [[number,number],[number,number]];
 // the stub: the spur's line from the main deck's edge to its end; its two girders' faces, the spur's half-width either side
 const l=Math.hypot(e[0]-q[0],e[1]-q[1]),d=[(e[0]-q[0])/l,(e[1]-q[1])/l] as const,start=F.main/2-.05;
 assert.ok(l-start<F.panel,`the stub is ${(l-start).toFixed(2)} m, under one panel`);
 const seen=[0,0,0,0];
 for(let i=0;i<paint.count;i++){const v=paint.uvs[2*i+1]!,u=paint.uvs[2*i]!;if(v<101||v>=105)continue;
  const x=paint.positions[3*i]!-q[0],z=paint.positions[3*i+2]!-q[1],along=x*d[0]+z*d[1],across=Math.abs(-x*d[1]+z*d[0]);
  if(along<start-.05||along>l+.1||Math.abs(across-F.spur/2)>.2)continue;
  seen[Math.floor((u-(U.base-1))/U.step)]!++;}
 assert.ok(seen[0]!>=16,`${seen[0]} working plate corners on the stub (two girders, two chords, two faces)`);
 assert.equal(seen[3],0,'no bearing plate on the stub');
 assert.equal(paint.triangles,BASE_PAINT,`${paint.triangles} ironwork triangles`);
});

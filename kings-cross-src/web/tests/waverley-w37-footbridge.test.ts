// Waverley wave 37, the footbridge (S6; both af54d1be station baselines, wv-footbridge-p11): end posts and a portal where a spur ends free,
// modest plates on the truss, and a lift case that reads as glass round a lit car.
import test from 'node:test';
import assert from 'node:assert/strict';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {WAVERLEY_LEVELS} from '../src/waverley-mesh.ts';
import {caseGlassMaterial,footbridgeIronMaterial,waverleyFootbridges,WAVERLEY_FOOTBRIDGE,WAVERLEY_FOOTBRIDGE_DECKS,WAVERLEY_W35_CASE,WAVERLEY_W35_TRUSS,WAVERLEY_W37_CASE,WAVERLEY_W37_END,WAVERLEY_W37_PLATES} from '../src/waverley-footbridges.ts';

const flat={rangeUnder:()=>({min:WAVERLEY_LEVELS.ground,max:WAVERLEY_LEVELS.ground,mean:WAVERLEY_LEVELS.ground})};
const built=waverleyFootbridges({data:unpackWaverleyScene(dataFile as never),ground:flat} as never),F=WAVERLEY_FOOTBRIDGE;
/** Wave 36's ironwork on this flat ground (MEASURED, af54d1be), and the wave's allocation (brief: +200 triangles). */
// re-pinned wave 55 (deliberately; owner ruling 2026-12-29: the glazed walkway comes out; MEASURED): the enclosed span and its two lifts were 3,853 triangles of this draw; the bounds move down by exactly that
const W55_SPAN=3853;
const W36_PAINT=25035-W55_SPAN,ALLOWED=200;
const fragment=(m:{onBeforeCompile:(...a:never[])=>void;dispose:()=>void}):string=>{const sh={uniforms:{},fragmentShader:'#include <common>\n#include <emissivemap_fragment>\n#include <lights_fragment_end>',vertexShader:'#include <common>\n#include <uv_vertex>'};m.onBeforeCompile(sh as never,undefined as never);m.dispose();return sh.fragmentShader;};

test('W37 S6 gap 1: the stair spur (way 380552929) ends on two capped end posts over the chords\' cut ends, inside the allocation',()=>{
 const {paint}=built,top=F.soffit+F.girder,E=WAVERLEY_W37_END,spur=WAVERLEY_FOOTBRIDGE_DECKS.find(d=>d.id==='way/380552929')!,[q,e]=spur.path as [[number,number],[number,number]];
 const l=Math.hypot(e[0]-q[0],e[1]-q[1]),d=[(e[0]-q[0])/l,(e[1]-q[1])/l],nl=[d[1]!,-d[0]!];
 for(const sgn of [1,-1]){const c=[e[0]+nl[0]!*sgn*F.spur/2-d[0]!*E.back,e[1]+nl[1]!*sgn*F.spur/2-d[1]!*E.back];let lo=Infinity,hi=-Infinity,n=0;
  for(let i=0;i<paint.count;i++){const x=paint.positions[3*i]!,y=paint.positions[3*i+1]!,z=paint.positions[3*i+2]!;
   if(Math.hypot(x-c[0]!,z-c[1]!)>.25||Math.floor(paint.uvs[2*i+1]!)!==Math.round(E.across*100))continue;n++;lo=Math.min(lo,y);hi=Math.max(hi,y);}
  // the post's outer face stands past the chords' cut ends (they end at the deck's end, `back` m out from its centre line)
  assert.ok(E.back<E.along/2&&E.along/2-E.back<.2,'the post spans the cut ends');
  assert.ok(E.foot>0&&F.soffit+F.deck+E.curb-E.portal>F.soffit,'nothing under the soffit (the train envelope)');
  assert.ok(n>=8&&Math.abs(lo-F.soffit-E.foot)<1e-6&&hi>=top+E.above-1e-6&&hi<6.45,`post ${sgn}: ${n} plated corners, ${lo.toFixed(2)}-${hi.toFixed(2)} m`);}
 // Re-pinned wave 44 footbridge (deliberately, the same bound form): the lift landings (waverleyW44Lift, +688 MEASURED) are in this draw,
 // inside wave 44's +1,500 allocation (brief), so the cap is wave 37's plus that allocation.
 assert.ok(paint.triangles>W36_PAINT&&paint.triangles<=W36_PAINT+ALLOWED+1500,`${paint.triangles} ironwork triangles, wave 36 drew ${W36_PAINT}`);
});

test('W37 S6 gap 2: the gusset and crossing plates are modest, with about half the rivets drawn softer',()=>{
 const G=WAVERLEY_W35_TRUSS.gusset,P=WAVERLEY_W37_PLATES,area=(foot:number,head:number,rise:number)=>(foot+head)*rise;
 assert.ok(area(G.foot,G.head,G.rise)<=.55*area(.42,.11,.27),'a gusset about half wave 35\'s');
 assert.ok(WAVERLEY_W35_TRUSS.cross.half<.13&&G.rise<.25,'the crossing plate smaller, the gusset lower');
 // rivets a gusset (one face), the shader's grid: rows every P.row up, columns every P.col across either side, where one fits
 let n=0;for(let r=0;(r+.5)*P.row<G.rise;r++)for(let c=0;c<10;c++){const y=(r+.5)*P.row,x=(c+.5)*P.col;if(x+.03<=G.foot+(G.head-G.foot)*y/G.rise)n+=2;}
 assert.ok(n>=4&&n<=8,`${n} rivets a gusset (wave 35 drew 12)`);
 const s=fragment(footbridgeIronMaterial());
 assert.match(s,new RegExp(`fits \\* ${P.rivetMix.toFixed(3)} \\)`),'gusset rivets softened');
});

test('W37 S6 gap 3: the lift case reads as glass on a dim shaft round a dark car lit inside, and its frame takes the cab\'s light after dark',()=>{
 const V=WAVERLEY_W37_CASE;
 assert.ok(V.far[0]<WAVERLEY_W35_CASE.far[0]&&V.far[1]<WAVERLEY_W35_CASE.far[1]&&V.carTone<WAVERLEY_W35_CASE.carTone,'the shaft and car darker than wave 35\'s');
 const s=fragment(caseGlassMaterial());
 assert.match(s,/totalEmissiveRadiance \+= vec3\( [\d., ]+ \) \* viewCarLit \* \( 1\.0 - uWinNight \);/,'the car lit inside by day only');
 const iron=fragment(footbridgeIronMaterial());
 assert.match(iron,/\* w37Case \* uWinNight \* exp\(/,'the frame\'s light after dark only');
 // the case frames carry their height over the case floor in v (150 + metres), every one of them
 const {paint,plan}=built;let coded=0;
 for(let i=0;i<paint.count;i++){const v=paint.uvs[2*i+1]!;if(v<150||v>=199)continue;coded++;
  const x=paint.positions[3*i]!,z=paint.positions[3*i+2]!,y=paint.positions[3*i+1]!,s=plan.shafts.find(s=>Math.hypot(s.at[0]-x,s.at[1]-z)<2.5);
  assert.ok(s&&Math.abs(v-150-(y-s.y0))<1e-3,`a case frame vertex at ${x.toFixed(1)}, ${z.toFixed(1)}`);}
 assert.ok(coded>200*plan.shafts.length,`${coded} case frame vertices on ${plan.shafts.length} cases`);
});

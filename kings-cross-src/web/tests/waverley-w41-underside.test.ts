// Wave 41, S2 roof from below (station baselines 9aad319c s1 and s2, both: "one small X-and-gusset band repeats in every bay",
// wv-platform-5-west x 0-1280 y 150-300; b and b3 show larger, open riveted trusses): waverley-underside-w41.ts.
import test from 'node:test';
import * as THREE from 'three';
import assert from 'node:assert/strict';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import {addIronProfile,latticeGirder,waverleyStationPlan,waverleyStructureBatches,WAVERLEY_STRUCTURE,WAVERLEY_W8_IRON_UV,WAVERLEY_W21_STEEL} from '../src/waverley-station-structure.ts';
import {Batch} from '../src/materials.ts';
import {w41GutterTruss,WAVERLEY_W41_GUSSET,WAVERLEY_W41_TRUSS} from '../src/waverley-underside-w41.ts';
import {DERIVATIVES,Glsl} from './glsl.ts';

const data=unpackWaverleyScene(dataFile as never),roof=waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID));
const plan=waverleyStationPlan(data,roof,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
const S=WAVERLEY_STRUCTURE,clear=S.gutterGirderDepth-S.chordDepth;

test('W41 S2: a gutter girder is a truss of long panels with ONE diagonal a panel (no crossed X), so the sky shows between',()=>{
 // standalone (the plain branch: box verticals): two chords (8 each), one diagonal a panel (two faces), a vertical at each inner panel point
 for(const x of [-84,0,12,60,204]){const T=w41GutterTruss(x,20,clear),b=new Batch({colored:true,uv:false});
  latticeGirder(b,[x,0],[x,20],S.gutterGirderTop,S.gutterGirderDepth,[1,1,1],20,c=>w41GutterTruss(x,20,c));
  assert.equal(b.triangles,2*8+T.n*4+(T.n-1)*4,`furrow ${x}: ${T.n} panels, one diagonal each`);
  assert.ok(20/T.n>=clear*Math.min(...WAVERLEY_W41_TRUSS.panel)*.85,`panels ${(20/T.n).toFixed(2)} m, longer than the old ${clear.toFixed(2)} m square`);}
 // in the detail every gutter girder takes its furrow's truss: one gusset pair (8 vertices) at each of its panel points, no more
 const {ironwork}=waverleyStructureBatches(plan,{detail:true}),K=WAVERLEY_W21_STEEL.gusset;
 let g=0;for(let i=0;i<ironwork.positions.length/3;i++)if(Math.floor(ironwork.uvs[i*2+1]!)===WAVERLEY_W41_GUSSET.cls)g++;
 const panels=plan.gutters.reduce((n,[x,a,b])=>n+w41GutterTruss(x,Math.abs(b-a),clear).n-1,0);
 assert.ok(panels>100&&g>=panels*8*.95&&g<=panels*8*1.05,`${g} gusset vertices for ${panels} panel points`);
});

test('W41 S2: the bays do not repeat: panel lengths and diagonal runs differ furrow to furrow',()=>{
 const xs=[...new Set(plan.gutters.map(g=>g[0]))].sort((a,b)=>a-b);assert.ok(xs.length>=10,`${xs.length} furrows`);
 const sig=(x:number)=>{const T=w41GutterTruss(x,30,clear);return `${T.n}:${[...Array(T.n).keys()].map(T.diag).join('')}`;};
 const kinds=new Set(xs.map(sig));assert.ok(kinds.size>=3,`${kinds.size} truss patterns over ${xs.length} furrows`);
 let same=0;for(let i=1;i<xs.length;i++)if(sig(xs[i]!)===sig(xs[i-1]!))same++;
 assert.equal(same,0,`${same} of ${xs.length-1} neighbouring bays alike`);
});

test('W41 pass 2: a truss diagonal runs to the node, the chord\'s centre line, not stopping at the chord\'s face (p1 defect: diagonals off the post foot)',()=>{
 const x=0,T=w41GutterTruss(x,20,clear),b=new Batch({colored:true,uv:false}),yb=S.gutterGirderTop-S.gutterGirderDepth+S.chordDepth/2,yt=S.gutterGirderTop-S.chordDepth/2;
 latticeGirder(b,[x,0],[x,20],S.gutterGirderTop,S.gutterGirderDepth,[1,1,1],20,c=>w41GutterTruss(x,20,c));
 // a diagonal's end corners sit about its half-width either side of the node; the chords' own corners are at the centre line +-0.09 m
 let low=0,high=0;for(let i=1;i<b.positions.length;i+=3){const y=b.positions[i]!;if(y>yb-.08&&y<yb-.01)low++;if(y<yt+.08&&y>yt+.01)high++;}
 assert.ok(low>=T.n&&high>=T.n,`${low} diagonal corners under the bottom chord's centre line, ${high} over the top's, ${T.n} panels`);
});

test('W41 pass 2: the post is cut to a flat plate at each chord, tapering into the bar, with two rivet rows across it (R-wv1-b3)',()=>{
 const m=new THREE.MeshLambertMaterial({vertexColors:true});addIronProfile(m);
 const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,{} as THREE.WebGLRenderer);const fs=t.fragmentShader;
 const code=new Glsl('').snippet(fs.split('// waverley-iron-profile-begin')[1]!.split('// waverley-iron-profile-end')[0]!),G=WAVERLEY_W41_GUSSET,K=WAVERLEY_W21_STEEL.gusset,U=WAVERLEY_W8_IRON_UV;
 const run=(u:number,metres:number)=>{DERIVATIVES.width=.002;const vars:Record<string,unknown>={vIronUv:[u,G.cls+U.span*metres/G.post],diffuseColor:[1,1,1,1]};const out=code({vars:vars as never});
  return {k:(vars.diffuseColor as number[])[0]!,cut:out.waverleyIronCut as number};};
 // pass 3 (p2 HOLD: 0.9 m plates read heavy): a quarter of the shortest panel or less, a short taper, and only a truss's own class
 assert.ok(G.plate<=.25*clear*Math.min(...WAVERLEY_W41_TRUSS.panel)+1e-9&&G.high+G.taper<=.25*G.post&&G.tone<1&&(G.cls as number)!==K.cls,'a small, shaded plate on its own class');
 assert.ok(run(G.plate/2-.1,(G.rows[0]+G.rows[1])/2).k<run(0,.3).k*.9,'the plate in a shaded tone beside the post');
 assert.equal(run(G.plate/2-.1,G.high-.02).cut,0,'full width up to the plate\'s top');
 assert.equal(run(G.plate/2-.1,G.high+G.taper+.05).cut,1,'the bar above it');
 assert.equal(run(G.plate/2-.1,.5*G.post).cut,1,'cut at mid-height');
 const head=run(G.pitch/2,G.rows[0]).k,between=run(G.pitch/2,(G.rows[0]+G.rows[1])/2).k,gap=run(0,G.rows[0]).k;
 assert.ok(head<between*.8&&head<gap*.8,`a dark head on the row ${head.toFixed(2)} (between rows ${between.toFixed(2)}, between heads ${gap.toFixed(2)})`);
});

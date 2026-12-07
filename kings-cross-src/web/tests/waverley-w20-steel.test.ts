// Wave 20, station steel and platforms (station baselines 318381d5 s1 and s2, S2 and S3 "what blocks 9"): broader lattice flats and
// Warren webs, a valley gutter at the foot of every fold, and a tone a flag on the paving.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import {addFlagWear,addIronProfile,latticeGirder,waverleyStationPlan,waverleyStructureBatches,WAVERLEY_PAINT,WAVERLEY_W11_WEB_RIVETS,WAVERLEY_STRUCTURE,WAVERLEY_W18_ROOF,WAVERLEY_W20_SLAB_WEAR,WAVERLEY_W20_STEEL,WAVERLEY_W21_STEEL} from '../src/waverley-station-structure.ts';
import {roofHeight} from '../src/waverley-roof.ts';
import {Batch} from '../src/materials.ts';
import {w43GutterTruss} from '../src/waverley-lattice-w43.ts';

const data=unpackWaverleyScene(dataFile as never),roof=waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID));
const plan=waverleyStationPlan(data,roof,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
const S=WAVERLEY_STRUCTURE,T=WAVERLEY_W20_STEEL;

/** The widths of the lattice flats (UV class WAVERLEY_W11_WEB_RIVETS.cls) of a batch: each quad's area over its longest side. */
function flatWidths(b:Batch,keep:(p:readonly number[])=>boolean=()=>true):number[]{
 const p=b.positions,out:number[]=[],cls=WAVERLEY_W11_WEB_RIVETS.cls;
 for(let i=0;i+3<p.length/3;i+=4){if(b.uvs.length&&Math.floor(b.uvs[i*2+1]!)!==cls)continue;
  const v=[0,1,2,3].map(k=>new THREE.Vector3(p[(i+k)*3]!,p[(i+k)*3+1]!,p[(i+k)*3+2]!));if(!v.every(q=>keep([q.x,q.y,q.z])))continue;
  if(Math.max(...v.map(q=>q.y))-Math.min(...v.map(q=>q.y))<.5)continue;// web members only, not the chords' faces
  const area=new THREE.Vector3().subVectors(v[1]!,v[0]!).cross(new THREE.Vector3().subVectors(v[3]!,v[0]!)).length();
  const long=Math.max(v[0]!.distanceTo(v[1]!),v[0]!.distanceTo(v[3]!));out.push(area/long);}
 return out;
}

test('W20 S2: the Waverley gutter girders\' lattice flats and the Warren webs are broad flat bar; the plain (Perth) lattice keeps its 0.08 m (s1 items 1, 3)',()=>{
 assert.ok(T.flat>=1.5*S.latticeDepth&&T.warrenWeb>=T.flat,`flats ${T.flat} m, Warren webs ${T.warrenWeb} m`);
 assert.equal(WAVERLEY_W18_ROOF.warrenWeb,T.warrenWeb,'the Warren webs follow');
 const {ironwork}=waverleyStructureBatches(plan,{detail:true}),[x]=[...plan.gutters].sort((a,b)=>Math.abs(b[2]-b[1])-Math.abs(a[2]-a[1]))[0]!;// the longest
 const w=flatWidths(ironwork,q=>Math.abs(q[0]!-x)<.2&&q[1]!>S.gutterGirderTop-S.gutterGirderDepth-.01);
 // Re-pinned wave 43 (deliberately; station baselines 38ed197f S2, both: one lattice in every bay): a main truss's web flats are
 // WAVERLEY_W43_LATTICE.web x the broad flat (waverley-lattice-w43.ts), so the longest girder's flats are T.flat times its factor; same tolerance.
 const web=T.flat*w43GutterTruss(x,1,1).web;
 assert.ok(w.length>=10&&w.every(v=>Math.abs(v-web)<1e-4||Math.abs(v-S.latticeWidth*.9)<1e-4),`${w.length} flats on the longest gutter girder, ${[...new Set(w.map(v=>v.toFixed(3)))]}`);
 assert.ok(w.some(v=>Math.abs(v-web)<1e-4),'broad');
 // a plain lattice (no detail ironwork being built) keeps the old depth
 const plain=new Batch({colored:true,uv:false});latticeGirder(plain,[0,0],[10,0],S.gutterGirderTop,S.gutterGirderDepth,[1,1,1]);
 const pw=flatWidths(plain,q=>q[1]!<S.gutterGirderTop-S.chordDepth+.05&&q[1]!>S.gutterGirderTop-S.gutterGirderDepth+S.chordDepth-.05);
 assert.ok(pw.length>0&&Math.max(...pw)<T.flat-.01,`plain lattice flats ${Math.max(...pw).toFixed(3)} m`);
});

test('W20 S2: a valley gutter runs along every gutter girder in the detail, under the glazing, in the white iron, clear of the bridges (s1 item 2, R-wv1-b3)',()=>{
 // Re-pinned wave 21 (deliberately; station baselines 8987e54d S2 item 1, both scorers: the box gutter read as a wider plate on the girder,
 // so it is now a trough with sloped sides and a rolled lip, WAVERLEY_W21_STEEL.gutter): its outer edge is the lip's, top/2 + lip from the
 // furrow line, where the box's was width/2; the same run, glazing, paint and cut-out checks at the same tolerances.
 const G={width:2*(WAVERLEY_W21_STEEL.gutter.top/2+WAVERLEY_W21_STEEL.gutter.lip),gap:WAVERLEY_W21_STEEL.gutter.gap},iron=new THREE.Color(WAVERLEY_PAINT.iron),{secondary}=waverleyStructureBatches(plan,{detail:true}),plain=waverleyStructureBatches(plan).secondary;
 const p=secondary.positions,c=secondary.colors,on=(b:Batch,x:number)=>{let k=0,lo=Infinity,hi=-Infinity;for(let i=0;i<b.positions.length;i+=3)if(Math.abs(Math.abs(b.positions[i]!-x)-G.width/2)<1e-6){k++;lo=Math.min(lo,b.positions[i+2]!);hi=Math.max(hi,b.positions[i+2]!);}return {k,len:hi-lo};};
 let drawn=0,run=0,girder=0;
 for(const [x,z0,z1]of plan.gutters){const g=on(secondary,x);if(g.k>=8){drawn++;run+=g.len;}girder+=Math.abs(z1-z0);assert.equal(on(plain,x).k,0,'not in the plain batch');}
 assert.ok(drawn>=plan.gutters.length*.9&&run>=girder*.9,`${drawn} of ${plan.gutters.length} gutters, ${run.toFixed(0)} of ${girder.toFixed(0)} m`);
 for(let i=0;i<p.length/3;i++){const x=p[i*3]!;if(!plan.gutters.some(([gx])=>Math.abs(Math.abs(x-gx)-G.width/2)<1e-6))continue;
  assert.ok(p[i*3+1]!<=roofHeight(x)-G.gap+1e-6,'under the glazing');assert.ok(Math.abs(c[i*3]!-iron.r)<1e-6&&Math.abs(c[i*3+2]!-iron.b)<1e-6,'white iron');
  const q:[number,number]=[x,p[i*3+2]!];assert.ok(!plan.cutouts.some(r=>{let y=false;for(let a=0,b=r.length-1;a<r.length;b=a++)if((r[a]![1]>q[1])!==(r[b]![1]>q[1])&&q[0]<(r[b]![0]-r[a]![0])*(q[1]-r[a]![1])/(r[b]![1]-r[a]![1])+r[a]![0])y=!y;return y;}),'clear of the cut-outs');}
});

const compile=(m:THREE.Material)=>{const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,{} as THREE.WebGLRenderer);return t;};

test('W20 S2: a lattice flat facing north or south (the Warren webs, in the sun) is shaded in the ironwork, guarded where there is no vNormal (s1 item 3)',()=>{
 const m=new THREE.MeshLambertMaterial();addIronProfile(m);
 const fs=compile(m).fragmentShader,block=fs.split('// waverley-iron-profile-end')[1]!.split('// waverley-iron-grime-begin')[0]!;
 assert.doesNotMatch(fs.split('// waverley-iron-profile-begin')[1]!.split('// waverley-iron-profile-end')[0]!,/vNormal/,'outside the profile block (Node tests evaluate it)');
 assert.match(block,/#ifndef FLAT_SHADED\s*\n[^#]*vNormal[^#]*#endif/,'the vNormal line guarded');
 assert.ok(block.includes(`${T.sunFlat.toFixed(4)}`)&&T.sunFlat<.8&&T.sunFlat>.6,'a clear step darker, not black');
});

test('W20 S3: each flag of the paving map takes its own worn or fresh tone, whole flags only, faded at distance (s1/s2 paving, R-wv1-b, b2)',()=>{
 const m=new THREE.MeshLambertMaterial();addFlagWear(m);
 const shader={fragmentShader:THREE.ShaderLib.lambert.fragmentShader,vertexShader:THREE.ShaderLib.lambert.vertexShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(shader,{} as THREE.WebGLRenderer);
 const code=shader.fragmentShader.split('// waverley-flag-wear-begin')[1]!.split('// waverley-flag-wear-end')[0]!;
 assert.match(code,/#ifdef USE_MAP[\s\S]*vMapUv \* vec2\(4\.0, 12\.0\)[\s\S]*#endif/,'keyed on the map\'s flags (4 along, 12 across a tile)');
 assert.match(code,/floor\(slabUv\.x - slabShift\)/,'whole flags, each row shifted as painted');
 assert.match(code,/fwidth\(slabUv/,'faded by the flag\'s size in pixels');
 const W=WAVERLEY_W20_SLAB_WEAR;assert.ok(W.dark<=.12&&W.light<=.06&&W.worn<=.35,'subtle');assert.ok(W.fade[0]<W.fade[1]);
});

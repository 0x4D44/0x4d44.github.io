// Wave 21, station steel (station baselines 8987e54d s1 and s2, S2 items 1-2): the valley gutter as a trough of its own section with a
// rolled lip, gusset plates at the lattice nodes, and the lattice flats shaded as rolled bars.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import {addFlagWear,addIronProfile,latticeGirder,waverleyStationPlan,waverleyStructureBatches,WAVERLEY_PAINT,WAVERLEY_STRUCTURE,WAVERLEY_W8_IRON_UV,WAVERLEY_W11_WEB_RIVETS,WAVERLEY_W20_STEEL,WAVERLEY_W20_SLAB_WEAR,WAVERLEY_W21_SLAB_WEAR,WAVERLEY_W21_STEEL} from '../src/waverley-station-structure.ts';
import {roofHeight} from '../src/waverley-roof.ts';
import {w41GutterTruss,WAVERLEY_W41_GUSSET} from '../src/waverley-underside-w41.ts';
import {Batch} from '../src/materials.ts';
import {DERIVATIVES,Glsl} from './glsl.ts';

const data=unpackWaverleyScene(dataFile as never),roof=waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID));
const plan=waverleyStationPlan(data,roof,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
const S=WAVERLEY_STRUCTURE,K=WAVERLEY_W21_STEEL,U=WAVERLEY_W8_IRON_UV;
const cls=(b:Batch,i:number)=>Math.floor(b.uvs[i*2+1]!);

test('W21 S2: the valley gutter is a trough (sloped sides to a narrower sole, a rolled lip each side), white iron, between the ties and the glass',()=>{
 const G=K.gutter,{secondary}=waverleyStructureBatches(plan,{detail:true}),p=secondary.positions,iron=new THREE.Color(WAVERLEY_PAINT.iron);
 assert.ok(G.bottom<G.top-.2&&G.lip>=.05&&G.depth>=.3,'a U-section, not a plate');
 const seen=new Map<number,number>();
 for(let i=0;i<p.length/3;i++){const c=cls(secondary,i);if(!(G.cls as readonly number[]).includes(c))continue;seen.set(c,(seen.get(c)??0)+1);
  const x=p[i*3]!,y=p[i*3+1]!,g=plan.gutters.find(([gx])=>Math.abs(x-gx)<1)!;assert.ok(g,'on a gutter line');const off=Math.abs(x-g[0]);
  // every trough vertex is on the section: the sole's corners, the mouth, or the lip
  assert.ok([G.bottom/2,G.top/2,G.top/2+G.lip].some(o=>Math.abs(off-o)<1e-6),`off the section at ${off.toFixed(3)}`);
  const top=roofHeight(g[0])-G.gap;
  if(Math.abs(off-G.bottom/2)<1e-6)assert.ok(Math.abs(y-(top-G.depth))<1e-6,'the sole');
  assert.ok(y>=S.gutterGirderTop-S.tieDrop-S.tieDepth-1e-6&&y<roofHeight(x)-S.rafterGap,`between the ties and the glass, ${y.toFixed(3)}`);
  assert.ok(Math.abs(secondary.colors[i*3]!-iron.r)<1e-6&&Math.abs(secondary.colors[i*3+2]!-iron.b)<1e-6,'white iron (W5)');}
 for(const c of G.cls)assert.ok((seen.get(c)??0)>=plan.gutters.length*4*.9,`class ${c}: ${seen.get(c)}`);
 // the sloped sides face out and down; the lip's underside faces down, its face out
 let wallsDown=0,wallsOther=0;for(let i=0;i<p.length/3;i++)if(cls(secondary,i)===G.cls[0])(secondary.normals[i*3+1]!<-.3&&Math.abs(secondary.normals[i*3]!)>.5?wallsDown++:wallsOther++);
 assert.ok(wallsDown>0&&wallsOther===0,'sloped sides face out and down');
 // the plain (Perth) batch has none
 const plain=waverleyStructureBatches(plan).secondary;assert.ok(!plain.uvs.length||[...Array(plain.uvs.length/2).keys()].every(i=>!(G.cls as readonly number[]).includes(cls(plain,i))));
});

test('W21 S2: each lattice vertical in the detail is a gusset-plate quad (no more triangles than the vertical), the plain lattice keeps its box',()=>{
 const shadedOf=()=>waverleyStructureBatches(plan,{detail:true}).ironwork;const iron=shadedOf();
 // Re-pinned wave 41 pass 3 (deliberately; w41 p2 score: the truss plates bounded to the trusses): a gutter truss's posts carry their own
 // class (WAVERLEY_W41_GUSSET.cls) and plate width, the other gussets wave 21's; both counted, the same u check against each width.
 let g=0;for(let i=0;i<iron.positions.length/3;i++){const c=cls(iron,i);if(c!==K.gusset.cls&&c!==WAVERLEY_W41_GUSSET.cls)continue;g++;const u=iron.uvs[i*2]!;assert.ok(Math.abs(Math.abs(u)-(c===K.gusset.cls?K.gusset.width:WAVERLEY_W41_GUSSET.plate)/2)<1e-6,'u is metres from the panel point');}
 // Re-pinned wave 41 (deliberately; station baselines 9aad319c s1 and s2, both, S2: "one small X-and-gusset band repeats in every bay";
 // waverley-underside-w41.ts WAVERLEY_W41_TRUSS): the gutter girders' panels are longer and vary per furrow, so their panel points are
 // counted from that truss, not the old square panel; the same two quads at every panel point, the same 0.95 tolerance.
 const panels=plan.gutters.reduce((n,[x,a,b])=>n+w41GutterTruss(x,Math.abs(b-a),S.gutterGirderDepth-S.chordDepth).n-1,0);
 assert.ok(g>=panels*8*.95,`${g} gusset vertices for ${panels} gutter-girder panel points (two quads each)`);
 const plain=new Batch({colored:true,uv:false});latticeGirder(plain,[0,0],[10,0],S.gutterGirderTop,S.gutterGirderDepth,[1,1,1]);
 const n=Math.round(10/(S.gutterGirderDepth-S.chordDepth));assert.equal(plain.triangles,2*8+n*2*4+(n-1)*4,'chords, flats and box verticals as before');
});

const compile=(m:THREE.Material)=>{const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,{} as THREE.WebGLRenderer);return t;};

test('W21 S2: the program shades the trough (a dark line under a lit lip, the sole\'s edges), cuts the gusset outline, bevels the flats',()=>{
 const m=new THREE.MeshLambertMaterial({vertexColors:true});addIronProfile(m);const fs=compile(m).fragmentShader;
 const block=fs.split('// waverley-iron-profile-begin')[1]!.split('// waverley-iron-profile-end')[0]!,code=new Glsl('').snippet(block);
 const run=(u:number,v:number)=>{DERIVATIVES.width=.002;const vars:Record<string,unknown>={vIronUv:[u,v],diffuseColor:[1,1,1,1]};const out=code({vars:vars as never});
  return {k:(vars.diffuseColor as number[])[0]!,glow:out.waverleyIronGlowK as number,cut:out.waverleyIronCut as number};};
 const at=(c:number,f:number)=>c+U.span*f,[wall,sole,under,face]=K.gutter.cls;
 const lip=run(1,at(face,.5)),shadow=run(1,at(under,.5)),below=run(1,at(wall,.05)),mid=run(1,at(wall,.5)),soleMid=run(1,at(sole,.5)),soleEdge=run(1,at(sole,.02));
 assert.ok(lip.k>1&&shadow.k<.6&&below.k<mid.k-.2&&soleEdge.k<soleMid.k-.15,`lip ${lip.k}, under ${shadow.k}, wall ${below.k}/${mid.k}, sole ${soleEdge.k}/${soleMid.k}`);
 assert.ok(shadow.glow<.6&&lip.glow===1,'the glow follows the shade (or the shadow line would not show from below)');
 // the gusset: kept on the bar and in the flare at a chord, cut beside the bar at mid-height
 assert.equal(run(0,at(K.gusset.cls,.5)).cut,0,'the bar');
 assert.equal(run(K.gusset.width/2-.05,at(K.gusset.cls,.01)).cut,0,'the plate at the chord');
 assert.equal(run(K.gusset.width/2-.05,at(K.gusset.cls,.5)).cut,1,'cut at mid-height');
 assert.ok(run(K.gusset.width/2-.01,at(K.gusset.cls,.01)).k<.8,'the plate\'s edge line');
 assert.match(fs.split('// waverley-iron-profile-end')[1]!.split('#ifndef FLAT_SHADED')[0]!,/if \(waverleyIronCut > 0\.5\) discard;/,'discarded after the block');
 // a flat: a darker lower edge, a lit upper edge (read between rivet groups, u 0.5)
 const fl=(f:number)=>run(.5,at(WAVERLEY_W11_WEB_RIVETS.cls,f)).k;assert.ok(fl(.02)<fl(.5)-.15&&fl(.98)>fl(.5)+.08,`flat ${fl(.02)} ${fl(.5)} ${fl(.98)}`);
 // pass 2 (w21 steel p1 cmp score: BASE's bolt rows on the gutter face were lost): dark bolt heads on the trough's side and sole rows
 const B=K.gutter.bolts,wallOn=run(B.pitch/2,at(wall,B.wall[0])).k,wallOff=run(0,at(wall,B.wall[0])).k,soleOn=run(B.pitch/2,at(sole,B.sole[0])).k,soleOff=run(0,at(sole,B.sole[0])).k;
 assert.ok(wallOn<wallOff*.7&&soleOn<soleOff*.7,`bolts: wall ${wallOn}/${wallOff}, sole ${soleOn}/${soleOff}`);
 // and a lit rim inside the gusset's edge line
 assert.ok(run(K.gusset.width/2-K.gusset.edge*1.5,at(K.gusset.cls,.005)).k>1.05,'the plate\'s lit rim');
 // untouched elsewhere
 assert.equal(run(1,0).k,1);assert.ok(WAVERLEY_W20_STEEL.flat<K.gusset.width/3);
});

test('W21 S3: the paving takes coarser worn patches of several flags and grime behind the coper, by distance to the track edges (R-wv1-b2)',()=>{
 const P=WAVERLEY_W21_SLAB_WEAR,edges=plan.frames.flatMap(f=>f.edges.filter(e=>e.kind==='track'&&e.length>1e-6).map(e=>[e.a,e.b] as const));
 assert.ok(edges.length>50&&edges.length<=P.maxEdges,`${edges.length} track edges`);
 const m=new THREE.MeshLambertMaterial();addFlagWear(m,edges);const t=compile(m),code=t.fragmentShader.split('// waverley-flag-wear-begin')[1]!.split('// waverley-flag-wear-end')[0]!;
 assert.equal(((t.uniforms as Record<string,THREE.IUniform>).uWaverleyCoperEdges!.value as THREE.Vector4[]).length,edges.length,'every track edge');
 assert.match(t.fragmentShader,new RegExp(`uniform vec4 uWaverleyCoperEdges\\[${edges.length}\\];`));
 assert.match(code,/smoothstep\(0\.5000, 1\.9000, coperD\)/,'grime falls off from the coper');
 // pass 2 (w21 steel p1 cmp score: the flag groups read as hard-edged rectangles): soft patches on world noise larger than a flag
 // group, no flag-index hash in them, faded with distance; the per-flag tone held mild (3-5%)
 const patch=code.split('WAVERLEY_W21_SLAB_WEAR.patch')[1]!.split('}')[0]!;
 assert.match(patch,/flagWearNoise\(wp \/ 3\.6000/,'world noise');assert.doesNotMatch(patch,/slabCol|slabRow|floor\(|\bstep\(/,'no block edges');
 assert.match(patch,/smoothstep\(0\.0800, 0\.2500, wearPx\)/,'faded with distance');
 assert.ok(P.patch.size>2.4&&P.patch.to-P.patch.from>=.25,'bigger than a 2.4 x 1.2 m group, soft');
 assert.ok(P.flagTone.dark<=.05&&P.flagTone.light<=.05&&P.flagTone.dark<WAVERLEY_W20_SLAB_WEAR.dark,'mild per-flag tone');
 // Re-pinned wave 26 (deliberately; station baselines f3184577, S3 item 1: "large flags alternate light and dark"): the per-flag tone
 // now WAVERLEY_W26_PAVING.flagTone (.012 / .008), still mild and under wave 20's; the constant above stays wave 21's record.
 assert.match(code,/slabK = 1\.0 - 0\.0120 \* slabWorn \+ 0\.0080 \* slabFresh/);
 // darker in patches than wave 20's per-flag tone, the grime darker still, not black; the plain call (no edges) has no grime
 assert.ok(P.patch.dark>WAVERLEY_W20_SLAB_WEAR.dark&&P.grime.dark>=.2&&P.grime.dark<.35,'darker, not black');
 const plain=new THREE.MeshLambertMaterial();addFlagWear(plain);assert.doesNotMatch(compile(plain).fragmentShader,/uWaverleyCoperEdges/);
 assert.notEqual(m.customProgramCacheKey(),plain.customProgramCacheKey(),'its own program');
});

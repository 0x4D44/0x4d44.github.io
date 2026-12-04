// Wave 25, station roof glass and steel (station baselines 023634bf s1 and s2, S1 items 1-2, S2 items 4-5): the glazing sorted by
// its orientation to the sun, pale louvred ridge vents, and the fine steel eased into the glass far off with paler plan braces.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {DERIVATIVES,Glsl} from './glsl.ts';
import {addRoofSheen,addStripGrating,ridgeRoofBatches,WAVERLEY_ROOF_GRATE,WAVERLEY_ROOF_PROFILE,WAVERLEY_ROOF_TONES,WAVERLEY_STATION_ROOF_LOOK,WAVERLEY_STATION_SOLID,WAVERLEY_W22_CASSETTE,WAVERLEY_W25_RIDGE_LOUVRE,WAVERLEY_W25_SUN_FACE} from '../src/waverley-roof.ts';
import {addIronProfile,WAVERLEY_W8_IRON_UV,WAVERLEY_W25_STEEL} from '../src/waverley-station-structure.ts';

type Pt=[number,number];
const compile=(m:THREE.Material)=>{const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,{} as THREE.WebGLRenderer);return t;};
const between=(s:string,tag:string)=>s.split(`// ${tag}-begin`)[1]!.split(`// ${tag}-end`)[0]!.replace(/^\s*#.*$/gm,'');

test('W25 S1 item 1: by day a sun face reads silver toward its crest with dark bars, a face turned from the sun a darker blue-grey; night untouched',()=>{
 const m=new THREE.MeshLambertMaterial();addRoofSheen(m);const fs=compile(m).fragmentShader,S=WAVERLEY_W25_SUN_FACE,C=WAVERLEY_W22_CASSETTE;
 assert.ok(fs.indexOf('waverley-roof-w25-sun-begin')>fs.indexOf('waverley-roof-w22-cassette-end'),'after wave 22\'s cassettes');
 assert.match(fs,/#if NUM_DIR_LIGHTS > 0 && defined\(USE_MAP\)\n\{\n  vec2 w25Plan/,'only where the sun and the cassette map exist');
 const bars=fs.split('// waverley-roof-bars-begin')[1]!.split('// waverley-roof-bars-end')[0]!;
 const code=new Glsl(bars).snippet(between(fs,'waverley-roof-w25-sun').replaceAll('reflectedLight.directDiffuse','rlDirect').replaceAll('reflectedLight.indirectDiffuse','rlIndirect').replace(/directionalLights\[0\]\.direction/g,'sunDir'));
 // the S1 capture's sun (the wave 6 test's) and the two faces of a fold
 const sun=[.293,.816,.497],east=[.371,.928,0],west=[-.371,.928,0],tile=[2.4,.6];
 const at=(n:number[],x:number,z:number,day=1,width=.002,eye=30)=>{const before=DERIVATIVES.width;DERIVATIVES.width=width;
  const vars:Record<string,unknown>={vMapUv:[x/tile[0]!,z/tile[1]!],normal:n,sunDir:sun,rlDirect:[1,1,1],rlIndirect:[1,1,1],WAVERLEY_SHEEN_DAY:day,vViewPosition:[0,0,eye]};
  try{code({vars:vars as never});}finally{DERIVATIVES.width=before;}return vars.rlIndirect as number[];};
 const P=WAVERLEY_ROOF_PROFILE,furrow=P.phase+8*P.pitch,crest=furrow+P.pitch/2,pane=C.mullion/2;
 const lum=(c:number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
 // the sun face's crest is silver, its furrow no brighter than BASE; the face turned away darker and bluer than either
 const sc=lum(at(east,crest-.3,pane)),sf=lum(at(east,furrow+.3,pane)),wc=at(west,crest-.3,pane);
 // pass 3 (p1 HOLD: the glass rose too close to the white gables): capped, the crest at most ~1.2 x BASE's light, the furrow well under it
 assert.ok(sc>1.5*sf&&sc>1.05&&sc<1.25,`sun crest ${sc}, furrow ${sf}`);
 assert.ok(lum(wc)<.85&&wc[2]!>wc[0]!+.1,`shaded face ${wc}`);
 // near (S1's rows, a 0.6 m bay over ~10-15 px), a bar on the sun face is a dark line under the pane beside it
 const on=lum(at(east,crest-1,C.width/2,1,.08)),off=lum(at(east,crest-1,pane,1,.08));
 assert.ok(on<.85*off,`bar ${on} against pane ${off}`);
 // far (bars under a pixel), the bar and the pane read the same: no moire
 const far=[0,.1,.2,.3].map(z=>lum(at(east,crest-1,z,1,3)));assert.ok(far.every(v=>Math.abs(v-far[0]!)<1e-6),`far ${far}`);
 // pass 3: far rows fade to a darker blue-grey whatever their face, so they sit under their white gables
 for(const n of [east,west]){const c=at(n,crest-.3,pane,1,.002,S.far[1]+10);assert.deepEqual(c.map(v=>+v.toFixed(4)),[...S.farK].map(v=>+v.toFixed(4)),`far ${c}`);}
 assert.ok(lum(at(east,crest-.3,pane,1,.002,S.far[1]+10))<.85,'far darker than BASE');
 // night: no change at all
 for(const n of [east,west])assert.deepEqual(at(n,crest-.3,pane,0),[1,1,1]);
 assert.ok(S.sun[0]>.65&&S.sun[1]<.87,'the threshold falls between the two faces at the captures\' sun');
});

test('W25 S1 item 2: the ridge vents are pale louvres, lighter than the glass, darker than the capping, with no grating dots',()=>{
 const L=WAVERLEY_STATION_ROOF_LOOK,T=WAVERLEY_ROOF_TONES,V=WAVERLEY_W25_RIDGE_LOUVRE;
 const box:Pt[]=[[36,0],[72,0],[72,24],[36,24]],st=ridgeRoofBatches(box,[],undefined,undefined,[],L),b=st.solid;
 const near=(x:number)=>Math.abs((((x%12)+12)%12)-6),tones=new Set<number>();
 for(let i=0;i<b.indices.length;i+=3){const x=[0,1,2].reduce((a,j)=>a+b.positions[b.indices[i+j]!*3]!,0)/3;if(near(x)>.12&&near(x)<.6)tones.add(b.colors[b.indices[i]!*3]!);}
 assert.deepEqual([...tones].sort(),[...V.louvre].sort(),'two alternating louvre tones');
 for(const t of tones){assert.ok(t>WAVERLEY_ROOF_GRATE.below,'over the grating threshold: no cross-bar dots');assert.ok(t<T.ridge[0],'under the capping');
  assert.ok([WAVERLEY_STATION_SOLID.tone[0],WAVERLEY_STATION_SOLID.seams.light,WAVERLEY_STATION_SOLID.seams.dark].every(s=>Math.abs(s-t)>.01),'clear of the sheet tones the night picks');}
 assert.ok((V.louvre[0]+V.louvre[1])/2>.4,'pale slats');
 // pass 3 (p1 HOLD: the near vent a flat pale band): cross-rib louvre blades across the strip, dark with a lit edge, averaging dark far off
 const sm=new THREE.MeshLambertMaterial({vertexColors:true});addStripGrating(sm);const fs=compile(sm).fragmentShader;
 const block=fs.split('// waverley-roof-grate-begin')[1]!.split('// waverley-roof-grate-end')[0]!.replace(/^\s*#.*$/gm,'');
 const code=new Glsl('').snippet(block),R=V.rib;
 const run=(tone:number,z:number,width=.002)=>{const b=DERIVATIVES.width;DERIVATIVES.width=width;const vars:Record<string,unknown>={vColor:[tone,tone*1.02,tone*1.05],vRoofGrateZ:z,vRoofGrateX:.15,diffuseColor:[1,1,1,1]};
  try{code({vars:vars as never});return (vars.diffuseColor as number[])[0]!;}finally{DERIVATIVES.width=b;}};
 const t=V.louvre[0];
 assert.ok(Math.abs(run(t,3+.5*R.lit*R.every)-R.edge)<1e-6&&Math.abs(run(t,3+.7*R.every)-R.dark)<1e-6,'a lit blade edge, a dark blade face');
 // pass 4 (p2 HOLD: pale hatching and stipple far off): under ~3 pixels a blade the vent fades to BASE's dark tone
 const far=run(t,3.01,5);assert.ok(Math.abs(far-R.far)<1e-6&&t*far<.095,`far ${far}`);
 assert.equal(run(.75,3.1),1,'the capping is not ribbed');
});

test('W25 S2 items 4-5: the braces paler, the near rafters paler, a seam down each near chord',()=>{
 const m=new THREE.MeshLambertMaterial({vertexColors:true});addIronProfile(m);const fs=compile(m).fragmentShader,U=WAVERLEY_W8_IRON_UV,V=WAVERLEY_W25_STEEL;
 assert.match(fs,/totalEmissiveRadiance \*= waverleyW25K;/,'the glow alike');
 // the begin line's own note dropped; the screen derivatives stand in as variables (the evaluator has no dFdx)
 const code=new Glsl('').snippet(between(fs,'waverley-iron-w25').split('\n').slice(1).join('\n').replace('dFdx(vIronWorld)','dPx').replace('dFdy(vIronWorld)','dPy').replace('dFdx(vIronUv.x)','dUx').replace('dFdy(vIronUv.x)','dUy'));
 // by default a member along z (a transverse girder), white paint
 const run=(cls:number,d:number,extra:Record<string,unknown>={})=>{const vars:Record<string,unknown>={vIronUv:[.3,cls+.5*U.span],vIronWorld:[d,0,0],cameraPosition:[0,0,0],diffuseColor:[1,1,1,1],
  vColor:[1,1,1],dPx:[.004,0,.002],dPy:[.001,.003,-.001],dUx:.002,dUy:-.001,...extra};
  code({vars:vars as never});return (vars.diffuseColor as number[])[0]!;};
 assert.ok(run(U.angle,5)>1.05&&run(U.angle,200)===run(U.angle,5),`braces ${run(U.angle,5)} near, ${run(U.angle,200)} far`);
 for(const c of [U.web,U.flange])assert.equal(run(c,200),1,'pass 4: no far lift (it added speckle against the milky glass)');
 for(const c of [10,12])assert.equal(run(c,200),1,`the girders' lattice keeps its tone far off (${c})`);
 // item 3: a chord's underside shows the dark seam between its two angles down its middle, near only; its rivet rows' lines untouched
 const chord=(f:number,width=.002)=>{const before=DERIVATIVES.width;DERIVATIVES.width=width;const vars:Record<string,unknown>={vIronUv:[.3,U.rivet+f*U.span],vIronWorld:[5,0,0],cameraPosition:[0,0,0],diffuseColor:[1,1,1,1],vColor:[1,1,1],dPx:[.004,0,.002],dPy:[.001,.003,-.001],dUx:.002,dUy:-.001};
  try{code({vars:vars as never});}finally{DERIVATIVES.width=before;}return (vars.diffuseColor as number[])[0]!;};
 assert.ok(chord(.5)<.6&&chord(.25)===1&&chord(.75)===1&&chord(.4)===1,`seam ${chord(.5)}`);
 assert.equal(chord(.5,.3),1,'far off the seam fades out');
 assert.equal(run(.2,200),1,'unclassed faces untouched');
 // pass 2: a white member along world x (a rafter: u grows along x on a face skewed on screen) paler near; dark paint and z members not
 const px=[.004,0,.001],py=[.001,0,.003],ux=.004,uy=.001,rafter={dPx:px,dPy:py,dUx:ux,dUy:uy};
 assert.ok(Math.abs(run(U.web,5,rafter)-V.along.k)<1e-6,`a rafter's web near ${run(U.web,5,rafter)}`);
 assert.ok(run(U.rivet,200,{...rafter,vIronUv:[.3,U.rivet+.3*U.span]})===1,`pass 4: a rafter's underside far off as BASE ${run(U.rivet,200,{...rafter,vIronUv:[.3,U.rivet+.3*U.span]})}`);
 assert.equal(run(U.web,5,{...rafter,vColor:[.133,.184,.287]}),1,"the dark plate girders keep their paint (0x667892, linear)");
 const chordZ={dPx:px,dPy:py,dUx:px[2]!,dUy:py[2]!};// u = world z: a transverse chord
 assert.equal(run(U.web,5,chordZ),1,'a member along z untouched');
 const brace={dPx:px,dPy:py,dUx:.6*px[0]!+.8*px[2]!,dUy:.6*py[0]!+.8*py[2]!};// u along (0.6, 0, 0.8): a plan brace
 assert.ok(Math.abs(run(U.angle,5,brace)-V.brace)<1e-6,'the braces are not taken for rafters');
});

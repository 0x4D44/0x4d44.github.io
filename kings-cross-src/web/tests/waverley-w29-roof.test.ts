// Wave 29, station roof (station baselines 47e0174d s1 and s2): far bars on the glazing, glazed gables, dark gutters, lit bars on
// dark glass at night, paler steel and brighter glass from below, and the bridge cut-out screens cut to a fascia strip.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import {WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import {waverleyStationPlan,waverleyStructureBatches,WAVERLEY_W7_IRON_GLOW,WAVERLEY_W7_IRON_NIGHT,WAVERLEY_W29_CUT_SCREEN} from '../src/waverley-station-structure.ts';
import {addGableFaces,addRoofSheen,addStripGrating,WAVERLEY_ROOF_GRATE,WAVERLEY_W29_GABLE_GLAZING,WAVERLEY_W29_GLASS,WAVERLEY_W29_GUTTER,WAVERLEY_W29_UNDERSIDE_SKY} from '../src/waverley-roof.ts';
import {WAVERLEY_GABLE_FACE} from '../src/waverley-station-textures.ts';
import * as night from '../src/waverley-night.ts';
import {DERIVATIVES,Glsl} from './glsl.ts';

const compile=(m:THREE.Material)=>{const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,{} as THREE.WebGLRenderer);return t;};
const between=(s:string,tag:string)=>s.split(`// ${tag}-begin`)[1]!.split(`// ${tag}-end`)[0]!;
const lin=(hex:number)=>new THREE.Color(hex).r;

test('W29 S1: mean-preserving far bars on the glazing, by day only, after every earlier glass chunk',()=>{
 const m=new THREE.MeshLambertMaterial();addRoofSheen(m);const fs=compile(m).fragmentShader,S=WAVERLEY_W29_GLASS;
 assert.ok(fs.indexOf('waverley-roof-w29-glass-begin')>fs.indexOf('waverley-roof-w28-glint-out-end'),'after wave 28');
 const block=between(fs,'waverley-roof-w29-glass');
 assert.match(block,/w29Face\*WAVERLEY_SHEEN_DAY/,'the bars fade with the day');
 assert.ok(!/fract\(sin/.test(block),'no per-pane tone (wave 22 checker)');
 assert.ok(!/indirectDiffuse \+=/.test(block),'no added sheen (withdrawn: it washed wv-calton-hill-d2)');
 // each level a whole number of 0.3 m mullions, each bar at most ~1.2 px, glass darker, bars brighter, mean kept
 for(const p of S.far.levels)assert.ok(Math.abs(p/.3-Math.round(p/.3))<1e-9,`level ${p} on the mullions`);
 assert.ok(S.far.maxPx<=1.5&&S.far.near[0]>=3,'never a sub-3 px period, never a broad stripe');
 assert.ok(block.includes(`/(${S.far.pane.toFixed(4)}+${S.far.lift.toFixed(4)}*w29AWf)`),'level A normalised by its mean share');
 assert.match(block,/w29AIn\*\(1\.0-smoothstep\(0\.0,0\.5,w29Fine\)\)/,'level A only where wave 26\'s bars are under half strength');
 const share=S.far.maxPx/S.far.near[1],pane=S.far.pane/(S.far.pane+S.far.lift*share),bar=(S.far.pane+S.far.lift)/(S.far.pane+S.far.lift*share);
 assert.ok(pane<.85&&bar>1.6,`glass ${pane}, bar ${bar}`);
});

test('W29 S1: the gables\' outward face carries vertical glazing bars that fade to the plain tone far off',()=>{
 const m=new THREE.MeshLambertMaterial();addGableFaces(m);const fs=compile(m).fragmentShader,W=WAVERLEY_W29_GABLE_GLAZING,F=WAVERLEY_GABLE_FACE;
 const code=new Glsl('').snippet(between(fs,'waverley-gable-w29-glazing'));
 const plain=new THREE.Color(F.plain),d=[F.out[1],-F.out[0]];
 const run=(along:number,y:number,out:number,fw=.1)=>{const vars:Record<string,unknown>={vGableWorld:[d[0]!*along,y,d[1]!*along],diffuseColor:[plain.r,plain.g,plain.b,1],gableOut:out};
  const was=DERIVATIVES.width;DERIVATIVES.width=fw;try{code({vars:vars as never});}finally{DERIVATIVES.width=was;}return (vars.diffuseColor as number[])[0]!;};
 // along 6-6.5 m puts plan x by a ridge (x 6), the rake ~10.2 m; sample at y 9, between the frames
 const pane=run(6.5,9,1),bar=run(6.06,9,1),far=run(6.5,9,1,.6),inward=run(6.5,9,0),frame=run(6.5,8.2,1);
 assert.ok(pane<plain.r*W.glass[0]+1e-3,`a pane is glass: ${pane}`);
 assert.ok(bar>plain.r*.95,`a bar is the pale sheet: ${bar}`);
 assert.ok(Math.abs(far-plain.r)<1e-6,`far off it is the plain tone: ${far}`);
 assert.ok(Math.abs(inward-plain.r)<1e-6&&Math.abs(frame-plain.r)<1e-6,'the inward face and the foot frame are untouched');
});

test('W29 defect: the bridge cut-out screens stop at a fascia strip, so no slab stands over the roof edge in wv-platform-signal',()=>{
 const json=JSON.parse(readFileSync(new URL('../src/data/waverley-scene.json',import.meta.url),'utf8')),data=unpackWaverleyScene(json);
 const plan=waverleyStationPlan(data,waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID)),WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
 const b=waverleyStructureBatches(plan,{detail:true}),p=b.cladding.positions;
 // the screen the frozen camera's rays met (x 137-139, z -8 to 0, MEASURED by ray cast)
 let n=0,top=0;for(let i=0;i<p.length;i+=3)if(Math.abs(p[i]!-138)<2&&p[i+2]!>-10&&p[i+2]!<2){n++;top=Math.max(top,p[i+1]!);}
 assert.ok(n>0,'the North Bridge east cut-out screen is still there');
 assert.ok(top<=WAVERLEY_W29_CUT_SCREEN.top+1e-9,`it rises to ${top} m, not to the glazing`);
});

test('W29 S1 gutters: far off the walkway grating\'s lift falls back to about the strip\'s own tone',()=>{
 const m=new THREE.MeshLambertMaterial();addStripGrating(m);const block=between(compile(m).fragmentShader,'waverley-roof-grate'),G=WAVERLEY_ROOF_GRATE;
 const mean=(1+(G.gain-1)*G.width/G.spacing)*(1+(G.seamGain-1)*G.seamWidth/G.seam),k=WAVERLEY_W29_GUTTER.far/mean;
 assert.ok(block.includes(`mix(1.0,${k.toFixed(4)},smoothstep(`),'the far factor in the grating block');
 assert.ok(mean*k<1&&mean>1.4,`far mean ${mean*k} (was ${mean})`);
});

test('W29 S1 night: the glow from above splits into dark glass and lit bars, in the night program only, after the pinned transmission block',()=>{
 const scene=new THREE.Scene(),group=new THREE.Group();group.name='waverley-roof';group.userData.platformLampHeads=[92,7,10];scene.add(group);
 const top=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshLambertMaterial());top.name='waverley-mapped-roofs';group.add(top);
 const day=compile(top.material).fragmentShader;assert.ok(!day.includes('w29-night-bars'),'day program untouched');
 const glow=night.createWaverleyGlow(scene);glow.setLevel(1);
 try{
  const fs=compile(top.material).fragmentShader;
  assert.ok(fs.indexOf('waverley-roof-w29-night-bars-begin')>fs.indexOf('waverley-roof-transmission-end'),'after the transmission block');
  const src=fs.split('// waverley-roof-w29-night-bars-begin')[1]!.split('// waverley-roof-w29-night-bars-end')[0]!.replace(/^[^\n]*\n/,'');
  const code=new Glsl('').snippet(src),B=night.WAVERLEY_W29_ROOF_NIGHT_BARS;
  const at=(z:number,fw:number,level=1)=>{const vars:Record<string,unknown>={vStationLampWorld:[90,9,z],vStationLampNormal:[.37,.93,0],uStationLampSnow:0,uStationLampLevel:level,totalEmissiveRadiance:[1,1,1]};
   const was=DERIVATIVES.width;DERIVATIVES.width=fw;try{code({vars:vars as never});}finally{DERIVATIVES.width=was;}return (vars.totalEmissiveRadiance as number[])[0]!;};
  const glass=at(.15,.05),bar=at(.3*20+.004,.05),far=at(.15,.6);
  assert.ok(Math.abs(glass-B.pane)<1e-6,`the glass between bars at ${glass}`);
  assert.ok(bar>2*glass,`a bar ${bar} over the glass ${glass}`);
  assert.ok(far>glass&&far<1,`far rows blend: ${far}`);
  assert.equal(at(.15,.05,0),1,'nothing by day');
 }finally{glow.dispose();}
});

test('W29 S2: a brighter cream steel glow and brighter glass from below by day, both taken back at night to BASE\'s night levels',()=>{
 const g=new THREE.Color(WAVERLEY_W7_IRON_GLOW);
 assert.ok(g.r>lin(0x555553)*1.3&&g.r>g.b,'brighter and warmer than BASE\'s 0x555553');
 assert.ok(Math.abs(g.r*WAVERLEY_W7_IRON_NIGHT-lin(0x555553)*.26)<lin(0x555553)*.26*.06,'night glow as BASE\'s');
 assert.ok(WAVERLEY_W29_UNDERSIDE_SKY>1.2,'brighter sky through the glass');
 const scene=new THREE.Scene(),under=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshLambertMaterial());under.name='waverley-roof-underside';scene.add(under);
 const glow=night.createWaverleyGlow(scene);glow.setLevel(1);
 try{assert.ok(compile(under.material).fragmentShader.includes(`mix(1.0,${(1/WAVERLEY_W29_UNDERSIDE_SKY).toFixed(4)},uStationLampLevel)`),'the lift divided back out after dark');}finally{glow.dispose();}
});

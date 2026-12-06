// Wave 33, station roof (station baselines fe31e32c s1 and s2): the glass from above even silver across whole slopes, the slope
// North Bridge cuts framed with rafters, and the lattice flats read as slender angles.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {addRoofSheen,ridgeRoofBatches,roofHeight,waverleyCutVerge,WAVERLEY_STATION_ROOF_LOOK,WAVERLEY_W33_VERGE,WAVERLEY_W33_SKY,WAVERLEY_ROOF_PROFILE} from '../src/waverley-roof.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import {WAVERLEY_FOOTBRIDGE_FOOTPRINTS,WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import {addIronProfile,underRoof,waverleyCutRafters,waverleyStationPlan,waverleyStructureBatches,WAVERLEY_STRUCTURE,WAVERLEY_W8_IRON_UV,WAVERLEY_W11_WEB_RIVETS,WAVERLEY_W33_FLAT_ANGLE} from '../src/waverley-station-structure.ts';
import {readFileSync} from 'node:fs';
import {DERIVATIVES,Glsl} from './glsl.ts';

const compile=(m:THREE.Material)=>{const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,{} as THREE.WebGLRenderer);return t;};
const between=(s:string,tag:string)=>s.split(`// ${tag}-begin`)[1]!.split(`// ${tag}-end`)[0]!;
// the chunk as plain statements for the Node evaluator: no preprocessor lines, the light structs as plain names
const plain=(block:string)=>block.split('\n').filter(l=>!l.trim().startsWith('#')).join('\n')
 .replaceAll('reflectedLight.directDiffuse','rlD').replaceAll('reflectedLight.indirectDiffuse','rlI').replaceAll('directionalLights[0].direction','sunDir');
const roofFs=()=>{const m=new THREE.MeshLambertMaterial();addRoofSheen(m);return compile(m).fragmentShader;};

test('W33 S1: the sky reflection is a gain after wave 31, by day, on the sun-facing slopes seen from above only',()=>{
 const fs=roofFs(),block=between(fs,'waverley-roof-w33-sky');
 assert.ok(fs.indexOf('waverley-roof-w33-sky-begin')>fs.indexOf('waverley-roof-w31-glare-end'),'after wave 31');
 assert.ok(!/\+=/.test(block)&&!/directionalLights\[0\]\.color/.test(block),'a gain, no added tone');
 assert.match(block,/w33Sun\*w33Near\*w33Eye\*WAVERLEY_SHEEN_DAY;/,'sun-facing, near, eye above the roof, by day only');
});

test('W33 S1: dark panes rise toward the silver tone, bright bars and the glare core only ease, and the night and low eyes are untouched',()=>{
 const K=WAVERLEY_W33_SKY,code=new Glsl('').snippet(plain(between(roofFs(),'waverley-roof-w33-sky')));
 // a sun-facing slope (the profile's pitch) under the capture's noon sun, its mirror ray straight at the sun (R.L = 1)
 const a=Math.atan(WAVERLEY_ROOF_PROFILE.rise/(WAVERLEY_ROOF_PROFILE.pitch/2)),N=[Math.sin(a),Math.cos(a),0];
 const run=(l:number,{eyeY=16.7,day=1,sun=N}:{eyeY?:number;day?:number;sun?:number[]}={})=>{
  const vars:Record<string,unknown>={normal:N,vViewPosition:[N[0]*20,N[1]*20,0],sunDir:sun,cameraPosition:[0,eyeY,0],WAVERLEY_SHEEN_DAY:day,rlD:[l,l,l],rlI:[0,0,0]};
  code({vars:vars as never});return (vars.rlD as number[])[0]!;};
 const pane=.09,bar=.64,glare=1.2;
 assert.ok(run(pane)>pane*1.4&&run(pane)<K.tone,`a dark pane rises toward silver, under the tone: ${run(pane)}`);
 assert.ok(run(bar)<bar&&run(bar)>K.tone,`a bright bar eases, still over the tone: ${run(bar)}`);
 assert.ok(run(glare)>glare*.7,`the glare's core keeps most of its light: ${run(glare)}`);
 assert.equal(run(pane,{day:0}),pane,'night: untouched');
 assert.equal(run(pane,{eyeY:2.5}),pane,'an eye below the roof: untouched');
 assert.equal(run(pane,{sun:[-N[0],N[1]*0,-.9]}),pane,'a slope turned from the sun: untouched');
 assert.ok(K.lo<1&&K.hi<1&&K.lo<K.hi,'the panes compressed harder than the bars');
});

test('W33 S1: the slope North Bridge cuts in wv-platform-signal has rafters and a verge, inside the roof and under its glass, within the allocation',()=>{
 const data=unpackWaverleyScene(JSON.parse(readFileSync(new URL('../src/data/waverley-scene.json',import.meta.url),'utf8')));
 const plan=waverleyStationPlan(data,waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID)),WAVERLEY_ROOF_CUTOUTS,WAVERLEY_FOOTBRIDGE_FOOTPRINTS);
 const {rafters,verge}=waverleyCutRafters(plan),roof={outer:plan.outline,holes:plan.holes};
 assert.ok(rafters.length>=10&&rafters.length<=40,`${rafters.length} rafters`);assert.equal(verge.length,3,'a verge along the cut and over the ridge');
 const zs=rafters.map(r=>r[2]);assert.ok(Math.min(...zs)<0&&Math.max(...zs)>5,'across the frozen view');
 const line=waverleyCutVerge(WAVERLEY_ROOF_CUTOUTS)!,V=WAVERLEY_W33_VERGE;assert.ok(V.inset>=WAVERLEY_STRUCTURE.rafterWidth/2&&V.inset<.12,'the verge at the cut edge, inside it');
 for(const p of verge)assert.ok(Math.abs(p[1]-line(p[0]))<1e-9&&underRoof(roof,p,V.inset-.01,WAVERLEY_ROOF_CUTOUTS),`verge ${p}`);
 for(const [a,b,z]of rafters){assert.ok(underRoof(roof,[a,z],.2,WAVERLEY_ROOF_CUTOUTS),`${a},${z}`);assert.ok(Math.abs(b-V.ridge)<1e-9||Math.abs(line(b)-z)<1e-6,`the rafter at z ${z} runs to the ridge or into the verge`);}
 // the under-glass purlins between furrow and ridge run into the verge too
 const r=waverleyStationRoof(data.roofs.find(r=>r.id===WAVERLEY_STATION_ROOF_ID))!,ends=(look:typeof WAVERLEY_STATION_ROOF_LOOK)=>{const p=ridgeRoofBatches(r.outer,r.holes,undefined,undefined,WAVERLEY_ROOF_CUTOUTS,look).ribs.positions;
  return [139,140,141,142,143].map(x=>{let m=-Infinity;for(let i=0;i<p.length;i+=3)if(Math.abs(p[i]!-x)<.04&&p[i+2]!<line(x)+.5)m=Math.max(m,p[i+2]!);return line(x)-m;});};
 assert.ok(ends(WAVERLEY_STATION_ROOF_LOOK).every(d=>Math.abs(d)<1e-3),`purlins short by ${ends(WAVERLEY_STATION_ROOF_LOOK)}`);assert.ok(ends({...WAVERLEY_STATION_ROOF_LOOK}).some(d=>d>.5),'as they were on BASE');
 const q=waverleyStructureBatches(plan,{detail:true}).ironwork.positions,S=WAVERLEY_STRUCTURE;
 for(const [a,,z]of rafters){let n=0;for(let i=0;i<q.length;i+=3)if(Math.abs(q[i]!-a)<.1&&Math.abs(Math.abs(q[i+2]!-z)-S.rafterWidth/2)<1e-3&&q[i+1]!<roofHeight(a)&&q[i+1]!>roofHeight(a)-.5)n++;assert.ok(n>=4,`the rafter at z ${z} is drawn (${n})`);}
 assert.ok((rafters.length+2)*6<=300,'three two-triangle faces a bar, inside the allocation');
});

test('W33 S2: a near lattice flat reads as an angle (lit edge toward the glass, shadowed root, darker face); a far one is BASE\'s',()=>{
 const m=new THREE.MeshLambertMaterial({vertexColors:true});addIronProfile(m);const fs=compile(m).fragmentShader,A=WAVERLEY_W33_FLAT_ANGLE,U=WAVERLEY_W8_IRON_UV;
 const full=between(fs,'waverley-iron-profile'),base=full.split('// waverley-iron-w33-angle-begin')[0]!+full.split('// waverley-iron-w33-angle-end')[1]!;
 const [withW33,without]=[new Glsl('').snippet(full),new Glsl('').snippet(base)];
 const run=(code:ReturnType<Glsl['snippet']>,f:number,fw:number)=>{const was=DERIVATIVES.width;DERIVATIVES.width=fw;try{const vars:Record<string,unknown>={vIronUv:[.37,WAVERLEY_W11_WEB_RIVETS.cls+U.span*f],diffuseColor:[1,1,1,1]};code({vars:vars as never});return (vars.diffuseColor as number[])[0]!;}finally{DERIVATIVES.width=was;}};
 const near=.002*U.span,far=.6*U.span,k=(f:number,fw=near)=>run(withW33,f,fw)/run(without,f,fw);
 assert.ok(Math.abs(k(1-A.lit/2)-A.litTone)<.02,`the lit edge ${k(1-A.lit/2)}`);
 assert.ok(Math.abs(k(1-A.lit-A.root/2)-A.rootTone)<.02,`the root's shadow ${k(1-A.lit-A.root/2)}`);
 assert.ok(Math.abs(k(.3)-A.face)<.02,`the face ${k(.3)}`);
 assert.ok(A.rootTone<A.face&&A.face<1&&A.litTone>1,'edge over face over root');
 assert.ok(Math.abs(k(.3,far)-1)<1e-9,'a far flat (a pixel over half its face) is BASE\'s');
});

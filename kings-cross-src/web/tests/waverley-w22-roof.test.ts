// Wave 22, station roof (station baseline d2579a64, S1 "what blocks 9" and S1 night, both scorers): silver graded cassettes with bright
// mullions, ribbed gables with a frame, a railed gantry and a plant cabin in the near rows, a night roof lit from below with no hard bay
// edge, the gables dark after dark, and no stars through the lit shed.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {DERIVATIVES,Glsl,Sampler} from './glsl.ts';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import {WAVERLEY_ROOF_CUTOUTS,WAVERLEY_STATION_ROOF_ID,waverleyStationRoof} from '../src/waverley-station.ts';
import {addGableFaces,addRoofSheen,roofFurnitureBatch,roofHeight,WAVERLEY_ROOF_PROFILE,WAVERLEY_W22_CASSETTE,WAVERLEY_W22_GABLE_RIBS,WAVERLEY_W22_ROOF_KIT} from '../src/waverley-roof.ts';
import * as night from '../src/waverley-night.ts';
import {WAVERLEY_STATION_SOLID} from '../src/waverley-roof.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';

const data=unpackWaverleyScene(JSON.parse(readFileSync(new URL('../src/data/waverley-scene.json',import.meta.url),'utf8')));
const compile=(m:THREE.Material)=>{const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,{} as THREE.WebGLRenderer);return t;};
const between=(s:string,tag:string)=>s.split(`// ${tag}-begin`)[1]!.split(`// ${tag}-end`)[0]!.replace(/^\s*#.*$/gm,'');

test('W22 S1: by day each slope grades from a darker furrow to a silver ridge, the cassettes vary near, and bright mullions run down the fall line',()=>{
 const m=new THREE.MeshLambertMaterial();addRoofSheen(m);const fs=compile(m).fragmentShader,C=WAVERLEY_W22_CASSETTE;
 const src=between(fs,'waverley-roof-w22-cassette');
 assert.match(src,/w22K = mix\(vec3\(1\.0\),w22K,WAVERLEY_SHEEN_DAY\);/,'by day only');
 assert.ok(fs.indexOf('waverley-roof-w22-cassette-begin')>fs.indexOf('waverley-roof-bar-lines-end'),'after the wave 12 bars');
 const bars=fs.split('// waverley-roof-bars-begin')[1]!.split('// waverley-roof-bars-end')[0]!;
 // with the wave 12 bar lines before it, as in the program (pass 2 divides them back out)
 const lines=between(fs,'waverley-roof-bar-lines');
 const code=new Glsl(bars).snippet((lines+src).replaceAll('reflectedLight.directDiffuse','rlDirect').replaceAll('reflectedLight.indirectDiffuse','rlIndirect'));
 const tile=[2.4,.6];
 const at=(x:number,z:number,day=1,width=.002)=>{const before=DERIVATIVES.width;DERIVATIVES.width=width;
  const vars:Record<string,unknown>={vMapUv:[x/tile[0]!,z/tile[1]!],rlDirect:[1,1,1],rlIndirect:[1,1,1],WAVERLEY_SHEEN_DAY:day};
  try{code({vars:vars as never});}finally{DERIVATIVES.width=before;}return (vars.rlDirect as number[])[1]!;};
 const P=WAVERLEY_ROOF_PROFILE,furrow=P.phase+8*P.pitch,ridge=furrow+P.pitch/2,z=C.mullion/2;
 // furrow to ridge, between mullions, averaged over cassettes
 const mean=(x:number)=>{let s=0;for(let k=0;k<40;k++)s+=at(x,z+k*C.mullion,1,.5);return s/40;};
 assert.ok(mean(ridge-.2)>1.3*mean(furrow+.2),`ridge ${mean(ridge-.2)} against furrow ${mean(furrow+.2)}`);
 // near: a mullion is bright over the pane beside it; far (bars under a few px), it fades so the slope does not wash out
 // at S1's rows (a 0.6 m period over 10-15 px: fwidth ~.08)
 const on=at(ridge-1,0+C.width/2,1,.08),off=at(ridge-1,C.mullion/2,1,.08);
 assert.ok(on>1.2*off,`mullion ${on} over the pane ${off}`);
 // very close (a period over ~200 px: wv-waverley-bridge-east's nearest glass) the lift falls back, no broad white stripes
 const closeOn=at(ridge-1,0+C.width/2,1,.005),closeOff=at(ridge-1,C.mullion/2,1,.005);
 assert.ok(closeOn<1.5*closeOff&&closeOn>closeOff,`close mullion ${closeOn} over ${closeOff}`);
 const farOn=at(ridge-1,0+C.width/2,1,.5),farOff=at(ridge-1,C.mullion/2,1,.5);
 assert.ok(farOn<1.05*farOff,`far: ${farOn} against ${farOff}`);
 // near cassettes differ from each other; far, they do not
 const cells=[0,1,2,3,4,5].map(k=>at(ridge-1.8-k*C.cell[0],C.mullion/2,1,.002)/at(ridge-1.8-k*C.cell[0]+.6,C.mullion/2,1,.002)*at(ridge-1.8-k*C.cell[0]+.6,C.mullion/2,1,.002));
 assert.ok(Math.max(...cells)/Math.min(...cells)>1.01,`near cassettes ${cells.map(v=>v.toFixed(3))}`);
 // Pass 2 (w22 roof p1 score, HOLD: a white tile grid in wv-calton-hill-d2 and wv-north-bridge-west): stripes, not squares. The bars close
 // and thin, the cross-joints three to four bar spacings apart and dimmer, the wave 12 lines divided back out, the cassette tone a third.
 assert.ok(C.mullion<=.3&&C.width<=.03,'down-slope bars at most 0.3 m apart and thin');
 assert.ok(C.joint.every>=3*C.mullion&&C.joint.lift<C.lift/2,'cross-joints sparse and dimmer than the bars');
 assert.ok(C.spread<=.05,'per-cassette tone a third of p1\'s');
 // up the slope between joints, mid-cassette, the light is even: no wave 12 transom every 0.6 m
 const upSlope=[.15,.3,.45,.6,.75,.9].map(d=>at(ridge-2.4+d,C.mullion/2,1,.002)/at(ridge-2.4+d+.001,C.mullion/2,1,.002));
 assert.ok(upSlope.every(v=>Math.abs(v-1)<.01),`no transom lines: ${upSlope.map(v=>v.toFixed(3))}`);
 const jointOn=at(ridge-2.4+C.joint.width/2,C.mullion/2,1,.08),jointOff=at(ridge-2.4+.3,C.mullion/2,1,.08);
 assert.ok(jointOn>jointOff&&jointOn-jointOff<on-off,`joint ${jointOn} over ${jointOff}, dimmer than a bar`);
 // the panes toward neutral: blue no longer leads red by as much
 assert.ok(C.silver[0]>C.silver[2]);
 // at night the block is a no-op
 assert.equal(at(ridge-1,0+C.width/2,0),1);assert.equal(at(furrow+.2,.3,0),1);
});

test('W22 S1: the gables\' plain outward face carries vertical ribs and a frame under the rake and over the foot; the inner face is untouched',()=>{
 const m=new THREE.MeshLambertMaterial();addGableFaces(m);const fs=compile(m).fragmentShader,R=WAVERLEY_W22_GABLE_RIBS;
 const fns=fs.split('#include <common>')[1]!.split('void main')[0]!.replace(/^\s*(varying|#).*$/gm,'');
 const code=new Glsl(fns.replace(/float waverleyGableLattice;/,'')).snippet(between(fs,'waverley-gable-w22-ribs'));
 const at=(along:number,y:number,x:number,out=1)=>{const F=[.2641,.9645],d=[F[1]!,-F[0]!],p=[d[0]!*along,d[1]!*along];
  // place the point at plan x by moving along the face's normal (keeps `along`)
  const s=(x-p[0]!)/F[0]!;const w=[p[0]!+F[0]!*s,y,p[1]!+F[1]!*s];
  const vars:Record<string,unknown>={vGableWorld:w,diffuseColor:[1,1,1,1],gableOut:out};code({vars:vars as never});return (vars.diffuseColor as number[])[0]!;};
 const P=WAVERLEY_ROOF_PROFILE,ridgeX=P.phase+P.pitch*8+P.pitch/2;
 const y=9;const samples=Array.from({length:30},(_,k)=>at(k*R.rib/10+.001,y,ridgeX));
 assert.ok(Math.min(...samples)<.85&&Math.max(...samples)>=1,`ribs: ${Math.min(...samples)} to ${Math.max(...samples)}`);
 assert.ok(at(.15,P.gutter+P.rise-.1,ridgeX)<=R.frameTone+1e-6,'frame under the rake');
 assert.ok(at(.15,R.foot+.1,ridgeX)<=R.frameTone+1e-6,'frame over the foot');
 assert.equal(at(.025,y,ridgeX,0),1,'the face toward the station keeps its map');
});

test('W22 S1: an open-railed gantry climbs over the near ridges and a plant cabin stands in the near furrow, on the real roof',()=>{
 const r=data.roofs.find(q=>q.id===WAVERLEY_STATION_ROOF_ID)!,b=roofFurnitureBatch(waverleyStationRoof(r)!.outer,r.holes,WAVERLEY_ROOF_CUTOUTS),K=WAVERLEY_W22_ROOF_KIT,P=WAVERLEY_ROOF_PROFILE;
 const vs:number[][]=[];for(let i=0;i<b.positions.length;i+=3)vs.push([b.positions[i]!,b.positions[i+1]!,b.positions[i+2]!,b.colors[i]!]);
 const deck=vs.filter(v=>Math.abs(v[3]!-K.gantry.deck[0])<1e-9&&Math.abs(Math.abs(v[2]!-K.gantry.z)-K.gantry.width/2)<1e-6&&Math.abs(v[1]!-roofHeight(v[0]!)-K.gantry.lift)<1e-6);
 const ridges=new Set(deck.filter(([x])=>Math.abs(roofHeight(x!)-P.gutter-P.rise)<1e-6).map(([x])=>x));
 assert.ok(ridges.size>=2,`the gantry deck crosses ${ridges.size} ridges`);
 const rails=vs.filter(v=>Math.abs(v[3]!-K.gantry.rail[0])<1e-9&&Math.abs(Math.abs(v[2]!-K.gantry.z)-K.gantry.width/2)<1e-6);
 assert.ok(rails.some(([x,y])=>Math.abs(y!-roofHeight(x!)-K.gantry.lift-K.gantry.handrail)<1e-6),'a handrail at full height');
 assert.ok(!vs.some(v=>Math.abs(v[3]!-.58)<1e-9&&Math.abs(Math.abs(v[2]!-K.gantry.z)-K.gantry.width/2)<1e-6),'open, no solid side panel');
 // pass 2 (w22 roof p1 score: black wedges under the deck): a skirt each side from the glazing to the deck
 const skirt=vs.filter(v=>Math.abs(v[3]!-K.gantry.skirt[0])<1e-9&&Math.abs(Math.abs(v[2]!-K.gantry.z)-K.gantry.width/2)<1e-6);
 assert.ok(skirt.length>0&&skirt.some(([x,y])=>Math.abs(y!-roofHeight(x!))<1e-6),'the skirt reaches the glazing');
 const [cx,cz]=K.cabin.at,[ex,ey,ez]=K.cabin.size;
 const cabin=vs.filter(v=>Math.abs(v[3]!-K.cabin.tone[0])<1e-9);
 assert.equal(new Set(cabin.filter(v=>Math.abs(v[1]!-P.gutter-ey)<1e-6).map(([x,,z])=>`${x!.toFixed(2)},${z!.toFixed(2)}`)).size,4,'the cabin stands on the gutter');
 assert.ok(cabin.every(([x,,z])=>Math.abs(x!-cx)<=ex/2+1e-6&&Math.abs(z!-cz)<=ez/2+1e-6));
 assert.ok(Math.abs(roofHeight(cx)-P.gutter)<1e-9,'on a furrow');
 assert.ok(vs.some(v=>Math.abs(v[3]!-K.cabin.doorTone[0])<1e-9&&Math.abs(v[0]!-cx-ex/2-.01)<1e-6),'a door on its east face');
 assert.ok(b.triangles<4000,`${b.triangles}`);
});

test('W22 S1 night: under the roof the lit bays\' light falls smoothly over the next bays, never a hard bay edge',()=>{
 // the real roof and its pendant rows: the row at the ridge x 78 (wv-roof-from-north-bridge x 740-1000, y 440-470, projected) was dark
 const built=buildWaverleyScene({lighting:false}),glow=night.createWaverleyGlow(built.group);glow.setLevel(1);
 try{
  const top=built.group.getObjectByName('waverley-mapped-roofs') as THREE.Mesh;
  const u=compile(top.material as THREE.Material).uniforms as Record<string,THREE.IUniform>,map=u.uWaverleyRoofLight!.value as THREE.DataTexture,rect=u.uWaverleyRoofRect!.value as THREE.Vector4;
  const {width,data:cells}=map.image as {width:number;data:Uint8Array};
  const cell=(x:number,z:number)=>cells[(Math.floor(z)-rect.y)*width+Math.floor(x)-rect.x]!/255;
  for(const z of [0,5,10]){
   assert.ok(cell(76,z)>.35*cell(96,z),`z ${z}: x 76 ${cell(76,z)} against x 96 ${cell(96,z)}`);
   // re-pinned wave 55 (deliberately; owner ruling 2026-12-29): west of x 72 these two rows are the open slot, no roof to light
   let jump=0;for(let x=z>0?72:70;x<100;x++)jump=Math.max(jump,Math.abs(cell(x+1,z)-cell(x,z)));
   assert.ok(jump<.12,`z ${z}: largest step between neighbouring cells across the bays ${jump}`);
  }
  assert.ok(night.WAVERLEY_W22_ROOF_SPILL.x[0]>=60,'only the near rows of the view');
 }finally{glow.dispose();built.dispose();}
});

test('W22 S1 night: through the glazing seen from above the light grades up each slope, by night only',()=>{
 const scene=new THREE.Scene(),group=new THREE.Group();group.name='waverley-roof';group.userData.platformLampHeads=[102,7,0];scene.add(group);
 const top=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshLambertMaterial());top.name='waverley-mapped-roofs';group.add(top);
 const glow=night.createWaverleyGlow(scene);
 try{
  assert.ok(!compile(top.material).fragmentShader.includes('w22NightFold'),'not in the day program');
  glow.setLevel(1);const fs=compile(top.material).fragmentShader;
  const src=between(fs,'waverley-roof-transmission');assert.match(src,/paneLight \*= mix\(/);
  assert.ok(src.indexOf('paneLight *= mix(')>src.indexOf('vec3 paneLight ='),'after the pinned pane light line');
  const G=night.WAVERLEY_W22_ROOF_NIGHT_GRADE;assert.ok(G.fold[1]>G.fold[0]);
 }finally{glow.dispose();}
});

test('W22 S1 night: the gables\' outward face falls back after dark; the day program is unchanged',()=>{
 const scene=new THREE.Scene(),m=new THREE.MeshLambertMaterial();addGableFaces(m);const g=new THREE.Mesh(new THREE.BufferGeometry(),m);g.name='waverley-gable-cladding';scene.add(g);
 const day=compile(m).fragmentShader,glow=night.createWaverleyGlow(scene);
 try{
  assert.ok(!day.includes('w22GableNight'));
  assert.ok(!compile(m).fragmentShader.includes('w22GableNight'),'day program after the night layer, still without it');
  glow.setLevel(1);const fs=compile(m).fragmentShader;
  assert.match(fs,new RegExp(`w22GableNight = mix\\(1\\.0,\\(${night.WAVERLEY_W22_GABLE_NIGHT.toFixed(3)}\\),uStationLampLevel\\*gableOut\\);`));
  assert.ok(night.WAVERLEY_W22_GABLE_NIGHT<.6);
 }finally{glow.dispose();}
});

test('W22 S1 night: under the lit shed the underside glazing is opaque and writes depth, so no star shows through; by day it does neither',()=>{
 const scene=new THREE.Scene(),m=new THREE.MeshLambertMaterial({transparent:true,depthWrite:false,opacity:.84});const g=new THREE.Mesh(new THREE.BufferGeometry(),m);g.name='waverley-roof-underside';scene.add(g);
 const glow=night.createWaverleyGlow(scene);
 try{
  glow.setLevel(0);assert.equal(m.depthWrite,false);assert.ok(!compile(m).fragmentShader.includes('waverley-underside-w22'));
  glow.setLevel(1);assert.equal(m.depthWrite,true);
  const src=between(compile(m).fragmentShader,'waverley-underside-w22');
  const vars:Record<string,unknown>={diffuseColor:[.1,.1,.1,.84],uStationLampLevel:1};new Glsl('').snippet(src)({vars:vars as never});
  assert.equal((vars.diffuseColor as number[])[3],1);
  glow.setLevel(0);assert.equal(m.depthWrite,false);
 }finally{glow.dispose();}
 assert.equal(m.depthWrite,false,'restored on dispose');
 void Sampler;
});

test('W22 S1 night: the sheeted slopes glow from the lit glass across their furrow, most at the furrow, by night only',()=>{
 const scene=new THREE.Scene(),group=new THREE.Group();group.name='waverley-roof';group.userData.platformLampHeads=[90,7,0];scene.add(group);
 const top=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshLambertMaterial());top.name='waverley-mapped-roofs';group.add(top);
 const sm=new THREE.MeshLambertMaterial({vertexColors:true}),strips=new THREE.Mesh(new THREE.BufferGeometry(),sm);strips.name='waverley-roof-strips';group.add(strips);
 const dayText=compile(sm).fragmentShader,glow=night.createWaverleyGlow(scene);
 try{
  assert.equal(compile(sm).fragmentShader,dayText,'the day program is untouched');
  glow.setLevel(1);const t=compile(sm),src=between(t.fragmentShader,'waverley-roof-w22-valley');
  const u=t.uniforms as Record<string,THREE.IUniform>,map=u.uW22ValleyLight!.value as THREE.DataTexture,rect=u.uW22ValleyRect!.value as THREE.Vector4;
  const {width,height,data:cells}=map.image as {width:number;height:number;data:Uint8Array};
  const code=new Glsl('').snippet(src.replace('#ifdef USE_COLOR',''));
  const S=WAVERLEY_STATION_SOLID;
  const at=(x:number,tone:number=S.tone[0])=>{const vars:Record<string,unknown>={vColor:[tone,tone,tone],vW22ValleyN:[.37,.93,0],vW22ValleyWorld:[x,9,0],uW22ValleyRect:rect.toArray(),
   uW22ValleyLight:new Sampler(null),uW22ValleyLevel:1,totalEmissiveRadiance:[0,0,0]};
   code({vars:vars as never,fns:{texture2D:(_s,uv)=>{const [a,b]=uv as number[];const i=Math.max(0,Math.min(width-1,Math.floor(a!*width))),j=Math.max(0,Math.min(height-1,Math.floor(b!*height)));return [cells[j*width+i]!/255,0,0,1];}}});
   return (vars.totalEmissiveRadiance as number[])[0]!;};
  // the sheet 78-84 faces the glass 84-90 across the furrow at 84, lit by the pendant at 90
  assert.ok(at(83.5)>0&&at(83.5)>2*at(78.5),`furrow ${at(83.5)} against ridge ${at(78.5)}`);
  assert.equal(at(83.5,.6),0,'other strips (not the sheet or its seams) do not glow');
 }finally{glow.dispose();}
});

// Wave 35 clock tower (F1, F2; both frontage baselines 27fa62cf; R-wv2-b): broad polygonal corner shafts the height of the clock stage, no
// sky between its corbels; by night the dials' numerals, the bow roofs lit stone, light and shade on the gables and turrets.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {rgb} from '../src/materials.ts';
import {BALMORAL_BOW_SLATE,BALMORAL_COLOURS,BALMORAL_LEVELS,BALMORAL_TURRET_35,towerFrame} from '../src/waverley-frontage-balmoral.ts';
import {WAVERLEY_REAR_COLUMN_NIGHT} from '../src/waverley-frontage-bridges.ts';
import {balmoralDial34} from '../src/waverley-frontage-tone.ts';
import {lightWaverleyNight} from '../src/station-weather.ts';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import data from '../src/data/waverley-frontage.json' with {type:'json'};
import {DERIVATIVES,Glsl,Mat,type Value} from './glsl.ts';

const block=(s:string,n:string)=>{const b=s.split(`// ${n}-begin`)[1]?.split(`// ${n}-end`)[0];assert.ok(b,n);return b.replace(/^\s*#.*$/gm,'');};
const luma=(c:readonly number[])=>.2126*c[0]!+.7152*c[1]!+.0722*c[2]!;
const T=BALMORAL_LEVELS.tower,stone=rgb(BALMORAL_COLOURS.stone),pane=rgb(BALMORAL_COLOURS.pane),slate=rgb(BALMORAL_BOW_SLATE.colour),lead=rgb(BALMORAL_COLOURS.lead);
const built=buildWaverleyScene({lighting:false});after(()=>built.dispose());
const mesh=(n:string)=>built.group.getObjectByName(n) as THREE.Mesh;
const P=built.group.getObjectByName('waverley-frontage')!.userData.frontage.P as number;
const {centre,along,back,half}=towerFrame(data.balmoral.ring.map(p=>[p[0]!,p[1]!] as [number,number]));
const shaderOf=(name:string)=>{const s={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
 (mesh(name).material as THREE.Material).onBeforeCompile(s as never,undefined as never);return s.fragmentShader;};

test('wave 35 F2: a broad polygonal shaft at each corner of the clock stage, gallery to cornice, proud of both faces',()=>{
 const g=mesh('waverley-frontage-structure').geometry,p=g.getAttribute('position'),c=g.getAttribute('color');
 for(const s of [-1,1])for(const t of [-1,1]){
  const x=centre[0]+along[0]*s*(half[0]-.3)+back[0]*t*(half[1]-.3),z=centre[1]+along[2]*s*(half[0]-.3)+back[2]*t*(half[1]-.3),ys:number[]=[];
  for(let i=0;i<p.count;i++)if(Math.abs(c.getX(i)-stone[0]!)<1e-3&&Math.abs(Math.hypot(p.getX(i)-x,p.getZ(i)-z)-BALMORAL_TURRET_35.r)<1e-3)ys.push(p.getY(i)-P);
  assert.ok(Math.min(...ys)<=T.corbel&&Math.max(...ys)>=T.stage-1e-3,`${Math.min(...ys)}-${Math.max(...ys)}`);
 }
 assert.ok(BALMORAL_TURRET_35.r*Math.cos(Math.PI/8)-.3>.9,'past the gallery');
});

test('wave 35 F2: the tower\'s wall closes the gap between the corbels',()=>{
 const ray=new THREE.Raycaster(new THREE.Vector3(centre[0]-back[0]*40,P+(T.shaft+T.corbel)/2-.3,centre[1]-back[2]*40),new THREE.Vector3(back[0],0,back[2]));
 assert.ok(ray.intersectObject(mesh('waverley-balmoral-tower')).length>0);
});

test('wave 35 F2 night: the numeral ring in the dials\' night program only, the bars well under a face short of its old white',()=>{
 try{
  WAVERLEY_REAR_COLUMN_NIGHT.level.value=.5;const night=shaderOf('waverley-balmoral-clock-dials');WAVERLEY_REAR_COLUMN_NIGHT.level.value=0;
  assert.ok(night.includes('// balmoral-dial-35-begin')&&!shaderOf('waverley-balmoral-clock-dials').includes('balmoral-dial-35'));
 }finally{WAVERLEY_REAR_COLUMN_NIGHT.level.value=0;}
 const c=[5,45,7],code=block(balmoralDial34([{centre:c,normal:[0,0,1]}],1.6,true),'balmoral-dial-35');
 const at=(r:number,a:number)=>{DERIVATIVES.width=.01;const vars:Record<string,Value>={diffuseColor:[1,1,1,1],totalEmissiveRadiance:[1,1,1],cameraPosition:[c[0]!+1.6*r*Math.sin(a),c[1]!+1.6*r*Math.cos(a),c[2]!],vViewPosition:[0,0,0],viewMatrix:new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1])};
  try{new Glsl('').run(code,{vars});}finally{DERIVATIVES.width=.002;}return (vars.diffuseColor as number[])[0]!;};
 for(let k=0;k<12;k++)assert.ok(at(.75,k*Math.PI/6)<.1*at(.3,.3),`bar ${k}`);
 assert.ok(at(.3,.3)<.6);
});

test('wave 35 night: dark panes in lit gables, faces turned from the lamps darker, a glow that fades up; the bow roofs warm; by day none',()=>{
 assert.ok(!shaderOf('waverley-frontage-structure').includes('balmoral-night-35'),'not by day');
 const undo=lightWaverleyNight(built.group,.6),glow=createWaverleyGlow(built.group);glow.setLevel(1);
 try{
  const code=block(shaderOf('waverley-frontage-structure'),'balmoral-night-35');
  const run=(col:readonly number[],n:number[],h:number,ps=[-1,0],e=[.04,.016,.004])=>{const vars:Record<string,Value>={trimZone:1,trimHeight:h,vStationLampWorld:[0,P+h,0],vColor:[...col],diffuseColor:[...col,1],vPaintStone:ps,vStationLampNormal:n,uStationLampLevel:1,totalEmissiveRadiance:[...e]};
   new Glsl('').run(code,{vars});return {e:vars.totalEmissiveRadiance as number[],d:(vars.diffuseColor as number[]).slice(0,3)};};
  const N=[0,0,-1],front=luma(run(stone,N,28).e);
  assert.ok(luma(run(pane,N,28,[0,0]).e)<.25*front,'the panes dark');
  assert.ok(luma(run(stone,[1,0,0],28).e)<.6*front,'the cheek in shade');
  assert.ok(luma(run(stone,N,33).e)<.75*luma(run(stone,N,26).e),'fading up the gable');
  const bow=run(slate,[0,.37,-.93],27);assert.ok(bow.e[0]!>2*bow.e[2]!&&bow.d[0]!>bow.d[2]!,'the bow roofs warm stone');
  for(const r of [run(lead,N,28,[0,0]),run(stone,N,36,[-1,1]),run(stone,N,36,[-1,2]),run(stone,N,15)])assert.deepEqual(r.e,[.04,.016,.004],'lead, stacks, tower and storeys kept');
 }finally{glow.setLevel(0);glow.dispose();undo();}
});

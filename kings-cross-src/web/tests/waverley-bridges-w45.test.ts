// Waverley wave 45 bridges (waverley-bridges-w45.ts, frontage baselines 6e336ca8, F4 and the night defects): after dark Waverley
// Bridge's west parapet takes a broad halo under each lamp, the east view's sourceless parapet glow goes, the ramp lanterns' panes deepen,
// and North Bridge's spandrel arcade is graded from its west-kerb standards.
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildWaverleyScene} from '../src/waverley-scene.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {lightWaverleyNight} from '../src/station-weather.ts';
import {WAVERLEY_BRIDGE_LAMPS} from '../src/waverley-frontage-bridges.ts';
import {W43_LANTERNS,W43_PARAPET} from '../src/waverley-night-w43.ts';
import {LANTERN_PANE_W45,NB_ARCADE_GRADE_W45,WB_EAST_PARAPET_W45,WB_PARAPET_HALO_W45,nbWestLamps} from '../src/waverley-bridges-w45.ts';
import type {Pt} from '../../core/geo.ts';
import {Glsl,Mat} from './glsl.ts';

const scene=buildWaverleyScene({lighting:false}),undo=lightWaverleyNight(scene.group,.6),glow=createWaverleyGlow(scene.group);
after(()=>{glow.dispose();undo();scene.dispose();});

const source=(name:string,level:number)=>{glow.setLevel(level);const m=(scene.group.getObjectByName(name) as THREE.Mesh).material as THREE.Material;
 const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};
 m.onBeforeCompile(sh as never,undefined as never);return sh.fragmentShader;};
const block=(src:string,tag:string)=>{const a=src.indexOf(`// ${tag}-begin`),b=src.indexOf(`// ${tag}-end`);
 assert.ok(a>=0&&b>a,`the night program carries ${tag}`);return src.slice(src.indexOf('\n',a),b).replace(/^\s*#.*$/gm,'');};
const run=(code:string,vars:Record<string,unknown>)=>{new Glsl('').run(code,{vars} as never);return vars;};

test('wave 45: the day programs carry none of it; the night programs all four blocks, in order after the blocks they follow',()=>{
 for(const name of ['waverley-frontage-structure','waverley-ramp-lanterns'])assert.ok(!source(name,0).includes('w45'),`${name} by day`);
 const f=source('waverley-frontage-structure',1);
 for(const [after,mine] of [['waverley-wb-grade-w44-end','waverley-wb-halo-w45-begin'],['w43-parapet-end','w45-east-parapet-begin'],['waverley-w32-nb-under-roof-end','w45-nb-arcade-begin']])
  assert.ok(f.indexOf(mine)>f.indexOf(after)&&f.indexOf(after)>=0,`${mine} after ${after}`);
 assert.ok(f.indexOf('w45-nb-arcade-end')<f.indexOf('north-bridge-wash-end'),'the arcade grade inside the wash, before it is added');
 const l=source('waverley-ramp-lanterns',1);assert.ok(l.indexOf('w45-lantern-begin')>l.indexOf('w44-lantern-end'),'the pane after wave 44\'s frame');
});

test('wave 45 F4 night: a broad warm halo under each west-kerb lamp on Waverley Bridge\'s parapet, graded off, none between or off the band',()=>{
 const wb=scene.group.getObjectByName('waverley-frontage')!.userData.frontage.waverleyBridge as {frame:{length:number;at(s:number,t:number):Pt};deck:(p:Pt)=>number};
 const f=wb.frame,lamps=WAVERLEY_BRIDGE_LAMPS.at(f.length),code=block(source('waverley-frontage-structure',1),'waverley-wb-halo-w45');
 assert.ok(lamps.length>=4,`${lamps.length} lamps`);
 const at=(s:number,dy=.6,t=0)=>{const p=f.at(s,t);
  return (run(code,{uStationLampLevel:1,vStationLampWorld:[p[0],wb.deck(p)+dy,p[1]],diffuseColor:[.8,.8,.8,1],totalEmissiveRadiance:[0,0,0]}).totalEmissiveRadiance as number[])[0]!;};
 const full=WB_PARAPET_HALO_W45.gain*.8;
 for(const s of lamps){
  // the lamp stands at t 0.07, about 1.5 m in from the face, so the face level with it takes most, not all, of the core
  const c=at(s);assert.ok(c>.8*full,`lit at the lamp, s ${s}: ${c.toFixed(3)}`);
  // graded: still a third of that 4 m along, under a tenth by 8 m
  assert.ok(at(s+4)>.3*c&&at(s+4)<.8*c,`graded 4 m on: ${(at(s+4)/c).toFixed(2)}`);
  assert.ok(at(s+8)<.1*c,`faint 8 m on: ${(at(s+8)/c).toFixed(2)}`);
 }
 for(let k=1;k<lamps.length;k++)assert.ok(at((lamps[k-1]!+lamps[k]!)/2)<.02*full,'dark midway');
 for(const [dy,t] of [[-2,0],[.6,1],[.6,.5]] as const)assert.equal(at(lamps[0]!,dy,t),0,`untouched off the west band (dy ${dy}, t ${t})`);
});

test('wave 45 F4 night: the near parapet in wv-waverley-bridge-east loses the off-frame lamp\'s glow past a few metres, whole at the lamp',()=>{
 const code=block(source('waverley-frontage-structure',1),'w45-east-parapet'),[x,z]=W43_PARAPET.lamp;
 const at=(d:number,y=9)=>(run(code,{uStationLampLevel:1,vStationLampWorld:[x+d,y,z],totalEmissiveRadiance:[1,1,1]}).totalEmissiveRadiance as number[])[0]!;
 assert.equal(at(1),1,'at the lamp');
 // MEASURED wave 43: every pixel of x 0-560 y 440-800 lies 4-10 m from the lamp
 for(const d of [5,6,8,9])assert.ok(Math.abs(at(d)-WB_EAST_PARAPET_W45.keep)<1e-6,`${WB_EAST_PARAPET_W45.keep} at ${d} m: ${at(d)}`);
 assert.ok(at(8)*W43_PARAPET.keep<.25,'under a quarter of BASE\'s glow, with wave 43\'s easing');
 assert.equal(at(20),1,'past its reach');assert.equal(at(8,W43_PARAPET.top+1),1,'above its top');
});

test('wave 45 F4 night: the ramp lanterns\' panes a deeper, lower amber; nothing else on their material',()=>{
 const code=block(source('waverley-ramp-lanterns',1),'w45-lantern'),I=new Mat(4,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
 const at=(p:readonly number[])=>run(code,{uW43Level:1,cameraPosition:[...p],vViewPosition:[0,0,0],viewMatrix:I,diffuseColor:[1,1,1,1],totalEmissiveRadiance:[1,1,1]});
 assert.equal(W43_LANTERNS.boxes.length,8);
 for(const [c] of W43_LANTERNS.boxes){const v=at(c),e=v.totalEmissiveRadiance as number[];
  assert.ok(Math.abs((v.diffuseColor as number[])[0]!-LANTERN_PANE_W45.glass)<1e-6,'the glass dimmed with it');
  e.forEach((v,k)=>assert.ok(Math.abs(v-LANTERN_PANE_W45.pane[k]!)<1e-6,`channel ${k}: ${v}`));
  assert.ok(e[0]!<.7&&e[2]!/e[0]!<.6,'lower and warmer');}
 assert.deepEqual(at([0,0,0]).totalEmissiveRadiance,[1,1,1],'nothing else');assert.deepEqual(at([0,0,0]).diffuseColor,[1,1,1,1]);
});

test('wave 45 F3 night: North Bridge\'s spandrel arcade wash pooled under the west-kerb standards, its bay mean held, the piers untouched',()=>{
 const code=block(source('waverley-frontage-structure',1),'w45-nb-arcade'),G=NB_ARCADE_GRADE_W45,lamps=nbWestLamps();
 assert.equal(lamps.length,4,'the four west-kerb standards');
 const ax=[.272,.962];
 const at=(p:Pt,along:number,belowDeck=1)=>{const v=run(code,{vStationLampWorld:[p[0]+ax[0]!*along,10,p[1]+ax[1]!*along],belowDeck,streetWash:1,archWash:1});
  assert.equal(v.streetWash,v.archWash,'both washes alike');return v.streetWash as number;};
 for(const p of lamps){
  assert.ok(Math.abs(at(p,0)-G.peak)<1e-6,`${G.peak} under the lamp: ${at(p,0)}`);
  assert.ok(at(p,18)<G.floor+.05,`near ${G.floor} midway: ${at(p,18).toFixed(3)}`);
  assert.ok(at(p,6)<at(p,0)&&at(p,6)>at(p,12),'graded');
  assert.equal(at(p,18,G.depth+1.5),1,'the pier shafts keep theirs');
 }
 // the mean over one 37 m bay stays within 3 % of BASE's
 const [a,b]=[lamps[1]!,lamps[2]!],len=Math.hypot(b[0]-a[0],b[1]-a[1]);let sum=0;for(let i=0;i<100;i++)sum+=at(a,(i+.5)*len/100);
 assert.ok(Math.abs(sum/100-1)<.03,`bay mean ${(sum/100).toFixed(3)}`);
});

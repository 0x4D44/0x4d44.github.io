// Wave 45, station at night (station baselines 6e336ca8 s1 and s2): the booking hall's windows read as night glass, not voids (S5);
// the guidance strip no longer a dark band down the lamp-lit decks (S3) (waverley-stationnight-w45.ts).
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import * as THREE from 'three';
import {unpackWaverleyScene} from '../../core/waverley-data.ts';
import dataFile from '../src/data/waverley-scene.json' with {type:'json'};
import {rgb} from '../src/materials.ts';
import {buildWaverleyStation} from '../src/waverley-station.ts';
import {bookingHallFrame,bookingHallPendants} from '../src/waverley-booking-hall.ts';
import {WAVERLEY_LEVELS} from '../src/waverley-mesh.ts';
import {createWaverleyGlow} from '../src/waverley-night.ts';
import {WAVERLEY_W39_WALLS} from '../src/waverley-w39-hall.ts';
import {WAVERLEY_W45_STRIP} from '../src/waverley-stationnight-w45.ts';
import {Glsl} from './glsl.ts';

const data=unpackWaverleyScene(dataFile as never),base=WAVERLEY_LEVELS.ground,flat={rangeUnder:()=>({min:base,max:base,mean:base})};
const station=buildWaverleyStation(data,flat),scene=new THREE.Scene();scene.add(station.platforms);
const glow=createWaverleyGlow(scene);after(()=>glow.dispose());
const compile=(name:string,level:number)=>{const m=(scene.getObjectByName(name) as THREE.Mesh).material as THREE.Material;glow.setLevel(level);
 const t={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}} as unknown as THREE.WebGLProgramParametersWithUniforms;
 m.onBeforeCompile(t,undefined as never);glow.setLevel(0);return t.fragmentShader;};
const luma=(e:number[])=>.2126*e[0]!+.7152*e[1]!+.0722*e[2]!;

test('W45 S5 1: after dark the hall\'s window panes a dim blue-black night glass with a faint warm reflection, the bars dark, under the "dark" pin',()=>{
 const day=compile('waverley-booking-hall-glass',0),night=compile('waverley-booking-hall-glass',1);
 assert.ok(!day.includes('waverley-w45-hall-windows')&&night.includes('waverley-w45-hall-windows-begin'),'night program only');
 const code=night.split('// booking-hall-night-begin')[1]!.split('// booking-hall-night-end')[0]!;
 assert.ok(code.includes('waverley-w45-hall-windows-begin'),'inside the hall glass\'s night block');
 const run=(world:number[],diffuse:number[],normal=[1,0,0]):number[]=>{const vars={vStationLampWorld:world,vStationLampNormal:normal,diffuseColor:[...diffuse,1],uStationLampLevel:1,totalEmissiveRadiance:[.6,.65,.66]};
  new Glsl('').run(code,{vars});return vars.totalEmissiveRadiance as number[];};
 const [wx,wz]=bookingHallFrame().at(.04,6),hex=(s:string)=>rgb(parseInt(s.slice(1),16)),pane=hex(WAVERLEY_W39_WALLS.glass[0]),pane2=hex(WAVERLEY_W39_WALLS.glass[1]),bar=rgb(0x20160e);
 // samples up a window and along the wall: the sheen moves, so take each case's range
 const ys=[4.4,4.8,5.2,5.6,6.0],along=[0,.4,.8,1.2],at=(dx:number,dz:number,d:number[])=>ys.flatMap(y=>along.map(a=>run([wx+dx,y,wz+dz+a],d)));
 const p=at(0,0,pane),b=at(0,0,bar);
 // MEASURED BASE: the panes' night light ~0.004 linear (sRGB 11,6,3), a void. Now a visible night glass (sRGB ~20-40), never lit.
 for(const e of p)assert.ok(luma(e)>=.007&&luma(e)<=.03,`pane ${luma(e).toFixed(4)}: dim, not a void and not lit`);
 assert.ok(p.some(e=>e[2]!>e[0]!),'the pane a night blue between the sheens');
 assert.ok(Math.max(...b.map(luma))<.35*Math.min(...p.map(luma)),'the bars stay dark against every pane, so the grid reads');
 // pass 3 (the p1 score: "a flat 19,18,26, no warm reflection"): a warm sheen that reads, varying up and along the glass
 const warm=(e:number[])=>e[0]!/e[2]!,[px,pz]=bookingHallPendants()[0]!,near=at(px+1-wx,pz-wz,pane),far=at(px+40-wx,pz+40-wz,pane),w=near.map(warm);
 assert.ok(Math.max(...w)>Math.min(...w)+.4&&Math.max(...w)>1,`warm amber sheens over the blue by a globe (red/blue ${Math.min(...w).toFixed(2)}-${Math.max(...w).toFixed(2)})`);
 // ... strongest by a pendant
 assert.ok(Math.max(...near.map(warm))>Math.max(...far.map(warm))+.1,'warmer near a globe');
 // ... and the panes not stamped alike: each pane's own paint tone shows
 assert.ok(Math.abs(luma(run([wx,5,wz],pane))-luma(run([wx,5,wz],pane2)))>.0008,'two pane tones read apart');
 for(const e of at(0,0,[.9,.9,.88]))assert.ok(luma(e)<.06,`${luma(e).toFixed(4)}: still under waverley-s5-wave3's "the hall windows are dark" pin`);
});

test('W45 S3 2: after dark the guidance strip\'s band is not drawn, so the paving under it shows (zero contrast); by day it is',()=>{
 const name='waverley-guidance-strip-and-canopy-soffits',day=compile(name,0),night=compile(name,1);
 assert.ok(!day.includes('waverley-w45-strip'),'not by day');
 const s=night.indexOf('waverley-w29-strip-night-begin'),at=night.indexOf('waverley-w45-strip-begin'),e=night.indexOf('waverley-w29-strip-night-end');
 assert.ok(s>=0&&at>s&&at<e,'in the strip\'s band only (inside wave 29\'s band test), the soffits drawn');
 const body=night.slice(at,night.indexOf('waverley-w45-strip-end'));
 assert.ok(/if \(uStationLampLevel > 0\.\d+\) discard;/.test(body),'dropped after dark');
 assert.ok(WAVERLEY_W45_STRIP.level>0&&WAVERLEY_W45_STRIP.level<1,'drawn at level 0 (day)');
});
